import { Checklist } from "@/components/Checklist";
import { Footer, Header } from "@/components/Header";
import { Timeline } from "@/components/Timeline";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-10">
      <Header />
      <Timeline />
      <Checklist />
      <Footer />
    </main>
  );
}
