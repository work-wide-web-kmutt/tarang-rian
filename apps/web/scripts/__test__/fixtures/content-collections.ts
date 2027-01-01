import { defineConfig } from "@content-collections/core";

import { defineCourses } from "@/course/collection";

export default defineConfig({ content: [defineCourses("courses")] });
