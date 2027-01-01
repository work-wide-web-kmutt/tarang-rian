/**
 * Tags a course may use. To add one, put it on its own line here. Students see
 * it exactly as written.
 */
export const COURSE_TAGS = ["GenEd", "Language"] as const;

export type CourseTag = (typeof COURSE_TAGS)[number];
