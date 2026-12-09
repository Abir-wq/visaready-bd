"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DocumentCheck } from "@/components/DocumentCheck";
import { Progress } from "@/components/ui/progress";
import {
  documents,
  documentsFor,
  visaTypes,
  type Progress as DoneMap,
  type VisaType,
} from "@/data/visaRules";
import { num, ui } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import { useLocalState } from "@/lib/useLocalState";

const flightBooking = documents.find((doc) => doc.id === "flight-booking");

export function Checklist() {
  const [lang] = useLang();
  const [visaType, setVisaType] = useLocalState<VisaType>(
    "visaready:visaType",
    "sightseeing"
  );
  const [done, setDone] = useLocalState<DoneMap>("visaready:done", {});

  const docs = documentsFor(visaType);
  const required = docs.filter((doc) => !doc.optional);
  const requiredDone = required.filter((doc) => done[doc.id]).length;
  const percent =
    required.length === 0 ? 0 : Math.round((requiredDone / required.length) * 100);

  function toggle(id: string, checked: boolean) {
    setDone((prev) => ({ ...prev, [id]: checked }));
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Visa type: only 3 options, so show all of them as buttons */}
      <div className="flex flex-wrap gap-2">
        {visaTypes.map((type) => (
          <Button
            key={type.id}
            variant={type.id === visaType ? "default" : "outline"}
            onClick={() => setVisaType(type.id)}
          >
            {type.label[lang]}
          </Button>
        ))}
      </div>

      {/* Progress counts required documents only */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-sm">
          <span className="font-medium">{ui.visaReadiness[lang]}</span>
          <span className="text-muted-foreground tabular-nums">
            {num(requiredDone, lang)}/{num(required.length, lang)} {ui.required[lang]} ·{" "}
            {num(percent, lang)}%
          </span>
        </div>
        <Progress value={percent} />
      </div>

      {/* Honest privacy notice: the free AI tier may use uploads to improve Google's products */}
      <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
        <p>
          <span className="font-medium text-foreground">{ui.aiDemoTitle[lang]}</span>{" "}
          {ui.aiDemoBody[lang]}
        </p>
        {flightBooking && (
          <p className="mt-1">
            <span className="font-medium text-foreground">{ui.quickTest[lang]}</span>{" "}
            {ui.quickTestBefore[lang]}
            <a
              className="underline underline-offset-4 hover:text-foreground"
              href="#doc-flight-booking"
            >
              {flightBooking.title[lang]}
            </a>
            {ui.quickTestAfter[lang]}
          </p>
        )}
      </div>

      <ul className="flex flex-col gap-3">
        {docs.map((doc) => (
          <li key={doc.id} id={`doc-${doc.id}`} className="scroll-mt-6">
            <Card size="sm">
              <CardContent className="flex gap-3">
                <Checkbox
                  id={doc.id}
                  className="mt-1"
                  checked={Boolean(done[doc.id])}
                  onCheckedChange={(checked) => toggle(doc.id, checked)}
                />
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor={doc.id} className="font-medium">
                      {doc.title[lang]}
                    </label>
                    {doc.optional && <Badge variant="outline">{ui.ifApplicable[lang]}</Badge>}
                    {doc.copies === "original+copy" && (
                      <Badge variant="secondary">{ui.originalPlusCopy[lang]}</Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground">{doc.details[lang]}</p>
                  <a
                    href={doc.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit text-xs underline underline-offset-4 text-muted-foreground hover:text-foreground"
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
        ))}
      </ul>
    </div>
  );
}
