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
import { useLocalState } from "@/lib/useLocalState";

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC", // dates are plain calendar days; never shift them
  }).format(new Date(`${iso}T00:00:00Z`));

function relative(days: number) {
  if (days === 0) return "today";
  if (days > 0) return `in ${days} day${days === 1 ? "" : "s"}`;
  return `${-days} day${days === -1 ? "" : "s"} ago`;
}

function MilestoneBadge({ milestone, days }: { milestone: Milestone; days: number }) {
  if (milestone.kind === "deadline" && days < 0) {
    return <Badge variant="destructive">Missed</Badge>;
  }
  if (milestone.kind === "earliest" && days <= 0) {
    // An "earliest" date in the past is good news: you can do it now.
    return <Badge variant="secondary">Can do now</Badge>;
  }
  if (milestone.kind === "deadline" && days <= 3) {
    return <Badge>Due soon</Badge>;
  }
  return <Badge variant="outline">{relative(days)}</Badge>;
}

export function Timeline() {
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
        <CardTitle>Your deadlines</CardTitle>
        <CardDescription>
          Enter your travel date. We count backwards to show when each step has to be done.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-medium sm:w-60">
          Travel date
          <Input
            type="date"
            value={travelDate}
            onChange={(event) => setTravelDate(event.target.value)}
          />
        </label>

        {travelInPast && (
          <p className="text-sm text-destructive">This date is in the past. Pick a future travel date.</p>
        )}

        {tooLate && (
          <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            Your timeline is very tight: the safe submission date has already passed. Submit as soon
            as possible, or consider a later travel date.
          </p>
        )}

        {milestones.length > 0 && (
          <ol className="flex flex-col gap-3">
            {milestones.map((milestone) => {
              const days = daysFrom(today, milestone.date);
              return (
                <li key={milestone.id} className="flex items-start justify-between gap-3 border-l-2 pl-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{milestone.title.en}</span>
                    <span className="text-sm tabular-nums">{formatDate(milestone.date)}</span>
                    <span className="text-xs text-muted-foreground">{milestone.details.en}</span>
                  </div>
                  <MilestoneBadge milestone={milestone} days={days} />
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
