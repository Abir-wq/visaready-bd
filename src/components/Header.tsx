"use client";

import { useEffect } from "react";
import { RisingSun } from "@/components/RisingSun";
import { num, ui, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import { useReadiness } from "@/lib/useReadiness";

// Each language is written in its own script, so a reader can always find theirs.
const LANGUAGES: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "bn", label: "বাংলা" },
];

export function Header() {
  const [lang, setLang] = useLang();
  const { percent } = useReadiness();

  // Tell the browser (and screen readers) which language the page is in.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <header className="bg-field text-white">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-6 pb-8">
        <div className="flex items-center justify-between gap-4">
          <span className="font-heading text-lg font-semibold [font-stretch:110%]">
            VisaReady BD
          </span>
          <div
            role="group"
            aria-label={ui.languageLabel[lang]}
            className="flex rounded-full bg-white/10 p-0.5 text-sm"
          >
            {LANGUAGES.map((language) => (
              <button
                key={language.id}
                type="button"
                aria-pressed={language.id === lang}
                onClick={() => setLang(language.id)}
                className="rounded-full px-3 py-1 text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-pressed:bg-white aria-pressed:font-medium aria-pressed:text-field"
              >
                {language.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl leading-tight font-semibold text-balance [font-stretch:108%] sm:text-4xl">
              {ui.heroTitle[lang]}
            </h1>
            <p className="max-w-md text-white/75">{ui.appDescription[lang]}</p>
          </div>

          <div className="flex shrink-0 items-end gap-3">
            <div className="flex flex-col items-end leading-none">
              <span className="font-heading text-3xl font-semibold tabular-nums sm:text-4xl">
                {num(percent, lang)}%
              </span>
              <span className="mt-1 text-sm text-white/70">{ui.ready[lang]}</span>
            </div>
            <RisingSun
              percent={percent}
              label={`${ui.visaReadiness[lang]}: ${num(percent, lang)}%`}
            />
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const [lang] = useLang();
  return (
    <footer className="border-t pt-6 text-xs leading-relaxed text-muted-foreground">
      {ui.footer[lang]}
    </footer>
  );
}
