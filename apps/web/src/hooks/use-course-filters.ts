import { allCourses } from "content-collections";
import type { Course } from "content-collections";
import { parseAsString, useQueryState } from "nuqs";
import { useMemo } from "react";

import { sameAcademicTerm } from "@/course/academic-term";
import { COURSE_TAGS } from "@/course/tags";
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
  options: string[];
  setValue: (value: string) => void;
  value: string;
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

  const [tag, setTag] = useQueryState("tag", parseAsString.withDefault("all"));

  const activeCourses = useMemo(
    () =>
      allCourses
        .filter((course) => sameAcademicTerm(course, activeTerm))
        .toSorted((first, second) => first.code.localeCompare(second.code)),
    [activeTerm]
  );

  // Offer the tags this term uses, and keep the chosen one so it can be cleared.
  const tagOptions = useMemo(() => {
    const used = new Set<string>(
      activeCourses.flatMap((course) => course.tags)
    );

    const options = COURSE_TAGS.filter((option) => used.has(option));

    return tag === "all" || used.has(tag) ? options : [...options, tag];
  }, [activeCourses, tag]);

  const filteredCourses = useMemo(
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

        if (tag !== "all" && !course.tags.some((option) => option === tag)) {
          return false;
        }

        return course.class.some((session) =>
          matchesTimeSlot(timeSlotFilter, session.start)
        );
      }),
    [activeCourses, dayFilter, searchQuery, tag, timeSlotFilter]
  );

  return {
    filteredCourses,
    filters,
    setters,
    tagFilter: {
      options: tagOptions,
      setValue: (value) => {
        void setTag(value);
      },
      value: tag,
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
