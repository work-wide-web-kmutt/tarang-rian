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
  const courseColors = { "2025-2": { GEN101: 0, GEN102: 4 } };

  it("gives every block of a course its assigned color", () => {
    const [first, second, third] = [
      session("GEN101", "a"),
      session("GEN102", "b"),
      session("GEN101", "c"),
    ].map((current) =>
      getSessionColorClasses(current, courseColors, "course", false)
    );

    expect(first?.block).toContain(COURSE_COLORS[0]);
    expect(second?.block).toContain(COURSE_COLORS[4]);
    expect(third).toStrictEqual(first);
  });

  it("keeps the course color but marks overlaps in course mode", () => {
    const result = getSessionColorClasses(
      session("GEN102"),
      courseColors,
      "course",
      true
    );

    expect(result.block).toContain(COURSE_COLORS[4]);
    expect(result.block).toContain("ring-destructive");
  });

  it("uses the theme colors in single mode", () => {
    expect(
      getSessionColorClasses(session("GEN101"), courseColors, "single", false)
    ).toStrictEqual({
      block: "border-primary bg-primary",
      text: "text-primary-foreground",
    });
    expect(
      getSessionColorClasses(session("GEN101"), courseColors, "single", true)
        .block
    ).toBe("border-destructive bg-destructive/40");
  });
});
