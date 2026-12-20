import { getSupabaseServerClient } from "@/utils/supabaseServer";

export const DAILY_GEMINI_CAP_USD = 5.0;

function getUtcDayStartIso() {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  ).toISOString();
}

export async function getTodayGeminiSpendUsd() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return { ok: false, spendUsd: 0, error: "Supabase server client unavailable." };
  }

  const dayStart = getUtcDayStartIso();
  const { data, error } = await supabase
    .from("api_usage_logs")
    .select("estimated_cost_usd")
    .gte("created_at", dayStart);

  if (error) {
    console.error(
      "Gemini usage lookup error:",
      JSON.stringify({
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      })
    );
    return { ok: false, spendUsd: 0, error: "Could not verify daily Gemini spend." };
  }

  const total = (data || []).reduce((sum, row) => {
    const val = Number(row?.estimated_cost_usd);
    return sum + (Number.isFinite(val) && val > 0 ? val : 0);
  }, 0);

  return { ok: true, spendUsd: Number(total.toFixed(6)), dayStart };
}

export async function assertGeminiBudget(estimatedCostUsd = 0.01) {
  const safeEstimate =
    typeof estimatedCostUsd === "number" && Number.isFinite(estimatedCostUsd)
      ? Math.max(0, estimatedCostUsd)
      : 0.01;

  const usage = await getTodayGeminiSpendUsd();
  if (!usage.ok) {
    return {
      allowed: false,
      status: 503,
      error: usage.error,
      spendUsd: 0,
      capUsd: DAILY_GEMINI_CAP_USD,
    };
  }

  if (usage.spendUsd + safeEstimate > DAILY_GEMINI_CAP_USD) {
    return {
      allowed: false,
      status: 429,
      error: `Daily Gemini spending cap ($${DAILY_GEMINI_CAP_USD.toFixed(2)} UTC) reached.`,
      spendUsd: usage.spendUsd,
      capUsd: DAILY_GEMINI_CAP_USD,
    };
  }

  return {
    allowed: true,
    spendUsd: usage.spendUsd,
    remainingUsd: Number(Math.max(0, DAILY_GEMINI_CAP_USD - usage.spendUsd).toFixed(6)),
    capUsd: DAILY_GEMINI_CAP_USD,
  };
}

export async function logGeminiUsage({
  route = "/api/extract-workloads",
  clientKey = "anonymous",
  estimatedCostUsd = 0.01,
}) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return { ok: false };

  const row = {
    route: String(route).slice(0, 120),
    client_key: String(clientKey).slice(0, 120),
    estimated_cost_usd: Math.max(0, Number((Number(estimatedCostUsd) || 0).toFixed(6))),
  };

  const { error } = await supabase.from("api_usage_logs").insert(row);
  if (error) {
    console.error(
      "Gemini usage log insert error:",
      JSON.stringify({
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      })
    );
    return { ok: false };
  }

  return { ok: true };
}