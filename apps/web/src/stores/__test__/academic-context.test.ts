import { describe, expect, it } from "vite-plus/test";

import { restoreAcademicTerm } from "@/stores/academic-context";

describe("academic context persistence", () => {
  it("restores valid persisted term", () => {
    expect(
      restoreAcademicTerm({ activeTerm: { semester: "S", year: "2024" } })
    ).toStrictEqual({ semester: "S", year: "2024" });
  });

  it("falls back when persisted term is invalid", () => {
    const fallback = { semester: "2" as const, year: "2025" };

    expect(
      restoreAcademicTerm({ activeTerm: { semester: "3", year: "" } }, fallback)
    ).toStrictEqual(fallback);
  });
});
