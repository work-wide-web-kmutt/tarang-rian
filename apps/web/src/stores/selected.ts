import i18n from "i18next";
import { v7 } from "uuid";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { ScheduleTimeRange } from "@/constants/times";
import {
  academicTermKey,
  isAcademicTerm,
  latestAcademicTerm,
  sameAcademicTerm,
  termFromSession,
} from "@/course/academic-term";
import type { AcademicTerm } from "@/course/academic-term";
import { RENAMED_COURSES } from "@/course/renamed-courses";
import type { GenElectiveOption } from "@/course/schema";
import { formatTime, parseTime } from "@/lib/parser/time";
import {
  getAcademicContext,
  hasSavedAcademicTerm,
  useActiveAcademicTerm,
} from "@/stores/academic-context";

export interface SelectedClassSession {
  id: string;
  courseCode: string;
  courseName: string;
  year: string;
  semester: GenElectiveOption["semester"];
  instructor: string[];
  group: string;
  day: GenElectiveOption["class"][number]["day"];
  start: string;
  end: string;
  type: "fixed" | "custom";
}

type SessionUpdates = Omit<
  SelectedClassSession,
  "id" | "type" | "year" | "semester"
>;

interface SelectedGenElectivesState {
  selected: SelectedClassSession[];
  actions: {
    add: (
      course: GenElectiveOption,
      classSession: GenElectiveOption["class"][number]
    ) => void;
    addCustom: (
      term: AcademicTerm,
      day: GenElectiveOption["class"][number]["day"],
      start: string,
      end: string
    ) => SelectedClassSession | null;
    remove: (id: string) => void;
    duplicate: (
      id: string,
      day: SelectedClassSession["day"],
      visibleRange: ScheduleTimeRange
    ) => void;
    update: (
      id: string,
      newDay: GenElectiveOption["class"][number]["day"],
      newStart: string,
      newEnd: string
    ) => void;
    updateSession: (id: string, updates: SessionUpdates) => void;
    clear: () => void;
    clearTerm: (term: AcademicTerm) => void;
    importSchedule: (
      term: AcademicTerm,
      sessions: SelectedClassSession[],
      mode: "replace" | "merge"
    ) => void;
  };
}

// Sessions saved without a term date from when 2025/2 was the only one.
const LEGACY_SESSION_TERM: AcademicTerm = { semester: "2", year: "2025" };

const DAY_VALUES = new Set([
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]);

const TIME_PATTERN = /^\d{2}:\d{2}$/u;

function normalizeSessionYear(value: unknown, fallback: string): string {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return String(value);
  }

  return fallback;
}

function isSelectedSessionDay(
  value: unknown
): value is SelectedClassSession["day"] {
  return typeof value === "string" && DAY_VALUES.has(value);
}

function isValidSessionTime(value: unknown): value is string {
  return typeof value === "string" && TIME_PATTERN.test(value);
}

function hasValidSessionSchedule(
  candidate: Partial<SelectedClassSession>
): candidate is Partial<SelectedClassSession> & {
  day: SelectedClassSession["day"];
  start: string;
  end: string;
} {
  return (
    isSelectedSessionDay(candidate.day) &&
    isValidSessionTime(candidate.start) &&
    isValidSessionTime(candidate.end)
  );
}

function normalizeInstructors(
  value: Partial<SelectedClassSession>["instructor"]
): string[] {
  if (Array.isArray(value)) {
    const instructors = value.filter(
      (instructor): instructor is string => typeof instructor === "string"
    );

    return instructors.length > 0 ? instructors : ["TBA"];
  }

  if (typeof value === "string") {
    return [value];
  }

  return ["TBA"];
}

export function selectedSessionKey(session: SelectedClassSession): string {
  return [
    academicTermKey({ semester: session.semester, year: session.year }),
    session.type,
    session.courseCode,
    session.courseName,
    session.group,
    session.day,
    session.start,
    session.end,
  ].join("|");
}

const MINUTES_PER_DAY = 24 * 60;
const FULL_DAY_RANGE: ScheduleTimeRange = { endHour: 24, startHour: 0 };

function getAdjacentStart(
  start: number,
  end: number,
  earliest: number,
  latest: number
): number | null {
  const duration = end - start;

  if (end + duration <= latest) {
    return end;
  }

  return start - duration >= earliest ? start - duration : null;
}

// Same-day copies go right after the original, or before it when after does not
// fit. Slots inside the visible range win, so the copy does not land off the grid.
// The copy is custom so it can be dragged and resized into place.
export function createDuplicateSession(
  session: SelectedClassSession,
  day: SelectedClassSession["day"],
  visibleRange: ScheduleTimeRange = FULL_DAY_RANGE
): SelectedClassSession | null {
  let start = parseTime(session.start);
  let end = parseTime(session.end);

  if (day === session.day) {
    const duration = end - start;

    const copyStart =
      getAdjacentStart(
        start,
        end,
        visibleRange.startHour * 60,
        visibleRange.endHour * 60
      ) ?? getAdjacentStart(start, end, 0, MINUTES_PER_DAY);

    if (copyStart === null) {
      return null;
    }

    start = copyStart;
    end = copyStart + duration;
  }

  return {
    ...session,
    day,
    end: formatTime(end),
    id: v7(),
    start: formatTime(start),
    type: "custom",
  };
}

