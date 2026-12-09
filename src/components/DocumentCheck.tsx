"use client";

import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DocumentRule, Text, VisaType } from "@/data/visaRules";
import type { CheckResult, Verdict } from "@/lib/checkDocument";
import { ui, type Lang } from "@/lib/i18n";

const MAX_BYTES = 4 * 1024 * 1024; // same limit as the server
const ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";

type State =
  | { status: "idle" }
  | { status: "checking"; fileName: string }
  | { status: "done"; fileName: string; result: CheckResult }
  // Browser errors are stored in both languages (Text) so they follow the switch;
  // server errors arrive already in the language that was asked for (string).
  | { status: "error"; message: Text | string };

const VERDICT_LABEL: Record<
  Verdict,
  { text: Text; variant: "secondary" | "destructive" | "outline" }
> = {
  looks_ok: { text: ui.verdictLooksOk, variant: "secondary" },
  has_issues: { text: ui.verdictHasIssues, variant: "destructive" },
  wrong_document: { text: ui.verdictWrongDocument, variant: "destructive" },
  unreadable: { text: ui.verdictUnreadable, variant: "outline" },
};

function platformError(status: number): Text {
  if (status === 413) return ui.errServerTooLarge;
  if (status === 504) return ui.errTimeout;
  return {
    en: `${ui.errServer.en} (${status})`,
    bn: `${ui.errServer.bn} (${status})`,
  };
}

export function DocumentCheck({
  docId,
  visaType,
  samples,
  lang,
}: {
  docId: string;
  visaType: VisaType;
  samples?: DocumentRule["samples"];
  lang: Lang;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ status: "idle" });

  // Loads a sample from our own site and runs the exact same check as an upload,
  // so the demo proves the real flow, not a shortcut.
  async function checkSample(url: string) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const name = url.split("/").pop() ?? "sample.png";
      await check(new File([blob], name, { type: blob.type || "image/png" }));
    } catch {
      setState({ status: "error", message: ui.errSampleLoad });
    }
  }

  async function check(file: File) {
    // Check size in the browser first: instant feedback, no wasted upload.
    if (file.size > MAX_BYTES) {
      setState({ status: "error", message: ui.errTooLarge });
      return;
    }
    setState({ status: "checking", fileName: file.name });

    const body = new FormData();
    body.append("docId", docId);
    body.append("visaType", visaType);
    body.append("lang", lang); // the AI answers in the reader's language
    body.append("file", file);

    try {
      const response = await fetch("/api/check", { method: "POST", body });

      // Our API always answers in JSON. If the hosting platform fails first
      // (crash, timeout, upload too big), it sends a plain error page instead.
      let data: { error?: string; result?: CheckResult } = {};
      try {
        data = await response.json();
      } catch {
        // not JSON: keep `data` empty and report the status code below
      }

      if (response.ok && data.result) {
        setState({ status: "done", fileName: file.name, result: data.result });
      } else {
        setState({ status: "error", message: data.error ?? platformError(response.status) });
      }
    } catch {
      // fetch itself failed: the request never reached the server
      setState({ status: "error", message: ui.errNetwork });
    } finally {
      if (inputRef.current) inputRef.current.value = ""; // allow re-checking the same file
    }
  }

  const checking = state.status === "checking";

  return (
    <div className="mt-1 flex flex-col gap-2">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) check(file);
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={checking}
          onClick={() => inputRef.current?.click()}
        >
          {checking ? ui.checking[lang] : ui.checkWithAi[lang]}
        </Button>

        {samples && samples.length > 0 && (
          <>
            <span className="text-xs text-muted-foreground">{ui.orTrySample[lang]}</span>
            {samples.map((sample) => (
              <Button
                key={sample.url}
                variant="secondary"
                size="sm"
                disabled={checking}
                onClick={() => checkSample(sample.url)}
              >
                {sample.label[lang]}
              </Button>
            ))}
          </>
        )}
      </div>

      {state.status === "error" && (
        <p className="text-xs text-destructive">
          {typeof state.message === "string" ? state.message : state.message[lang]}
        </p>
      )}

      {state.status === "done" && (
        <div
          className={`flex flex-col gap-1.5 rounded-lg border p-3 ${
            state.result.verdict === "looks_ok"
              ? "border-field/25 bg-secondary/60"
              : state.result.verdict === "unreadable"
                ? "border-border bg-muted/60"
                : "border-destructive/25 bg-destructive/5"
          }`}
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={VERDICT_LABEL[state.result.verdict].variant}>
              {VERDICT_LABEL[state.result.verdict].text[lang]}
            </Badge>
            <span className="truncate text-xs text-muted-foreground">{state.fileName}</span>
          </div>
          <p className="text-sm">{state.result.summary}</p>
          {state.result.issues.length > 0 && (
            <ul className="list-disc pl-5 text-sm">
              {state.result.issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted-foreground">{ui.aiCanBeWrong[lang]}</p>
        </div>
      )}
    </div>
  );
}
