import { TRPCError } from "@trpc/server";

import {
  createDraft,
  listTournaments,
  TournamentSlugConflictError,
  TournamentTeamConfigurationError,
} from "@/modules/tournaments/server/operations";
import {
  createDraftSchema,
  listTournamentsSchema,
} from "@/modules/tournaments/schemas";
import { adminProcedure, createTRPCRouter } from "../init";

export const tournamentsRouter = createTRPCRouter({
  createDraft: adminProcedure
    .input(createDraftSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        return await createDraft(input, ctx.userId);
      } catch (error) {
        if (error instanceof TournamentSlugConflictError) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "A tournament with this slug already exists.",
          });
        }
        if (error instanceof TournamentTeamConfigurationError) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              "The selected team configuration is not available for this active game and mode.",
          });
        }
        console.error("Failed to create tournament draft.");
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create tournament draft.",
        });
      }
    }),

  list: adminProcedure
    .input(listTournamentsSchema)
    .query(({ input }) => listTournaments(input)),
});
