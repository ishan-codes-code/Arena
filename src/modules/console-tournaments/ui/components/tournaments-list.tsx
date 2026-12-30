"use client";

import { CalendarDays, Gamepad2, RotateCcw, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useTournamentsQuery,
  type TournamentListItem,
} from "@/modules/tournaments/queries/tournaments";

const statusLabels: Record<TournamentListItem["status"], string> = {
  draft: "Draft",
  upcoming: "Upcoming",
  registration_open: "Registration open",
  registration_closed: "Registration closed",
  live: "Live",
  completed: "Completed",
  cancelled: "Cancelled",
};

function formatDate(value: string | null) {
  if (!value) return "Not set";
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function teamSetup(tournament: TournamentListItem) {
  if (!tournament.team_configuration_name) return "Not configured";
  const size = tournament.team_size;
  return `${tournament.team_configuration_name}${size ? ` · ${size} ${size === 1 ? "player" : "players"}` : ""}`;
}

function TournamentCards({ tournaments }: { tournaments: TournamentListItem[] }) {
  return (
    <div className="grid gap-3 sm:hidden">
      {tournaments.map((tournament) => (
        <article key={tournament.id} className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-display text-lg font-bold">
                {tournament.name || "Untitled tournament"}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">{tournament.slug || "No slug"}</p>
            </div>
            <span className="shrink-0 rounded-full border border-border px-2 py-1 text-[10px] font-semibold uppercase tracking-wide">
              {statusLabels[tournament.status]}
            </span>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-xs">
            <div>
              <dt className="text-muted-foreground">Game</dt>
              <dd className="mt-1 font-medium">{tournament.game_name || "Not configured"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Team setup</dt>
              <dd className="mt-1 font-medium">{teamSetup(tournament)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Start</dt>
              <dd className="mt-1 font-medium">{formatDate(tournament.starts_at)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Max entries</dt>
              <dd className="mt-1 font-medium">{tournament.max_entries ?? "Not set"}</dd>
            </div>
          </dl>
        </article>
      ))}
    </div>
  );
}

export function TournamentsList() {
  const query = useTournamentsQuery();

  if (query.isLoading) {
    return (
      <div className="space-y-3" role="status" aria-label="Loading tournaments">
        {[0, 1, 2].map((item) => (
          <Skeleton key={item} className="h-20 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (query.isError) {
    return (
      <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-5">
        <p className="font-semibold">Tournaments unavailable</p>
        <p className="mt-1 text-sm text-muted-foreground">
          We couldn&apos;t load the tournament list. Try again.
        </p>
        <Button type="button" variant="outline" className="mt-4" onClick={() => void query.refetch()}>
          <RotateCcw aria-hidden="true" className="size-4" />
          Retry
        </Button>
      </div>
    );
  }

  const tournaments = query.data?.tournaments ?? [];
  if (tournaments.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-5 py-10 text-center">
        <Trophy aria-hidden="true" className="mx-auto size-5 text-muted-foreground" />
        <p className="mt-3 font-semibold">No tournaments yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Create your first tournament draft to see it here.
        </p>
      </div>
    );
  }

  return (
    <>
      <TournamentCards tournaments={tournaments} />
      <div className="hidden overflow-x-auto rounded-lg border border-border sm:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Game</TableHead>
              <TableHead>Team setup</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Start time</TableHead>
              <TableHead className="text-right">Max entries</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tournaments.map((tournament) => (
              <TableRow key={tournament.id}>
                <TableCell>
                  <div className="font-medium">{tournament.name || "Untitled tournament"}</div>
                  <div className="text-xs text-muted-foreground">{tournament.slug || "No slug"}</div>
                </TableCell>
                <TableCell>
                  <span className="inline-flex items-center gap-2">
                    <Gamepad2 aria-hidden="true" className="size-3.5 text-muted-foreground" />
                    {tournament.game_name || "Not configured"}
                  </span>
                </TableCell>
                <TableCell>{teamSetup(tournament)}</TableCell>
                <TableCell>{statusLabels[tournament.status]}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays aria-hidden="true" className="size-3.5 text-muted-foreground" />
                    {formatDate(tournament.starts_at)}
                  </span>
                </TableCell>
                <TableCell className="text-right">{tournament.max_entries ?? "Not set"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
