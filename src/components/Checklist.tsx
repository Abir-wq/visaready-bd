"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DocumentCheck } from "@/components/DocumentCheck";
import { documents, visaTypes } from "@/data/visaRules";
import { num, ui, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import { useReadiness } from "@/lib/useReadiness";
import { cn } from "@/lib/utils";

const flightBooking = documents.find((doc) => doc.id === "flight-booking");

function countText(doneCount: number, total: number, lang: Lang) {
  return lang === "bn"
    ? `${num(total, lang)}টি আবশ্যক কাগজের মধ্যে ${num(doneCount, lang)}টি প্রস্তুত`
    : `${doneCount} of ${total} required documents ready`;
}

export function Checklist() {
  const [lang] = useLang();
  const { visaType, setVisaType, done, setDone, docs, required, requiredDone } = useReadiness();

  function toggle(id: string, checked: boolean) {
    setDone((prev) => ({ ...prev, [id]: checked }));
  }

  return (
    <section className="flex flex-col gap-5" aria-labelledby="documents-title">
      <div className="flex flex-col gap-3">
        <h2 id="documents-title" className="text-2xl font-semibold">
          {ui.documentsTitle[lang]}
        </h2>

        {/* Visa type: only 3 options, so show all of them */}
        <div
          role="group"
          aria-label={ui.visaTypeLabel[lang]}
          className="inline-flex w-fit rounded-lg bg-muted p-1"
        >
          {visaTypes.map((type) => (
            <button
              key={type.id}
              type="button"
              aria-pressed={type.id === visaType}
              onClick={() => setVisaType(type.id)}
              className="rounded-md px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:font-medium aria-pressed:text-field aria-pressed:shadow-sm"
            >
              {type.label[lang]}
            </button>
          ))}
        </div>

        <p className="text-sm text-muted-foreground" aria-live="polite">
          {countText(requiredDone, required.length, lang)}
        </p>
      </div>

      {/* Honest privacy notice: the free AI tier may use uploads to improve Google's products */}
      <div className="rounded-lg border border-dashed border-input bg-card/60 p-3 text-xs leading-relaxed text-muted-foreground">
        <p>
          <span className="font-medium text-foreground">{ui.aiDemoTitle[lang]}</span>{" "}
          {ui.aiDemoBody[lang]}
        </p>
        {flightBooking && (
          <p className="mt-1">
            <span className="font-medium text-foreground">{ui.quickTest[lang]}</span>{" "}
            {ui.quickTestBefore[lang]}
            <a
              className="text-field underline underline-offset-4 hover:text-field-deep"
              href="#doc-flight-booking"
            >
              {flightBooking.title[lang]}
            </a>
            {ui.quickTestAfter[lang]}
          </p>
        )}
      </div>

      <ul className="flex flex-col gap-3">
        {docs.map((doc) => {
          const isDone = Boolean(done[doc.id]);
          return (
            <li key={doc.id} id={`doc-${doc.id}`} className="scroll-mt-6">
              <Card
                size="sm"
                className={cn(
                  "transition-shadow",
                  // A finished document gets a green edge, visible while scrolling.
                  isDone && "shadow-[inset_4px_0_0_var(--field)] ring-field/25"
                )}
              >
                <CardContent className="flex gap-3">
                  <Checkbox
                    id={doc.id}
                    className="mt-1"
                    checked={isDone}
                    onCheckedChange={(checked) => toggle(doc.id, checked)}
                  />
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor={doc.id}
                        className="font-heading text-base font-medium leading-snug"
                      >
                        {doc.title[lang]}
                      </label>
                      {doc.optional && (
                        <Badge variant="outline">{ui.ifApplicable[lang]}</Badge>
                      )}
                      {doc.copies === "original+copy" && (
                        <Badge variant="secondary">{ui.originalPlusCopy[lang]}</Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground">{doc.details[lang]}</p>
                    <a
                      href={doc.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-fit text-xs text-muted-foreground underline underline-offset-4 hover:text-field"
                    >
                      {ui.officialSource[lang]}
                    </a>
                    <DocumentCheck
                      docId={doc.id}
                      visaType={visaType}
                      samples={doc.samples}
                      lang={lang}
                    />
                  </div>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
