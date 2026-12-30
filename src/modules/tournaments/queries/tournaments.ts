"use client";

import { useQuery } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";

export type TournamentListItem = {
  id: string;
  name: string | null;
  slug: string | null;
  status:
    | "draft"
    | "upcoming"
    | "registration_open"
    | "registration_closed"
    | "live"
    | "completed"
    | "cancelled";
  max_entries: number | null;
  starts_at: string | null;
  created_at: string;
  game_name: string | null;
  mode_name: string | null;
  team_configuration_name: string | null;
  team_size: number | null;
};

export type TournamentsResponse = { tournaments: TournamentListItem[] };

export function useTournamentsQuery() {
  const trpc = useTRPC();

  return useQuery(trpc.tournaments.list.queryOptions({}));
}
