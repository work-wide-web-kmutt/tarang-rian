import { describe, expect, it } from "vite-plus/test";

import {
  chipOptions,
  matchesTags,
  tagOptions,
  toggleTag,
} from "@/course/tag-filter";

const thai = { tags: ["GenEd", "Language", "Thai"] };
const english = { tags: ["GenEd", "Language"] };
const cooking = { tags: ["GenEd", "Food"] };
const untagged = { tags: [] };
const courses = [thai, english, cooking, untagged];

describe("tag filter", () => {
  it("keeps every course when no tag is chosen", () => {
    expect(
      courses.filter((course) => matchesTags(course, [], "all"))
    ).toStrictEqual(courses);
  });

  it("matches any chosen tag or all of them", () => {
    const chosen = ["Thai", "Food"];

    expect(
      courses.filter((course) => matchesTags(course, chosen, "any"))
    ).toStrictEqual([thai, cooking]);
    expect(
      courses.filter((course) => matchesTags(course, chosen, "all"))
    ).toStrictEqual([]);
    expect(
      courses.filter((course) =>
        matchesTags(course, ["Language", "Thai"], "all")
      )
    ).toStrictEqual([thai]);
  });

  it("adds a tag, then removes it", () => {
    expect(toggleTag(["GenEd"], "Food")).toStrictEqual(["GenEd", "Food"]);
    expect(toggleTag(["GenEd", "Food"], "GenEd")).toStrictEqual(["Food"]);
  });

  it("counts courses per tag when matching any", () => {
    expect(
      tagOptions({
        candidates: courses,
        match: "any",
        selected: ["Thai"],
        termCourses: courses,
      })
    ).toStrictEqual([
      { count: 3, tag: "GenEd" },
      { count: 2, tag: "Language" },
      { count: 1, tag: "Food" },
      { count: 1, tag: "Thai" },
    ]);
  });

  it("counts what is left after adding a tag when matching all", () => {
    expect(
      tagOptions({
        candidates: courses,
        match: "all",
        selected: ["Language"],
        termCourses: courses,
      })
    ).toStrictEqual([
      { count: 2, tag: "GenEd" },
      { count: 2, tag: "Language" },
      { count: 0, tag: "Food" },
      { count: 1, tag: "Thai" },
    ]);
  });

  it("keeps the order when other filters change the counts", () => {
    expect(
      tagOptions({
        candidates: [cooking],
        match: "any",
        selected: [],
        termCourses: courses,
      }).map(({ tag }) => tag)
    ).toStrictEqual(["GenEd", "Language", "Food", "Thai"]);
  });

  it("offers a chosen tag the term does not use, so it can be removed", () => {
    expect(
      tagOptions({
        candidates: [english],
        match: "any",
        selected: ["Retired"],
        termCourses: [english],
      })
    ).toContainEqual({ count: 0, tag: "Retired" });
  });

  it("shows eight chips and any chosen tag beyond them", () => {
    const options = Array.from({ length: 30 }, (_, index) => ({
      count: 1,
      tag: `Tag ${index + 1}`,
    }));

    expect(chipOptions(options, [])).toHaveLength(8);
    expect(chipOptions(options, ["Tag 2", "Tag 30"])).toStrictEqual([
      ...options.slice(0, 8),
      { count: 1, tag: "Tag 30" },
    ]);
  });
});
