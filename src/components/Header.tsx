"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ui, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

// Each language is written in its own script, so a reader can always find theirs.
const LANGUAGES: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "bn", label: "বাংলা" },
];

export function Header() {
  const [lang, setLang] = useLang();

  // Tell the browser (and screen readers) which language the page is in.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">VisaReady BD</h1>
        <div role="group" aria-label={ui.languageLabel[lang]} className="flex gap-1">
          {LANGUAGES.map((language) => (
            <Button
              key={language.id}
              size="sm"
              variant={language.id === lang ? "default" : "ghost"}
              aria-pressed={language.id === lang}
              onClick={() => setLang(language.id)}
            >
              {language.label}
            </Button>
          ))}
        </div>
      </div>
      <p className="text-muted-foreground">{ui.appDescription[lang]}</p>
    </header>
  );
}

export function Footer() {
  const [lang] = useLang();
  return <footer className="text-xs text-muted-foreground">{ui.footer[lang]}</footer>;
}
