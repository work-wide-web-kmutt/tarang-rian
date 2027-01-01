import { z } from "zod";

import { COURSE_TAGS } from "@/course/tags";

const TIME_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/u;

const YEAR_REGEX = /^20\d{2}$/u;

const TIME_MESSAGE =
  'Use a 24-hour time from "00:00" to "23:59" in quotes, for example "09:30".';

const YEAR_MESSAGE =
  'Use the academic year in CE (not BE) in quotes, for example "2026" for 2569.';

const SEMESTER_MESSAGE = 'Use "1", "2", or "S" (summer) in quotes.';

const text = z.string({
  error: (issue) =>
    issue.input === undefined
      ? "This field is missing."
      : 'Put the value in double quotes, for example "1".',
});

const time = z
  .string({ error: TIME_MESSAGE })
  .regex(TIME_REGEX, { abort: true, error: TIME_MESSAGE });

const tag = z.enum(COURSE_TAGS, {
  error: (issue) =>
    `Unknown tag "${String(issue.input)}". Use one of: ${COURSE_TAGS.join(", ")}. To add a new tag, add a line to apps/web/src/course/tags.ts.`,
});

const classSession = z
  .strictObject({
    day: z.enum([
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ]),
    end: time,
    group: text,
    instructor: z.array(text).min(1, "At least one instructor is required"),
    start: time,
  })
  .refine((session) => session.end > session.start, {
    error: "The class must end after it starts. Check start and end.",
    path: ["end"],
  });

export const GenElectiveOptionSchema = z.strictObject({
  class: z.array(classSession).min(1, "Add at least one class."),
  code: text,
  content: z.string(),
  name: text,
  semester: z.enum(["1", "2", "S"], { error: SEMESTER_MESSAGE }),
  tags: z
    .array(tag)
    .refine((tags) => new Set(tags).size === tags.length, "List each tag once.")
    .default([]),
  year: z.string({ error: YEAR_MESSAGE }).regex(YEAR_REGEX, YEAR_MESSAGE),
});

export type GenElectiveOption = z.infer<typeof GenElectiveOptionSchema>;

export type Semester = GenElectiveOption["semester"];
