/** Country codes offered at sign-in, with each country's mobile-number rules. */
export interface Country {
  code: string; // dialling code, e.g. "+91"
  iso: string; // ISO 3166 alpha-2
  name: string;
  length: number; // national mobile number length
  /** Allowed first digits of a mobile number. */
  starts: string[];
  /** Digit groups used to display the number, e.g. [5, 5] → "98765 43210". */
  groups: number[];
  /** Placeholder number shown in the input. */
  example: string;
}

export const COUNTRIES: Country[] = [
  { code: "+91", iso: "IN", name: "India", length: 10, starts: ["6", "7", "8", "9"], groups: [5, 5], example: "9876543210" },
  { code: "+1", iso: "US", name: "United States / Canada", length: 10, starts: ["2", "3", "4", "5", "6", "7", "8", "9"], groups: [3, 3, 4], example: "2015550123" },
  { code: "+44", iso: "GB", name: "United Kingdom", length: 10, starts: ["7"], groups: [4, 6], example: "7400123456" },
  { code: "+971", iso: "AE", name: "United Arab Emirates", length: 9, starts: ["5"], groups: [2, 3, 4], example: "501234567" },
  { code: "+65", iso: "SG", name: "Singapore", length: 8, starts: ["8", "9"], groups: [4, 4], example: "81234567" },
  { code: "+61", iso: "AU", name: "Australia", length: 9, starts: ["4"], groups: [3, 3, 3], example: "412345678" },
];

export const DEFAULT_COUNTRY = COUNTRIES[0]!;
export const findCountry = (code: string) => COUNTRIES.find((c) => c.code === code) ?? DEFAULT_COUNTRY;

export function validatePhone(country: Country, digits: string): string | null {
  if (digits.length !== country.length) return `Enter your ${country.length}-digit ${country.name} mobile number.`;
  if (!country.starts.includes(digits[0]!)) {
    return `${country.name} mobile numbers start with ${country.starts.join(", ")}.`;
  }
  return null;
}

/** A random, valid-format mobile number for the given country (testing only). */
export function randomPhone(country: Country): string {
  const first = country.starts[Math.floor(Math.random() * country.starts.length)]!;
  let rest = "";
  for (let i = 1; i < country.length; i++) rest += Math.floor(Math.random() * 10);
  return first + rest;
}

export function formatPhone(country: Country, digits: string): string {
  const parts: string[] = [];
  let i = 0;
  for (const size of country.groups) {
    if (i >= digits.length) break;
    parts.push(digits.slice(i, i + size));
    i += size;
  }
  if (i < digits.length) parts.push(digits.slice(i));
  return `${country.code} ${parts.join(" ")}`.trim();
}
