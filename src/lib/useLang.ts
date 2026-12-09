"use client";

import type { Lang } from "@/lib/i18n";
import { useLocalState } from "@/lib/useLocalState";

// The chosen language, remembered in the browser and shared by every component.
export function useLang() {
  return useLocalState<Lang>("visaready:lang", "en");
}
