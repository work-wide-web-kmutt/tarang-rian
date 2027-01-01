import { describe, expect, it } from "vite-plus/test";

import type { AcademicTerm } from "@/course/academic-term";
import {
  createDuplicateSession,
  importSessionsForTerm,
  migrateSelectedStorageValue,
  normalizeSelectedSession,
} from "@/stores/selected";
import type { SelectedClassSession } from "@/stores/selected";

const term2025: AcademicTerm = { semester: "2", year: "2025" };
const term2026: AcademicTerm = { semester: "1", year: "2026" };

function session(
  overrides: Partial<SelectedClassSession> = {}
): SelectedClassSession {
  return {
    courseCode: "GEN101",
    courseName: "Course",
    day: "Monday",
    end: "10:00",
    group: "1",
    id: "session-1",
    instructor: ["Teacher"],
    semester: term2025.semester,
    start: "09:00",
    type: "fixed",
    year: term2025.year,
    ...overrides,
  };
}

describe("selected schedule migration and term isolation", () => {
  it("normalizes legacy rows and drops malformed schedule data", () => {
    const normalized = normalizeSelectedSession(
      {
        courseCode: "GEN101",
        day: "Monday",
        end: "10:00",
        instructor: "Teacher",
        start: "09:00",
      },
      term2026
    );

    expect(normalized).toMatchObject({
      courseCode: "GEN101",
      instructor: ["Teacher"],
      semester: "1",
      year: "2026",
    });
    expect(
      normalizeSelectedSession(
        { day: "Monday", end: "10:00", start: "bad" },
        term2026
      )
    ).toBeNull();
  });

  it("migrates raw-array and pre-persist formats", () => {
    const raw = migrateSelectedStorageValue([
      { courseCode: "GEN101", day: "Monday", end: "10:00", start: "09:00" },
    ]);

    expect(raw).not.toBeNull();

    if (raw === null) {
      throw new Error("Expected migrated storage value");
    }

    expect(JSON.parse(raw)).toMatchObject({
      state: { selected: [{ courseCode: "GEN101" }] },
      version: 0,
    });

    const prePersist = migrateSelectedStorageValue({ selected: [] });

    if (prePersist === null) {
      throw new Error("Expected migrated storage value");
    }

    expect(JSON.parse(prePersist)).toStrictEqual({
      state: { selected: [] },
      version: 0,
    });
  });

  it("keeps identical classes separate by term and deduplicates within term", () => {
    const archived = session({
      id: "archived",
      semester: term2026.semester,
      year: term2026.year,
    });

    const imported = { ...session(), id: "incoming" };
    const existing = [session(), archived];

    const merged = importSessionsForTerm(
      existing,
      term2025,
      [imported],
      "merge"
    );

    expect(merged).toHaveLength(2);

    const secondTerm = importSessionsForTerm(
      existing,
      term2026,
      [imported],
      "merge"
    );

    expect(secondTerm).toHaveLength(2);
    expect(
      secondTerm.filter((item) => item.year === term2026.year)
    ).toHaveLength(1);
  });

  it("keeps classes at the same time from courses that share a code", () => {
    const imported = [
      session({ courseCode: "CPE494", courseName: "AI Engineering" }),
      session({ courseCode: "CPE494", courseName: "ERP Systems" }),
    ];

    const merged = importSessionsForTerm([], term2025, imported, "merge");

    expect(merged.map((item) => item.courseName)).toStrictEqual([
      "AI Engineering",
      "ERP Systems",
    ]);
    expect(
      importSessionsForTerm(merged, term2025, imported, "merge")
    ).toHaveLength(2);
  });

  it("replace changes only active term", () => {
    const existing = [
      session(),
      session({
        id: "other",
        semester: term2026.semester,
        year: term2026.year,
      }),
    ];

    const replacement = importSessionsForTerm(
      existing,
      term2025,
      [session({ courseCode: "GEN202" })],
      "replace"
    );

    expect(replacement).toHaveLength(2);
    expect(replacement.find((item) => item.year === term2026.year)?.id).toBe(
      "other"
    );
    expect(
      replacement.find((item) => item.year === term2025.year)?.courseCode
    ).toBe("GEN202");
  });
});

describe(createDuplicateSession, () => {
  it("copies a session to another day at the same time as a movable block", () => {
    const copy = createDuplicateSession(session(), "Wednesday");

    expect(copy).toMatchObject({
      courseCode: "GEN101",
      day: "Wednesday",
      end: "10:00",
      start: "09:00",
      type: "custom",
    });
    expect(copy?.id).not.toBe("session-1");
  });

  it("places a same-day copy right after the original", () => {
    expect(
      createDuplicateSession(
        session({ end: "12:30", start: "09:30" }),
        "Monday"
      )
    ).toMatchObject({ day: "Monday", end: "15:30", start: "12:30" });
  });

  it("places a same-day copy before the original when after would pass midnight", () => {
    expect(
      createDuplicateSession(
        session({ end: "23:00", start: "21:00" }),
        "Monday"
      )
    ).toMatchObject({ end: "21:00", start: "19:00" });
  });

  it("places a same-day copy inside the visible range when it fits there", () => {
    expect(
      createDuplicateSession(
        session({ end: "19:00", start: "16:00" }),
        "Monday",
        { endHour: 19, startHour: 8 }
      )
    ).toMatchObject({ end: "16:00", start: "13:00" });
  });
});
