// All visa rules live here. Components only READ this file.
// Source: Embassy of Japan in Bangladesh (checked 9 Dec 2026).

export type VisaType = "sightseeing" | "business" | "transit";

// Every user-facing text has both languages from day one.
export type Text = { en: string; bn: string };

export type DocumentRule = {
  id: string; // stable key. Never rename after launch: saved progress depends on it.
  title: Text;
  details: Text;
  visaTypes: VisaType[]; // which visa types need this document
  optional?: boolean; // "if any" / "if applicable" on the embassy page
  copies: "original" | "original+copy";
  checks?: {
    maxAgeMonths?: number; // e.g. photo taken within 6 months
    roundTrip?: boolean; // e.g. flight booking must be two-way
  };
  sourceUrl: string;
  // Fake, clearly labelled files so anyone can test the AI check in one click.
  // `expected` is the right verdict, kept for testing; it is not shown to users.
  samples?: { label: Text; url: string; expected: "pass" | "fail" }[];
};

export const visaTypes: { id: VisaType; label: Text }[] = [
  { id: "sightseeing", label: { en: "Sightseeing", bn: "ভ্রমণ" } },
  { id: "business", label: { en: "Business", bn: "ব্যবসা" } },
  { id: "transit", label: { en: "Transit", bn: "ট্রানজিট" } },
];

const REQUIRED_DOCS = "https://www.bd.emb-japan.go.jp/en/visa/visareqdoc.html";
const ADDITIONAL_DOCS =
  "https://www.bd.emb-japan.go.jp/en/visa/visaadditional.html";

const ALL: VisaType[] = ["sightseeing", "business", "transit"];

