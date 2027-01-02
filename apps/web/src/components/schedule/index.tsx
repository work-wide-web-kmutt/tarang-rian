import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import type {
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
} from "@dnd-kit/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SessionBlock } from "@/components/schedule/block";
import { DraggableBlock } from "@/components/schedule/draggable-block";
import { useRowTransitions } from "@/components/schedule/use-row-transitions";
import {
  calculateResizePreview,
  calculateSnappedPreview,
  findDayRowFromMousePosition,
  formatTimeRange,
  get30MinuteSlotFromPosition,
  getClassesForCell,
  getClassKey,
  getMousePositionInDayRow,
  getSessionColorClasses,
  getTimeFrom30MinuteSlot,
  getTimeSlotPosition,
  isFirstCol,
  parseOverId,
} from "@/components/schedule/utils";
import {
  ACTIVATION_DISTANCE,
  MIN_DRAG_DURATION,
  SCHEDULE_SIZE,
  SLOT_DURATION_MINUTES,
} from "@/constants/schedule";
import { getScheduleTimeSlots } from "@/constants/times";
import type { ScheduleDay } from "@/constants/times";
import type { AcademicTerm } from "@/course/academic-term";
import type { GenElectiveOption } from "@/course/schema";
import { cn } from "@/lib/utils";
import { useCourseColorAssignments } from "@/stores/course-colors";
import {
  useScheduleColorMode,
  useScheduleSize,
  useScheduleTimeRange,
  useVisibleDays,
} from "@/stores/schedule-settings";
import {
  normalizeSelectedSession,
  useSelectedGenElectivesActions,
} from "@/stores/selected";
import type { SelectedClassSession } from "@/stores/selected";

interface ScheduleStyles {
  borderTop?: string;
  borderBottom?: string;
}

interface ScheduleProps {
  sessions: SelectedClassSession[];
  term: AcademicTerm;
  styles?: ScheduleStyles;
}

interface DragState {
  day: GenElectiveOption["class"][number]["day"];
  startSlot: number;
  endSlot: number;
}

interface SnappedPreview {
  day: GenElectiveOption["class"][number]["day"];
  start: string;
  end: string;
  startCol: number;
  startOffset: number;
  span: number;
}

interface ResizeState {
  session: SelectedClassSession;
  edge: "left" | "right";
  originalStart: string;
  originalEnd: string;
}

interface ResizePreview {
  session: SelectedClassSession;
  start: string;
  end: string;
  startCol: number;
  startOffset: number;
  span: number;
}

type MousePosition = Pick<MouseEvent, "clientX" | "clientY">;

function hasClientPosition(value: unknown): value is MousePosition {
  if (value === null || typeof value !== "object") {
    return false;
  }

  return (
    "clientX" in value &&
    typeof value.clientX === "number" &&
    "clientY" in value &&
    typeof value.clientY === "number"
  );
}

