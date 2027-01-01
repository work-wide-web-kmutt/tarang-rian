import { describe, expect, it } from "vite-plus/test";

import { COURSE_COLORS } from "@/constants/schedule";
import {
  assignCourseColors,
  getCourseColorIndex,
  parseCourseColorAssignments,
} from "@/stores/course-colors";
import type { SelectedClassSession } from "@/stores/selected";

function session(
  courseCode: string,
  year = "2025",
  id = courseCode
): SelectedClassSession {
  return {
    courseCode,
    courseName: "Course",
    day: "Monday",
    end: "10:00",
    group: "1",
    id,
    instructor: ["Teacher"],
    semester: "2",
    start: "09:00",
    type: "fixed",
    year,
  };
}

describe(assignCourseColors, () => {
  it("assigns colors in order, one per course", () => {
    expect(
      assignCourseColors({}, [
        session("A", "2025", "1"),
        session("B"),
        session("A", "2025", "2"),
      ])
    ).toStrictEqual({ "2025-2": { "A|Course": 0, "B|Course": 1 } });
  });

  it("keeps the other colors when a course is removed, then reuses the free one", () => {
    const before = assignCourseColors({}, [
      session("A"),
      session("B"),
      session("C"),
    ]);

    const removed = assignCourseColors(before, [session("B"), session("C")]);

    expect(removed).toStrictEqual({
      "2025-2": { "B|Course": 1, "C|Course": 2 },
    });
    expect(
      assignCourseColors(removed, [session("B"), session("C"), session("D")])
    ).toStrictEqual({
      "2025-2": { "B|Course": 1, "C|Course": 2, "D|Course": 0 },
    });
  });

  it("starts each term from the first color", () => {
    expect(
      assignCourseColors({}, [session("A"), session("B", "2026")])
    ).toStrictEqual({
      "2025-2": { "A|Course": 0 },
      "2026-2": { "B|Course": 0 },
    });
  });

  it("repeats the palette when there are more courses than colors", () => {
    const sessions = Array.from({ length: COURSE_COLORS.length + 1 }, (_, i) =>
      session(`C${i}`)
    );

    const colors = assignCourseColors({}, sessions);

    expect(
      sessions.map((current) => getCourseColorIndex(colors, current))
    ).toStrictEqual([...COURSE_COLORS.keys(), 0]);
  });

  it.each([
    null,
    "broken",
    { "2025-2": null },
    { "2025-2": { A: 99 } },
    { "2025-2": { A: "1" } },
  ])("replaces malformed stored colors: %j", (stored) => {
    expect(
      assignCourseColors(parseCourseColorAssignments(stored), [session("A")])
    ).toStrictEqual({ "2025-2": { "A|Course": 0 } });
  });

  it("handles course codes that match object property names", () => {
    const sessions = [session("A"), session("constructor")];
    const colors = assignCourseColors({}, sessions);

    expect(
      sessions.map((current) => getCourseColorIndex(colors, current))
    ).toStrictEqual([0, 1]);
  });

  it("gives courses that share a code their own colors", () => {
    const sessions = [
      { ...session("CPE494"), courseName: "AI Engineering" },
      { ...session("CPE494"), courseName: "ERP Systems" },
    ];

    const colors = assignCourseColors({}, sessions);

    expect(
      sessions.map((current) => getCourseColorIndex(colors, current))
    ).toStrictEqual([0, 1]);
  });

  it("keeps colors saved under the course code alone", () => {
    const sessions = [session("A"), session("B"), session("C")];

    const colors = assignCourseColors(
      parseCourseColorAssignments({ "2025-2": { A: 4, B: 2 } }),
      sessions
    );

    expect(
      sessions.map((current) => getCourseColorIndex(colors, current))
    ).toStrictEqual([4, 2, 0]);
  });
});
