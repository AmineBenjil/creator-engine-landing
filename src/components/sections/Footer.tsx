import { RiArrowRightUpLine } from "@remixicon/react";
import Rich, { hasConfirm } from "@/components/ui/Rich";
import { footer } from "@/content/page";

/* UX 15 / ui-spec §6.16. Legal only. The only links that leave the page; new tab, rel=noopener. */
export default function Footer() {
  return (
    <footer id="legal" className="on-night border-t border-line-night bg-night py-7 text-[14px] text-on-night-2">
      <div className="wrap flex flex-col-reverse gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <p>
          {footer.copyright}
          <Rich text={footer.entity} />
        </p>
        <ul className="-ml-2 flex flex-wrap gap-x-5 md:ml-0">
          {footer.links.map((l) =>
            hasConfirm(l.href) ? (
              // URL not confirmed yet: render the label and the marker, not a link that goes nowhere
              <li key={l.label} className="inline-flex h-11 items-center gap-1.5 px-2 text-on-night">
                {l.label}
                <Rich text={l.href} />
              </li>
            ) : (
              <li key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-11 items-center gap-1 rounded-8 px-2 text-on-night hover:underline"
                >
                  {l.label}
                  <span className="sr-only"> {footer.newTab}</span>
                  <RiArrowRightUpLine size={14} aria-hidden="true" />
                </a>
              </li>
            ),
          )}
        </ul>
      </div>
    </footer>
  );
}
