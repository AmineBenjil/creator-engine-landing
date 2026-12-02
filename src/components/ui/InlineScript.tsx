"use client";

/*
  Next 16 "Preventing flash before hydration" pattern: the server emits a real inline script that runs while the
  HTML parses (before first paint); on the client React renders it as text/plain, so it never re-executes and
  React doesn't warn about rendering a <script>. suppressHydrationWarning accepts the type mismatch.
*/
export default function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
