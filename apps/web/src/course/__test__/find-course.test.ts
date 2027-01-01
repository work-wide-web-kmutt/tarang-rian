import { describe, expect, it } from "vite-plus/test";

import { findSelectedClass, findSessionCourse } from "@/course/find-course";
import type { SelectedClassSession } from "@/stores/selected";

const term = { semester: "2", year: "2026" } as const;

const aiEngineering = { ...term, code: "CPE494", name: "AI Engineering" };
const erpSystems = { ...term, code: "CPE494", name: "ERP Systems" };
const graphics = { ...term, code: "CPE381", name: "Computer Graphics" };

const courses = [
  { ...graphics, semester: "1" } as const,
  aiEngineering,
  erpSystems,
  graphics,
];

const cls = {
  day: "Tuesday",
  end: "16:30",
  group: "Regular",
  instructor: ["Teacher"],
  start: "13:30",
} as const;

function saved(courseCode: string, courseName: string): SelectedClassSession {
  return {
    ...cls,
    ...term,
    courseCode,
    courseName,
    id: courseName,
    instructor: ["Teacher"],
    type: "fixed",
  };
}

describe(findSessionCourse, () => {
  it("tells courses that share a code apart by name", () => {
    expect(findSessionCourse(courses, saved("CPE494", "ERP Systems"))).toBe(
      erpSystems
    );
    expect(findSessionCourse(courses, saved("CPE494", "AI Engineering"))).toBe(
      aiEngineering
    );
  });

  it("finds nothing rather than the wrong course when no name matches", () => {
    expect(
      findSessionCourse(courses, saved("CPE494", "Old name"))
    ).toBeUndefined();
  });

  it("finds the course that completes a cut-off name", () => {
    expect(findSessionCourse(courses, saved("CPE494", "ERP …"))).toBe(
      erpSystems
    );
    expect(
      findSessionCourse(courses, saved("CPE494", "Robotics and …"))
    ).toBeUndefined();
  });

  it("finds a renamed course by a code used once in the term", () => {
    expect(findSessionCourse(courses, saved("CPE381", "Old name"))).toBe(
      graphics
    );
  });
});

describe(findSelectedClass, () => {
  const selected = [
    saved("CPE494", "ERP Systems"),
    saved("CPE381", "Old name"),
  ];

  const instructorClass = { ...cls, instructor: ["Teacher"] };

  it("selects only the course that was added, not its code's other courses", () => {
    expect(
      findSelectedClass(courses, selected, erpSystems, instructorClass)?.id
    ).toBe("ERP Systems");
    expect(
      findSelectedClass(courses, selected, aiEngineering, instructorClass)
    ).toBeUndefined();
  });

  it("still selects a class saved under a cut-off name", () => {
    const cutOff = [saved("CPE494", "ERP …")];

    expect(
      findSelectedClass(courses, cutOff, erpSystems, instructorClass)?.id
    ).toBe("ERP …");
    expect(
      findSelectedClass(courses, cutOff, aiEngineering, instructorClass)
    ).toBeUndefined();
  });

  it("still selects a class saved before its course was renamed", () => {
    expect(
      findSelectedClass(courses, selected, graphics, instructorClass)?.id
    ).toBe("Old name");
  });
});
