import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getSupabaseServerClient } from "@/utils/supabaseServer";
import { validateLeadInput } from "@/utils/validateLead";

async function sendOwnerNotification(lead) {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const ownerEmail = process.env.OWNER_NOTIFICATION_EMAIL?.trim();

  if (!resendApiKey || !ownerEmail) {
    return { sent: false, reason: "not_configured" };
  }

  try {
    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: "Meterline <onboarding@resend.dev>",
      to: ownerEmail,
      subject: `New Meterline Lead: ${lead.email}`,
      text: [
        "A new lead was submitted on Meterline:",
        "",
        `Email: ${lead.email}`,
        `Company: ${lead.company_name || "Not provided"}`,
        `Role: ${lead.job_role || "Not provided"}`,
        `Monthly LLM Spend: ${lead.monthly_spend_band || "Not provided"}`,
      ].join("\n"),
    });

    if (error) {
      console.error("Resend notification error:", error.message || error);
      return { sent: false, reason: "send_failed" };
    }

    return { sent: true };
  } catch (err) {
    console.error("Unexpected Resend error:", err?.message || err);
    return { sent: false, reason: "send_failed" };
  }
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

  const validation = validateLeadInput(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Lead storage is not configured on the server." },
      { status: 500 }
    );
  }

  const { data, error } = await supabase
    .from("leads")
    .insert(validation.lead)
    .select("id, created_at")
    .single();

  if (error) {
    console.error(
      "Supabase lead insert error:",
      JSON.stringify({
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
      })
    );
    return NextResponse.json(
      { error: "Could not save your request right now. Please try again." },
      { status: 500 }
    );
  }

  const notification = await sendOwnerNotification(validation.lead);

  return NextResponse.json(
    {
      ok: true,
      id: data.id,
      createdAt: data.created_at,
      emailNotificationSent: notification.sent,
    },
    { status: 201 }
  );
}