import { z } from "zod";

const tournamentFormatValues = ["single_stage", "multi_stage"] as const;
const prizeTypeValues = ["physical_goods", "coupon", "other"] as const;
const ruleCategoryValues = [
  "eligibility",
  "gameplay",
  "conduct",
  "technical",
  "other",
] as const;
const ruleSeverityValues = ["info", "minor", "major", "critical"] as const;
const penaltyPolicyValues = [
  "none",
  "warning",
  "point_deduction",
  "match_forfeit",
  "disqualification",
  "other",
] as const;

const offsetAwareTimestamp = z.iso.datetime({ offset: true });

export const createDraftSchema = z
  .strictObject({
    name: z.string().trim().min(1).max(120),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(1)
      .max(100)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    description: z.string().trim().max(10000).optional(),
    tournament_format: z.enum(tournamentFormatValues),
    game_id: z.string().uuid(),
    selected_mode_id: z.string().uuid(),
    mode_team_configuration_id: z.string().uuid(),
    max_entries: z.number().int().min(1).max(2147483647),
    registration_opens_at: offsetAwareTimestamp,
    registration_closes_at: offsetAwareTimestamp,
    starts_at: offsetAwareTimestamp,
    ends_at: offsetAwareTimestamp.optional(),
    prizes: z
      .array(
        z.strictObject({
          place: z.number().int().min(1).max(2147483647),
          prize_type: z.enum(prizeTypeValues),
          description: z.string().trim().min(1).max(1000),
          quantity: z.number().int().min(1).max(2147483647).optional(),
        }),
      )
      .max(100),
    rules: z
      .array(
        z.strictObject({
          title: z.string().trim().min(1).max(200),
          description: z.string().trim().min(1).max(5000),
          category: z.enum(ruleCategoryValues),
          severity: z.enum(ruleSeverityValues),
          penalty_policy: z.enum(penaltyPolicyValues),
        }),
      )
      .max(100),
  })
  .superRefine((input, context) => {
    const opens = Date.parse(input.registration_opens_at);
    const closes = Date.parse(input.registration_closes_at);
    const starts = Date.parse(input.starts_at);
    const ends = input.ends_at ? Date.parse(input.ends_at) : undefined;

    if (opens >= closes) {
      context.addIssue({
        code: "custom",
        path: ["registration_closes_at"],
        message: "Registration must close after it opens.",
      });
    }
    if (closes > starts) {
      context.addIssue({
        code: "custom",
        path: ["starts_at"],
        message: "The tournament must start at or after registration closes.",
      });
    }
    if (ends !== undefined && starts > ends) {
      context.addIssue({
        code: "custom",
        path: ["ends_at"],
        message: "The end time cannot be before the start.",
      });
    }
  });

export const listTournamentsSchema = z.strictObject({});
