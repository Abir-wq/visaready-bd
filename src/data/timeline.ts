// Planning assumptions live here, in one place, so they are easy to change.
// They are our estimates for planning, NOT official embassy rules.

import { documents, type Text } from "@/data/visaRules";
import { num } from "@/lib/i18n";

// Processing at VFS Dhaka usually takes about 5-10 working days.
// We plan for the slow case (10 working days = about 14 calendar days)
// plus one week of buffer for extra document requests.
export const SUBMIT_DAYS_BEFORE_TRAVEL = 21;
export const BOOK_TRAVEL_DAYS_BEFORE_SUBMIT = 7; // booking slips are required documents
export const DOCS_READY_DAYS_BEFORE_SUBMIT = 3; // time to print copies and book the slot

// Taken from the photo rule itself, so the two can never disagree.
export const PHOTO_MAX_AGE_MONTHS =
  documents.find((doc) => doc.id === "photos")?.checks?.maxAgeMonths ?? 6;

export type Milestone = {
  id: string;
  title: Text;
  details: Text;
  date: string; // YYYY-MM-DD
  kind: "deadline" | "earliest" | "travel";
};

// --- Date helpers. Dates are plain "YYYY-MM-DD" strings and all maths is
// done in UTC, so time zones can never shift a deadline by one day.

const DAY_MS = 24 * 60 * 60 * 1000;

function toUTC(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUTC(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  return fromUTC(toUTC(iso) + days * DAY_MS);
}

export function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  // Clamp the day: 31 Aug minus 6 months is 28/29 Feb, not 3 March.
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return fromUTC(Date.UTC(y, m - 1 + months, Math.min(d, lastDay)));
}

export function daysFrom(fromIso: string, toIso: string): number {
  return Math.round((toUTC(toIso) - toUTC(fromIso)) / DAY_MS);
}

export function todayISO(): string {
  const now = new Date(); // the user's local date, not UTC
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function isValidISODate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && fromUTC(toUTC(value)) === value;
}

// --- The timeline, counted backwards from the travel date.

export function buildTimeline(travelDate: string): Milestone[] {
  const submitBy = addDays(travelDate, -SUBMIT_DAYS_BEFORE_TRAVEL);

  return [
    {
      id: "photos",
      kind: "earliest",
      date: addMonths(submitBy, -PHOTO_MAX_AGE_MONTHS),
      title: { en: "Photos: taken no earlier than", bn: "ছবি তোলার সবচেয়ে আগের তারিখ" },
      details: {
        en: `Photos must be under ${PHOTO_MAX_AGE_MONTHS} months old when you submit.`,
        bn: `জমা দেওয়ার সময় ছবি ${num(PHOTO_MAX_AGE_MONTHS, "bn")} মাসের বেশি পুরনো হতে পারবে না।`,
      },
    },
    {
      id: "book-travel",
      kind: "deadline",
      date: addDays(submitBy, -BOOK_TRAVEL_DAYS_BEFORE_SUBMIT),
      title: { en: "Book flight and hotel", bn: "বিমান ও হোটেল বুকিং" },
      details: {
        en: "Return flight and hotel booking slips are required documents.",
        bn: "রিটার্ন বিমান ও হোটেল বুকিং স্লিপ আবশ্যক কাগজ।",
      },
    },
    {
      id: "docs-ready",
      kind: "deadline",
      date: addDays(submitBy, -DOCS_READY_DAYS_BEFORE_SUBMIT),
      title: { en: "All documents ready", bn: "সব কাগজ প্রস্তুত" },
      details: {
        en: "Originals plus one photocopy of each, and your VFS appointment booked.",
        bn: "প্রতিটির মূল কপি ও একটি ফটোকপি, এবং VFS অ্যাপয়েন্টমেন্ট বুক করা।",
      },
    },
    {
      id: "submit",
      kind: "deadline",
      date: submitBy,
      title: { en: "Submit at VFS Dhaka", bn: "VFS ঢাকায় জমা দিন" },
      details: {
        en: "Latest safe date: leaves time for slow processing and extra document requests.",
        bn: "সবচেয়ে নিরাপদ শেষ তারিখ: দেরিতে প্রসেসিং বা বাড়তি কাগজ চাইলে সময় থাকবে।",
      },
    },
    {
      id: "travel",
      kind: "travel",
      date: travelDate,
      title: { en: "Travel to Japan", bn: "জাপান যাত্রা" },
      details: { en: "Your planned departure date.", bn: "আপনার পরিকল্পিত যাত্রার তারিখ।" },
    },
  ];
}
