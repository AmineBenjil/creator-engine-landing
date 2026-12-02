import { booking } from "@/content/page";

/* UX 14.2 / 14.3 B: validate on submit, then each error clears live once its field is valid. */

export type Values = { name: string; email: string; website: string; goal: string };
export type FieldKey = "name" | "email" | "website";
export type Errors = Partial<Record<FieldKey, string>>;

export const EMPTY_VALUES: Values = { name: "", email: "", website: "", goal: "" };
export const FIELD_ORDER: FieldKey[] = ["name", "email", "website"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HOST = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:[a-z]{2,}|xn--[a-z0-9-]+)$/i;

/** Accepts "brand.com", "www.brand.com/shop", "https://brand.com". Returns the normalised URL or null. */
export function normalizeWebsite(raw: string): string | null {
  let v = raw.trim();
  if (!v || /\s/.test(v)) return null;
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(v)) v = `https://${v}`;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!HOST.test(u.hostname)) return null;
    return u.pathname === "/" && !u.search && !u.hash ? u.origin : u.href;
  } catch {
    return null;
  }
}

export function validateField(key: FieldKey, values: Values): string | undefined {
  const e = booking.errors;
  const v = values[key].trim();
  if (key === "name") return v ? undefined : e.nameEmpty;
  if (key === "email") return !v ? e.emailEmpty : EMAIL.test(v) ? undefined : e.emailBad;
  return !v ? e.websiteEmpty : normalizeWebsite(v) ? undefined : e.websiteBad;
}

export function validateAll(values: Values): Errors {
  const out: Errors = {};
  for (const k of FIELD_ORDER) {
    const msg = validateField(k, values);
    if (msg) out[k] = msg;
  }
  return out;
}
