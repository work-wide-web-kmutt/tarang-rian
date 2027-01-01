import { createFileRoute, Link } from "@tanstack/react-router";
import { exampleCourse } from "content-collections";
import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { SelectButton } from "@/components/class/select-button";
import { SelectDropdown } from "@/components/class/select-dropdown";
import { AddCourseLink } from "@/components/course/add-course-link";
import { CourseFilters } from "@/components/course/course-filters";
import { CourseTags } from "@/components/course/course-tags";
import { TagSelectionBar, TagSelector } from "@/components/course/tag-selector";
import { DisclaimerAlert } from "@/components/disclaimer-alert";
import { NotFound } from "@/components/not-found";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCourseFilters } from "@/hooks/use-course-filters";

export const Route = createFileRoute("/(public)/courses/")({
  component: AllCoursesPage,
});

function AllCoursesPage() {
  const { filters, setters, filteredCourses, tagFilter, totalCourses } =
    useCourseFilters();

  const { t } = useTranslation();
  const tagsRef = useRef<HTMLDivElement>(null);

  // The clear button disappears with the selection, so keep focus on the tags.
  function handleClearTags(): void {
    tagFilter.clear();
    tagsRef.current?.querySelector("button")?.focus({ preventScroll: true });
  }

  return (
    <div className="container mx-auto px-2 pb-20 md:px-12">
      <div className="border-x-2 border-dashed bg-background">
        <div className="py-4">
          <DisclaimerAlert />
        </div>

        <div className="mb-4 px-4">
          <h1 className="text-3xl font-semibold">{t("courses.courses")}</h1>
        </div>
      </div>

      <div className="sticky top-0 z-10 border-x-2 border-dashed bg-background pb-4 after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-screen after:-translate-x-1/2 after:border-b-2 after:border-dashed after:border-border">
        <div>
          <CourseFilters filters={filters} setters={setters} />
        </div>
        <div className="mt-2">
          <TagSelector
            ref={tagsRef}
            filter={tagFilter}
            showCounts={totalCourses > 0}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 px-4">
          <p
            className="text-sm text-muted-foreground tabular-nums"
            role="status"
          >
            {t("courses.show")} {filteredCourses.length} {t("courses.of")}{" "}
            {totalCourses} {t("courses.courses")}
          </p>
          <div className="ml-auto md:order-last">
            <AddCourseLink />
          </div>
          <TagSelectionBar filter={tagFilter} onClear={handleClearTags} />
        </div>
      </div>

      {totalCourses === 0 && (
        <>
          <NotFound
            className="mt-8"
            description={t("not_found.no_courses_for_term")}
          />
          <section className="mt-8 rounded-lg border border-x-0 border-dashed p-4">
            <header className="mb-2">
              <Badge className="mb-2">{t("courses.example")}</Badge>
              <h2 className="text-lg font-medium">
                {exampleCourse.code} — {exampleCourse.name}
              </h2>
              <p className="text-sm text-muted-foreground">
                {t("courses.example_hint")}
              </p>
              <CourseTags
                className="mt-2"
                tags={exampleCourse.tags}
                filter={tagFilter}
              />
            </header>
            <div className="mt-4 flex justify-end gap-2">
              <Link params={{ id: exampleCourse.slug }} to="/courses/$id">
                <Button variant="outline">{t("courses.view")}</Button>
              </Link>
            </div>
          </section>
        </>
      )}

      {totalCourses > 0 && filteredCourses.length === 0 && (
        <NotFound
          action={
            tagFilter.selected.length > 0 ? (
              <Button onClick={handleClearTags} variant="outline">
                {t("tags.clear", { count: tagFilter.selected.length })}
              </Button>
            ) : (
              <Link to="/schedule">
                <Button variant="outline">{t("nav.schedule")}</Button>
              </Link>
            )
          }
          className="mt-8"
          description={t("not_found.no_courses")}
        />
      )}

      {filteredCourses.length > 0 && (
        <div className="mt-4 space-y-4">
          {filteredCourses.map((course) => (
            <section
              className="rounded-lg border border-x-0 p-4"
              key={course.slug}
            >
              <header className="mb-2 flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-lg font-medium">
                    {course.code} — {course.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t("academic.year")} {course.year}, {t("academic.semester")}{" "}
                    {course.semester}
                  </p>
                  <CourseTags
                    className="mt-2"
                    tags={course.tags}
                    filter={tagFilter}
                  />
                </div>
              </header>

              <div className="mt-4 flex flex-wrap justify-end gap-2">
                {course.class.length === 1 && course.class[0] ? (
                  <SelectButton cls={course.class[0]} course={course} />
                ) : (
                  <SelectDropdown course={course} />
                )}
                <Link params={{ id: course.slug }} to="/courses/$id">
                  <Button variant="outline">{t("courses.view")}</Button>
                </Link>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
