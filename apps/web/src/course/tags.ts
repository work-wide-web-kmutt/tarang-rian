/**
 * Tags a course may use. To add one, put it on its own line here. Students see
 * it exactly as written.
 */
export const COURSE_TAGS = [
  "GenEd",
  "Language",
  "cpe-elective-2026-2",
] as const;

export type CourseTag = (typeof COURSE_TAGS)[number];
