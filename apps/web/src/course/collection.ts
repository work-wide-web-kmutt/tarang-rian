import {
  defineCollection,
  defineSingleton,
  TransformError,
} from "@content-collections/core";

import { GenElectiveOptionSchema } from "@/course/schema";

const EXAMPLE_FILE = "example.md";

function courseError(filePath: string, message: string): TransformError {
  return new TransformError("Transform", `${filePath}\n- ${message}`);
}

/** Courses in `<directory>/<year>/<semester>/*.md`. */
export function defineCourses(directory: string) {
  return defineCollection({
    directory,
    exclude: EXAMPLE_FILE,
    include: "**/*.md",
    name: "courses",
    schema: GenElectiveOptionSchema,
    transform: async (course, context) => {
      const { directory: folder, filePath, path } = course._meta;
      const termFolder = `${course.year}/${course.semester}`;
      const fullPath = `${directory}/${filePath}`;

      if (folder !== termFolder) {
        throw courseError(
          fullPath,
          `The file says year "${course.year}" and semester "${course.semester}", so it belongs in ${directory}/${termFolder}/. Move the file, or correct year and semester.`
        );
      }

      const code = course.code.toLowerCase();
      // oxlint-disable-next-line typescript/no-deprecated -- the library marks the whole property, but this is its documented use in a collection
      const courses = await context.collection.documents();

      const original = courses.find(
        (other) =>
          other._meta.directory === folder &&
          other._meta.filePath < filePath &&
          other.code.toLowerCase() === code
      );

      if (original) {
        throw courseError(
          fullPath,
          `${course.code} is already in this term, in ${directory}/${original._meta.filePath}. Keep one file per course and list every group under class.`
        );
      }

      return { ...course, slug: path.replaceAll("/", "-") };
    },
  });
}

/**
 * The course contributors copy. It belongs to no term, so year and semester are
 * dropped and nothing can read them.
 */
export function defineExampleCourse(directory: string) {
  return defineSingleton({
    filePath: `${directory}/${EXAMPLE_FILE}`,
    name: "exampleCourse",
    schema: GenElectiveOptionSchema,
    transform: ({ semester: _semester, year: _year, ...course }) => ({
      ...course,
      slug: course._meta.path,
    }),
  });
}
