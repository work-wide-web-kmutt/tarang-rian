import { describe, expect, it } from "vite-plus/test";

import { formatLabel } from "@/hooks/use-selection";

const translations = new Map([
  ["course.group", "Group"],
  ["days_short.tuesday", "TUE"],
]);

describe(formatLabel, () => {
  it("tells groups that meet at the same time apart", () => {
    const labels = ["Regular", "International"].map((group) =>
      formatLabel(
        {
          day: "Tuesday",
          end: "16:30",
          group,
          instructor: ["Teacher"],
          start: "13:30",
        },
        (key) => translations.get(key) ?? key
      )
    );

    expect(labels).toStrictEqual([
      "Group Regular, TUE 13:30 - 16:30",
      "Group International, TUE 13:30 - 16:30",
    ]);
  });
});