export function normalizeSelectedSession(
  session: unknown,
  fallbackTerm: AcademicTerm = LEGACY_SESSION_TERM
): SelectedClassSession | null {
  if (session === null || typeof session !== "object") {
    return null;
  }

  // SAFETY: session is a non-null object, and every field is validated below.
  const candidate = session as Partial<SelectedClassSession>;
  const year = normalizeSessionYear(candidate.year, fallbackTerm.year);

  const candidateTerm = {
    semester: candidate.semester,
    year,
  };

  const term = isAcademicTerm(candidateTerm)
    ? { semester: candidateTerm.semester, year }
    : fallbackTerm;

  if (!hasValidSessionSchedule(candidate)) {
    return null;
  }

  const courseName =
    typeof candidate.courseName === "string" ? candidate.courseName : "";

  return {
    courseCode:
      typeof candidate.courseCode === "string" ? candidate.courseCode : "",
    courseName: RENAMED_COURSES.get(courseName) ?? courseName,
    day: candidate.day,
    end: candidate.end,
    group: typeof candidate.group === "string" ? candidate.group : "",
    id: typeof candidate.id === "string" ? candidate.id : v7(),
    instructor: normalizeInstructors(candidate.instructor),
    semester: term.semester,
    start: candidate.start,
    type: candidate.type === "custom" ? "custom" : "fixed",
    year: term.year,
  };
}

export function normalizeSessions(
  sessions: unknown[],
  fallbackTerm: AcademicTerm = LEGACY_SESSION_TERM
): SelectedClassSession[] {
  return sessions.flatMap(
    (session) => normalizeSelectedSession(session, fallbackTerm) ?? []
  );
}

export function importSessionsForTerm(
  existing: readonly SelectedClassSession[],
  term: AcademicTerm,
  sessions: readonly unknown[],
  mode: "replace" | "merge"
): SelectedClassSession[] {
  const imported = normalizeSessions([...sessions], term).map((session) => ({
    ...session,
    id: v7(),
    semester: term.semester,
    year: term.year,
  }));

  const next =
    mode === "replace"
      ? existing.filter((session) => !sameAcademicTerm(session, term))
      : [...existing];

  const keys = new Set(next.map(selectedSessionKey));

  for (const session of imported) {
    const key = selectedSessionKey(session);

    if (!keys.has(key)) {
      next.push(session);
      keys.add(key);
    }
  }

  return next;
}

export function migrateSelectedStorageValue(parsed: unknown): string | null {
  if (Array.isArray(parsed)) {
    return JSON.stringify({
      state: { selected: normalizeSessions(parsed) },
      version: 0,
    });
  }

  if (
    parsed !== null &&
    typeof parsed === "object" &&
    "selected" in parsed &&
    !("state" in parsed)
  ) {
    return JSON.stringify({
      state: {
        selected: normalizeSessions(getSelectedArray(parsed)),
      },
      version: 0,
    });
  }

  return null;
}

function isUnknownArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function getSelectedArray(value: unknown): unknown[] {
  if (value === null || typeof value !== "object" || !("selected" in value)) {
    return [];
  }

  return isUnknownArray(value.selected) ? value.selected : [];
}

function createSelectedStorage() {
  return {
    getItem: (name: string): string | null => {
      if (typeof window === "undefined") {
        return null;
      }

      try {
        const stored = localStorage.getItem(name);

        if (stored === null || stored === "") {
          return null;
        }

        const parsed: unknown = JSON.parse(stored);
        const migrated = migrateSelectedStorageValue(parsed);

        if (migrated !== null) {
          localStorage.setItem(name, migrated);

          return migrated;
        }

        return stored;
      } catch {
        return null;
      }
    },
    removeItem: (name: string): void => {
      if (typeof window === "undefined") {
        return;
      }

      try {
        localStorage.removeItem(name);
      } catch {
        // Ignore storage errors.
      }
    },
    setItem: (name: string, value: string): void => {
      if (typeof window === "undefined") {
        return;
      }

      try {
        localStorage.setItem(name, value);
      } catch {
        // Ignore storage errors.
      }
    },
  };
}

/**
 * The term is saved only once someone picks one. Without it, open the app on
 * the newest term in their schedule rather than on today's, which may be
 * empty.
 */
function openSavedScheduleTerm(
  selected: readonly SelectedClassSession[]
): void {
  if (selected.length > 0 && !hasSavedAcademicTerm()) {
    getAcademicContext().actions.activateTerm(
      latestAcademicTerm(selected.map(termFromSession))
    );
  }
}

