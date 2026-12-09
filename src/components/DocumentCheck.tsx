"use client";

import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DocumentRule, VisaType } from "@/data/visaRules";
import type { CheckResult, Verdict } from "@/lib/checkDocument";

const MAX_BYTES = 4 * 1024 * 1024; // same limit as the server
const ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";

type State =
  | { status: "idle" }
  | { status: "checking"; fileName: string }
  | { status: "done"; fileName: string; result: CheckResult }
  | { status: "error"; message: string };

const VERDICT_LABEL: Record<
  Verdict,
  { text: string; variant: "secondary" | "destructive" | "outline" }
> = {
  looks_ok: { text: "Looks OK", variant: "secondary" },
  has_issues: { text: "Issues found", variant: "destructive" },
  wrong_document: { text: "Wrong document?", variant: "destructive" },
  unreadable: { text: "Could not read", variant: "outline" },
};

function platformError(status: number): string {
  if (status === 413) return "The file is too large for the server. Try a smaller image.";
  if (status === 504) return "The AI took too long to answer. Please try again.";
  return `The server returned an error (${status}). Please try again.`;
}

export function DocumentCheck({
  docId,
  visaType,
  samples,
}: {
  docId: string;
  visaType: VisaType;
  samples?: DocumentRule["samples"];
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
      setState({ status: "error", message: "Could not load the sample file. Please try again." });
    }
  }

  async function check(file: File) {
    // Check size in the browser first: instant feedback, no wasted upload.
    if (file.size > MAX_BYTES) {
      setState({ status: "error", message: "The file is too large. The limit is 4 MB." });
      return;
    }
    setState({ status: "checking", fileName: file.name });

    const body = new FormData();
    body.append("docId", docId);
    body.append("visaType", visaType);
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
      setState({ status: "error", message: "Network error. Check your connection and try again." });
    } finally {
      if (inputRef.current) inputRef.current.value = ""; // allow re-checking the same file
    }
  }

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
          disabled={state.status === "checking"}
          onClick={() => inputRef.current?.click()}
        >
          {state.status === "checking" ? "Checking… (up to 30 s)" : "Check a file with AI"}
        </Button>

        {samples && samples.length > 0 && (
          <>
            <span className="text-xs text-muted-foreground">or try a sample:</span>
            {samples.map((sample) => (
              <Button
                key={sample.url}
                variant="secondary"
                size="sm"
                disabled={state.status === "checking"}
                onClick={() => checkSample(sample.url)}
              >
                {sample.label.en}
                <span className="text-muted-foreground">
                  ({sample.expected === "pass" ? "should pass" : "should fail"})
                </span>
              </Button>
            ))}
          </>
        )}
      </div>

      {state.status === "error" && <p className="text-xs text-destructive">{state.message}</p>}

      {state.status === "done" && (
        <div className="flex flex-col gap-1.5 rounded-lg bg-muted/60 p-3" aria-live="polite">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={VERDICT_LABEL[state.result.verdict].variant}>
              {VERDICT_LABEL[state.result.verdict].text}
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
          <p className="text-xs text-muted-foreground">
            AI can make mistakes. Always compare with the official source.
          </p>
        </div>
      )}
    </div>
  );
}
