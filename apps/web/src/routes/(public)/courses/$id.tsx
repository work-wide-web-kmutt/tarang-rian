import { createFileRoute, redirect } from "@tanstack/react-router";
import { allCourses, exampleCourse } from "content-collections";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Markdown from "react-markdown";

import { AccordionItem } from "@/components/class/accordion-item";
import { AddCourseLink } from "@/components/course/add-course-link";
import { CourseTags } from "@/components/course/course-tags";
import { DisclaimerAlert } from "@/components/disclaimer-alert";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import type { GenElectiveOption } from "@/course/schema";
import { useIsomorphicLayoutEffect } from "@/hooks/use-isomorphic-layout-effect";
import {
  useAcademicTermActions,
  useActiveAcademicTerm,
} from "@/stores/academic-context";

const H1_REGEX = /^#\s+(?<heading>.+)$/mu;

export const Route = createFileRoute("/(public)/courses/$id")({
  component: CourseDetailPage,
  loader: ({ params }) => {
    const course = allCourses.find(({ slug }) => slug === params.id);

    if (course) {
      return {
        course,
        term: { semester: course.semester, year: course.year },
      };
    }

    if (params.id === exampleCourse.slug) {
      return { course: exampleCourse, term: null };
    }

    // Courses come and go, so an old link leads to the listing.
    // oxlint-disable-next-line typescript/only-throw-error -- TanStack Router uses redirect() as a control-flow exception
    throw redirect({ replace: true, to: "/courses" });
  },
});

function CourseDetailPage() {
  const { course, term } = Route.useLoaderData();
  const { t } = useTranslation();
  const activeTerm = useActiveAcademicTerm();
  const { activateTerm } = useAcademicTermActions();

  useIsomorphicLayoutEffect(() => {
    if (term) {
      activateTerm(term);
    }
  }, [activateTerm, term]);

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
          {term ? (
            <p className="px-4 text-muted-foreground">
              {t("academic.year")} {term.year}, {t("academic.semester")}{" "}
              {term.semester}
            </p>
          ) : (
            <div className="mt-2 flex flex-wrap items-center gap-2 px-4">
              <Badge>{t("courses.example")}</Badge>
              <p className="text-muted-foreground">
                {t("courses.example_hint")}
              </p>
              <AddCourseLink />
            </div>
          )}
          <CourseTags className="mt-2 px-4" tags={course.tags} />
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
                  course={{ ...course, ...(term ?? activeTerm) }}
                  index={index}
                  key={`${course.code}-${cls.group}-${cls.day}-${cls.start}-${cls.end}`}
                  openIndexs={openItems}
                  selectable={term !== null}
                />
              )
            )}
          </Accordion>
        </section>
      </div>
    </div>
  );
}
