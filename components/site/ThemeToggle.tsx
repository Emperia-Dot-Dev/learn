"use client";

import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/components/i18n/I18n";

/** Switches between light and dark. Both icons are rendered; CSS shows the right one. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { t } = useI18n();

  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be unavailable; the choice then lasts for this visit.
    }
  }

  return (
    <button type="button" onClick={toggle} className={className} aria-label={t.common.theme}>
      <Moon className="size-[1.15rem] dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-[1.15rem] dark:block" aria-hidden="true" />
    </button>
  );
}
