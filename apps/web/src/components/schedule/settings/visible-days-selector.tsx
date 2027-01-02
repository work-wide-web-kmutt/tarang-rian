import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import {
  getSessionColorClasses,
  getTimeSlotPosition,
  hasOverlap,
} from "@/components/schedule/utils";
import { Button } from "@/components/ui/button";
import {
  DAYS,
  DEFAULT_VISIBLE_DAYS,
  getScheduleTimeSlots,
  WEEKDAYS,
} from "@/constants/times";
import type { ScheduleDay } from "@/constants/times";
import { cn } from "@/lib/utils";
import { useCourseColorAssignments } from "@/stores/course-colors";
import {
  useScheduleColorMode,
  useScheduleSettingsActions,
  useScheduleTimeRange,
  useVisibleDays,
} from "@/stores/schedule-settings";
import { useActiveSelectedSessions } from "@/stores/selected";
import type { SelectedClassSession } from "@/stores/selected";

const PRESETS: readonly { days: readonly ScheduleDay[]; label: string }[] = [
  { days: WEEKDAYS, label: "settings.visible_days_weekdays" },
  { days: DEFAULT_VISIBLE_DAYS, label: "settings.visible_days_default" },
  { days: DAYS, label: "settings.visible_days_all" },
];

/** A day's classes drawn to scale, like its row in the timetable. */
function DayTimeline({
  daySessions,
  sessions,
}: {
  daySessions: SelectedClassSession[];
  sessions: SelectedClassSession[];
}) {
  const timeRange = useScheduleTimeRange();
  const colorMode = useScheduleColorMode();
  const courseColors = useCourseColorAssignments();
  const hours = getScheduleTimeSlots(timeRange).length;

  return daySessions.map((session) => {
    const position = getTimeSlotPosition(session.start, session.end, timeRange);

    if (!position) {
      return null;
    }

    const colors = getSessionColorClasses(
      session,
      courseColors,
      colorMode,
      hasOverlap(session, sessions)
    );

    return (
      <span
        className={cn("absolute inset-y-2.5 rounded-sm border", colors.block)}
        key={session.id}
        style={{
          left: `${((position.startCol + position.startOffset) / hours) * 100}%`,
          width: `${(position.span / hours) * 100}%`,
        }}
      />
    );
  });
}

export function VisibleDaysSelector() {
  const { t } = useTranslation();
  const labelId = useId();
  const hintId = useId();
  const visibleDays = useVisibleDays();
  const sessions = useActiveSelectedSessions();
  const { setVisibleDays } = useScheduleSettingsActions();
  const isOnlyOneLeft = visibleDays.length === 1;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="text-muted-foreground" id={labelId}>
          {t("settings.visible_days")}
        </span>
        <span className="font-medium tabular-nums">
          {t("settings.visible_days_count", {
            count: visibleDays.length,
            total: DAYS.length,
          })}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {PRESETS.map(({ days, label }) => {
          const isActive =
            days.length === visibleDays.length &&
            days.every((day) => visibleDays.includes(day));

          return (
            <Button
              aria-pressed={isActive}
              className="h-11 touch-manipulation px-1 sm:h-8"
              key={label}
              onClick={() => {
                setVisibleDays(days);
              }}
              variant={isActive ? "default" : "outline"}
            >
              {t(label)}
            </Button>
          );
        })}
      </div>

      <ToggleGroup
        aria-describedby={hintId}
        aria-labelledby={labelId}
        className="flex flex-col divide-y divide-border border border-border"
        multiple
        onValueChange={setVisibleDays}
        orientation="vertical"
        value={visibleDays}
      >
        {DAYS.map((day) => {
          const daySessions = sessions.filter((session) => session.day === day);
          const count = daySessions.length;
          const isVisible = visibleDays.includes(day);
          const dayName = t(`days_time.${day.toLowerCase()}`);

          return (
            <Toggle
              aria-disabled={isOnlyOneLeft && isVisible}
              aria-label={t("settings.visible_days_day", {
                count,
                day: dayName,
              })}
              className="group/day relative flex h-11 w-full cursor-pointer touch-manipulation items-stretch bg-background text-xs outline-none select-none hover:bg-muted focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed"
              key={day}
              value={day}
            >
              <span className="relative isolate flex w-12 shrink-0 items-center justify-center overflow-hidden border-r border-border bg-muted font-medium text-muted-foreground transition-colors duration-150 group-data-pressed/day:text-primary-foreground motion-reduce:transition-none sm:w-14">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 origin-left scale-x-0 bg-primary transition-transform duration-150 ease-out group-data-pressed/day:scale-x-100 motion-reduce:transition-none"
                />
                {t(`days_short.${day.toLowerCase()}`)}
              </span>
              <span className="relative mx-1 flex-1">
                <span className="absolute inset-0 origin-left scale-x-90 opacity-0 transition-[opacity,scale] duration-150 ease-out group-data-pressed/day:scale-x-100 group-data-pressed/day:opacity-100 motion-reduce:transition-none">
                  <DayTimeline daySessions={daySessions} sessions={sessions} />
                </span>
                <span
                  className={cn(
                    "absolute inset-0 flex items-center whitespace-nowrap transition-opacity duration-150 group-data-pressed/day:opacity-0 motion-reduce:transition-none",
                    count > 0 ? "font-medium" : "text-muted-foreground"
                  )}
                >
                  {count > 0
                    ? t("settings.visible_days_hidden_classes", { count })
                    : t("settings.visible_days_hidden")}
                </span>
              </span>
              <span
                className={cn(
                  "relative flex w-8 shrink-0 items-center justify-center sm:w-10",
                  !isVisible && count > 0
                    ? "bg-primary/20 text-foreground"
                    : "text-muted-foreground"
                )}
              >
                <EyeIcon className="absolute size-4 scale-50 opacity-0 transition-[opacity,scale] duration-150 group-data-pressed/day:scale-100 group-data-pressed/day:opacity-100 motion-reduce:transition-none" />
                <EyeOffIcon className="absolute size-4 transition-[opacity,scale] duration-150 group-data-pressed/day:scale-50 group-data-pressed/day:opacity-0 motion-reduce:transition-none" />
              </span>
            </Toggle>
          );
        })}
      </ToggleGroup>

      <p
        aria-live="polite"
        className="text-xs text-pretty text-muted-foreground"
        id={hintId}
      >
        {isOnlyOneLeft
          ? t("settings.visible_days_minimum")
          : t("settings.visible_days_hint")}
      </p>
    </div>
  );
}
