"use client";

import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { VisaType } from "@/data/visaRules";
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

export function DocumentCheck({ docId, visaType }: { docId: string; visaType: VisaType }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ status: "idle" });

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
      const data = await response.json();
      if (!response.ok) {
        setState({ status: "error", message: data.error ?? "Something went wrong." });
      } else {
        setState({ status: "done", fileName: file.name, result: data.result });
      }
    } catch {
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
      <Button
        variant="outline"
        size="sm"
        className="w-fit"
        disabled={state.status === "checking"}
        onClick={() => inputRef.current?.click()}
      >
        {state.status === "checking" ? "Checking…" : "Check a file with AI"}
      </Button>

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
