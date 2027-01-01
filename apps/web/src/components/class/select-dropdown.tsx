import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { GenElectiveOption } from "@/course/schema";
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

  function isClassSelected(
    cls: GenElectiveOption["class"][number]
  ): (typeof selected)[number] | undefined {
    return selected.find(
      (s) =>
        s.courseCode === course.code &&
        s.year === course.year &&
        s.semester === course.semester &&
        s.group === cls.group &&
        s.day === cls.day &&
        s.start === cls.start &&
        s.end === cls.end
    );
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
      <DropdownMenuContent>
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
