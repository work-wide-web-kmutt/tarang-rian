import { useState } from "react";
import type { ComponentProps } from "react";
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
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

type DrawerChangeEventDetails = Parameters<
  NonNullable<ComponentProps<typeof Drawer>["onOpenChange"]>
>[1];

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

  function handleDrawerOpenChange(
    nextOpen: boolean,
    { cancel }: DrawerChangeEventDetails
  ): void {
    if (nextOpen) {
      setOpen(true);

      return;
    }

    const action = getDismissAction({
      hasUnsavedChanges: draftRef.current?.hasUnsavedChanges() ?? false,
      isEditing,
    });

    if (action === "close") {
      setOpen(false);

      return;
    }

    // Tells a swipe that the panel stays, so it moves back instead of out.
    cancel();

    if (action === "confirm-discard") {
      setShowDiscardDialog(true);
    } else {
      setIsEditing(false);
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
      <Drawer onOpenChange={handleDrawerOpenChange} open={open}>
        <DrawerContent showCloseButton={false}>
          {session ? (
            <div className="flex flex-1 flex-col space-y-6 overflow-y-auto overscroll-contain">
              {isEditing ? (
                <>
                  <DrawerTitle className="sr-only">
                    {t("course.edit")}
                  </DrawerTitle>
                  <CourseVaulForm />
                </>
              ) : (
                <CourseVaulContent />
              )}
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
        </DrawerContent>
      </Drawer>
    </>
  );
}
