import { Checklist } from "@/components/Checklist";
import { Timeline } from "@/components/Timeline";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">VisaReady BD</h1>
        <p className="text-muted-foreground">
          Japan visa planner for Bangladeshi applicants. Set your travel date to
          see your deadlines, then tick off each document as you get it ready.
        </p>
      </header>

      <Timeline />

      <Checklist />

      <footer className="text-xs text-muted-foreground">
        Unofficial prototype. Requirements are taken from the Embassy of Japan in
        Bangladesh website. The embassy may ask for more documents. Deadlines are
        planning estimates, not official processing times.
      </footer>
    </main>
  );
}