export const documents: DocumentRule[] = [
  {
    id: "application-form",
    title: { en: "Visa application form", bn: "ভিসা আবেদন ফর্ম" },
    details: {
      en: "The Japan visa application form, fully filled in and signed.",
      bn: "জাপান ভিসার আবেদন ফর্ম, সম্পূর্ণ পূরণ করে স্বাক্ষর করা।",
    },
    visaTypes: ALL,
    copies: "original",
    sourceUrl: REQUIRED_DOCS,
  },
  {
    id: "passport",
    title: { en: "Valid passport", bn: "বৈধ পাসপোর্ট" },
    details: {
      en: "Your current passport. A child needs a separate passport.",
      bn: "আপনার বর্তমান পাসপোর্ট। শিশুর জন্য আলাদা পাসপোর্ট লাগবে।",
    },
    visaTypes: ALL,
    copies: "original",
    sourceUrl: REQUIRED_DOCS,
  },
  {
    id: "old-passports",
    title: { en: "Old passports", bn: "পুরনো পাসপোর্ট" },
    details: {
      en: "All your previous passports, if you have any.",
      bn: "আগের সব পাসপোর্ট, যদি থাকে।",
    },
    visaTypes: ALL,
    optional: true,
    copies: "original",
    sourceUrl: REQUIRED_DOCS,
  },
  {
    id: "photos",
    title: { en: "Two photos", bn: "দুটি ছবি" },
    details: {
      en: "Two photos, 3.5 × 4.5 cm, taken within the last 6 months.",
      bn: "৩.৫ × ৪.৫ সেমি মাপের দুটি ছবি, গত ৬ মাসের মধ্যে তোলা।",
    },
    visaTypes: ALL,
    copies: "original",
    checks: { maxAgeMonths: 6 },
    sourceUrl: REQUIRED_DOCS,
  },
  {
    id: "flight-booking",
    title: { en: "Return flight booking", bn: "রিটার্ন বিমান বুকিং" },
    details: {
      en: "Airline booking slip for a round trip (both directions).",
      bn: "যাওয়া-আসা দুই দিকের এয়ারলাইন বুকিং স্লিপ।",
    },
    visaTypes: ALL,
    copies: "original+copy",
    checks: { roundTrip: true },
    sourceUrl: REQUIRED_DOCS,
    samples: [
      {
        label: { en: "One-way booking", bn: "একমুখী বুকিং" },
        url: "/samples/sample-flight-one-way.png",
        expected: "fail",
      },
      {
        label: { en: "Round-trip booking", bn: "রিটার্ন বুকিং" },
        url: "/samples/sample-flight-round-trip.png",
        expected: "pass",
      },
    ],
  },
  {
    id: "hotel-booking",
    title: { en: "Hotel booking", bn: "হোটেল বুকিং" },
    details: {
      en: "Hotel booking covering your stay in Japan.",
      bn: "জাপানে থাকার সময়ের হোটেল বুকিং।",
    },
    visaTypes: ALL,
    copies: "original+copy",
    sourceUrl: ADDITIONAL_DOCS,
  },
  {
    id: "bank-statement",
    title: { en: "Bank statement", bn: "ব্যাংক স্টেটমেন্ট" },
    details: {
      en: "Your personal bank statement as proof of funds. For business: personal and company statements for the last 3 months.",
      bn: "খরচ বহনের প্রমাণ হিসেবে ব্যক্তিগত ব্যাংক স্টেটমেন্ট। ব্যবসায়িক ভিসার জন্য: গত ৩ মাসের ব্যক্তিগত ও কোম্পানির স্টেটমেন্ট।",
    },
    visaTypes: ALL,
    copies: "original+copy",
    sourceUrl: REQUIRED_DOCS,
  },
  {
    id: "tax-certificate",
    title: { en: "Income tax certificate", bn: "আয়কর সনদ" },
    details: {
      en: "Income tax certificate, if you have one. Expected for business visas.",
      bn: "আয়কর সনদ, যদি থাকে। ব্যবসায়িক ভিসার জন্য প্রত্যাশিত।",
    },
    visaTypes: ALL,
    optional: true,
    copies: "original+copy",
    sourceUrl: ADDITIONAL_DOCS,
  },
  {
    id: "employment-certificate",
    title: { en: "Employment certificate", bn: "চাকরির সনদ" },
    details: {
      en: "Certificate from your employer, if you are employed. Children: school ID.",
      bn: "চাকরি করলে নিয়োগকর্তার দেওয়া সনদ। শিশুদের জন্য: স্কুলের আইডি।",
    },
    visaTypes: ["sightseeing", "business"],
    optional: true,
    copies: "original+copy",
    sourceUrl: REQUIRED_DOCS,
  },
  {
    id: "schedule",
    title: { en: "Schedule in Japan", bn: "জাপানে ভ্রমণসূচি" },
    details: {
      en: "A tentative day-by-day plan for your stay in Japan.",
      bn: "জাপানে থাকার সময়ের একটি সম্ভাব্য দিনভিত্তিক পরিকল্পনা।",
    },
    visaTypes: ["sightseeing", "business"],
    copies: "original+copy",
    sourceUrl: REQUIRED_DOCS,
  },
  {
    id: "invitation-letter",
    title: { en: "Invitation letter", bn: "আমন্ত্রণপত্র" },
    details: {
      en: "Letter from the Japanese company confirming the purpose and length of your stay.",
      bn: "জাপানি কোম্পানির চিঠি, যেখানে সফরের উদ্দেশ্য ও মেয়াদ উল্লেখ আছে।",
    },
    visaTypes: ["business"],
    copies: "original+copy",
    sourceUrl: REQUIRED_DOCS,
  },
  {
    id: "business-documents",
    title: { en: "Business documents", bn: "ব্যবসায়িক কাগজপত্র" },
    details: {
      en: "Correspondence or contracts with the Japanese company. Company brochures, if any.",
      bn: "জাপানি কোম্পানির সাথে যোগাযোগ বা চুক্তির কাগজ। কোম্পানির ব্রোশিওর, যদি থাকে।",
    },
    visaTypes: ["business"],
    copies: "original+copy",
    sourceUrl: ADDITIONAL_DOCS,
  },
  {
    id: "destination-visa",
    title: { en: "Visa for your final destination", bn: "গন্তব্য দেশের ভিসা" },
    details: {
      en: "Get the visa for your final destination first, if it needs one. Impractical transit routes are refused.",
      bn: "গন্তব্য দেশে ভিসা লাগলে আগে সেটি নিন। অযৌক্তিক ট্রানজিট রুটের আবেদন গ্রহণ করা হয় না।",
    },
    visaTypes: ["transit"],
    copies: "original+copy",
    sourceUrl: ADDITIONAL_DOCS,
  },
];

// User progress is stored separately: document id -> done or not.
export type Progress = Record<string, boolean>;

export function documentsFor(visaType: VisaType): DocumentRule[] {
  return documents.filter((doc) => doc.visaTypes.includes(visaType));
}
