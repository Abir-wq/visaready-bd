"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DocumentCheck } from "@/components/DocumentCheck";
import { Progress } from "@/components/ui/progress";
import {
  documentsFor,
  visaTypes,
  type Progress as DoneMap,
  type VisaType,
} from "@/data/visaRules";
import { useLocalState } from "@/lib/useLocalState";

export function Checklist() {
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
            {type.label.en}
          </Button>
        ))}
      </div>

      {/* Progress counts required documents only */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-sm">
          <span className="font-medium">Visa readiness</span>
          <span className="text-muted-foreground tabular-nums">
            {requiredDone}/{required.length} required · {percent}%
          </span>
        </div>
        <Progress value={percent} />
      </div>

      {/* Honest privacy notice: the free AI tier may use uploads to improve Google's products */}
      <div className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
        <p>
          <span className="font-medium text-foreground">AI check is a demo.</span> Files are
          sent to Google&apos;s Gemini API free tier, where Google may use them to improve its
          products and human reviewers may read them. Don&apos;t upload real passports or bank
          statements.
        </p>
        <p className="mt-1">
          Try it with a sample flight booking:{" "}
          <a
            className="underline underline-offset-4 hover:text-foreground"
            href="/samples/sample-flight-one-way.png"
            download
          >
            one-way
          </a>{" "}
          (should fail) or{" "}
          <a
            className="underline underline-offset-4 hover:text-foreground"
            href="/samples/sample-flight-round-trip.png"
            download
          >
            round trip
          </a>{" "}
          (should pass). Upload it on &ldquo;Return flight booking&rdquo; below.
        </p>
      </div>

      <ul className="flex flex-col gap-3">
        {docs.map((doc) => (
          <li key={doc.id}>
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
                      {doc.title.en}
                    </label>
                    {doc.optional && <Badge variant="outline">If applicable</Badge>}
                    {doc.copies === "original+copy" && (
                      <Badge variant="secondary">Original + 1 copy</Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground">{doc.details.en}</p>
                  <a
                    href={doc.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit text-xs underline underline-offset-4 text-muted-foreground hover:text-foreground"
                  >
                    Official source
                  </a>
                  <DocumentCheck docId={doc.id} visaType={visaType} />
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
