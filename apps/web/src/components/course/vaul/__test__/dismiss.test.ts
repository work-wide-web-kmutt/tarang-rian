import { describe, expect, it } from "vite-plus/test";

import { getDismissAction } from "@/components/course/vaul/dismiss";

describe("course sheet dismissal", () => {
  it("closes the sheet in view mode", () => {
    expect(
      getDismissAction({ hasUnsavedChanges: false, isEditing: false })
    ).toBe("close");
  });

  it("leaves edit mode when nothing has changed", () => {
    expect(
      getDismissAction({ hasUnsavedChanges: false, isEditing: true })
    ).toBe("exit-edit");
  });

  it("asks before discarding unsaved changes", () => {
    expect(getDismissAction({ hasUnsavedChanges: true, isEditing: true })).toBe(
      "confirm-discard"
    );
  });
});
