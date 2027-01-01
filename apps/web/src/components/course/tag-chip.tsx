import { Toggle } from "@base-ui/react/toggle";
import { CheckIcon, PlusIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface TagChipProps {
  tag: string;
  pressed: boolean;
  onToggle: () => void;
  size?: "sm" | "default";
  children?: React.ReactNode;
  label?: string;
  muted?: boolean;
}

/** A square tag that fills from the left when chosen. */
export function TagChip({
  tag,
  pressed,
  onToggle,
  size = "default",
  children,
  label,
  muted = false,
}: TagChipProps) {
  return (
    <Toggle
      aria-label={label}
      className={cn(
        "group/chip relative isolate inline-flex shrink-0 cursor-pointer touch-manipulation items-center overflow-hidden border border-border bg-background text-xs font-medium whitespace-nowrap transition-[color,border-color,scale] duration-150 outline-none select-none hover:bg-muted focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-95 data-pressed:border-primary data-pressed:text-primary-foreground motion-reduce:transition-none motion-reduce:active:scale-100 dark:bg-input/30",
        size === "sm" ? "h-6 gap-1 px-1.5" : "h-8 gap-1.5 px-2.5",
        muted && "text-muted-foreground"
      )}
      onPressedChange={onToggle}
      pressed={pressed}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 origin-left scale-x-0 bg-primary transition-transform duration-150 ease-out group-data-pressed/chip:scale-x-100 motion-reduce:transition-none"
      />
      <span aria-hidden="true" className="relative size-3">
        <PlusIcon className="absolute inset-0 size-3 text-muted-foreground transition-[opacity,rotate] duration-150 group-data-pressed/chip:rotate-90 group-data-pressed/chip:opacity-0 motion-reduce:transition-none" />
        <CheckIcon className="absolute inset-0 size-3 scale-50 opacity-0 transition-[opacity,scale] duration-150 group-data-pressed/chip:scale-100 group-data-pressed/chip:opacity-100 motion-reduce:transition-none" />
      </span>
      {tag}
      {children}
    </Toggle>
  );
}
