export type DismissAction = "close" | "confirm-discard" | "exit-edit";

interface DismissState {
  hasUnsavedChanges: boolean;
  isEditing: boolean;
}

export function getDismissAction({
  hasUnsavedChanges,
  isEditing,
}: DismissState): DismissAction {
  if (!isEditing) {
    return "close";
  }

  return hasUnsavedChanges ? "confirm-discard" : "exit-edit";
}
