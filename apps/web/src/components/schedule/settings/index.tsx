import { Search, Settings } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  filterSettings,
  getSettingsRegistry,
} from "@/components/schedule/settings/settings-registry";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

interface ScheduleSettingsProps {
  triggerClassName?: string;
  onOpenChange?: (open: boolean) => void;
}

export function ScheduleSettings({
  triggerClassName,
  onOpenChange,
}: ScheduleSettingsProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  function handleOpenChange(newOpen: boolean): void {
    setOpen(newOpen);

    if (!newOpen) {
      setSearchQuery("");
    }

    onOpenChange?.(newOpen);
  }

  const settingsRegistry = useMemo(() => getSettingsRegistry(t), [t]);

  const filteredSettings = useMemo(
    () => filterSettings(settingsRegistry, searchQuery),
    [settingsRegistry, searchQuery]
  );

  const hasResults = filteredSettings.length > 0;
  const hasQuery = searchQuery.trim() !== "";

  return (
    <Drawer onOpenChange={handleOpenChange} open={open}>
      <DrawerTrigger
        aria-label={t("settings.title")}
        className={cn(
          buttonVariants({ size: "sm", variant: "outline" }),
          triggerClassName
        )}
      >
        <Settings className="size-5 sm:size-4" />
        <span className="hidden sm:inline">{t("settings.title")}</span>
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader className="pr-10">
          <DrawerTitle>{t("settings.title")}</DrawerTitle>
        </DrawerHeader>

        <div className="mt-6 flex flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto overscroll-contain">
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <Search className="size-4" />
            </InputGroupAddon>
            <InputGroupInput
              aria-label={t("settings.search_placeholder")}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              placeholder={t("settings.search_placeholder")}
              type="search"
              value={searchQuery}
            />
          </InputGroup>

          {(() => {
            if (hasResults) {
              return (
                <div className="space-y-6">
                  {filteredSettings.map((group) => (
                    <div className="space-y-3" key={group.id}>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        {t(group.header)}
                      </h3>
                      {group.items.map((item) => (
                        <div key={item.id}>{item.render()}</div>
                      ))}
                    </div>
                  ))}
                </div>
              );
            }

            if (hasQuery) {
              return (
                <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
                  <p className="text-sm text-muted-foreground">
                    {t("settings.search_no_results")}
                  </p>
                  <Button
                    onClick={() => {
                      setSearchQuery("");
                    }}
                    type="button"
                  >
                    {t("settings.search_clear")}
                  </Button>
                </div>
              );
            }

            return (
              <div className="space-y-6">
                {settingsRegistry.map((group) => (
                  <div className="space-y-3" key={group.id}>
                    <h3 className="text-sm font-medium text-muted-foreground">
                      {t(group.header)}
                    </h3>
                    {group.items.map((item) => (
                      <div key={item.id}>{item.render()}</div>
                    ))}
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
