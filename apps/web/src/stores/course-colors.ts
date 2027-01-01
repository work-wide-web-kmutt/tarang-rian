import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { StateStorage } from "zustand/middleware";

import { COURSE_COLORS } from "@/constants/schedule";
import { academicTermKey, termFromSession } from "@/course/academic-term";
import { RENAMED_COURSES } from "@/course/renamed-courses";
import {
  getSelectedSessions,
  subscribeToSelectedSessions,
} from "@/stores/selected";
import type { SelectedClassSession } from "@/stores/selected";

const courseColorAssignmentsSchema = z.record(
  z.string(),
  z.record(
    z.string(),
    z
      .int()
      .min(0)
      .max(COURSE_COLORS.length - 1)
  )
);

// Term key -> course key -> index in COURSE_COLORS.
export type CourseColorAssignments = z.infer<
  typeof courseColorAssignmentsSchema
>;

interface CourseColorsState {
  assignments: CourseColorAssignments;
}

export function parseCourseColorAssignments(
  value: unknown
): CourseColorAssignments {
  const parsed = courseColorAssignmentsSchema.safeParse(value);

  return parsed.success ? parsed.data : {};
}

// Courses in a term can share a code, so the name is part of the key.
function courseKey(session: SelectedClassSession): string {
  return `${session.courseCode}|${session.courseName}`;
}

// Colors saved before a course was renamed are under its old name, and those
// saved before names were part of the key are under the code alone.
// Course codes are free text, so only own keys count: "constructor" is a valid code.
function findColorIndex(
  assignments: CourseColorAssignments,
  session: SelectedClassSession
): number | undefined {
  const colors = assignments[academicTermKey(termFromSession(session))];

  if (colors === undefined) {
    return undefined;
  }

  const oldKeys = [...RENAMED_COURSES].flatMap(([oldName, newName]) =>
    newName === session.courseName ? [`${session.courseCode}|${oldName}`] : []
  );

  const savedKey = [courseKey(session), ...oldKeys, session.courseCode].find(
    (key) => Object.hasOwn(colors, key)
  );

  return savedKey === undefined ? undefined : colors[savedKey];
}

function leastUsedColor(used: Iterable<number>): number {
  const counts = COURSE_COLORS.map(() => 0);

  for (const index of used) {
    counts[index] = (counts[index] ?? 0) + 1;
  }

  return counts.indexOf(Math.min(...counts));
}

// Courses keep their color, removed courses release it, and new courses take
// the first color used least in their term.
export function assignCourseColors(
  previous: CourseColorAssignments,
  sessions: readonly SelectedClassSession[]
): CourseColorAssignments {
  const colorsByTerm = new Map<string, Map<string, number>>();

  for (const session of sessions) {
    const term = academicTermKey(termFromSession(session));
    const colors = colorsByTerm.get(term) ?? new Map<string, number>();
    const color = findColorIndex(previous, session);

    colorsByTerm.set(term, colors);

    if (color !== undefined) {
      colors.set(courseKey(session), color);
    }
  }

  for (const session of sessions) {
    const colors = colorsByTerm.get(academicTermKey(termFromSession(session)));

    if (colors !== undefined && !colors.has(courseKey(session))) {
      colors.set(courseKey(session), leastUsedColor(colors.values()));
    }
  }

  return Object.fromEntries(
    [...colorsByTerm].map(([term, colors]) => [
      term,
      Object.fromEntries(colors),
    ])
  );
}

export function getCourseColorIndex(
  assignments: CourseColorAssignments,
  session: SelectedClassSession
): number {
  return findColorIndex(assignments, session) ?? 0;
}

// A failed write must not stop the schedule change that caused it.
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      // Ignore storage errors.
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      // Ignore storage errors.
    }
  },
};

const useCourseColorsStore = create<CourseColorsState>()(
  persist((): CourseColorsState => ({ assignments: {} }), {
    merge: (persistedState, currentState) => ({
      assignments:
        persistedState !== null &&
        typeof persistedState === "object" &&
        "assignments" in persistedState
          ? parseCourseColorAssignments(persistedState.assignments)
          : currentState.assignments,
    }),
    name: "course-colors-storage",
    storage: createJSONStorage(() => safeLocalStorage),
    version: 1,
  })
);

function syncCourseColors(sessions: readonly SelectedClassSession[]): void {
  useCourseColorsStore.setState((state) => ({
    assignments: assignCourseColors(state.assignments, sessions),
  }));
}

// Covers schedules saved before colors were stored, then every later change.
syncCourseColors(getSelectedSessions());

subscribeToSelectedSessions(syncCourseColors);

export function useCourseColorAssignments(): CourseColorAssignments {
  return useCourseColorsStore((state) => state.assignments);
}
