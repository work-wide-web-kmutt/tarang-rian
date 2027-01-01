import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CSSProperties, ReactNode, RefObject } from "react";

import type { SelectedClassSession } from "@/stores/selected";
import { useSelectedGenElectivesActions } from "@/stores/selected";

export interface CourseDraftHandle {
  hasUnsavedChanges: () => boolean;
}

interface CourseVaulContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  isEditing: boolean;
  setIsEditing: (isEditing: boolean) => void;
  draftRef: RefObject<CourseDraftHandle | null>;
  children: ReactNode;
  style?: CSSProperties;
  className?: string;
  session?: SelectedClassSession;
  overlappingSessions: SelectedClassSession[];
  handleRemove: () => void;
}

const CourseVaulContext = createContext<CourseVaulContextValue | null>(null);

const EMPTY_OVERLAPPING_SESSIONS: SelectedClassSession[] = [];

interface CourseVaulProviderProps {
  children: ReactNode;
  triggerChildren: ReactNode;
  style?: CSSProperties;
  className?: string;
  onOpenChange?: (open: boolean) => void;
  session?: SelectedClassSession;
  overlappingSessions?: SelectedClassSession[];
  shouldOpen?: boolean;
  defaultEditMode?: boolean;
}

export function CourseVaulProvider({
  children,
  triggerChildren,
  style,
  className,
  onOpenChange,
  session,
  overlappingSessions = EMPTY_OVERLAPPING_SESSIONS,
  shouldOpen = false,
  defaultEditMode = false,
}: CourseVaulProviderProps) {
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const draftRef = useRef<CourseDraftHandle | null>(null);
  const { remove } = useSelectedGenElectivesActions();

  useEffect(() => {
    if (shouldOpen) {
      // oxlint-disable-next-line react/set-state-in-effect -- synchronize controlled open state from parent props
      setOpen(true);

      if (defaultEditMode) {
        setIsEditing(true);
      }
    } else if (!shouldOpen && open) {
      setOpen(false);
    }
  }, [shouldOpen, open, defaultEditMode]);

  useEffect(() => {
    if (!open) {
      // oxlint-disable-next-line react/set-state-in-effect -- reset edit state when controlled sheet closes
      setIsEditing(false);
    }
  }, [open]);

  const handleSetOpen = useCallback(
    (newOpen: boolean) => {
      setOpen(newOpen);
      onOpenChange?.(newOpen);
    },
    [onOpenChange]
  );

  const handleRemove = useCallback(() => {
    if (!session) {
      return;
    }

    remove(session.id);
    handleSetOpen(false);
  }, [session, remove, handleSetOpen]);

  const contextValue = useMemo(
    () => ({
      children: triggerChildren,
      className,
      draftRef,
      handleRemove,
      isEditing,
      open,
      overlappingSessions,
      session,
      setIsEditing,
      setOpen: handleSetOpen,
      style,
    }),
    [
      open,
      isEditing,
      handleSetOpen,
      triggerChildren,
      style,
      className,
      session,
      overlappingSessions,
      handleRemove,
    ]
  );

  return (
    <CourseVaulContext.Provider value={contextValue}>
      {children}
    </CourseVaulContext.Provider>
  );
}

export function useCourseVaulContext() {
  const context = useContext(CourseVaulContext);

  if (!context) {
    throw new Error(
      "useCourseVaulContext must be used within CourseVaulProvider"
    );
  }

  return context;
}
