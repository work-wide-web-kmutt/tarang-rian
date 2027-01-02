import { useLayoutEffect, useRef } from "react";

import type { ScheduleDay } from "@/constants/times";

const TIMING = { duration: 180, easing: "ease-out" } as const;

/**
 * When days are shown or hidden, new rows fade in, hidden rows fade out on
 * `leavingRef`, and the others slide to their new place. Places are counted in
 * rows, so a notice appearing above the grid does not make rows jump.
 */
export function useRowTransitions(visibleDays: readonly ScheduleDay[]) {
  const gridRef = useRef<HTMLDivElement>(null);
  const leavingRef = useRef<HTMLDivElement>(null);
  const previousRowsRef = useRef(new Map<ScheduleDay, HTMLElement>());

  useLayoutEffect(() => {
    const previousRows = previousRowsRef.current;
    const previousDays = [...previousRows.keys()];
    const rows = new Map<ScheduleDay, HTMLElement>();

    for (const day of visibleDays) {
      const row = gridRef.current?.querySelector<HTMLElement>(
        `[data-day-row="${day}"]`
      );

      if (row) {
        rows.set(day, row);
      }
    }

    previousRowsRef.current = rows;

    if (
      previousRows.size === 0 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const [firstRow] = rows.values();
    const rowHeight = firstRow?.offsetHeight ?? 0;

    for (const [index, [day, row]] of [...rows].entries()) {
      const previousIndex = previousDays.indexOf(day);

      if (previousIndex === -1) {
        row.animate([{ opacity: 0 }, { opacity: 1 }], TIMING);
      } else if (previousIndex !== index) {
        const offset = (previousIndex - index) * rowHeight;

        row.animate(
          [{ transform: `translateY(${offset}px)` }, { transform: "none" }],
          TIMING
        );
      }
    }

    for (const [index, [day, row]] of [...previousRows].entries()) {
      if (rows.has(day)) {
        continue;
      }

      // React has dropped this row, so it can be reused for its own exit.
      delete row.dataset.dayRow;
      row.style.position = "absolute";
      row.style.top = `${index * rowHeight}px`;
      leavingRef.current?.append(row);

      const fade = row.animate([{ opacity: 1 }, { opacity: 0 }], TIMING);

      fade.addEventListener("finish", () => {
        row.remove();
      });
    }
  }, [visibleDays]);

  return { gridRef, leavingRef };
}
