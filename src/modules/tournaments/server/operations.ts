import { and, desc, eq } from "drizzle-orm";
import type { z } from "zod";

import { db } from "@/lib/db";
import {
  gameModes,
  games,
  modeTeamConfigurations,
  tournamentPrizes,
  tournamentRuleVersions,
  tournamentRules,
  tournaments,
} from "@/lib/db/schema";
import {
  createDraftSchema,
  listTournamentsSchema,
} from "../schemas";

export class TournamentSlugConflictError extends Error {
  constructor() {
    super("A tournament with this slug already exists.");
    this.name = "TournamentSlugConflictError";
  }
}

export class TournamentTeamConfigurationError extends Error {
  constructor() {
    super("The selected team configuration is not available for this active game and mode.");
    this.name = "TournamentTeamConfigurationError";
  }
}

function isUniqueViolation(error: unknown, constraintName: string): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return false;
  }
  if (error.code !== "23505") {
    return false;
  }
  const constraint =
    "constraint_name" in error
      ? error.constraint_name
      : "constraint" in error
        ? error.constraint
        : undefined;
  return constraint === constraintName;
}

export async function createDraft(
  input: z.infer<typeof createDraftSchema>,
  createdBy: string,
) {
  try {
    return await db.transaction(async (tx) => {
      const [configuration] = await tx
        .select({ id: modeTeamConfigurations.id })
        .from(modeTeamConfigurations)
        .innerJoin(
          gameModes,
          eq(modeTeamConfigurations.mode_id, gameModes.id),
        )
        .innerJoin(games, eq(gameModes.game_id, games.id))
        .where(
          and(
            eq(modeTeamConfigurations.id, input.mode_team_configuration_id),
            eq(modeTeamConfigurations.mode_id, input.selected_mode_id),
            eq(gameModes.game_id, input.game_id),
            eq(gameModes.active, true),
            eq(games.status, "active"),
          ),
        )
        .limit(1);

      if (!configuration) {
        throw new TournamentTeamConfigurationError();
      }

      const [tournament] = await tx
        .insert(tournaments)
        .values({
          name: input.name,
          slug: input.slug,
          description: input.description || null,
          mode_team_configuration_id: input.mode_team_configuration_id,
          tournament_format: input.tournament_format,
          status: "draft",
          max_entries: input.max_entries,
          registration_opens_at: new Date(input.registration_opens_at),
          registration_closes_at: new Date(input.registration_closes_at),
          starts_at: new Date(input.starts_at),
          ends_at: input.ends_at ? new Date(input.ends_at) : null,
          created_by: createdBy,
        })
        .returning({ id: tournaments.id });

      if (!tournament) {
        throw new Error("Tournament insert returned no row.");
      }

      if (input.prizes.length > 0) {
        await tx.insert(tournamentPrizes).values(
          input.prizes.map((prize) => ({
            tournament_id: tournament.id,
            place: prize.place,
            prize_type: prize.prize_type,
            description: prize.description,
            quantity: prize.quantity,
          })),
        );
      }

      if (input.rules.length > 0) {
        const [ruleVersion] = await tx
          .insert(tournamentRuleVersions)
          .values({
            tournament_id: tournament.id,
            version_number: 1,
            status: "draft",
          })
          .returning({ id: tournamentRuleVersions.id });

        if (!ruleVersion) {
          throw new Error("Rule version insert returned no row.");
        }

        await tx.insert(tournamentRules).values(
          input.rules.map((rule, display_order) => ({
            rule_version_id: ruleVersion.id,
            title: rule.title,
            description: rule.description,
            category: rule.category,
            severity: rule.severity,
            penalty_policy: rule.penalty_policy,
            display_order,
          })),
        );
      }

      return tournament;
    });
  } catch (error) {
    if (isUniqueViolation(error, "tournaments_slug_unique")) {
      throw new TournamentSlugConflictError();
    }
    throw error;
  }
}

export async function listTournaments(
  input: z.infer<typeof listTournamentsSchema>,
) {
  void input;
  const result = await db
    .select({
      id: tournaments.id,
      name: tournaments.name,
      slug: tournaments.slug,
      status: tournaments.status,
      max_entries: tournaments.max_entries,
      starts_at: tournaments.starts_at,
      created_at: tournaments.created_at,
      game_name: games.name,
      mode_name: gameModes.name,
      team_configuration_name: modeTeamConfigurations.name,
      team_size: modeTeamConfigurations.team_size,
    })
    .from(tournaments)
    .leftJoin(
      modeTeamConfigurations,
      eq(tournaments.mode_team_configuration_id, modeTeamConfigurations.id),
    )
    .leftJoin(gameModes, eq(modeTeamConfigurations.mode_id, gameModes.id))
    .leftJoin(games, eq(gameModes.game_id, games.id))
    .orderBy(desc(tournaments.created_at), desc(tournaments.id));

  return { tournaments: result };
}
