import { useState } from "react";
import { useTranslation } from "react-i18next";

import { CourseVaulContent } from "@/components/course/vaul/content";
import { useCourseVaulContext } from "@/components/course/vaul/context";
import { getDismissAction } from "@/components/course/vaul/dismiss";
import { CourseVaulForm } from "@/components/course/vaul/form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function CourseVaulSheet() {
  const {
    open,
    setOpen,
    isEditing,
    setIsEditing,
    draftRef,
    children,
    style,
    className,
    session,
  } = useCourseVaulContext();

  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const { t } = useTranslation();

  function handleSheetOpenChange(nextOpen: boolean): void {
    if (nextOpen) {
      setOpen(true);

      return;
    }

    const action = getDismissAction({
      hasUnsavedChanges: draftRef.current?.hasUnsavedChanges() ?? false,
      isEditing,
    });

    if (action === "confirm-discard") {
      setShowDiscardDialog(true);
    } else if (action === "exit-edit") {
      setIsEditing(false);
    } else {
      setOpen(false);
    }
  }

  function handleDiscard(): void {
    setShowDiscardDialog(false);
    setOpen(false);
  }

  return (
    <>
      <div
        className={cn(className, "transition-all duration-300 ease-out")}
        onClick={() => {
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
        }}
        role="button"
        style={style}
        tabIndex={0}
      >
        {children}
      </div>
      <Sheet onOpenChange={handleSheetOpenChange} open={open}>
        <SheetContent
          className={cn(
            "flex h-full w-[80vw] flex-col rounded-l-lg border-l p-6 text-foreground sm:w-[60vw] lg:w-[40vw] xl:w-[20vw]",
            // Nested dialogs render no backdrop of their own, so the sheet covers itself.
            "after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:bg-black/10 after:opacity-0 after:transition-opacity after:duration-100 data-nested-dialog-open:after:opacity-100 supports-backdrop-filter:after:backdrop-blur-xs"
          )}
          showCloseButton={false}
          side="right"
        >
          {session ? (
            <div className="flex h-full flex-col space-y-6 overflow-y-auto">
              {isEditing ? <CourseVaulForm /> : <CourseVaulContent />}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="text-muted-foreground">
                {t("courses.no_course_info")}
              </p>
            </div>
          )}
          <AlertDialog
            onOpenChange={setShowDiscardDialog}
            open={showDiscardDialog}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {t("form.unsaved_changes.title")}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {t("form.unsaved_changes.description")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>
                  {t("form.unsaved_changes.stay")}
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDiscard}
                  variant="destructive"
                >
                  {t("form.unsaved_changes.discard")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </SheetContent>
      </Sheet>
    </>
  );
}
