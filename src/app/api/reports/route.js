import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getSupabaseServerClient } from "@/utils/supabaseServer";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function sanitizeWorkloads(rawWorkloads) {
  if (!Array.isArray(rawWorkloads)) return [];
  return rawWorkloads.slice(0, 25).map((item, idx) => ({
    name:
      typeof item?.name === "string" && item.name.trim()
        ? item.name.trim().slice(0, 80)
        : `Workload ${idx + 1}`,
    provider:
      typeof item?.provider === "string"
        ? item.provider.trim().slice(0, 40)
        : "unknown",
    model:
      typeof item?.model === "string" ? item.model.trim().slice(0, 60) : "",
    monthlyCost: isFiniteNumber(item?.monthlyCost)
      ? Math.max(0, Number(item.monthlyCost.toFixed(2)))
      : 0,
  }));
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const summary =
    body?.summary && typeof body.summary === "object" ? body.summary : body;

  const baselineMonthly = isFiniteNumber(summary?.baselineMonthly)
    ? summary.baselineMonthly
    : isFiniteNumber(summary?.total_baseline_cost)
      ? summary.total_baseline_cost
      : null;

  const optimizedMonthly = isFiniteNumber(summary?.optimizedMonthly)
    ? summary.optimizedMonthly
    : isFiniteNumber(summary?.total_optimized_cost)
      ? summary.total_optimized_cost
      : null;

  if (
    baselineMonthly === null ||
    optimizedMonthly === null ||
    baselineMonthly < 0 ||
    optimizedMonthly < 0
  ) {
    return NextResponse.json(
      { error: "Valid baselineMonthly and optimizedMonthly numbers are required." },
      { status: 400 }
    );
  }

  const monthlySavings = Number(
    Math.max(0, baselineMonthly - optimizedMonthly).toFixed(2)
  );
  const annualSavings = Number((monthlySavings * 12).toFixed(2));
  const workloads = sanitizeWorkloads(body?.workloads ?? summary?.workloads);

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Report storage is not configured on the server." },
      { status: 500 }
    );
  }

  const id = randomUUID();
  const payload = {
    id,
    workloads,
    total_baseline_cost: Number(baselineMonthly.toFixed(2)),
    total_optimized_cost: Number(optimizedMonthly.toFixed(2)),
    monthly_savings: monthlySavings,
    annual_savings: annualSavings,
  };

  const { data, error } = await supabase
    .from("reports")
    .insert(payload)
    .select("id, created_at")
    .single();

  if (error) {
    console.error(
      "Supabase report insert error:",
      JSON.stringify({
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      })
    );
    return NextResponse.json(
      { error: "Could not create shareable report right now." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      id: data.id,
      url: `/r/${data.id}`,
      createdAt: data.created_at,
    },
    { status: 201 }
  );
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim() || "";

  if (!UUID_REGEX.test(id)) {
    return NextResponse.json({ error: "Invalid report ID." }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Report storage is not configured on the server." },
      { status: 500 }
    );
  }

  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, workloads, total_baseline_cost, total_optimized_cost, monthly_savings, annual_savings, created_at"
    )
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Report not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, report: data });
}