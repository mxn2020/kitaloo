/**
 * Who is behind this website. An empty line shows on /legal as "Not filled in yet", so a gap is seen.
 * The details come from `.env.local` on the computer that publishes, never from this open repo: who runs a copy of the
 * site writes their own there (VITE_COMPANY_NAME, _ADDRESS, _REGISTER, _VAT, _MAIL).
 */
const env = import.meta.env as Record<string, string | undefined>;
const line = (key: string): string => env[`VITE_COMPANY_${key}`]?.trim() ?? "";

export const COMPANY = {
  name: line("NAME"),
  address: line("ADDRESS"),
  register: line("REGISTER"),
  vat: line("VAT"),
  mail: line("MAIL"),
} as const;
