import { Select } from "@base-ui/react/select";
import { CheckIcon, SearchIcon, TagsIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import type { TagFilter } from "@/hooks/use-course-filters";

interface TagPickerProps {
  filter: TagFilter;
  showCounts: boolean;
}

/** Every tag in a searchable list, for when there are too many for chips. */
export function TagPicker({ filter, showCounts }: TagPickerProps) {
  const { t } = useTranslation();
  const label = t("tags.browse", { count: filter.options.length });

  return (
    <Select.FilterProvider autoHighlight>
      <Select.Root
        modal={false}
        multiple
        onValueChange={(tags) => {
          filter.setSelected(tags);
        }}
        value={filter.selected}
      >
        <Select.Trigger
          aria-label={label}
          render={<Button variant="outline" />}
        >
          <TagsIcon />
          <span className="hidden md:inline">{label}</span>
          <span className="tabular-nums md:hidden">
            {filter.options.length}
          </span>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner
            align="end"
            alignItemWithTrigger={false}
            className="isolate z-200"
            collisionPadding={8}
            sideOffset={4}
          >
            <Select.Popup className="flex max-h-[min(24rem,var(--available-height))] w-72 max-w-(--available-width) origin-(--transform-origin) flex-col bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 transition-[opacity,scale] duration-100 outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none">
              <div className="flex shrink-0 items-center gap-2 border-b px-2.5">
                <SearchIcon
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
                <Select.Input
                  aria-label={t("tags.search")}
                  className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-xs"
                  placeholder={t("tags.search")}
                />
              </div>
              <Select.Empty>
                <p className="p-4 text-center text-xs text-muted-foreground">
                  {t("tags.no_match")}
                </p>
              </Select.Empty>
              <Select.List className="min-h-0 overflow-y-auto overscroll-contain">
                {filter.options.map(({ count, tag }) => (
                  <Select.Item
                    className="flex min-h-9 cursor-pointer items-center gap-2 px-2.5 text-xs outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[selected]:font-semibold"
                    key={tag}
                    label={tag}
                    value={tag}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center border border-input in-data-[selected]:border-primary in-data-[selected]:bg-primary in-data-[selected]:text-primary-foreground">
                      <Select.ItemIndicator>
                        <CheckIcon className="size-3" />
                      </Select.ItemIndicator>
                    </span>
                    <Select.ItemText className="min-w-0 flex-1 truncate">
                      {tag}
                    </Select.ItemText>
                    {showCounts && (
                      <span className="text-muted-foreground tabular-nums">
                        {count}
                      </span>
                    )}
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </Select.FilterProvider>
  );
}
