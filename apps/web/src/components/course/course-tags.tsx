import { useTranslation } from "react-i18next";

import { Badge } from "@/components/ui/badge";
import type { CourseTag } from "@/course/tags";
import { cn } from "@/lib/utils";

interface CourseTagsProps {
  tags: readonly CourseTag[];
  className?: string;
}

export function CourseTags({ tags, className }: CourseTagsProps) {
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
          <Badge variant="outline">{tag}</Badge>
        </li>
      ))}
    </ul>
  );
}
