import NumberFlow from "@number-flow/react";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { CourseFilters } from "@/components/course/course-filters";
import { NotFound } from "@/components/not-found";
import { Schedule } from "@/components/schedule";
import { ScheduleExportDialog } from "@/components/schedule/export/export-dialog";
import { ScheduleImportDialog } from "@/components/schedule/export/import-dialog";
import { HiddenDaysNotice } from "@/components/schedule/hidden-days-notice";
import { SelectedCourseCard } from "@/components/schedule/selected-course-card";
import { ScheduleSettings } from "@/components/schedule/settings";
import { useSelectedCourseFilters } from "@/hooks/use-course-filters";
import { parseTime } from "@/lib/parser/time";
import { useActiveAcademicTerm } from "@/stores/academic-context";
import { useActiveSelectedSessions } from "@/stores/selected";

export const Route = createFileRoute("/(public)/schedule")({
  component: SelectedCoursesPage,
});

function SelectedCoursesPage() {
  const activeTerm = useActiveAcademicTerm();
  const selected = useActiveSelectedSessions();

  const { filters, setters, filteredSessions, totalSessions } =
    useSelectedCourseFilters();

  const { t } = useTranslation();

  const totalHours = useMemo(() => {
    let total = 0;

    for (const session of selected) {
      total += (parseTime(session.end) - parseTime(session.start)) / 60;
    }

    return total;
  }, [selected]);

  return (
    <div className="container mx-auto px-2 pb-20 md:px-12">
      <div className="relative flex w-full items-stretch justify-between border-dashed after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-screen after:-translate-x-1/2 after:border-b-2 after:border-dashed after:border-border">
        <div className="flex items-center px-4">
          <h1 className="text-xl font-semibold md:text-2xl">
            {t("nav.schedule")}
          </h1>
        </div>
        <div className="flex">
          <ScheduleImportDialog
            term={activeTerm}
            triggerClassName="h-18 border-0 border-l-1 focus-visible:relative focus-visible:z-10"
          />
          <ScheduleSettings triggerClassName="h-18 border-0 border-l-1 focus-visible:relative focus-visible:z-10" />
          <ScheduleExportDialog
            sessions={selected}
            term={activeTerm}
            triggerClassName="h-18 border-0 border-l-1 focus-visible:relative focus-visible:z-10"
          />
        </div>
      </div>

      <HiddenDaysNotice sessions={selected} />

      <div className="relative flex w-full items-center justify-center px-2 after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-screen after:-translate-x-1/2 after:border-b-2 after:border-dashed after:border-border">
        <div className="min-w-0 overflow-x-auto overflow-y-hidden">
          <Schedule
            key={`${activeTerm.year}-${activeTerm.semester}`}
            sessions={selected}
            styles={{
              borderBottom: "border-b-0",
              borderTop: "border-t-0",
            }}
            term={activeTerm}
          />
        </div>
      </div>

      <div className="relative flex w-full items-stretch justify-between border-dashed after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-screen after:-translate-x-1/2 after:border-b-2 after:border-dashed after:border-border">
        <h1 className="flex items-center pl-4 text-xl font-semibold md:text-2xl">
          {t("nav.selected_classes")}
        </h1>
        <div className="flex items-center pr-4">
          <div className="flex size-18 flex-col items-center justify-center border border-y-0 border-r-0">
            <NumberFlow
              className="text-2xl font-bold tabular-nums"
              value={selected.length}
            />
            <span className="text-xs text-muted-foreground">
              {t("courses.courses")}
            </span>
          </div>
          <div className="flex size-18 flex-col items-center justify-center border border-y-0">
            <NumberFlow
              className="text-2xl font-bold tabular-nums"
              value={totalHours}
            />
            <span className="text-xs text-muted-foreground">
              {t("academic.hours")}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <CourseFilters filters={filters} setters={setters} />
        <p className="mt-4 px-4 text-sm text-muted-foreground">
          {t("courses.show")} {filteredSessions.length} {t("courses.of")}{" "}
          {totalSessions} {t("courses.courses")}
        </p>
      </div>

      <div className="relative flex w-full items-stretch justify-between border-dashed after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-screen after:-translate-x-1/2 after:border-b-2 after:border-dashed after:border-border">
        {filteredSessions.length === 0 ? (
          <div className="flex w-full items-center justify-center">
            <NotFound
              className="my-8"
              description={
                selected.length === 0
                  ? t("not_found.no_selected_classes")
                  : t("not_found.no_courses")
              }
            />
          </div>
        ) : (
          <div className="my-4 w-full space-y-4">
            {filteredSessions.map((session) => (
              <SelectedCourseCard key={session.id} session={session} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
