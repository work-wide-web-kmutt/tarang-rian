export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type ScheduleDay = (typeof DAYS)[number];

export const WEEKDAYS: readonly ScheduleDay[] = DAYS.slice(0, 5);
export const DEFAULT_VISIBLE_DAYS: readonly ScheduleDay[] = DAYS.slice(0, 6);

export function isScheduleDay(value: unknown): value is ScheduleDay {
  return DAYS.some((day) => day === value);
}

/** Days in week order. Anything without a single valid day gives the default. */
export function normalizeVisibleDays(value: unknown): readonly ScheduleDay[] {
  if (!Array.isArray(value)) {
    return DEFAULT_VISIBLE_DAYS;
  }

  const days = DAYS.filter((day) => value.includes(day));

  return days.length > 0 ? days : DEFAULT_VISIBLE_DAYS;
}

export interface ScheduleTimeRange {
  // inclusive, 0–23
  startHour: number;
  // exclusive, 1–24
  endHour: number;
}

export const DEFAULT_SCHEDULE_TIME_RANGE: ScheduleTimeRange = {
  endHour: 19,
  startHour: 8,
};

export const SCHEDULE_TIME_RANGE_LIMITS = {
  maxHour: 24,
  minDurationHours: 1,
  minHour: 0,
} as const;

export function normalizeScheduleTimeRange(value: unknown): ScheduleTimeRange {
  if (value === null || typeof value !== "object") {
    return DEFAULT_SCHEDULE_TIME_RANGE;
  }

  // SAFETY: value is a non-null object, and every field is validated below.
  const range = value as Partial<ScheduleTimeRange>;
  const { startHour, endHour } = range;

  const isValid =
    typeof startHour === "number" &&
    typeof endHour === "number" &&
    Number.isInteger(startHour) &&
    Number.isInteger(endHour) &&
    startHour >= SCHEDULE_TIME_RANGE_LIMITS.minHour &&
    startHour < SCHEDULE_TIME_RANGE_LIMITS.maxHour &&
    endHour > SCHEDULE_TIME_RANGE_LIMITS.minHour &&
    endHour <= SCHEDULE_TIME_RANGE_LIMITS.maxHour &&
    endHour - startHour >= SCHEDULE_TIME_RANGE_LIMITS.minDurationHours;

  return isValid ? { endHour, startHour } : DEFAULT_SCHEDULE_TIME_RANGE;
}

export function formatScheduleHour(hour: number): string {
  return `${hour.toString().padStart(2, "0")}:00`;
}

export function getScheduleTimeSlots(range: ScheduleTimeRange): string[] {
  const normalizedRange = normalizeScheduleTimeRange(range);

  return Array.from(
    { length: normalizedRange.endHour - normalizedRange.startHour },
    (_, index) => formatScheduleHour(normalizedRange.startHour + index)
  );
}

export function getFullDayTimeSlots(): string[] {
  return Array.from({ length: 49 }, (_, slotIndex) => {
    const totalMinutes = slotIndex * 30;
    const hour = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${hour.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
  });
}
