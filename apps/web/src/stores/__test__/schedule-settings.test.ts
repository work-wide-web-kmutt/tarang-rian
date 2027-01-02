import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

const STORAGE_KEY = "schedule-settings-storage";

const MONDAY_TO_SATURDAY = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

async function openApp(state?: unknown, version = 2) {
  const entries = new Map<string, string>();

  if (state !== undefined) {
    entries.set(STORAGE_KEY, JSON.stringify({ state, version }));
  }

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

  const { getScheduleSettings } = await import("@/stores/schedule-settings");

  return {
    readSaved: () => entries.get(STORAGE_KEY) ?? "",
    settings: getScheduleSettings,
  };
}

describe("visible days", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows Monday to Saturday to a new visitor", async () => {
    const { settings } = await openApp();

    expect(settings().visibleDays).toStrictEqual(MONDAY_TO_SATURDAY);
  });

  it("keeps settings saved before days could be chosen", async () => {
    const { settings } = await openApp(
      {
        colorMode: "single",
        size: "lg",
        timeRange: { endHour: 21, startHour: 7 },
      },
      1
    );

    expect(settings()).toMatchObject({
      colorMode: "single",
      size: "lg",
      timeRange: { endHour: 21, startHour: 7 },
      visibleDays: MONDAY_TO_SATURDAY,
    });
  });

  it("restores the saved days", async () => {
    const { settings } = await openApp({ visibleDays: ["Sunday", "Tuesday"] });

    expect(settings().visibleDays).toStrictEqual(["Tuesday", "Sunday"]);
  });

  it.each([[[]], [["Funday"]], ["Monday"], [null]])(
    "falls back to the default when the saved days are %j",
    async (visibleDays) => {
      const { settings } = await openApp({ visibleDays });

      expect(settings().visibleDays).toStrictEqual(MONDAY_TO_SATURDAY);
    }
  );

  it("saves the chosen days in week order", async () => {
    const { readSaved, settings } = await openApp();

    settings().actions.setVisibleDays(["Sunday", "Monday"]);

    expect(JSON.parse(readSaved())).toMatchObject({
      state: { visibleDays: ["Monday", "Sunday"] },
      version: 2,
    });
  });

  it("never hides the last day", async () => {
    const { settings } = await openApp({ visibleDays: ["Friday"] });

    settings().actions.setVisibleDays([]);
    settings().actions.hideDays(["Friday"]);

    expect(settings().visibleDays).toStrictEqual(["Friday"]);
  });

  it("shows hidden days again and reports only those", async () => {
    const { settings } = await openApp({ visibleDays: ["Monday", "Friday"] });

    expect(
      settings().actions.showDays(["Sunday", "Friday", "Saturday", "Sunday"])
    ).toStrictEqual(["Saturday", "Sunday"]);
    expect(settings().visibleDays).toStrictEqual([
      "Monday",
      "Friday",
      "Saturday",
      "Sunday",
    ]);
  });
});
