import { defineConfig } from "@content-collections/core";

import { defineCourses, defineExampleCourse } from "@/course/collection";

const COURSE_DIRECTORY = "src/course";

export default defineConfig({
  content: [
    defineCourses(COURSE_DIRECTORY),
    defineExampleCourse(COURSE_DIRECTORY),
  ],
});
