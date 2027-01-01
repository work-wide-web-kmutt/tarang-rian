import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

// Saved by the app while GEN353 was still in the 2025/2 catalog.
const removedCourseSession = {
  courseCode: "GEN353",
  courseName: "GEN353 จิตวิทยาการจัดการ",
  day: "Tuesday",
  end: "16:30",
  group: "1",
  id: "session-1",
  instructor: ["Bencharatana Jongjumruspun"],
  semester: "2",
  start: "13:30",
  type: "fixed",
  year: "2025",
};

const savedSchedule = JSON.stringify({
  state: { selected: [removedCourseSession] },
  version: 1,
});

function savedTerm(year: string, semester: string): string {
  return JSON.stringify({
    state: { activeTerm: { semester, year } },
    version: 1,
  });
}

const renamedCourses = [
  {
    code: "CPE393",
    newName: "Special Topic III: Hardware Systems",
    oldName: "Special Topic III: Hardware Systems and …",
  },
  {
    code: "CPE494",
    newName: "Special Topic IV: System Virtualization and Platform Engineering",
    oldName: "Special Topic IV: System Virtualization and …",
  },
  {
    code: "CPE494",
    newName: "Special Topic IV: Problem-Based Learning and Career Development",
    oldName: "Special Topic IV: Problem-Based Learning and …",
  },
];

async function openApp(saved: Record<string, string>) {
  const entries = new Map(Object.entries(saved));

  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    removeItem: (key: string) => {
      entries.delete(key);
    },
    setItem: (key: string, value: string) => {
      entries.set(key, value);
    },
  };

  vi.stubGlobal("localStorage", storage);
  vi.stubGlobal("window", { localStorage: storage });

  const { getSelectedSessions } = await import("@/stores/selected");
  const { getAcademicContext } = await import("@/stores/academic-context");

  return {
    activeTerm: getAcademicContext().activeTerm,
    selected: getSelectedSessions(),
  };
}

describe("opening the app with saved data", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers({ now: new Date("2027-01-01T00:00:00+07:00") });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("restores a class whose course no longer exists, on its own term", async () => {
    await expect(
      openApp({ "selected-gen-electives-storage": savedSchedule })
    ).resolves.toStrictEqual({
      activeTerm: { semester: "2", year: "2025" },
      selected: [removedCourseSession],
    });
  });

  it("keeps the saved term over the schedule's term", async () => {
    const { activeTerm } = await openApp({
      "academic-context-storage": savedTerm("2026", "1"),
      "selected-gen-electives-storage": savedSchedule,
    });

    expect(activeTerm).toStrictEqual({ semester: "1", year: "2026" });
  });

  it("starts a new visitor on today's term", async () => {
    await expect(openApp({})).resolves.toStrictEqual({
      activeTerm: { semester: "2", year: "2026" },
      selected: [],
    });
  });

  it.each(renamedCourses)(
    "renames a class saved as $oldName and keeps its color",
    async ({ code, newName, oldName }) => {
      const savedClass = {
        ...removedCourseSession,
        courseCode: code,
        courseName: oldName,
        year: "2026",
      };

      const { selected } = await openApp({
        "course-colors-storage": JSON.stringify({
          state: { assignments: { "2026-2": { [`${code}|${oldName}`]: 4 } } },
          version: 1,
        }),
        "selected-gen-electives-storage": JSON.stringify({
          state: { selected: [savedClass] },
          version: 1,
        }),
      });

      await import("@/stores/course-colors");

      expect(selected).toStrictEqual([{ ...savedClass, courseName: newName }]);
      expect(
        JSON.parse(localStorage.getItem("course-colors-storage") ?? "")
      ).toMatchObject({
        state: { assignments: { "2026-2": { [`${code}|${newName}`]: 4 } } },
      });
    }
  );
});
