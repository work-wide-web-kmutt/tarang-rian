import { GitPullRequest } from "lucide-react";
import { useTranslation } from "react-i18next";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ADD_COURSE_GUIDE_URL =
  "https://github.com/work-wide-web-kmutt/tarang-rian/blob/main/docs/add-a-course.md";

export function AddCourseLink() {
  const { t } = useTranslation();

  return (
    <a
      className={cn(buttonVariants({ size: "sm", variant: "outline" }))}
      href={ADD_COURSE_GUIDE_URL}
      rel="noreferrer"
      target="_blank"
    >
      <GitPullRequest />
      {t("courses.add_course")}
    </a>
  );
}
