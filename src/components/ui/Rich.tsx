import { Fragment, type ReactNode } from "react";

/*
  Renders content strings verbatim, turning `[CONFIRM: ...]` and `{Brand}` / `{Creator}` / `{Format}` into
  visible marks (ui-spec §5.2). Every mark carries data-confirm so check:launch can find it.
*/
const TOKEN = /(\[CONFIRM:[^\]]*\]|\{(?:Brand|Creator|Format)\})/g;

export function hasConfirm(text: string | null | undefined) {
  return typeof text === "string" && /\[CONFIRM:|\{(?:Brand|Creator|Format)\}/.test(text);
}

export function ConfirmMark({ children }: { children: ReactNode }) {
  return (
    <mark className="confirm" data-confirm="">
      {children}
    </mark>
  );
}

export default function Rich({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  return (
    <>
      {parts.map((p, i) =>
        p === "" ? null : i % 2 === 1 ? <ConfirmMark key={i}>{p}</ConfirmMark> : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}
