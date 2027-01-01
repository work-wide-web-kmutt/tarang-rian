import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AcademicTermSelector } from "@/components/academic-term-selector";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DAYS } from "@/constants/times";
import type {
  CourseFilterSetters,
  CourseFilters as CourseFiltersType,
  TagFilter,
} from "@/hooks/use-course-filters";
import { cn } from "@/lib/utils";

const TIME_SLOTS = ["all", "morning", "afternoon"] as const;

interface CourseFiltersProps {
  filters: CourseFiltersType;
  setters: CourseFilterSetters;
  tagFilter?: TagFilter;
}

export function CourseFilters({
  filters,
  setters,
  tagFilter,
}: CourseFiltersProps) {
  const { t } = useTranslation();
  const { searchQuery, dayFilter, timeSlotFilter } = filters;
  const { setSearchQuery, setDayFilter, setTimeSlotFilter } = setters;

  const hasTagFilter = tagFilter !== undefined && tagFilter.options.length > 0;

  function getDayLabel(value: string): string {
    return value === "all"
      ? t("filter.days.all")
      : t(`days_time.${value.toLowerCase()}`);
  }

  function getTimeSlotLabel(value: string): string {
    return value === "all" ? t("filter.times.all") : t(`filter.times.${value}`);
  }

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row",
        hasTagFilter && "md:flex-wrap lg:flex-nowrap"
      )}
    >
      <InputGroup
        className={cn(
          "border-r-0 border-l-0 md:border-r",
          hasTagFilter && "md:basis-full lg:basis-auto"
        )}
      >
        <InputGroupInput
          onChange={(event) => {
            setSearchQuery(event.target.value);
          }}
          placeholder={t("filter.search")}
          value={searchQuery}
        />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
      </InputGroup>

      <div className="flex w-full md:w-fit">
        <Select
          onValueChange={(value) => {
            if (value !== null && value !== "") {
              setDayFilter(value);
            }
          }}
          value={dayFilter}
        >
          <SelectTrigger className="w-full border-l-0 md:w-35 md:border">
            <SelectValue>{getDayLabel(dayFilter)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("filter.days.all")}</SelectItem>
            {DAYS.map((day) => (
              <SelectItem key={day} value={day}>
                {t(`days_time.${day.toLowerCase()}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          onValueChange={(value) => {
            if (value !== null && value !== "") {
              setTimeSlotFilter(value);
            }
          }}
          value={timeSlotFilter}
        >
          <SelectTrigger className="w-full border-r-0 md:w-35 md:border">
            <SelectValue>{getTimeSlotLabel(timeSlotFilter)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {TIME_SLOTS.map((slot) => (
              <SelectItem key={slot} value={slot}>
                {slot === "all"
                  ? t("filter.times.all")
                  : t(`filter.times.${slot}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasTagFilter && (
          <Select
            onValueChange={(value) => {
              if (value !== null && value !== "") {
                tagFilter.setValue(value);
              }
            }}
            value={tagFilter.value}
          >
            <SelectTrigger
              aria-label={t("course.tags")}
              className="w-full border-r-0 md:w-35 md:border"
            >
              <SelectValue>
                {tagFilter.value === "all"
                  ? t("filter.tags.all")
                  : tagFilter.value}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filter.tags.all")}</SelectItem>
              {tagFilter.options.map((tag) => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <AcademicTermSelector
        className={cn(
          "w-full md:w-96",
          hasTagFilter && "md:w-56 md:shrink-0 md:grow lg:grow-0"
        )}
      />
    </div>
  );
}
