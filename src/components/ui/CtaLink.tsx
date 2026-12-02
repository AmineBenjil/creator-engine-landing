import { cta } from "@/content/page";

/*
  One label, one destination (brief 1). Every instance is a plain in-page anchor; AnchorNav handles focus.
  `quiet` (header on phones while the hero CTA is visible) swaps to the ghost look at the same size.
*/
export default function CtaLink({
  size = "md",
  className = "",
  id,
  quiet = false,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
  id?: string;
  quiet?: boolean;
}) {
  const sz = size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : "";
  return (
    <a id={id} href={cta.href} className={`btn btn-primary ${sz} ${quiet ? "cta-quiet" : ""} ${className}`}>
      {cta.label}
    </a>
  );
}
