import { describe, expect, it } from "vite-plus/test";

import { getSessionColorClasses } from "@/components/schedule/utils";
import { COURSE_COLORS } from "@/constants/schedule";
import type { SelectedClassSession } from "@/stores/selected";

function session(courseCode: string, id = courseCode): SelectedClassSession {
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
    year: "2025",
  };
}

describe(getSessionColorClasses, () => {
  const first = session("GEN101", "a");
  const second = session("GEN102", "b");
  const sessions = [first, second, session("GEN101", "c")];

  it("gives every block of a course the same color, in order of first appearance", () => {
    const [firstColors, secondColors, thirdColors] = sessions.map((current) =>
      getSessionColorClasses(current, sessions, "course", false)
    );

    expect(firstColors?.block).toContain(COURSE_COLORS[0]);
    expect(secondColors?.block).toContain(COURSE_COLORS[1]);
    expect(thirdColors).toStrictEqual(firstColors);
  });

  it("wraps around the palette when there are more courses than colors", () => {
    const many = Array.from({ length: COURSE_COLORS.length + 1 }, (_, i) =>
      session(`C${i}`)
    );

    const last = many.at(-1);

    if (last === undefined) {
      throw new Error("expected a session");
    }

    expect(getSessionColorClasses(last, many, "course", false).block).toContain(
      COURSE_COLORS[0]
    );
  });

  it("keeps the course color but marks overlaps in course mode", () => {
    const result = getSessionColorClasses(second, sessions, "course", true);

    expect(result.block).toContain(COURSE_COLORS[1]);
    expect(result.block).toContain("ring-destructive");
  });

  it("uses the theme colors in single mode", () => {
    expect(
      getSessionColorClasses(first, sessions, "single", false)
    ).toStrictEqual({
      block: "border-primary bg-primary",
      text: "text-primary-foreground",
    });
    expect(getSessionColorClasses(first, sessions, "single", true).block).toBe(
      "border-destructive bg-destructive/40"
    );
  });
});
