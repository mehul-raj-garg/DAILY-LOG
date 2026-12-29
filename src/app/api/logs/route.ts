import { NextRequest, NextResponse } from "next/server";
import { getXpForHours } from "@/lib/quest";
import { HoursOption } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_HOURS = new Set<HoursOption>(["0h", "1h", "2h", "3h+"]);

function getAppsScriptConfig() {
  const url = process.env.APPS_SCRIPT_URL?.trim();
  const secret = process.env.APPS_SCRIPT_SECRET?.trim();
  if (!url || !secret) {
    return null;
  }
  return { url, secret };
}

function parseJsonSafe(rawText: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(rawText);
    return typeof parsed === "object" && parsed !== null ? parsed : null;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const config = getAppsScriptConfig();
  if (!config) {
    return NextResponse.json(
      {
        ok: false,
        code: "NOT_CONFIGURED",
        error:
          "Google Apps Script environment variables are missing. Set APPS_SCRIPT_URL and APPS_SCRIPT_SECRET in .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const target = new URL(config.url);
    target.searchParams.set("token", config.secret);

    const limitParam = req.nextUrl.searchParams.get("limit");
    if (limitParam) {
      const limitNum = Number(limitParam);
      if (Number.isInteger(limitNum) && limitNum > 0 && limitNum <= 2000) {
        target.searchParams.set("limit", String(limitNum));
      }
    }

    const upstream = await fetch(target.toString(), {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    const text = await upstream.text();
    const data = parseJsonSafe(text);

    if (!upstream.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          error:
            (data && typeof data.error === "string" && data.error) ||
            `Apps Script returned HTTP ${upstream.status}.`,
        },
        { status: 502 }
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          error:
            "Apps Script returned a non-JSON response. Verify Web App access is set to 'Anyone' and URL ends in /exec.",
        },
        { status: 502 }
      );
    }

    if (data.ok === false) {
      return NextResponse.json(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          error:
            typeof data.error === "string"
              ? data.error
              : "Apps Script rejected the request.",
        },
        { status: 502 }
      );
    }

    const logs = Array.isArray(data.logs) ? data.logs : [];
    const count =
      typeof data.count === "number" && Number.isFinite(data.count)
        ? data.count
        : logs.length;

    return NextResponse.json({
      ok: true,
      count,
      logs,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to reach Google Apps Script.";
    return NextResponse.json(
      { ok: false, code: "UPSTREAM_ERROR", error: message },
      { status: 502 }
    );
  }
}

export async function POST(req: NextRequest) {
  const config = getAppsScriptConfig();
  if (!config) {
    return NextResponse.json(
      {
        ok: false,
        code: "NOT_CONFIGURED",
        error:
          "Google Apps Script environment variables are missing. Set APPS_SCRIPT_URL and APPS_SCRIPT_SECRET in .env.local.",
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Invalid JSON body.");
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_REQUEST", error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const date = typeof body.date === "string" ? body.date.trim() : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { ok: false, code: "INVALID_REQUEST", error: "date must be formatted as YYYY-MM-DD." },
      { status: 400 }
    );
  }

  const rawHours = typeof body.hoursWorked === "string" ? body.hoursWorked.trim() : "";
  if (!ALLOWED_HOURS.has(rawHours as HoursOption)) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_REQUEST",
        error: "hoursWorked must be one of: 0h, 1h, 2h, 3h+.",
      },
      { status: 400 }
    );
  }
  const hoursWorked = rawHours as HoursOption;

  const category = Array.isArray(body.category)
    ? body.category.map((c) => String(c).trim()).filter(Boolean)
    : typeof body.category === "string" && body.category.trim()
      ? [body.category.trim()]
      : [];

  const whatIDid = typeof body.whatIDid === "string" ? body.whatIDid.trim() : "";
  const accomplished =
    typeof body.accomplished === "string" ? body.accomplished.trim() : "";
  const blockers = typeof body.blockers === "string" ? body.blockers.trim() : "";

  if (hoursWorked !== "0h" && !whatIDid) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_REQUEST",
        error: "Please describe what you worked on for sessions greater than 0h.",
      },
      { status: 400 }
    );
  }

  // Always derive authoritative XP on the server to match the quest rules.
  const xpEarned = getXpForHours(hoursWorked);
  const rawStreak = Number(body.streakCount);
  const streakCount =
    Number.isFinite(rawStreak) && rawStreak >= 0 ? Math.round(rawStreak) : 0;

  const outboundPayload = {
    token: config.secret,
    date,
    hoursWorked,
    category,
    whatIDid,
    accomplished,
    blockers,
    xpEarned,
    streakCount,
  };

  try {
    const upstream = await fetch(config.url, {
      method: "POST",
      redirect: "follow",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(outboundPayload),
    });

    const text = await upstream.text();
    const data = parseJsonSafe(text);

    if (!upstream.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          error:
            (data && typeof data.error === "string" && data.error) ||
            `Apps Script returned HTTP ${upstream.status}.`,
        },
        { status: 502 }
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          error:
            "Apps Script returned a non-JSON response on POST. Check deployment permissions ('Anyone') and /exec URL.",
        },
        { status: 502 }
      );
    }

    if (data.ok === false) {
      return NextResponse.json(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          error:
            typeof data.error === "string"
              ? data.error
              : "Apps Script rejected the quest log write.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      result: data,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to write to Google Apps Script.";
    return NextResponse.json(
      { ok: false, code: "UPSTREAM_ERROR", error: message },
      { status: 502 }
    );
  }
}
