// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import CourseVaul from "@/components/course/vaul";
import type { SelectedClassSession } from "@/stores/selected";

const session: SelectedClassSession = {
  courseCode: "CPE999",
  courseName: "Custom Class",
  day: "Monday",
  end: "12:00",
  group: "1",
  id: "custom",
  instructor: ["Somchai"],
  semester: "2",
  start: "09:00",
  type: "custom",
  year: "2026",
};

let root: Root;

function find(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);

  if (!element) {
    throw new Error(`Missing ${selector}`);
  }

  return element;
}

function touch(type: string, clientY: number): void {
  const handle = find('[data-slot="drawer-handle"]');
  const point = { clientX: 100, clientY, identifier: 1, target: handle };
  const event = new Event(type, { bubbles: true, cancelable: true });

  handle.dispatchEvent(
    Object.assign(event, {
      changedTouches: [point],
      touches: type === "touchend" ? [] : [point],
    })
  );
}

async function swipeDown(): Promise<void> {
  const steps: [string, number][] = [
    ["touchstart", 100],
    ["touchmove", 110],
    ["touchmove", 300],
    ["touchend", 300],
  ];

  for (const [type, clientY] of steps) {
    // oxlint-disable-next-line no-await-in-loop -- a swipe is a sequence of touches
    await act(async () => {
      touch(type, clientY);
      await Promise.resolve();
    });
  }
}

async function renderPanel(
  isEditing: boolean,
  onOpenChange: (open: boolean) => void
): Promise<void> {
  await act(async () => {
    root.render(
      <CourseVaul
        defaultEditMode={isEditing}
        onOpenChange={onOpenChange}
        session={session}
        shouldOpen
      >
        <span />
      </CourseVaul>
    );
    await Promise.resolve();
  });
}

async function typeCourseName(value: string): Promise<void> {
  const input = find("#courseName");

  await act(async () => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )?.set?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await Promise.resolve();
  });
}

describe("swiping the course panel down on a phone", () => {
  beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.stubGlobal("matchMedia", () => ({
      addEventListener: vi.fn<() => void>(),
      matches: false,
      removeEventListener: vi.fn<() => void>(),
    }));
    // jsdom has no layout, so every touch lands on the handle.
    document.elementFromPoint = () => find('[data-slot="drawer-handle"]');

    const container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
      await Promise.resolve();
    });
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });

  it("asks before discarding unsaved changes and keeps what was typed", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    await renderPanel(true, onOpenChange);
    await typeCourseName("Typed name");

    await swipeDown();

    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(find("#courseName")).toHaveProperty("value", "Typed name");
    expect(
      Object.hasOwn(find('[data-slot="drawer-content"]').dataset, "endingStyle")
    ).toBe(false);
  });

  it("closes the panel in view mode", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    await renderPanel(false, onOpenChange);

    await swipeDown();

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
