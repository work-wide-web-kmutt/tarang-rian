import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Logo } from "@/components/logo";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  component: HomeComponent,
});

function HomeComponent() {
  const { t } = useTranslation();
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- mount state prevents hydration mismatch
    setMounted(true);
  }, []);

  const backgroundSrc =
    mounted && resolvedTheme === "dark"
      ? "/static/backgrounds/home-dark-mode.webp"
      : "/static/backgrounds/home-light-mode.webp";

  return (
    <div className="relative min-h-dvh">
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">
        <div className="w-full border-t-2 border-dashed border-border">
          <div className="max-w-8xl container mx-auto px-12">
            {mounted && (
              <div className="overflow-hidden px-0.5">
                <img
                  alt=""
                  className="max-h-80 w-full object-cover object-center"
                  src={backgroundSrc}
                />
              </div>
            )}
          </div>
        </div>
        <div className="w-full border-t-2 border-dashed border-border py-6">
          <div className="max-w-8xl container mx-auto px-18">
            <Logo size="2xl" />
          </div>
        </div>
        <div className="w-full border-y-2 border-dashed border-border py-6">
          <div className="max-w-8xl container mx-auto px-18">
            <div className="text-4xl">{t("home_title_1")}</div>
            <div className="text-4xl font-bold">{t("home_title_2")}</div>
          </div>
        </div>
        <div className="w-full">
          <div className="max-w-8xl container mx-auto flex gap-2 px-18 py-6">
            <Link to="/courses">
              <Button size="lg">{t("checkout_courses")}</Button>
            </Link>
            <Link to="/schedule">
              <Button size="lg" variant="secondary">
                {t("plan_schedule")}
              </Button>
            </Link>
          </div>
        </div>
      </div>
      <div className="max-w-8xl relative z-0 container mx-auto h-dvh bg-background px-12">
        <div className="h-full w-full border-x-2 border-dashed border-border" />
      </div>
    </div>
  );
}
