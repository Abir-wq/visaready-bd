// Every piece of interface text, in both languages, in one place.
// Plain data (no React), so both the browser and the server can use it.

import type { Text } from "@/data/visaRules";

export type Lang = "en" | "bn";

export function isLang(value: unknown): value is Lang {
  return value === "en" || value === "bn";
}

// Numbers in the reader's digits: 12 in English, ১২ in Bangla.
export function num(n: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-GB").format(n);
}

export const ui = {
  // Page
  heroTitle: { en: "Japan visa, ready on time", bn: "সময়মতো জাপান ভিসার প্রস্তুতি" },
  appDescription: {
    en: "Japan visa planner for Bangladeshi applicants. Set your travel date to see your deadlines, then tick off each document as you get it ready.",
    bn: "বাংলাদেশি আবেদনকারীদের জন্য জাপান ভিসা পরিকল্পনা। যাত্রার তারিখ দিয়ে শেষ তারিখগুলো দেখুন, তারপর প্রতিটি কাগজ প্রস্তুত হলে টিক দিন।",
  },
  footer: {
    en: "Unofficial prototype. Requirements are taken from the Embassy of Japan in Bangladesh website. The embassy may ask for more documents. Deadlines are planning estimates, not official processing times.",
    bn: "অনানুষ্ঠানিক প্রোটোটাইপ। শর্তগুলো বাংলাদেশে জাপান দূতাবাসের ওয়েবসাইট থেকে নেওয়া। দূতাবাস আরও কাগজ চাইতে পারে। শেষ তারিখগুলো পরিকল্পনার জন্য আনুমানিক হিসাব, দাপ্তরিক প্রসেসিং সময় নয়।",
  },
  languageLabel: { en: "Language", bn: "ভাষা" },

  // Timeline
  deadlinesTitle: { en: "Your deadlines", bn: "আপনার শেষ তারিখগুলো" },
  deadlinesDescription: {
    en: "Enter your travel date. We count backwards to show when each step has to be done.",
    bn: "যাত্রার তারিখ দিন। আমরা পেছন থেকে হিসাব করে দেখাব কোন ধাপ কবের মধ্যে শেষ করতে হবে।",
  },
  travelDate: { en: "Travel date", bn: "যাত্রার তারিখ" },
  dateInPast: {
    en: "This date is in the past. Pick a future travel date.",
    bn: "এই তারিখটি পেরিয়ে গেছে। সামনের একটি যাত্রার তারিখ বেছে নিন।",
  },
  tooTight: {
    en: "Your timeline is very tight: the safe submission date has already passed. Submit as soon as possible, or consider a later travel date.",
    bn: "আপনার হাতে সময় খুব কম: নিরাপদে জমা দেওয়ার শেষ তারিখ পেরিয়ে গেছে। যত দ্রুত সম্ভব জমা দিন, অথবা পরের কোনো যাত্রার তারিখ ভাবুন।",
  },
  missed: { en: "Missed", bn: "সময় পেরিয়ে গেছে" },
  dueSoon: { en: "Due soon", bn: "শিগগিরই শেষ" },
  canDoNow: { en: "Can do now", bn: "এখনই করা যায়" },
  today: { en: "today", bn: "আজ" },

  // Readiness and checklist
  visaReadiness: { en: "Visa readiness", bn: "ভিসা প্রস্তুতি" },
  ready: { en: "ready", bn: "প্রস্তুত" },
  visaTypeLabel: { en: "Visa type", bn: "ভিসার ধরন" },
  documentsTitle: { en: "Your documents", bn: "আপনার কাগজপত্র" },
  aiDemoTitle: { en: "AI check is a demo.", bn: "AI যাচাই একটি ডেমো।" },
  aiDemoBody: {
    en: "Files are sent to Google's Gemini API free tier, where Google may use them to improve its products and human reviewers may read them. Don't upload real passports or bank statements.",
    bn: "ফাইলগুলো গুগলের Gemini API-এর ফ্রি সংস্করণে যায়, যেখানে গুগল সেগুলো নিজেদের পণ্য উন্নত করতে ব্যবহার করতে পারে এবং মানুষ পর্যালোচকেরা পড়তে পারেন। আসল পাসপোর্ট বা ব্যাংক স্টেটমেন্ট আপলোড করবেন না।",
  },
  quickTest: { en: "Quick test:", bn: "দ্রুত পরীক্ষা:" },
  quickTestBefore: { en: "go to ", bn: "" },
  quickTestAfter: {
    en: " and click a sample button. No upload needed.",
    bn: " অংশে গিয়ে একটি নমুনা বোতামে ক্লিক করুন। কিছু আপলোড করতে হবে না।",
  },
  ifApplicable: { en: "If applicable", bn: "প্রযোজ্য হলে" },
  originalPlusCopy: { en: "Original + 1 copy", bn: "মূল কপি + ১টি ফটোকপি" },
  officialSource: { en: "Official source", bn: "দাপ্তরিক সূত্র" },

  // AI check
  checkWithAi: { en: "Check a file with AI", bn: "AI দিয়ে ফাইল যাচাই" },
  checking: {
    en: "Checking… (can take up to a minute)",
    bn: "যাচাই চলছে… (এক মিনিট পর্যন্ত লাগতে পারে)",
  },
  orTrySample: { en: "or try a sample:", bn: "অথবা নমুনা দিয়ে দেখুন:" },
  aiCanBeWrong: {
    en: "AI can make mistakes. Always compare with the official source.",
    bn: "AI ভুল করতে পারে। সবসময় দাপ্তরিক সূত্রের সাথে মিলিয়ে নিন।",
  },
  verdictLooksOk: { en: "Looks OK", bn: "ঠিক আছে মনে হচ্ছে" },
  verdictHasIssues: { en: "Issues found", bn: "সমস্যা পাওয়া গেছে" },
  verdictWrongDocument: { en: "Wrong document?", bn: "ভুল কাগজ?" },
  verdictUnreadable: { en: "Could not read", bn: "পড়া যায়নি" },

  // Errors (browser)
  errTooLarge: {
    en: "The file is too large. The limit is 4 MB.",
    bn: "ফাইলটি অনেক বড়। সর্বোচ্চ ৪ MB দেওয়া যায়।",
  },
  errNetwork: {
    en: "Network error. Check your connection and try again.",
    bn: "নেটওয়ার্কে সমস্যা। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।",
  },
  errSampleLoad: {
    en: "Could not load the sample file. Please try again.",
    bn: "নমুনা ফাইলটি লোড করা যায়নি। আবার চেষ্টা করুন।",
  },
  errServerTooLarge: {
    en: "The file is too large for the server. Try a smaller image.",
    bn: "ফাইলটি সার্ভারের জন্য অনেক বড়। আরও ছোট একটি ছবি দিন।",
  },
  errTimeout: {
    en: "The AI took too long to answer. Please try again.",
    bn: "AI উত্তর দিতে অনেক বেশি সময় নিয়েছে। আবার চেষ্টা করুন।",
  },
  errServer: {
    en: "The server returned an error. Please try again.",
    bn: "সার্ভারে একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।",
  },

  // Errors (server)
  errRateLimited: {
    en: "Too many checks in a short time. Please wait a few minutes.",
    bn: "অল্প সময়ে অনেকবার যাচাই করা হয়েছে। কয়েক মিনিট পরে চেষ্টা করুন।",
  },
  errBadUpload: { en: "The upload could not be read.", bn: "আপলোড করা ফাইলটি পড়া যায়নি।" },
  errUnknownDoc: { en: "Unknown document or visa type.", bn: "অজানা কাগজ বা ভিসার ধরন।" },
  errNoFile: { en: "No file was uploaded.", bn: "কোনো ফাইল আপলোড করা হয়নি।" },
  errFileType: {
    en: "Please upload a JPG, PNG, WEBP image or a PDF.",
    bn: "JPG, PNG, WEBP ছবি বা PDF আপলোড করুন।",
  },
  errNotSetUp: { en: "The AI checker is not set up yet.", bn: "AI যাচাই এখনো চালু করা হয়নি।" },
  errQuota: {
    en: "The free AI quota is used up for now. Please try again later.",
    bn: "আপাতত ফ্রি AI-এর সীমা শেষ। পরে আবার চেষ্টা করুন।",
  },
  errBusy: {
    en: "Google's AI service is busy right now. Please try again in a minute.",
    bn: "গুগলের AI সেবা এখন ব্যস্ত। এক মিনিট পরে আবার চেষ্টা করুন।",
  },
  errBadAnswer: {
    en: "The AI gave an answer we could not understand. Please try again.",
    bn: "AI এমন উত্তর দিয়েছে যা বোঝা যায়নি। আবার চেষ্টা করুন।",
  },
  errProcess: {
    en: "The AI checker could not process this file. Please try again.",
    bn: "AI এই ফাইলটি যাচাই করতে পারেনি। আবার চেষ্টা করুন।",
  },
  errGeneric: {
    en: "Something went wrong. Please try again.",
    bn: "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",
  },
} satisfies Record<string, Text>;
