export const TAG_MATCHES = ["any", "all"] as const;

/** Whether a course needs one of the chosen tags or every one of them. */
export type TagMatch = (typeof TAG_MATCHES)[number];

export interface TagOption {
  /** Courses this tag leads to, given the other filters. */
  count: number;
  tag: string;
}

interface TaggedCourse {
  tags: readonly string[];
}

/** Tags shown as chips before the rest move into the full list. */
export const CHIP_LIMIT = 8;

export function matchesTags(
  course: TaggedCourse,
  selected: readonly string[],
  match: TagMatch
): boolean {
  if (selected.length === 0) {
    return true;
  }

  return match === "all"
    ? selected.every((tag) => course.tags.includes(tag))
    : selected.some((tag) => course.tags.includes(tag));
}

export function toggleTag(selected: readonly string[], tag: string): string[] {
  return selected.includes(tag)
    ? selected.filter((current) => current !== tag)
    : [...selected, tag];
}

/**
 * The tags a term uses, most used first, then any chosen tag it does not use so
 * it can still be removed. The order ignores the other filters, so a tag never
 * moves while someone is choosing.
 *
 * When matching any tag, a count is the courses with that tag. When matching
 * all, it is the courses left once that tag joins the chosen ones.
 */
export function tagOptions({
  candidates,
  match,
  selected,
  termCourses,
}: {
  /** Courses in the term that pass every other filter. */
  candidates: readonly TaggedCourse[];
  match: TagMatch;
  selected: readonly string[];
  termCourses: readonly TaggedCourse[];
}): TagOption[] {
  const usage = new Map<string, number>();

  for (const tag of termCourses.flatMap((course) => course.tags)) {
    usage.set(tag, (usage.get(tag) ?? 0) + 1);
  }

  const used = [...usage]
    .toSorted(
      ([firstTag, first], [secondTag, second]) =>
        second - first || firstTag.localeCompare(secondTag)
    )
    .map(([tag]) => tag);

  const reachable =
    match === "all"
      ? candidates.filter((course) => matchesTags(course, selected, "all"))
      : candidates;

  return [...new Set([...used, ...selected])].map((tag) => ({
    count: reachable.filter((course) => course.tags.includes(tag)).length,
    tag,
  }));
}

/** The most used tags, plus every chosen one. */
export function chipOptions(
  options: readonly TagOption[],
  selected: readonly string[]
): TagOption[] {
  return options.filter(
    ({ tag }, index) => index < CHIP_LIMIT || selected.includes(tag)
  );
}
