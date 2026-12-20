export const ALLOWED_SPEND_BANDS = [
  "Under $1,000 / mo",
  "$1,000 – $5,000 / mo",
  "$5,000 – $20,000 / mo",
  "$20,000 – $50,000 / mo",
  "$50,000+ / mo",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeOptionalText(value, maxLength = 120) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

/**
 * Validates and normalizes lead capture input.
 * Returns { ok: true, lead } or { ok: false, error }.
 */
export function validateLeadInput(input) {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Invalid lead submission payload." };
  }

  const rawEmail =
    typeof input.email === "string" ? input.email.trim().toLowerCase() : "";

  if (!rawEmail) {
    return { ok: false, error: "Email address is required." };
  }

  if (rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }

  const companyName = sanitizeOptionalText(input.companyName, 120);
  const jobRole = sanitizeOptionalText(input.jobRole, 120);

  let monthlySpendBand = null;
  if (
    typeof input.monthlySpendBand === "string" &&
    input.monthlySpendBand.trim()
  ) {
    const trimmedBand = input.monthlySpendBand.trim();
    if (!ALLOWED_SPEND_BANDS.includes(trimmedBand)) {
      return {
        ok: false,
        error: "Please select a valid monthly spending range.",
      };
    }
    monthlySpendBand = trimmedBand;
  }

  return {
    ok: true,
    lead: {
      email: rawEmail,
      company_name: companyName,
      job_role: jobRole,
      monthly_spend_band: monthlySpendBand,
    },
  };
}