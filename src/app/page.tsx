import { Checklist } from "@/components/Checklist";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">VisaReady BD</h1>
        <p className="text-muted-foreground">
          Japan visa checklist for Bangladeshi applicants. Pick your visa type and
          tick off each document as you get it ready.
        </p>
      </header>

      <Checklist />

      <footer className="text-xs text-muted-foreground">
        Unofficial prototype. Requirements are taken from the Embassy of Japan in
        Bangladesh website. The embassy may ask for more documents.
      </footer>
    </main>
  );
}
