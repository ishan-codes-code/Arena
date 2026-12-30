import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { Field, InputControl, SelectControl } from "./tournament-wizard-fields";
import type { Prize, TournamentErrors } from "./tournament-wizard-types";

export function PrizeList({
  prizes,
  errors,
  onRemove,
  onChange,
}: {
  prizes: Prize[];
  errors: TournamentErrors;
  onRemove: (id: string) => void;
  onChange: (id: string, patch: Partial<Prize>) => void;
}) {
  if (prizes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
        <p className="text-sm font-medium">No prizes added</p>
        <p className="mt-1 text-sm text-muted-foreground">Add prize details when they are ready. Prizes can also be left empty.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {prizes.map((prize, index) => (
        <PrizeFields
          key={prize.id}
          prize={prize}
          index={index}
          errors={errors}
          onRemove={() => onRemove(prize.id)}
          onChange={(patch) => onChange(prize.id, patch)}
        />
      ))}
    </div>
  );
}

function PrizeFields({
  prize,
  index,
  errors,
  onRemove,
  onChange,
}: {
  prize: Prize;
  index: number;
  errors: TournamentErrors;
  onRemove: () => void;
  onChange: (patch: Partial<Prize>) => void;
}) {
  const prefix = `prizes.${prize.id}`;
  const fieldId = (field: string) => `${prefix}.${field}`.replaceAll(".", "-");

  return (
    <fieldset className="min-w-0 rounded-lg border border-border p-4 sm:p-5">
      <legend className="sr-only">Prize {index + 1}</legend>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="font-medium">Prize {index + 1}</p>
        <Button type="button" variant="ghost" size="sm" aria-label={`Remove prize ${index + 1}`} onClick={onRemove}>
          <Trash2 aria-hidden="true" />Remove
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={fieldId("place")} label="Place" required error={errors[`${prefix}.place`]}>
          <InputControl
            id={fieldId("place")}
            type="number"
            min="1"
            step="1"
            value={prize.place}
            onChange={(value) => onChange({ place: value })}
            invalid={Boolean(errors[`${prefix}.place`])}
          />
        </Field>
        <Field id={fieldId("prize_type")} label="Prize type" required error={errors[`${prefix}.prize_type`]}>
          <SelectControl
            id={fieldId("prize_type")}
            value={prize.prize_type}
            onChange={(value) => {
              const prizeType = value as Prize["prize_type"];
              onChange({
                prize_type: prizeType,
              });
            }}
          >
            <option value="">Select a prize type</option>
            <option value="physical_goods">Physical goods</option>
            <option value="coupon">Voucher / coupon</option>
            <option value="other">Other</option>
          </SelectControl>
        </Field>

        <div className="sm:col-span-2">
          <Field id={fieldId("description")} label="Description" required error={errors[`${prefix}.description`]}>
            <Textarea
              id={fieldId("description")}
              rows={2}
              value={prize.description}
              onChange={(event) => onChange({ description: event.target.value })}
              placeholder="Describe the prize"
              aria-invalid={Boolean(errors[`${prefix}.description`])}
            />
          </Field>
        </div>

        {prize.prize_type ? (
          <Field
            id={fieldId("quantity")}
            label="Quantity"
            error={errors[`${prefix}.quantity`]}
            hint="Optional; if set, use a positive whole number."
          >
            <InputControl
              id={fieldId("quantity")}
              type="number"
              min="1"
              step="1"
              value={prize.quantity}
              onChange={(value) => onChange({ quantity: value })}
              placeholder="Optional"
              invalid={Boolean(errors[`${prefix}.quantity`])}
            />
          </Field>
        ) : null}
      </div>
    </fieldset>
  );
}
