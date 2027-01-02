import { useTranslation } from "react-i18next";

import {
  getClassesForCell,
  getClassKey,
  getSessionColorClasses,
  getTimeSlotPosition,
  hasOverlap,
  isFirstCol,
} from "@/components/schedule/utils";
import { SCHEDULE_SIZE } from "@/constants/schedule";
import { getScheduleTimeSlots } from "@/constants/times";
import type { ScheduleDay, ScheduleTimeRange } from "@/constants/times";
import type { AcademicTerm } from "@/course/academic-term";
import { cn } from "@/lib/utils";
import { useCourseColorAssignments } from "@/stores/course-colors";
import {
  useScheduleColorMode,
  useScheduleSize,
} from "@/stores/schedule-settings";
import type { SelectedClassSession } from "@/stores/selected";

interface SchedulePreviewProps {
  sessions: SelectedClassSession[];
  term: AcademicTerm;
  darkMode: boolean;
  shorthand: boolean;
  timeRange: ScheduleTimeRange;
  visibleDays: readonly ScheduleDay[];
}

export function SchedulePreview({
  sessions,
  term,
  darkMode,
  shorthand,
  timeRange,
  visibleDays,
}: SchedulePreviewProps) {
  const { t } = useTranslation();
  const size = useScheduleSize();
  const colorMode = useScheduleColorMode();
  const courseColors = useCourseColorAssignments();

  const { cellSize, dayColumnWidth, rowHeight, textClass, subTextClass } =
    SCHEDULE_SIZE[size];

  const timeSlots = getScheduleTimeSlots(timeRange);

  // Calculate scaled dimensions
  const scaledCellSize = cellSize;
  const scaledDayColumnWidth = dayColumnWidth;
  const scaledRowHeight = rowHeight;

  // Base classes
  const containerClass = cn(
    "flex flex-col transition-colors duration-200",
    darkMode ? "dark text-foreground" : "text-slate-950"
  );

  const borderClass = darkMode ? "border-border" : "border-slate-200";
  const mutedBgClass = darkMode ? "bg-muted" : "bg-slate-100";
  const mutedTextClass = darkMode ? "text-muted-foreground" : "text-slate-500";
  const gridLineClass = darkMode ? "border-border" : "border-slate-200";

  return (
    <div className={cn(containerClass, "w-fit")}>
      <div
        className={cn(
          "border border-b-0 p-2 text-sm font-medium",
          borderClass,
          mutedBgClass
        )}
      >
        {t("academic.year")} {term.year}, {t("academic.semester")}{" "}
        {term.semester}
      </div>
      <div
        className={cn("grid border", borderClass)}
        style={{
          gridTemplateColumns: `${scaledDayColumnWidth}px repeat(${timeSlots.length}, ${scaledCellSize}px)`,
        }}
      >
        <div
          className={cn(
            "flex items-center justify-center border-r p-2 text-center text-xs font-medium",
            borderClass,
            mutedBgClass,
            mutedTextClass
          )}
        >
          {t("days_time.day")}
        </div>
        {timeSlots.map((time) => (
          <div
            className={cn(
              "flex items-center justify-center border-r p-2 text-center text-xs font-medium last:border-r-0",
              borderClass,
              mutedBgClass,
              mutedTextClass
            )}
            key={time}
          >
            {time}
          </div>
        ))}

        {visibleDays.map((day) => (
          <>
            <div
              className={cn(
                "flex items-center justify-center border-t border-r p-2 text-center text-xs font-medium",
                borderClass,
                mutedBgClass,
                mutedTextClass
              )}
              key={`${day}-label`}
            >
              {shorthand
                ? t(`days_short.${day.toLowerCase()}`)
                : t(`days_time.${day.toLowerCase()}`)}
            </div>

            {timeSlots.map((_time, timeColIndex) => {
              const cellClasses = getClassesForCell(
                day,
                timeColIndex,
                sessions,
                timeRange
              );

              const firstColClasses = cellClasses.filter((session) =>
                isFirstCol(session, timeColIndex, timeRange)
              );

              return (
                <div
                  className={cn(
                    "relative border-t border-r p-0 last:border-r-0",
                    gridLineClass,
                    !darkMode && "bg-white",
                    darkMode && "bg-background"
                  )}
                  key={`${day}-${_time}`}
                  style={{ height: `${scaledRowHeight}px` }}
                >
                  {firstColClasses.map((session) => {
                    const classKey = getClassKey(session);

                    const position = getTimeSlotPosition(
                      session.start,
                      session.end,
                      timeRange
                    );

                    if (!position) {
                      return null;
                    }

                    const { startOffset, span } = position;

                    const isOverlapping = hasOverlap(session, sessions);

                    const { block: blockBg, text: blockText } =
                      getSessionColorClasses(
                        session,
                        courseColors,
                        colorMode,
                        isOverlapping
                      );

                    return (
                      <div
                        className={cn(
                          "absolute inset-y-0 z-10 m-0.5 overflow-hidden rounded border p-1.5",
                          textClass,
                          blockBg,
                          // WebKit drops inset rings from exported images.
                          isOverlapping &&
                            colorMode === "course" &&
                            "ring-0 outline-2 -outline-offset-3 outline-destructive"
                        )}
                        key={classKey}
                        style={{
                          left: `${startOffset * 100}%`,
                          width: `calc(${span * 100}% - 0.25rem)`,
                        }}
                      >
                        <div className={cn(blockText)}>
                          <p className="truncate">{session.courseCode}</p>
                          <p className="truncate font-bold">
                            {session.courseName}
                          </p>
                        </div>
                        <div
                          className={cn(
                            "truncate opacity-80",
                            subTextClass,
                            blockText
                          )}
                        >
                          {session.start} - {session.end}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </>
        ))}
      </div>
    </div>
  );
}
