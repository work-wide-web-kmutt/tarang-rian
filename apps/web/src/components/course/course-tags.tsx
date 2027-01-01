import { useTranslation } from "react-i18next";

import { TagChip } from "@/components/course/tag-chip";
import { Badge } from "@/components/ui/badge";
import type { CourseTag } from "@/course/tags";
import type { TagFilter } from "@/hooks/use-course-filters";
import { cn } from "@/lib/utils";

interface CourseTagsProps {
  tags: readonly CourseTag[];
  className?: string;
  /** Makes each tag a button that adds it to the filter. */
  filter?: TagFilter;
}

export function CourseTags({ tags, className, filter }: CourseTagsProps) {
  const { t } = useTranslation();

  if (tags.length === 0) {
    return null;
  }

  return (
    <ul
      aria-label={t("course.tags")}
      className={cn("flex flex-wrap gap-2", className)}
    >
      {tags.map((tag) => (
        <li key={tag}>
          {filter ? (
            <TagChip
              onToggle={() => {
                filter.toggle(tag);
              }}
              pressed={filter.selected.includes(tag)}
              size="sm"
              tag={tag}
            />
          ) : (
            <Badge variant="outline">{tag}</Badge>
          )}
        </li>
      ))}
    </ul>
  );
}
