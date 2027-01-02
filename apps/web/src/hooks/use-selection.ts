import { allCourses } from "content-collections";
import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { findSelectedClass } from "@/course/find-course";
import type { GenElectiveOption } from "@/course/schema";
import { useRevealDays } from "@/hooks/use-reveal-days";
import {
  useSelectedGenElectives,
  useSelectedGenElectivesActions,
} from "@/stores/selected";
import type { SelectedClassSession } from "@/stores/selected";

export interface SelectionResult {
  isSelected: boolean;
  selectedSession: SelectedClassSession | undefined;
  label: string;
  toggle: () => void;
}

export function useSelection(
  course: GenElectiveOption,
  cls: GenElectiveOption["class"][number]
): SelectionResult {
  const { t } = useTranslation();
  const selected = useSelectedGenElectives();
  const { add, remove } = useSelectedGenElectivesActions();
  const revealDays = useRevealDays();

  const selectedSession = useMemo(
    () => findSelectedClass(allCourses, selected, course, cls),
    [selected, course, cls]
  );

  const isSelected = selectedSession !== undefined;

  const label = formatLabel(cls, t);

  const toggle = useCallback(() => {
    if (isSelected && selectedSession !== undefined) {
      remove(selectedSession.id);
    } else {
      add(course, cls);
      revealDays([cls.day]);
    }
  }, [isSelected, selectedSession, remove, add, course, cls, revealDays]);

  return {
    isSelected,
    label,
    selectedSession,
    toggle,
  };
}

/** Groups can meet at the same time, so the label names the group too. */
export function formatLabel(
  cls: GenElectiveOption["class"][number],
  t: (key: string) => string
): string {
  return `${t("course.group")} ${cls.group}, ${t(`days_short.${cls.day.toLowerCase()}`)} ${cls.start} - ${cls.end}`;
}
