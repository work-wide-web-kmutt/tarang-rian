import { allCourses } from "content-collections";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { findSelectedClass } from "@/course/find-course";
import type { GenElectiveOption } from "@/course/schema";
import { useRevealDays } from "@/hooks/use-reveal-days";
import { formatLabel } from "@/hooks/use-selection";
import {
  useSelectedGenElectives,
  useSelectedGenElectivesActions,
} from "@/stores/selected";

interface SelectDropdownProps {
  course: GenElectiveOption;
}

export function SelectDropdown({ course }: SelectDropdownProps) {
  const { t } = useTranslation();
  const selected = useSelectedGenElectives();
  const { add, remove } = useSelectedGenElectivesActions();
  const revealDays = useRevealDays();

  function isClassSelected(
    cls: GenElectiveOption["class"][number]
  ): (typeof selected)[number] | undefined {
    return findSelectedClass(allCourses, selected, course, cls);
  }

  const selectedClasses = course.class.filter((cls) => isClassSelected(cls));
  const selectedCount = selectedClasses.length;

  function getButtonLabel(): string {
    const [firstSelected] = selectedClasses;

    if (firstSelected === undefined) {
      return t("courses.select_class");
    }

    if (selectedCount === 1) {
      return formatLabel(firstSelected, t);
    }

    return t("courses.selected_count", { count: selectedCount });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={(props) => (
          <Button
            {...props}
            variant={selectedCount > 0 ? "secondary" : "outline"}
          >
            {getButtonLabel()}
          </Button>
        )}
      />
      <DropdownMenuContent className="w-auto max-w-(--available-width) min-w-(--anchor-width)">
        {course.class.map((cls) => {
          const selectedSession = isClassSelected(cls);
          const isSelected = selectedSession !== undefined;

          return (
            <DropdownMenuCheckboxItem
              checked={isSelected}
              key={`${course.code}-${cls.group}-${cls.day}-${cls.start}-${cls.end}`}
              onCheckedChange={() => {
                if (isSelected && selectedSession !== undefined) {
                  remove(selectedSession.id);
                } else {
                  add(course, cls);
                  revealDays([cls.day]);
                }
              }}
            >
              {formatLabel(cls, t)}
            </DropdownMenuCheckboxItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
