"use client";

import { documentsFor, type Progress, type VisaType } from "@/data/visaRules";
import { useLocalState } from "@/lib/useLocalState";

// One source of truth for progress, used by both the header sun and the checklist,
// so the two can never show different numbers.
export function useReadiness() {
  const [visaType, setVisaType] = useLocalState<VisaType>("visaready:visaType", "sightseeing");
  const [done, setDone] = useLocalState<Progress>("visaready:done", {});

  const docs = documentsFor(visaType);
  const required = docs.filter((doc) => !doc.optional);
  const requiredDone = required.filter((doc) => done[doc.id]).length;
  const percent =
    required.length === 0 ? 0 : Math.round((requiredDone / required.length) * 100);

  return { visaType, setVisaType, done, setDone, docs, required, requiredDone, percent };
}
