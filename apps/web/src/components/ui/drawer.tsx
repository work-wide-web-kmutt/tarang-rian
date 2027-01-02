import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer";
import { XIcon } from "lucide-react";
import { useRef } from "react";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import { useIsPhone } from "@/hooks/use-is-phone";
import { cn } from "@/lib/utils";

/**
 * A panel that opens from the bottom on phones and from the right on desktop.
 * Both are the same mounted drawer, so crossing the breakpoint keeps whatever
 * is being edited inside it.
 */
function Drawer({ ...props }: DrawerPrimitive.Root.Props) {
  const isPhone = useIsPhone();

  return (
    <DrawerPrimitive.Root
      data-slot="drawer"
      swipeDirection={isPhone ? "down" : "right"}
      {...props}
    />
  );
}

function DrawerTrigger({ ...props }: DrawerPrimitive.Trigger.Props) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerOverlay({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props) {
  return (
    <DrawerPrimitive.Backdrop
      className={cn(
        "fixed inset-0 z-100 bg-black/10 text-xs/relaxed supports-backdrop-filter:backdrop-blur-xs data-open:pointer-events-auto data-closed:pointer-events-none",
        "md:duration-100 md:data-open:animate-in md:data-open:fade-in-0 md:data-closed:animate-out md:data-closed:fade-out-0",
        "max-md:min-h-dvh max-md:opacity-[calc(1-var(--drawer-swipe-progress))] max-md:transition-opacity max-md:duration-200 max-md:data-ending-style:opacity-0 max-md:data-starting-style:opacity-0 max-md:data-swiping:duration-0 max-md:supports-[-webkit-touch-callout:none]:absolute max-md:motion-reduce:transition-none",
        className
      )}
      data-slot="drawer-overlay"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onTouchStart={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      {...props}
    />
  );
}

function DrawerContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DrawerPrimitive.Popup.Props & {
  showCloseButton?: boolean;
}) {
  const isPhone = useIsPhone();
  const popupRef = useRef<HTMLDivElement>(null);

  return (
    <DrawerPrimitive.Portal
      className="group/drawer-portal"
      data-slot="drawer-portal"
    >
      <DrawerOverlay />
      <DrawerPrimitive.VirtualKeyboardProvider>
        <DrawerPrimitive.Viewport
          className="pointer-events-none fixed inset-0 z-110"
          data-slot="drawer-viewport"
          onTouchStart={(e) => {
            // React bubbles this through the portal, where a long press would open the context menu
            // of the class block that owns the panel.
            e.stopPropagation();
          }}
        >
          <DrawerPrimitive.Popup
            className={cn(
              "pointer-events-auto fixed flex flex-col bg-background bg-clip-padding text-xs/relaxed text-foreground shadow-lg max-md:outline-none",
              "md:inset-y-0 md:right-0 md:h-full md:w-96 md:rounded-l-lg md:border-l md:transition md:duration-200 md:ease-in-out md:data-open:animate-in md:data-open:fade-in-0 md:data-open:slide-in-from-right-10 md:data-closed:animate-out md:data-closed:fade-out-0 md:data-closed:slide-out-to-right-10",
              "max-md:inset-x-0 max-md:bottom-(--drawer-keyboard-inset,0px) max-md:max-h-[min(100dvh-6rem,100dvh-1rem-var(--drawer-keyboard-inset,0px))] max-md:transform-[translate3d(0,var(--drawer-swipe-movement-y),0)] max-md:rounded-t-lg max-md:border-t max-md:transition-transform max-md:duration-200 max-md:ease-out max-md:data-ending-style:transform-[translate3d(0,calc(100%+var(--drawer-keyboard-inset,0px)+2px),0)] max-md:data-ending-style:duration-[calc(var(--drawer-swipe-strength)*200ms)] max-md:data-starting-style:transform-[translate3d(0,calc(100%+2px),0)] max-md:data-swiping:duration-0 max-md:data-swiping:select-none max-md:motion-reduce:transition-none",
              // Covers the gap below the panel when it is pulled up past its resting place.
              "max-md:before:pointer-events-none max-md:before:absolute max-md:before:inset-x-0 max-md:before:top-full max-md:before:h-12 max-md:before:bg-background",
              // Nested dialogs render no backdrop of their own, so the panel covers itself.
              "after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] after:bg-black/10 after:opacity-0 after:transition-opacity after:duration-100 group-has-[[data-slot=alert-dialog-content][data-open]]/drawer-portal:after:opacity-100 supports-backdrop-filter:after:backdrop-blur-xs",
              className
            )}
            // Desktop closes the panel by button, Escape or a click outside, never by dragging it.
            data-base-ui-swipe-ignore={isPhone ? undefined : ""}
            data-slot="drawer-content"
            initialFocus={(interactionType) =>
              isPhone || interactionType === "touch" ? popupRef.current : true
            }
            ref={popupRef}
            {...props}
          >
            <div
              aria-hidden="true"
              className="flex h-6 shrink-0 touch-none items-center justify-center md:hidden"
              data-slot="drawer-handle"
            >
              <div className="h-1 w-12 rounded-full bg-muted-foreground/40" />
            </div>
            <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col p-6 max-md:pt-2 max-md:pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              {children}
            </DrawerPrimitive.Content>
            {showCloseButton && (
              <DrawerPrimitive.Close
                data-slot="drawer-close"
                render={
                  <Button
                    className="absolute top-3 right-3"
                    size="icon-sm"
                    variant="ghost"
                  />
                }
              >
                <XIcon />
                <span className="sr-only">Close</span>
              </DrawerPrimitive.Close>
            )}
          </DrawerPrimitive.Popup>
        </DrawerPrimitive.Viewport>
      </DrawerPrimitive.VirtualKeyboardProvider>
    </DrawerPrimitive.Portal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-0.5", className)}
      data-slot="drawer-header"
      {...props}
    />
  );
}

function DrawerTitle({ className, ...props }: DrawerPrimitive.Title.Props) {
  return (
    <DrawerPrimitive.Title
      className={cn("text-sm font-medium text-foreground", className)}
      data-slot="drawer-title"
      {...props}
    />
  );
}

export { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger };
