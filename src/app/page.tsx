import { Checklist } from "@/components/Checklist";
import { Footer, Header } from "@/components/Header";
import { Timeline } from "@/components/Timeline";

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-8">
        <Timeline />
        <Checklist />
        <Footer />
      </main>
    </>
  );
}