function DroppableCell({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const { setNodeRef } = useDroppable({
    id,
  });

  return (
    <div className="relative h-full w-full" ref={setNodeRef}>
      {children}
    </div>
  );
}

export function Schedule({ sessions, term, styles }: ScheduleProps) {
  const size = useScheduleSize();
  const timeRange = useScheduleTimeRange();
  const visibleDays = useVisibleDays();
  const { gridRef, leavingRef } = useRowTransitions(visibleDays);
  const colorMode = useScheduleColorMode();
  const courseColors = useCourseColorAssignments();
  const timeSlots = getScheduleTimeSlots(timeRange);

  const { cellSize, dayColumnWidth, rowHeight, textClass, subTextClass } =
    SCHEDULE_SIZE[size];

  const minWidth = dayColumnWidth + timeSlots.length * cellSize + 2;
  const { t } = useTranslation();

  const [openClassKey, setOpenClassKey] = useState<string | null>(null);
  const [newClassKey, setNewClassKey] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const [activeSession, setActiveSession] =
    useState<SelectedClassSession | null>(null);

  const [snappedPreview, setSnappedPreview] = useState<SnappedPreview | null>(
    null
  );

  const [dragOverPosition, setDragOverPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const dragStartRef = useRef<{
    day: string;
    timeColIndex: number;
    x: number;
  } | null>(null);

  const [resizeState, setResizeState] = useState<ResizeState | null>(null);

  const [resizePreview, setResizePreview] = useState<ResizePreview | null>(
    null
  );

  const { addCustom, update } = useSelectedGenElectivesActions();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: ACTIVATION_DISTANCE,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    })
  );

  const handleResizePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!resizeState) {
        return;
      }

      const dayRowInfo = findDayRowFromMousePosition(
        e,
        cellSize,
        dayColumnWidth,
        timeRange
      );

      if (!dayRowInfo || dayRowInfo.day !== resizeState.session.day) {
        return;
      }

      const { timeColIndex, cellX } = dayRowInfo;

      const { slotIndex } = get30MinuteSlotFromPosition(
        cellX,
        cellSize,
        timeColIndex,
        timeRange
      );

      const { newStart, newEnd } = calculateResizePreview(
        resizeState.session,
        resizeState.edge,
        slotIndex,
        timeRange
      );

      const position = getTimeSlotPosition(newStart, newEnd, timeRange);

      if (!position) {
        return;
      }

      setResizePreview({
        end: newEnd,
        session: resizeState.session,
        start: newStart,
        ...position,
      });
    },
    [resizeState, cellSize, dayColumnWidth, timeRange]
  );

  const handleResizePointerUp = useCallback(() => {
    if (resizeState && resizePreview) {
      update(
        resizeState.session.id,
        resizeState.session.day,
        resizePreview.start,
        resizePreview.end
      );
    }

    setResizeState(null);
    setResizePreview(null);
  }, [resizeState, resizePreview, update]);

  useEffect(() => {
    if (!resizeState) {
      return;
    }

    document.addEventListener("pointermove", handleResizePointerMove);
    document.addEventListener("pointerup", handleResizePointerUp);
    document.addEventListener("pointercancel", handleResizePointerUp);

    // oxlint-disable-next-line typescript/consistent-return -- effect cleanup is returned only while resize listeners are active
    return () => {
      document.removeEventListener("pointermove", handleResizePointerMove);
      document.removeEventListener("pointerup", handleResizePointerUp);
      document.removeEventListener("pointercancel", handleResizePointerUp);
    };
  }, [resizeState, handleResizePointerMove, handleResizePointerUp]);

  function handleOpenChange(key: string | null): void {
    setOpenClassKey(key);

    if (key === null) {
      setNewClassKey(null);
    }
  }

  function handleResizeStart(
    session: SelectedClassSession,
    edge: "left" | "right"
  ): void {
    setResizeState({
      edge,
      originalEnd: session.end,
      originalStart: session.start,
      session,
    });

    const position = getTimeSlotPosition(session.start, session.end, timeRange);

    if (!position) {
      return;
    }

    setResizePreview({
      end: session.end,
      session,
      start: session.start,
      ...position,
    });
  }

  useEffect(() => {
    if (!activeSession) {
      return;
    }

    const session = activeSession;

    function handleGlobalPointerMove(e: PointerEvent): void {
      const dayRowInfo = findDayRowFromMousePosition(
        e,
        cellSize,
        dayColumnWidth,
        timeRange
      );

      if (!dayRowInfo) {
        setSnappedPreview(null);
        setDragOverPosition({ x: e.clientX, y: e.clientY });

        return;
      }

      const { day, timeColIndex, cellX } = dayRowInfo;

      const { slotIndex } = get30MinuteSlotFromPosition(
        cellX,
        cellSize,
        timeColIndex,
        timeRange
      );

      const { newStart, newEnd } = calculateSnappedPreview(
        session,
        day,
        slotIndex,
        timeRange
      );

      const position = getTimeSlotPosition(newStart, newEnd, timeRange);

      if (!position) {
        setSnappedPreview(null);

        return;
      }

      setSnappedPreview({
        day,
        end: newEnd,
        start: newStart,
        ...position,
      });
      setDragOverPosition({ x: e.clientX, y: e.clientY });
    }

    document.addEventListener("pointermove", handleGlobalPointerMove);

    // oxlint-disable-next-line typescript/consistent-return -- effect cleanup is returned only while drag listeners are active
    return () => {
      document.removeEventListener("pointermove", handleGlobalPointerMove);
    };
  }, [activeSession, cellSize, dayColumnWidth, timeRange]);

  function handleDragStart(event: DragStartEvent): void {
    const { active } = event;
    const sessionData = normalizeSelectedSession(active.data.current?.session);

    if (sessionData !== null) {
      setActiveSession(sessionData);
    }
  }

  function handleSessionDragOver(
    sessionData: SelectedClassSession,
    day: ScheduleDay,
    timeColIndex: number,
    mouseEvent: MousePosition
  ): void {
    const position = getMousePositionInDayRow(
      day,
      mouseEvent,
      timeColIndex,
      cellSize,
      dayColumnWidth
    );

    if (!position) {
      return;
    }

    const { slotIndex } = get30MinuteSlotFromPosition(
      position.cellX,
      cellSize,
      timeColIndex,
      timeRange
    );

    const { newStart, newEnd } = calculateSnappedPreview(
      sessionData,
      day,
      slotIndex,
      timeRange
    );

    const positionPreview = getTimeSlotPosition(newStart, newEnd, timeRange);

    if (!positionPreview) {
      setSnappedPreview(null);

      return;
    }

    setSnappedPreview({
      day,
      end: newEnd,
      start: newStart,
      ...positionPreview,
    });
  }

  function handleCreateDragOver(
    day: ScheduleDay,
    timeColIndex: number,
    mouseEvent: MousePosition
  ): void {
    if (!dragState) {
      return;
    }

    const position = getMousePositionInDayRow(
      day,
      mouseEvent,
      timeColIndex,
      cellSize,
      dayColumnWidth
    );

    if (!position) {
      return;
    }

    const { slotIndex } = get30MinuteSlotFromPosition(
      position.cellX,
      cellSize,
      timeColIndex,
      timeRange
    );

    const startSlot = Math.min(dragState.startSlot, slotIndex);
    const endSlot = Math.max(dragState.startSlot, slotIndex);

    setDragState({ ...dragState, endSlot, startSlot });
  }

  function handleDragOver(event: DragOverEvent): void {
    const { active, over } = event;

    if (
      over === null ||
      over === undefined ||
      !hasClientPosition(event.activatorEvent)
    ) {
      setSnappedPreview(null);

      return;
    }

    const parsed = parseOverId(String(over.id));

    if (!parsed) {
      setSnappedPreview(null);

      return;
    }

    const { day, timeColIndex } = parsed;
    const mouseEvent = event.activatorEvent;

    const sessionData = normalizeSelectedSession(active.data.current?.session);

    if (sessionData !== null) {
      handleSessionDragOver(sessionData, day, timeColIndex, mouseEvent);
    } else if (dragState) {
      handleCreateDragOver(day, timeColIndex, mouseEvent);
    }

    setDragOverPosition({
      x: mouseEvent.clientX,
      y: mouseEvent.clientY,
    });
  }

  function calculateFinalPosition(
    sessionData: SelectedClassSession,
    day: ScheduleDay,
    timeColIndex: number,
    mouseEvent: MousePosition | null
  ): {
    start: string;
    end: string;
    day: GenElectiveOption["class"][number]["day"];
  } | null {
    if (snappedPreview) {
      return {
        day: snappedPreview.day,
        end: snappedPreview.end,
        start: snappedPreview.start,
      };
    }

    if (!mouseEvent) {
      return null;
    }

    const position = getMousePositionInDayRow(
      day,
      mouseEvent,
      timeColIndex,
      cellSize,
      dayColumnWidth
    );

    if (!position) {
      return null;
    }

    const { slotIndex } = get30MinuteSlotFromPosition(
      position.cellX,
      cellSize,
      timeColIndex,
      timeRange
    );

    const result = calculateSnappedPreview(
      sessionData,
      day,
      slotIndex,
      timeRange
    );

    return {
      day,
      end: result.newEnd,
      start: result.newStart,
    };
  }

  function resetDragState(): void {
    setActiveSession(null);
    setSnappedPreview(null);
    setDragOverPosition(null);
  }

  function handleDragEnd(event: DragEndEvent): void {
    const { active, over } = event;

    if (!over) {
      resetDragState();

      return;
    }

    const sessionData = normalizeSelectedSession(active.data.current?.session);

    if (sessionData === null) {
      resetDragState();

      return;
    }

    const parsed = parseOverId(String(over.id));

    if (!parsed) {
      resetDragState();

      return;
    }

    const { day, timeColIndex } = parsed;
    let mouseEvent: MousePosition | null = null;

    if (dragOverPosition !== null) {
      mouseEvent = {
        clientX: dragOverPosition.x,
        clientY: dragOverPosition.y,
      };
    } else if (hasClientPosition(event.activatorEvent)) {
      mouseEvent = event.activatorEvent;
    }

    const finalPosition = calculateFinalPosition(
      sessionData,
      day,
      timeColIndex,
      mouseEvent
    );

    if (!finalPosition) {
      resetDragState();

      return;
    }

    update(
      sessionData.id,
      finalPosition.day,
      finalPosition.start,
      finalPosition.end
    );
    resetDragState();
  }

  function handleDragCancel(): void {
    setActiveSession(null);
    setSnappedPreview(null);
    setDragOverPosition(null);
    dragStartRef.current = null;
    setDragState(null);
  }

  function handlePointerDown(
    e: React.PointerEvent<HTMLDivElement>,
    day: GenElectiveOption["class"][number]["day"],
    timeColIndex: number
  ): void {
    // Only allow left mouse button (0) or touch
    if (e.pointerType === "mouse" && e.button !== 0) {
      return;
    }

    // Don't create new class if vaul/sheet is open
    if (openClassKey !== null) {
      return;
    }

    // Don't create new class if resizing
    if (resizeState !== null) {
      return;
    }

    // Only allow creating new class if clicking directly on the grid cell background
    // This prevents clicks on children (SessionBlock, etc.) or overlaying elements (sheets, dialogs, etc.)
    if (e.target !== e.currentTarget) {
      return;
    }

    // Capture pointer for touch events to receive move events outside element
    if (e.pointerType === "touch") {
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;

    const { slotIndex } = get30MinuteSlotFromPosition(
      x,
      cellSize,
      timeColIndex,
      timeRange
    );

    dragStartRef.current = { day, timeColIndex, x };
    setDragState({ day, endSlot: slotIndex, startSlot: slotIndex });
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>): void {
    if (!(dragStartRef.current && dragState)) {
      return;
    }

    // Don't update drag state if vaul/sheet is open
    if (openClassKey !== null) {
      return;
    }

    const dayRow = e.currentTarget.closest<HTMLElement>("[data-day-row]");

    if (dayRow === null) {
      return;
    }

    const rect = dayRow.getBoundingClientRect();
    const x = e.clientX - rect.left - dayColumnWidth;

    if (x < 0) {
      return;
    }

    const timeColIndex = Math.floor(x / cellSize);

    if (timeColIndex < 0 || timeColIndex >= timeSlots.length) {
      return;
    }

    const cellX = x - timeColIndex * cellSize;

    const { slotIndex } = get30MinuteSlotFromPosition(
      cellX,
      cellSize,
      timeColIndex,
      timeRange
    );

    const startSlot = Math.min(dragState.startSlot, slotIndex);
    const endSlot = Math.max(dragState.startSlot, slotIndex);

    setDragState({ ...dragState, endSlot, startSlot });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>): void {
    // Release pointer capture if it was set
    if (
      e.pointerType === "touch" &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!(dragState && dragStartRef.current)) {
      dragStartRef.current = null;
      setDragState(null);

      return;
    }

    // Don't create new class if vaul/sheet is open
    if (openClassKey !== null) {
      dragStartRef.current = null;
      setDragState(null);

      return;
    }

    const startSlot = Math.min(dragState.startSlot, dragState.endSlot);
    const endSlot = Math.max(dragState.startSlot, dragState.endSlot);
    const duration = (endSlot - startSlot) * SLOT_DURATION_MINUTES;

    if (duration >= MIN_DRAG_DURATION) {
      const startTime = getTimeFrom30MinuteSlot(startSlot, timeRange);
      const endTime = getTimeFrom30MinuteSlot(endSlot + 1, timeRange);
      const createdSession = addCustom(term, dragState.day, startTime, endTime);

      if (createdSession) {
        const classKey = getClassKey(createdSession);
        setNewClassKey(classKey);
        setOpenClassKey(classKey);
      }
    }

    dragStartRef.current = null;
    setDragState(null);
  }

  const resizeColors =
    resizePreview &&
    getSessionColorClasses(
      resizePreview.session,
      courseColors,
      colorMode,
      false
    );

  const dragColors =
    activeSession &&
    getSessionColorClasses(activeSession, courseColors, colorMode, false);

  return (
    <DndContext
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      onDragStart={handleDragStart}
      sensors={sensors}
    >
      <div style={{ width: `${minWidth}px` }}>
        <div
          className={cn("grid border border-border", styles?.borderTop)}
          style={{
            gridTemplateColumns: `${dayColumnWidth}px repeat(${timeSlots.length}, ${cellSize}px)`,
          }}
        >
          <div className="sticky left-0 z-10 border-r border-border bg-muted p-2 text-center text-xs font-medium text-muted-foreground">
            {t("days_time.day")}
          </div>
          {timeSlots.map((time) => (
            <div
              className="border-r border-border bg-muted/50 p-2 text-center text-xs font-medium text-muted-foreground last:border-r-0"
              key={time}
            >
              {time}
            </div>
          ))}
        </div>

        <div
          className={cn(
            "relative border-r border-b border-l border-border",
            styles?.borderBottom
          )}
          ref={gridRef}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            ref={leavingRef}
          />
          {visibleDays.map((day) => (
            <div
              className={cn(
                "grid border-b border-border last:border-b-0",
                dragState && "cursor-crosshair select-none"
              )}
              data-day-row={day}
              key={day}
              onPointerLeave={handlePointerUp}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              style={{
                gridTemplateColumns: `${dayColumnWidth}px repeat(${timeSlots.length}, ${cellSize}px)`,
              }}
            >
              <div
                className="sticky left-0 z-40 flex items-center justify-center border-r border-border bg-muted text-xs font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                data-day-label
                tabIndex={-1}
              >
                {t(`days_short.${day.toLowerCase()}`)}
              </div>
              {timeSlots.map((time, timeColIndex) => {
                const cellClasses = getClassesForCell(
                  day,
                  timeColIndex,
                  sessions,
                  timeRange
                );

                const firstColClasses = cellClasses.filter((session) =>
                  isFirstCol(session, timeColIndex, timeRange)
                );

                const dropId = `${day}-${timeColIndex}`;

                return (
                  <DroppableCell id={dropId} key={dropId}>
                    <div
                      aria-label={`${t(`days_time.${day.toLowerCase()}`)} ${time} - ${t("schedule.drag_to_create")}`}
                      className="relative touch-none border-r border-border bg-background last:border-r-0"
                      onPointerDown={(e) => {
                        handlePointerDown(e, day, timeColIndex);
                      }}
                      style={{ height: `${rowHeight}px` }}
                    >
                      {firstColClasses.map((session) => {
                        const classKey = getClassKey(session);

                        const isResizingThis =
                          resizeState?.session.id === session.id;

                        // Hide the block being resized - we'll show a preview instead
                        if (isResizingThis) {
                          return null;
                        }

                        return session.type === "custom" ? (
                          <DraggableBlock
                            allSessions={sessions}
                            defaultEditMode={classKey === newClassKey}
                            isResizing={resizeState !== null}
                            key={classKey}
                            onOpenChange={handleOpenChange}
                            onResizeStart={handleResizeStart}
                            openClassKey={openClassKey}
                            session={session}
                            subTextClass={subTextClass}
                            textClass={textClass}
                            timeRange={timeRange}
                          />
                        ) : (
                          <SessionBlock
                            allSessions={sessions}
                            key={classKey}
                            onOpenChange={handleOpenChange}
                            openClassKey={openClassKey}
                            session={session}
                            subTextClass={subTextClass}
                            textClass={textClass}
                            timeRange={timeRange}
                          />
                        );
                      })}
                      {/* Resize preview */}
                      {resizePreview &&
                        resizePreview.session.day === day &&
                        timeColIndex === resizePreview.startCol && (
                          <div
                            className={cn(
                              "absolute inset-y-0 z-30 m-0.5 cursor-ew-resize rounded border p-1.5 select-none",
                              textClass,
                              resizeColors?.block
                            )}
                            style={{
                              left: `${resizePreview.startOffset * 100}%`,
                              width: `calc(${resizePreview.span * 100}% - 0.25rem)`,
                            }}
                          >
                            {resizeState?.edge === "left" && (
                              <div className="absolute inset-y-1 -left-2 w-1 rounded-full bg-primary" />
                            )}
                            {resizeState?.edge === "right" && (
                              <div className="absolute inset-y-1 -right-2 w-1 rounded-full bg-primary" />
                            )}
                            <div className={cn("min-w-0", resizeColors?.text)}>
                              <div className="truncate">
                                {resizePreview.session.courseCode}
                              </div>
                              <div className="truncate">
                                <span className="font-bold">
                                  {resizePreview.session.courseName}
                                </span>
                              </div>
                              <div
                                className={cn(
                                  "truncate opacity-80",
                                  subTextClass
                                )}
                              >
                                {resizePreview.start} - {resizePreview.end}
                              </div>
                            </div>
                          </div>
                        )}
                      {/* Creating new block preview */}
                      {dragState &&
                        dragState.day === day &&
                        (() => {
                          const startSlot = Math.min(
                            dragState.startSlot,
                            dragState.endSlot
                          );

                          const endSlot = Math.max(
                            dragState.startSlot,
                            dragState.endSlot
                          );

                          const startTime = getTimeFrom30MinuteSlot(
                            startSlot,
                            timeRange
                          );

                          const endTime = getTimeFrom30MinuteSlot(
                            endSlot + 1,
                            timeRange
                          );

                          const position = getTimeSlotPosition(
                            startTime,
                            endTime,
                            timeRange
                          );

                          if (position && timeColIndex === position.startCol) {
                            return (
                              <div
                                className={`absolute inset-y-0 z-30 m-0.5 rounded border border-dashed border-primary bg-primary/20 p-1.5 select-none ${textClass}`}
                                style={{
                                  left: `${position.startOffset * 100}%`,
                                  width: `calc(${position.span * 100}% - 0.25rem)`,
                                }}
                              >
                                <div className="min-w-0">
                                  <div className="truncate font-medium text-primary-foreground">
                                    {t("schedule.unassigned_class")}
                                  </div>
                                  <div
                                    className={`truncate ${subTextClass} text-primary-foreground/80`}
                                  >
                                    {formatTimeRange(startTime, endTime)}
                                  </div>
                                </div>
                              </div>
                            );
                          }

                          return null;
                        })()}
                      {/* Drag (move) preview */}
                      {snappedPreview &&
                        snappedPreview.day === day &&
                        timeColIndex === snappedPreview.startCol && (
                          <div
                            className={`absolute inset-y-0 z-30 m-0.5 rounded border border-dashed border-primary bg-primary/20 p-1.5 select-none ${textClass}`}
                            style={{
                              left: `${snappedPreview.startOffset * 100}%`,
                              width: `calc(${snappedPreview.span * 100}% - 0.25rem)`,
                            }}
                          >
                            <div className="min-w-0">
                              <div className="truncate font-medium text-primary-foreground">
                                {activeSession?.courseCode ??
                                  t("schedule.unassigned_class")}
                              </div>
                              <div
                                className={`truncate ${subTextClass} text-primary-foreground/80`}
                              >
                                {formatTimeRange(
                                  snappedPreview.start,
                                  snappedPreview.end
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                    </div>
                  </DroppableCell>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {activeSession ? (
          <div
            className={cn(
              "m-0.5 rounded border p-1.5 opacity-80",
              textClass,
              dragColors?.block,
              dragColors?.text
            )}
          >
            <div className="font-medium">{activeSession.courseCode}</div>
            <div className={subTextClass}>
              {activeSession.start}–{activeSession.end}
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
