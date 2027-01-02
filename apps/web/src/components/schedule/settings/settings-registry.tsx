import type { ReactNode } from "react";

import { ColorModeSelector } from "@/components/schedule/settings/color-mode-selector";
import { SizeSelector } from "@/components/schedule/settings/size-selector";
import { TimeRangeSelector } from "@/components/schedule/settings/time-range-selector";
import { VisibleDaysSelector } from "@/components/schedule/settings/visible-days-selector";
import { DAYS } from "@/constants/times";

export interface SettingItem {
  id: string;
  label: string;
  keywords: string[];
  render: () => ReactNode;
}

export interface SettingsGroup {
  id: string;
  header: string;
  items: SettingItem[];
}

export function getSettingsRegistry(
  t: (key: string) => string
): SettingsGroup[] {
  return [
    {
      header: "settings.group.appearance",
      id: "appearance",
      items: [
        {
          id: "size",
          keywords: ["size", "scale", "dimension", "width", "height", "layout"],
          label: t("settings.size"),
          render: () => <SizeSelector />,
        },
        {
          id: "color-mode",
          keywords: ["color", "colour", "course", "palette", "theme"],
          label: t("settings.color_mode"),
          render: () => <ColorModeSelector />,
        },
      ],
    },
    {
      header: "settings.group.schedule",
      id: "schedule",
      items: [
        {
          id: "time-range",
          keywords: ["time", "range", "hour", "hours", "schedule", "grid"],
          label: t("settings.time_range"),
          render: () => <TimeRangeSelector />,
        },
        {
          id: "visible-days",
          keywords: [
            "day",
            "days",
            "week",
            "weekday",
            "weekend",
            "hide",
            "show",
            "schedule",
            "grid",
            ...DAYS.map((day) => t(`days_time.${day.toLowerCase()}`)),
          ],
          label: t("settings.visible_days"),
          render: () => <VisibleDaysSelector />,
        },
      ],
    },
  ];
}

export function filterSettings(
  groups: SettingsGroup[],
  query: string
): SettingsGroup[] {
  const normalizedQuery = query.toLowerCase().trim();

  if (normalizedQuery === "") {
    return groups;
  }

  return groups.flatMap((group) => {
    const filteredItems = group.items.filter((item) => {
      const normalizedLabel = item.label.toLowerCase();
      const normalizedKeywords = item.keywords.map((k) => k.toLowerCase());

      return (
        normalizedLabel.includes(normalizedQuery) ||
        normalizedKeywords.some((keyword) => keyword.includes(normalizedQuery))
      );
    });

    if (filteredItems.length === 0) {
      return [];
    }

    return {
      ...group,
      items: filteredItems,
    };
  });
}
