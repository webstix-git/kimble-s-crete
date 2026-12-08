import { NextResponse } from "next/server";
import { propertyTypes, serviceOptions } from "@/lib/site";

type EstimateRequest = {
  name: string;
  phone: string;
  email: string;
  propertyType: string;
  service: string;
  message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CONTACT_WEBHOOK =
  process.env.CONTACT_WEBHOOK_URL ??
  "https://ywwxvriolxwuqcwjaluh.supabase.co/functions/v1/form-submit/9225c603-bee9-40ce-8bb8-2a3679fa28aa";

function field(body: Record<string, unknown>, key: string, max: number) {
  const value = body[key];
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function verifyTurnstile(token: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error("[contact] TURNSTILE_SECRET_KEY is not configured.");
    return false;
  }

  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret,
        response: token,
      }),
    },
  );

  const result = (await res.json()) as {
    success?: boolean;
    "error-codes"?: string[];
  };

  if (!result.success) {
    console.error("[contact] Turnstile failed:", result["error-codes"] ?? res.status);
  }

  return result.success === true;
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const turnstileToken =
    field(body, "turnstileToken", 2048) ||
    field(body, "cf-turnstile-response", 2048);

  if (!turnstileToken) {
    return NextResponse.json({ error: "Verification required." }, { status: 422 });
  }

  try {
    const ok = await verifyTurnstile(turnstileToken);
    if (!ok) {
      return NextResponse.json({ error: "Verification failed." }, { status: 403 });
    }
  } catch (err) {
    console.error("[contact] Turnstile verification error:", err);
    return NextResponse.json(
      { error: "Unable to verify your request right now." },
      { status: 502 },
    );
  }

  const data: EstimateRequest = {
    name: field(body, "name", 200),
    phone: field(body, "phone", 50),
    email: field(body, "email", 200),
    propertyType: field(body, "propertyType", 20),
    service: field(body, "service", 100),
    message: field(body, "message", 5000),
  };

  if (!data.name || !data.phone || !data.email || !data.service || !data.propertyType) {
    return NextResponse.json(
      { error: "Name, phone, email, property type and project type are required." },
      { status: 422 },
    );
  }
  if (!EMAIL_PATTERN.test(data.email)) {
    return NextResponse.json({ error: "Invalid email address." }, { status: 422 });
  }
  if (!propertyTypes.includes(data.propertyType)) {
    return NextResponse.json({ error: "Invalid property type." }, { status: 422 });
  }
  if (!serviceOptions.includes(data.service)) {
    data.service = "Other";
  }

  try {
    const res = await fetch(CONTACT_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, submittedAt: new Date().toISOString() }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Webhook responded with ${res.status}${detail ? `: ${detail}` : ""}`);
    }
  } catch (err) {
    console.error("[contact] Failed to forward estimate request:", err);
    return NextResponse.json(
      { error: "Unable to send your request right now." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
