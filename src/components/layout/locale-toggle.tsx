"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useLocale } from "next-intl";

export function LocaleToggle() {
  const locale = useLocale();
  const router = useRouter();

  function toggleLocale() {
    const next = locale === "el" ? "en" : "el";
    document.cookie = `NEXT_LOCALE=${next};path=/;max-age=31536000`;
    router.refresh();
  }

  return (
    <Button variant="outline" size="sm" onClick={toggleLocale}>
      {locale === "el" ? "EN" : "EL"}
    </Button>
  );
}
