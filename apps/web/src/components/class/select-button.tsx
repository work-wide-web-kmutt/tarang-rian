import { CheckCircleIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import type { GenElectiveOption } from "@/course/schema";
import { useSelection } from "@/hooks/use-selection";

interface SelectButtonProps {
  course: GenElectiveOption;
  cls: GenElectiveOption["class"][number];
  showSelectPrefix?: boolean;
  selectLabel?: string;
  deselectLabel?: string;
}

export function SelectButton({
  course,
  cls,
  showSelectPrefix = true,
  selectLabel,
  deselectLabel,
}: SelectButtonProps) {
  const { t } = useTranslation();
  const { isSelected, label, toggle } = useSelection(course, cls);

  function getButtonText(): string {
    if (isSelected) {
      return deselectLabel ?? label;
    }

    if (selectLabel !== undefined && selectLabel !== "") {
      return selectLabel;
    }

    return showSelectPrefix ? `${t("courses.select_class")}: ${label}` : label;
  }

  return (
    <Button
      className="h-auto min-h-9 max-w-full shrink whitespace-normal"
      onClick={toggle}
      size="lg"
      variant={isSelected ? "secondary" : "outline"}
    >
      {isSelected && <CheckCircleIcon />}
      {getButtonText()}
    </Button>
  );
}
