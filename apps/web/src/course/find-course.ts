import { sameAcademicTerm } from "@/course/academic-term";
import type { GenElectiveOption } from "@/course/schema";
import type { SelectedClassSession } from "@/stores/selected";

type CourseIdentity = Pick<
  GenElectiveOption,
  "code" | "name" | "semester" | "year"
>;

const CUT_OFF_MARK = "…";

/**
 * Some names were published cut off, ending with "…", and completed later. A
 * class saved under the cut-off name matches the name that continues it.
 */
function completesCutOffName(courseName: string, savedName: string): boolean {
  return (
    savedName.endsWith(CUT_OFF_MARK) &&
    courseName.startsWith(savedName.slice(0, -CUT_OFF_MARK.length))
  );
}

/**
 * The course a saved class came from. Courses in a term can share a code, and
 * then the name decides. Otherwise the code is enough, so a class saved before
 * its course was renamed still finds it.
 */
export function findSessionCourse<Course extends CourseIdentity>(
  courses: readonly Course[],
  session: Pick<
    SelectedClassSession,
    "courseCode" | "courseName" | "semester" | "year"
  >
): Course | undefined {
  const sameCode = courses.filter(
    (course) =>
      course.code === session.courseCode && sameAcademicTerm(course, session)
  );

  return sameCode.length > 1
    ? (sameCode.find((course) => course.name === session.courseName) ??
        sameCode.find((course) =>
          completesCutOffName(course.name, session.courseName)
        ))
    : sameCode[0];
}

/** The saved class for one of a course's groups, if it is in the schedule. */
export function findSelectedClass(
  courses: readonly CourseIdentity[],
  selected: readonly SelectedClassSession[],
  course: CourseIdentity,
  cls: GenElectiveOption["class"][number]
): SelectedClassSession | undefined {
  return selected.find(
    (session) =>
      session.courseCode === course.code &&
      sameAcademicTerm(session, course) &&
      session.group === cls.group &&
      session.day === cls.day &&
      session.start === cls.start &&
      session.end === cls.end &&
      findSessionCourse(courses, session)?.name === course.name
  );
}
