import { allCourses, exampleCourse } from "content-collections";
import type { Course } from "content-collections";
import {
  parseAsArrayOf,
  parseAsString,
  parseAsStringLiteral,
  useQueryState,
} from "nuqs";
import { useMemo } from "react";

import { sameAcademicTerm } from "@/course/academic-term";
import {
  matchesTags,
  TAG_MATCHES,
  tagOptions,
  toggleTag,
} from "@/course/tag-filter";
import type { TagMatch, TagOption } from "@/course/tag-filter";
import { useActiveAcademicTerm } from "@/stores/academic-context";
import { useSelectedGenElectives } from "@/stores/selected";
import type { SelectedClassSession } from "@/stores/selected";

export interface CourseFilters {
  searchQuery: string;
  dayFilter: string;
  timeSlotFilter: string;
}

export interface CourseFilterSetters {
  setSearchQuery: (value: string) => void;
  setDayFilter: (value: string) => void;
  setTimeSlotFilter: (value: string) => void;
}

export interface TagFilter {
  clear: () => void;
  match: TagMatch;
  options: TagOption[];
  selected: string[];
  setMatch: (match: TagMatch) => void;
  setSelected: (tags: string[]) => void;
  toggle: (tag: string) => void;
}

export interface UseCourseFiltersReturn {
  filters: CourseFilters;
  setters: CourseFilterSetters;
  filteredCourses: Course[];
  tagFilter: TagFilter;
  totalCourses: number;
}

export interface UseSelectedFiltersReturn {
  filters: CourseFilters;
  setters: CourseFilterSetters;
  filteredSessions: SelectedClassSession[];
  totalSessions: number;
}

interface CommonFilters {
  filters: CourseFilters;
  setters: CourseFilterSetters;
  searchQuery: string;
  dayFilter: string;
  timeSlotFilter: string;
  activeTerm: ReturnType<typeof useActiveAcademicTerm>;
}

function matchesSearch(
  searchQuery: string,
  courseCode: string,
  courseName: string
): boolean {
  const searchLower = searchQuery.toLowerCase();

  return (
    searchQuery === "" ||
    courseCode.toLowerCase().includes(searchLower) ||
    courseName.toLowerCase().includes(searchLower)
  );
}

function matchesTimeSlot(timeSlotFilter: string, start: string): boolean {
  if (timeSlotFilter === "all") {
    return true;
  }

  const startHour = Math.trunc(Number(start.split(":")[0]));

  return timeSlotFilter === "morning" ? startHour < 12 : startHour >= 12;
}

function useCommonFilters(): CommonFilters {
  const activeTerm = useActiveAcademicTerm();

  const [searchQuery, setSearchQuery] = useQueryState(
    "q",
    parseAsString.withDefault("")
  );

  const [dayFilter, setDayFilter] = useQueryState(
    "day",
    parseAsString.withDefault("all")
  );

  const [timeSlotFilter, setTimeSlotFilter] = useQueryState(
    "time",
    parseAsString.withDefault("all")
  );

  return {
    activeTerm,
    dayFilter,
    filters: { dayFilter, searchQuery, timeSlotFilter },
    searchQuery,
    setters: {
      setDayFilter: (value) => {
        void setDayFilter(value);
      },
      setSearchQuery: (value) => {
        void setSearchQuery(value);
      },
      setTimeSlotFilter: (value) => {
        void setTimeSlotFilter(value);
      },
    },
    timeSlotFilter,
  };
}

export function useCourseFilters(): UseCourseFiltersReturn {
  const {
    activeTerm,
    dayFilter,
    filters,
    searchQuery,
    setters,
    timeSlotFilter,
  } = useCommonFilters();

  // Links with one tag, such as ?tag=GenEd, are a list of one.
  const [tagParam, setTagParam] = useQueryState(
    "tag",
    parseAsArrayOf(parseAsString)
  );

  const [match, setMatch] = useQueryState(
    "match",
    parseAsStringLiteral(TAG_MATCHES).withDefault("any")
  );

  const selectedTags = useMemo(
    () => [...new Set(tagParam)].filter((tag) => tag !== ""),
    [tagParam]
  );

  function setSelectedTags(tags: string[]): void {
    void setTagParam(tags.length > 0 ? tags : null);

    if (tags.length === 0) {
      void setMatch(null);
    }
  }

  const activeCourses = useMemo(
    () =>
      allCourses
        .filter((course) => sameAcademicTerm(course, activeTerm))
        .toSorted((first, second) => first.code.localeCompare(second.code)),
    [activeTerm]
  );

  const candidates = useMemo(
    () =>
      activeCourses.filter((course) => {
        if (!matchesSearch(searchQuery, course.code, course.name)) {
          return false;
        }

        if (
          dayFilter !== "all" &&
          !course.class.some((session) => session.day === dayFilter)
        ) {
          return false;
        }

        return course.class.some((session) =>
          matchesTimeSlot(timeSlotFilter, session.start)
        );
      }),
    [activeCourses, dayFilter, searchQuery, timeSlotFilter]
  );

  const filteredCourses = useMemo(
    () =>
      candidates.filter((course) => matchesTags(course, selectedTags, match)),
    [candidates, match, selectedTags]
  );

  const options = useMemo(
    () =>
      tagOptions({
        candidates,
        match,
        selected: selectedTags,
        // A term without courses shows the example, so offer its tags.
        termCourses: activeCourses.length > 0 ? activeCourses : [exampleCourse],
      }),
    [activeCourses, candidates, match, selectedTags]
  );

  return {
    filteredCourses,
    filters,
    setters,
    tagFilter: {
      clear: () => {
        setSelectedTags([]);
      },
      match,
      options,
      selected: selectedTags,
      setMatch: (value) => {
        void setMatch(value);
      },
      setSelected: setSelectedTags,
      toggle: (tag) => {
        setSelectedTags(toggleTag(selectedTags, tag));
      },
    },
    totalCourses: activeCourses.length,
  };
}

export function useSelectedCourseFilters(): UseSelectedFiltersReturn {
  const {
    activeTerm,
    dayFilter,
    filters,
    searchQuery,
    setters,
    timeSlotFilter,
  } = useCommonFilters();

  const selected = useSelectedGenElectives();

  const activeSessions = useMemo(
    () => selected.filter((session) => sameAcademicTerm(session, activeTerm)),
    [activeTerm, selected]
  );

  const filteredSessions = useMemo(
    () =>
      activeSessions.filter((session) => {
        if (
          !matchesSearch(searchQuery, session.courseCode, session.courseName)
        ) {
          return false;
        }

        if (dayFilter !== "all" && session.day !== dayFilter) {
          return false;
        }

        return matchesTimeSlot(timeSlotFilter, session.start);
      }),
    [activeSessions, dayFilter, searchQuery, timeSlotFilter]
  );

  return {
    filteredSessions,
    filters,
    setters,
    totalSessions: activeSessions.length,
  };
}
