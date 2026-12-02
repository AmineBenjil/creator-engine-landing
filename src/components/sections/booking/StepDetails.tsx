"use client";

import { RiErrorWarningFill } from "@remixicon/react";
import { motion } from "motion/react";
import type { FormEvent, InputHTMLAttributes } from "react";
import Rich from "@/components/ui/Rich";
import { booking } from "@/content/page";
import { DUR, EASE } from "@/lib/motion";
import { ActionButton, AlertRegion, StepHead } from "./parts";
import type { Errors, FieldKey, Values } from "./validate";

/* States A, B, C and H (step 1). UX 14.2 / 14.3, ui-spec §6.15 "Fields". */

const s1 = booking.step1;

export const DETAILS_IDS = {
  heading: "book-details-h",
  submit: "book-details-submit",
  field: (k: keyof Values) => `book-${k}`,
};

type Props = {
  values: Values;
  errors: Errors;
  busy: boolean;
  networkError: string | null;
  showFallback: boolean;
  reduced: boolean;
  onChange: (key: keyof Values, value: string) => void;
  onSubmit: () => void;
};

export default function StepDetails({ values, errors, busy, networkError, showFallback, reduced, onChange, onSubmit }: Props) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const field = (key: FieldKey, label: string, extra: InputHTMLAttributes<HTMLInputElement>) => {
    const id = DETAILS_IDS.field(key);
    const err = errors[key];
    return (
      <div>
        <label htmlFor={id} className="t-label block text-ink">
          {label}
        </label>
        <input
          id={id}
          name={key}
          className="input"
          value={values[key]}
          readOnly={busy}
          aria-required="true"
          aria-invalid={err ? true : undefined}
          aria-describedby={err ? `${id}-err` : undefined}
          onChange={(e) => onChange(key, e.target.value)}
          {...extra}
        />
        {err ? <FieldError id={`${id}-err`} text={err} reduced={reduced} /> : null}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={submit} aria-busy={busy || undefined} aria-labelledby={DETAILS_IDS.heading}>
      <StepHead id={DETAILS_IDS.heading} title={s1.heading} label={s1.label} />
      <div className="space-y-5">
        {field("name", s1.fields.name, { type: "text", autoComplete: "name" })}
        {field("email", s1.fields.email, {
          type: "email",
          autoComplete: "email",
          inputMode: "email",
          autoCapitalize: "none",
          spellCheck: false,
        })}
        {field("website", s1.fields.website, {
          type: "text",
          autoComplete: "url",
          inputMode: "url",
          autoCapitalize: "none",
          spellCheck: false,
        })}
        <div>
          <label htmlFor={DETAILS_IDS.field("goal")} className="t-label block text-ink">
            {s1.fields.goal}
          </label>
          <p id="book-goal-hint" className="t-helper mt-0.5 text-muted">
            {s1.fields.goalHint}
          </p>
          <textarea
            id={DETAILS_IDS.field("goal")}
            name="goal"
            rows={2}
            className="input"
            value={values.goal}
            readOnly={busy}
            aria-describedby="book-goal-hint"
            onChange={(e) => onChange("goal", e.target.value)}
          />
        </div>
      </div>

      <AlertRegion
        tone="danger"
        message={networkError}
        fallback={showFallback ? booking.alerts.fallback : null}
        reduced={reduced}
        className={networkError ? "mt-6" : ""}
      />
      <ActionButton
        id={DETAILS_IDS.submit}
        type="submit"
        label={networkError ? booking.alerts.tryAgain : s1.submit}
        busyLabel={s1.submitting}
        busy={busy}
        className={networkError ? "mt-4" : "mt-7"}
      />
      <p className="mt-3 text-center text-[14px] leading-[1.5] text-muted">{s1.helper}</p>
      <p className="mt-4 text-center text-[12px] leading-[18px] text-muted">
        <Rich text={s1.privacy} />
      </p>
    </form>
  );
}

function FieldError({ id, text, reduced }: { id: string; text: string; reduced: boolean }) {
  return (
    <motion.p
      id={id}
      initial={reduced ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : DUR.alert, ease: EASE }}
      className="mt-1.5 flex items-start gap-1.5 text-[13px] font-medium leading-[18px] text-danger"
    >
      <RiErrorWarningFill size={15} aria-hidden="true" className="mt-px flex-none" />
      <span>{text}</span>
    </motion.p>
  );
}
