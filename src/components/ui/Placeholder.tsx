import { RiErrorWarningLine } from "@remixicon/react";
import type { CSSProperties } from "react";

/*
  ui-spec §5.1: the hatched, dashed-outline fill that sits inside the real (production) frame, so swapping in
  the asset changes nothing around it. Ratio label top-left, marker tag at the bottom (or wherever tagClass says).
*/
export default function Placeholder({
  ratio,
  tag,
  tagClassName = "",
  tagStyle,
  tight = false,
}: {
  ratio?: string;
  tag?: string;
  tagClassName?: string;
  tagStyle?: CSSProperties;
  tight?: boolean;
}) {
  return (
    <div className={`ph ${tight ? "ph-tight" : ""}`} data-confirm="">
      {ratio ? (
        <span className="ph-ratio" aria-hidden="true">
          {ratio}
        </span>
      ) : null}
      {tag ? (
        <span className={`ph-tag ${tagClassName}`} style={tagStyle}>
          <RiErrorWarningLine size={14} aria-hidden="true" />
          <span>{tag}</span>
        </span>
      ) : null}
    </div>
  );
}
