import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import NumberFlow from "@number-flow/react";
import { XIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { TagChip } from "@/components/course/tag-chip";
import { TagPicker } from "@/components/course/tag-picker";
import { Button } from "@/components/ui/button";
import { CHIP_LIMIT, chipOptions, TAG_MATCHES } from "@/course/tag-filter";
import type { TagFilter } from "@/hooks/use-course-filters";
import { cn } from "@/lib/utils";

interface TagSelectorProps {
  filter: TagFilter;
  /** False when the term has no courses to count. */
  showCounts: boolean;
  ref?: React.Ref<HTMLDivElement>;
}

export function TagSelector({ filter, showCounts, ref }: TagSelectorProps) {
  const { t } = useTranslation();
  const { options, selected, toggle } = filter;

  if (options.length === 0) {
    return null;
  }

  const chips = chipOptions(options, selected);

  return (
    <div className="flex items-start gap-2 pr-2 md:pr-4">
      <div
        aria-label={t("tags.label")}
        className="flex min-w-0 flex-1 [scrollbar-width:none] gap-2 overflow-x-auto overscroll-x-contain px-4 py-1 md:flex-wrap"
        ref={ref}
        role="group"
      >
        {chips.map(({ count, tag }) => (
          <TagChip
            key={tag}
            label={
              showCounts ? t("tags.chip_label", { count, tag }) : undefined
            }
            onToggle={() => {
              toggle(tag);
            }}
            muted={showCounts && count === 0}
            pressed={selected.includes(tag)}
            tag={tag}
          >
            {showCounts && (
              <NumberFlow
                className="min-w-[2ch] text-right text-muted-foreground tabular-nums group-data-pressed/chip:text-primary-foreground"
                value={count}
              />
            )}
          </TagChip>
        ))}
      </div>
      {options.length > CHIP_LIMIT && (
        <div className="shrink-0 py-1">
          <TagPicker filter={filter} showCounts={showCounts} />
        </div>
      )}
    </div>
  );
}

/** How the chosen tags combine, and one tap to drop them all. */
export function TagSelectionBar({
  filter,
  onClear,
}: {
  filter: TagFilter;
  onClear: () => void;
}) {
  const { t } = useTranslation();
  const { match, selected, setMatch } = filter;

  if (selected.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      {selected.length > 1 && (
        <RadioGroup
          aria-label={t("tags.match")}
          className="relative isolate grid h-7 grid-cols-2 border border-border"
          onValueChange={setMatch}
          value={match}
        >
          <span
            aria-hidden="true"
            className={cn(
              "absolute inset-y-0 left-0 -z-10 w-1/2 bg-foreground transition-transform duration-150 ease-out motion-reduce:transition-none",
              match === "all" && "translate-x-full"
            )}
          />
          {TAG_MATCHES.map((value) => (
            <Radio.Root
              className="flex cursor-pointer touch-manipulation items-center justify-center px-2.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none data-checked:text-background"
              key={value}
              value={value}
            >
              {t(`tags.match_${value}`)}
            </Radio.Root>
          ))}
        </RadioGroup>
      )}
      <Button onClick={onClear} size="sm" variant="ghost">
        <XIcon />
        {t("tags.clear", { count: selected.length })}
      </Button>
    </div>
  );
}
