import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import type { ScheduleDay } from "@/constants/times";
import { useScheduleSettingsActions } from "@/stores/schedule-settings";

/**
 * Call with the days a class was just placed on. Hidden ones are shown again,
 * so the class is never placed out of sight, and a toast offers to undo it.
 */
export function useRevealDays(): (days: readonly ScheduleDay[]) => void {
  const { t } = useTranslation();
  const { hideDays, showDays } = useScheduleSettingsActions();

  return useCallback(
    (days) => {
      const revealed = showDays(days);

      if (revealed.length === 0) {
        return;
      }

      const names = revealed.map((day) => t(`days_time.${day.toLowerCase()}`));

      toast.info(t("schedule.days_revealed", { days: names.join(", ") }), {
        action: {
          label: t("schedule.hide_again"),
          onClick: () => {
            hideDays(revealed);
          },
        },
        description: t("schedule.days_revealed_reason"),
      });
    },
    [hideDays, showDays, t]
  );
}
