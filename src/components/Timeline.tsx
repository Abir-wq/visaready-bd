"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  buildTimeline,
  daysFrom,
  isValidISODate,
  todayISO,
  type Milestone,
} from "@/data/timeline";
import { num, ui, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import { useLocalState } from "@/lib/useLocalState";

const formatDate = (iso: string, lang: Lang) =>
  new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC", // dates are plain calendar days; never shift them
  }).format(new Date(`${iso}T00:00:00Z`));

function relative(days: number, lang: Lang) {
  if (days === 0) return ui.today[lang];
  if (lang === "bn") {
    return days > 0 ? `${num(days, lang)} দিন পর` : `${num(-days, lang)} দিন আগে`;
  }
  if (days > 0) return `in ${days} day${days === 1 ? "" : "s"}`;
  return `${-days} day${days === -1 ? "" : "s"} ago`;
}

function MilestoneBadge({
  milestone,
  days,
  lang,
}: {
  milestone: Milestone;
  days: number;
  lang: Lang;
}) {
  if (milestone.kind === "deadline" && days < 0) {
    return <Badge variant="destructive">{ui.missed[lang]}</Badge>;
  }
  if (milestone.kind === "earliest" && days <= 0) {
    // An "earliest" date in the past is good news: you can do it now.
    return <Badge variant="secondary">{ui.canDoNow[lang]}</Badge>;
  }
  if (milestone.kind === "deadline" && days <= 3) {
    return <Badge>{ui.dueSoon[lang]}</Badge>;
  }
  return <Badge variant="outline">{relative(days, lang)}</Badge>;
}

export function Timeline() {
  const [lang] = useLang();
  const [travelDate, setTravelDate] = useLocalState<string>("visaready:travelDate", "");

  const valid = isValidISODate(travelDate);
  const today = valid ? todayISO() : "";
  const travelInPast = valid && daysFrom(today, travelDate) < 0;
  const milestones = valid && !travelInPast ? buildTimeline(travelDate) : [];
  const submit = milestones.find((m) => m.id === "submit");
  const tooLate = submit !== undefined && daysFrom(today, submit.date) < 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{ui.deadlinesTitle[lang]}</CardTitle>
        <CardDescription>{ui.deadlinesDescription[lang]}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-medium sm:w-60">
          {ui.travelDate[lang]}
          <Input
            type="date"
            value={travelDate}
            onChange={(event) => setTravelDate(event.target.value)}
          />
        </label>

        {travelInPast && <p className="text-sm text-destructive">{ui.dateInPast[lang]}</p>}

        {tooLate && (
          <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {ui.tooTight[lang]}
          </p>
        )}

        {milestones.length > 0 && (
          <ol className="flex flex-col gap-3">
            {milestones.map((milestone) => {
              const days = daysFrom(today, milestone.date);
              return (
                <li
                  key={milestone.id}
                  className="flex items-start justify-between gap-3 border-l-2 pl-3"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{milestone.title[lang]}</span>
                    <span className="text-sm tabular-nums">
                      {formatDate(milestone.date, lang)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {milestone.details[lang]}
                    </span>
                  </div>
                  <MilestoneBadge milestone={milestone} days={days} lang={lang} />
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
