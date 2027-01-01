import { Link } from "@tanstack/react-router";
import { BookOpen, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";

import { ThemeDropdown } from "@/components/header/dropdown";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";

export function Header() {
  const { t } = useTranslation();

  return (
    <div className="w-full">
      <div className="max-w-8xl container mx-auto flex h-fit w-full items-center justify-between px-6 py-3 md:px-16">
        <Logo size="sm" />
        <div className="block md:hidden">
          <ThemeDropdown />
        </div>
        <div className="hidden items-center justify-center gap-2 md:flex">
          <Link to="/courses">
            <Button size="lg" variant="ghost">
              <BookOpen className="size-4" />
              <span>{t("nav.courses")}</span>
            </Button>
          </Link>

          <Link to="/schedule">
            <Button size="lg" variant="ghost">
              <Calendar className="size-4" />
              <span>{t("nav.schedule")}</span>
            </Button>
          </Link>
          <ThemeSwitcher />
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