const useSelectedGenElectivesStore = create<SelectedGenElectivesState>()(
  persist(
    (set) => ({
      actions: {
        add: (course, classSession) => {
          set((state) => {
            const session: SelectedClassSession = {
              courseCode: course.code,
              courseName: course.name,
              day: classSession.day,
              end: classSession.end,
              group: classSession.group,
              id: v7(),
              instructor: classSession.instructor,
              semester: course.semester,
              start: classSession.start,
              type: "fixed",
              year: course.year,
            };

            if (
              state.selected.some(
                (current) =>
                  selectedSessionKey(current) === selectedSessionKey(session)
              )
            ) {
              return state;
            }

            return { selected: [...state.selected, session] };
          });
        },
        addCustom: (term, day, start, end) => {
          let createdSession: SelectedClassSession | null = null;
          set((state) => {
            const customSessions = state.selected.filter(
              (session) =>
                session.type === "custom" && sameAcademicTerm(session, term)
            );

            const session: SelectedClassSession = {
              // oxlint-disable-next-line import/no-named-as-default-member -- use i18next singleton for store-generated labels
              courseCode: i18n.t("translation:schedule.unassigned_code", {
                number: customSessions.length + 1,
              }),
              // oxlint-disable-next-line import/no-named-as-default-member -- use i18next singleton for store-generated labels
              courseName: i18n.t("translation:schedule.unassigned_class"),
              day,
              end,
              group: "TBA",
              id: v7(),
              instructor: ["TBA"],
              semester: term.semester,
              start,
              type: "custom",
              year: term.year,
            };

            if (
              state.selected.some(
                (current) =>
                  selectedSessionKey(current) === selectedSessionKey(session)
              )
            ) {
              return state;
            }

            createdSession = session;

            return { selected: [...state.selected, session] };
          });

          return createdSession;
        },
        clear: () => {
          set({ selected: [] });
        },
        clearTerm: (term) => {
          set((state) => ({
            selected: state.selected.filter(
              (session) => !sameAcademicTerm(session, term)
            ),
          }));
        },
        duplicate: (id, day, visibleRange) => {
          set((state) => {
            const original = state.selected.find(
              (session) => session.id === id
            );

            const copy =
              original === undefined
                ? null
                : createDuplicateSession(original, day, visibleRange);

            if (
              copy === null ||
              state.selected.some(
                (current) =>
                  selectedSessionKey(current) === selectedSessionKey(copy)
              )
            ) {
              return state;
            }

            return { selected: [...state.selected, copy] };
          });
        },
        importSchedule: (term, sessions, mode) => {
          set((state) => ({
            selected: importSessionsForTerm(
              state.selected,
              term,
              sessions,
              mode
            ),
          }));
        },
        remove: (id) => {
          set((state) => ({
            selected: state.selected.filter((session) => session.id !== id),
          }));
        },
        update: (id, newDay, newStart, newEnd) => {
          set((state) => ({
            selected: state.selected.map((session) =>
              session.id === id
                ? { ...session, day: newDay, end: newEnd, start: newStart }
                : session
            ),
          }));
        },
        updateSession: (id, updates) => {
          set((state) => ({
            selected: state.selected.map((session) =>
              session.id === id ? { ...session, ...updates } : session
            ),
          }));
        },
      },
      selected: [],
    }),
    {
      migrate: (persistedState: unknown) => {
        const selected = getSelectedArray(persistedState);

        return { selected: normalizeSessions(selected) };
      },
      name: "selected-gen-electives-storage",
      onRehydrateStorage: () => (state) => {
        openSavedScheduleTerm(state?.selected ?? []);
      },
      partialize: (state) => ({ selected: state.selected }),
      storage: createJSONStorage(() => createSelectedStorage()),
      // Raise this after adding to RENAMED_COURSES, so saved classes are renamed.
      version: 2,
    }
  )
);

export function useSelectedGenElectives(): SelectedClassSession[] {
  return useSelectedGenElectivesStore((state) => state.selected);
}

export function getSelectedSessions(): SelectedClassSession[] {
  return useSelectedGenElectivesStore.getState().selected;
}

export function subscribeToSelectedSessions(
  listener: (sessions: SelectedClassSession[]) => void
): () => void {
  return useSelectedGenElectivesStore.subscribe((state, previous) => {
    if (state.selected !== previous.selected) {
      listener(state.selected);
    }
  });
}

export function useActiveSelectedSessions(): SelectedClassSession[] {
  const selected = useSelectedGenElectives();
  const activeTerm = useActiveAcademicTerm();

  return selected.filter((session) => sameAcademicTerm(session, activeTerm));
}

export function useSelectedGenElectivesActions(): SelectedGenElectivesState["actions"] {
  return useSelectedGenElectivesStore((state) => state.actions);
}
