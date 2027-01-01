import { createFileRoute, notFound } from "@tanstack/react-router";
import { allCourses } from "content-collections";
import type { Course } from "content-collections";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Markdown from "react-markdown";

import { AccordionItem } from "@/components/class/accordion-item";
import { DisclaimerAlert } from "@/components/disclaimer-alert";
import { Accordion } from "@/components/ui/accordion";
import type { GenElectiveOption } from "@/course/schema";
import { useIsomorphicLayoutEffect } from "@/hooks/use-isomorphic-layout-effect";
import { useAcademicTermActions } from "@/stores/academic-context";

const H1_REGEX = /^#\s+(?<heading>.+)$/mu;

export const Route = createFileRoute("/(public)/courses/$id")({
  component: CourseDetailPage,
  loader: ({ params }) => {
    const course = allCourses.find((c: Course) => c.slug === params.id);

    if (!course) {
      // oxlint-disable-next-line typescript/only-throw-error -- TanStack Router uses notFound() as a control-flow exception
      throw notFound();
    }

    return { course };
  },
});

function CourseDetailPage() {
  const { course } = Route.useLoaderData();
  const { t } = useTranslation();
  const { activateTerm } = useAcademicTermActions();

  useIsomorphicLayoutEffect(() => {
    activateTerm({ semester: course.semester, year: course.year });
  }, [activateTerm, course.semester, course.year]);

  const [openItems, setOpenItems] = useState<number[]>([0]);

  return (
    <div className="container mx-auto px-2 pb-20 md:px-12">
      <div className="relative border-dashed pb-4 after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-screen after:-translate-x-1/2 after:border-b-2 after:border-dashed after:border-border">
        <div className="p-4">
          <DisclaimerAlert />
        </div>
        <div className="mb-4">
          <h1 className="px-4 text-3xl font-semibold">
            {course.code} — {course.name}
          </h1>
          <p className="px-4 text-muted-foreground">
            {t("academic.year")} {course.year}, {t("academic.semester")}{" "}
            {course.semester}
          </p>
        </div>
      </div>

      <div className="space-y-0 p-0 md:px-4">
        <section className="px-0 md:px-4">
          <header className="px-4 py-6 md:px-0">
            <h2 className="text-xl font-bold">{t("courses.course_info")}</h2>
          </header>
          <div className="border-0 md:border">
            <div className="border-b p-4 text-xl font-semibold">
              <Markdown>
                {H1_REGEX.exec(course.content)?.groups?.heading ?? ""}
              </Markdown>
            </div>
            <div className="prose prose-sm max-w-none p-4 dark:prose-invert">
              <Markdown>{course.content.replace(H1_REGEX, "")}</Markdown>
            </div>
          </div>
        </section>

        <section className="px-0 md:px-4">
          <header className="px-4 py-6 md:px-0">
            <h2 className="text-xl font-bold">
              {t("courses.group_section_info")}
            </h2>
          </header>
          <Accordion
            className="border"
            onValueChange={setOpenItems}
            value={openItems}
          >
            {course.class.map(
              (cls: GenElectiveOption["class"][number], index: number) => (
                <AccordionItem
                  cls={cls}
                  course={course}
                  index={index}
                  key={`${course.code}-${cls.group}-${cls.day}-${cls.start}-${cls.end}`}
                  openIndexs={openItems}
                />
              )
            )}
          </Accordion>
        </section>
      </div>
    </div>
  );
}
