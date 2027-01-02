import { EyeIcon, EyeOffIcon } from "lucide-react";
import { flushSync } from "react-dom";
import { useTranslation } from "react-i18next";

import { getHiddenDaysWithClasses } from "@/components/schedule/utils";
import { Button } from "@/components/ui/button";
import type { ScheduleDay } from "@/constants/times";
import {
  useScheduleSettingsActions,
  useVisibleDays,
} from "@/stores/schedule-settings";
import type { SelectedClassSession } from "@/stores/selected";

interface HiddenDaysNoticeProps {
  sessions: SelectedClassSession[];
}

export function HiddenDaysNotice({ sessions }: HiddenDaysNoticeProps) {
  const { t } = useTranslation();
  const visibleDays = useVisibleDays();
  const { showDays } = useScheduleSettingsActions();
  const hiddenDays = getHiddenDaysWithClasses(sessions, visibleDays);

  function handleShow(day: ScheduleDay): void {
    flushSync(() => {
      showDays([day]);
    });

    // The pressed button is gone, so move focus to the row it brought back.
    document
      .querySelector<HTMLElement>(`[data-day-row="${day}"] [data-day-label]`)
      ?.focus({ preventScroll: true });
  }

  if (hiddenDays.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={t("schedule.hidden_classes")}
      className="relative flex flex-wrap items-center gap-x-4 gap-y-2 bg-primary/10 px-4 py-3 after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-screen after:-translate-x-1/2 after:border-b-2 after:border-dashed after:border-border"
    >
      <p className="flex items-center gap-2 text-sm font-medium">
        <EyeOffIcon aria-hidden="true" className="size-4 shrink-0" />
        {t("schedule.hidden_classes_count", {
          count: hiddenDays.reduce((total, { count }) => total + count, 0),
        })}
      </p>
      <div className="flex flex-wrap gap-2">
        {hiddenDays.map(({ count, day }) => (
          <Button
            className="h-11 touch-manipulation sm:h-8"
            key={day}
            onClick={() => {
              handleShow(day);
            }}
            variant="outline"
          >
            <EyeIcon />
            {t("schedule.show_day", {
              count,
              day: t(`days_time.${day.toLowerCase()}`),
            })}
          </Button>
        ))}
      </div>
    </section>
  );
}
