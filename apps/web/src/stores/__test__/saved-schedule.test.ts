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

  const { getSelectedGenElectives } = await import("@/stores/selected");
  const { getAcademicContext } = await import("@/stores/academic-context");

  return {
    activeTerm: getAcademicContext().activeTerm,
    selected: getSelectedGenElectives(),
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
});
