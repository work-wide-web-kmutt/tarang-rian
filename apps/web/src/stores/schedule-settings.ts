import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { SCHEDULE_COLOR_MODES, SCHEDULE_SIZE } from "@/constants/schedule";
import {
  DAYS,
  DEFAULT_SCHEDULE_TIME_RANGE,
  DEFAULT_VISIBLE_DAYS,
  normalizeScheduleTimeRange,
  normalizeVisibleDays,
} from "@/constants/times";
import type { ScheduleDay, ScheduleTimeRange } from "@/constants/times";

export type ScheduleSize = keyof typeof SCHEDULE_SIZE;

export type ScheduleColorMode = (typeof SCHEDULE_COLOR_MODES)[number];

export function isScheduleColorMode(
  value: unknown
): value is ScheduleColorMode {
  return SCHEDULE_COLOR_MODES.some((mode) => mode === value);
}

interface ScheduleSettingsState {
  size: ScheduleSize;
  colorMode: ScheduleColorMode;
  timeRange: ScheduleTimeRange;
  visibleDays: readonly ScheduleDay[];
  actions: {
    setSize: (size: ScheduleSize) => void;
    setColorMode: (colorMode: ScheduleColorMode) => void;
    setTimeRange: (range: ScheduleTimeRange) => void;
    /** Ignores an empty list, so at least one day always stays on. */
    setVisibleDays: (days: readonly ScheduleDay[]) => void;
    hideDays: (days: readonly ScheduleDay[]) => void;
    /** Returns the days that were hidden until now. */
    showDays: (days: readonly ScheduleDay[]) => ScheduleDay[];
  };
}

export type PersistedScheduleSettings = Pick<
  ScheduleSettingsState,
  "size" | "colorMode" | "timeRange" | "visibleDays"
>;

export function migrateScheduleSettings(
  persistedState: unknown
): PersistedScheduleSettings {
  // SAFETY: the state is a non-null object, and every field is validated below.
  const persisted =
    persistedState !== null && typeof persistedState === "object"
      ? (persistedState as Partial<PersistedScheduleSettings>)
      : {};

  const size =
    typeof persisted.size === "string" && persisted.size in SCHEDULE_SIZE
      ? persisted.size
      : "md";

  return {
    colorMode: isScheduleColorMode(persisted.colorMode)
      ? persisted.colorMode
      : "course",
    size,
    timeRange: normalizeScheduleTimeRange(persisted.timeRange),
    visibleDays: normalizeVisibleDays(persisted.visibleDays),
  };
}

const useScheduleSettingsStore = create<ScheduleSettingsState>()(
  persist(
    (set, get) => ({
      actions: {
        hideDays: (days) => {
          const { actions, visibleDays } = get();
          actions.setVisibleDays(
            visibleDays.filter((day) => !days.includes(day))
          );
        },
        setColorMode: (colorMode: ScheduleColorMode) => {
          set({ colorMode });
        },
        setSize: (size: ScheduleSize) => {
          set({ size });
        },
        setTimeRange: (range: ScheduleTimeRange) => {
          set({ timeRange: normalizeScheduleTimeRange(range) });
        },
        setVisibleDays: (days) => {
          if (days.length > 0) {
            set({ visibleDays: normalizeVisibleDays(days) });
          }
        },
        showDays: (days) => {
          const { actions, visibleDays } = get();

          const hidden = new Set(
            days.filter((day) => !visibleDays.includes(day))
          );

          const added = DAYS.filter((day) => hidden.has(day));

          if (added.length > 0) {
            actions.setVisibleDays([...visibleDays, ...added]);
          }

          return added;
        },
      },
      colorMode: "course",
      size: "md",
      timeRange: DEFAULT_SCHEDULE_TIME_RANGE,
      visibleDays: DEFAULT_VISIBLE_DAYS,
    }),
    {
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...migrateScheduleSettings(persistedState),
      }),
      migrate: migrateScheduleSettings,
      name: "schedule-settings-storage",
      partialize: (state): PersistedScheduleSettings => ({
        colorMode: state.colorMode,
        size: state.size,
        timeRange: state.timeRange,
        visibleDays: state.visibleDays,
      }),
      storage: createJSONStorage(() => localStorage),
      version: 2,
    }
  )
);

export function useScheduleSize(): ScheduleSize {
  return useScheduleSettingsStore((state) => state.size);
}

export function useScheduleColorMode(): ScheduleColorMode {
  return useScheduleSettingsStore((state) => state.colorMode);
}

export function useScheduleTimeRange(): ScheduleTimeRange {
  return useScheduleSettingsStore((state) => state.timeRange);
}

export function useVisibleDays(): readonly ScheduleDay[] {
  return useScheduleSettingsStore((state) => state.visibleDays);
}

export function useScheduleSettingsActions(): ScheduleSettingsState["actions"] {
  return useScheduleSettingsStore((state) => state.actions);
}

export function getScheduleSettings(): ScheduleSettingsState {
  return useScheduleSettingsStore.getState();
}
