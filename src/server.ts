import { serve } from "bun";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import type { PartialPangolinGuardConfig } from "./types";

function parsePort(raw: string | undefined, fallback: number): number {
  if (!raw || raw.trim() === "") return fallback;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    console.error(`[Pangolin Guard] Invalid PORT="${raw}". Must be an integer between 1 and 65535.`);
    process.exit(1);
  }
  return parsed;
}

function parseBoolean(raw: string | undefined, fallback: boolean, name: string): boolean {
  if (!raw || raw.trim() === "") return fallback;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true") return true;
  if (normalized === "false") return false;
  console.error(`[Pangolin Guard] Invalid ${name}="${raw}". Must be "true" or "false".`);
  process.exit(1);
}

function parseOptionalBoolean(raw: string | undefined, name: string): boolean | undefined {
  if (!raw || raw.trim() === "") return undefined;
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true") return true;
  if (normalized === "false") return false;
  console.error(`[Pangolin Guard] Invalid ${name}="${raw}". Must be "true" or "false".`);
  process.exit(1);
}

function parseOptionalInterval(raw: string | undefined, name: string): number | undefined {
  if (!raw || raw.trim() === "") return undefined;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 500) {
    console.error(`[Pangolin Guard] Invalid ${name}="${raw}". Must be an integer >= 500.`);
    process.exit(1);
  }
  return parsed;
}

function parseOptionalHttpUrl(raw: string | undefined, name: string): string | null {
  if (!raw || raw.trim() === "") return null;
  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Unsupported protocol");
    }
    return parsed.toString();
  } catch {
    console.error(`[Pangolin Guard] Invalid ${name}="${raw}". Must be a valid http:// or https:// URL.`);
    process.exit(1);
  }
}

function nonEmpty(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

const PORT = parsePort(process.env.PORT, 3333);
const CORS_ALLOW_ORIGIN = (process.env.CORS_ALLOW_ORIGIN || "*").trim() || "*";
const ENABLE_DEMO = parseBoolean(process.env.ENABLE_DEMO, true, "ENABLE_DEMO");
const FALLBACK_REDIRECT_URL = parseOptionalHttpUrl(
  process.env.FALLBACK_REDIRECT_URL,
  "FALLBACK_REDIRECT_URL"
);

const guardDefaults: PartialPangolinGuardConfig = {};
const stringMappings: Array<[keyof PartialPangolinGuardConfig, string | undefined]> = [
  ["appName", nonEmpty(process.env.GUARD_APP_NAME)],
  ["subTitle", nonEmpty(process.env.GUARD_SUB_TITLE)],
  ["description", nonEmpty(process.env.GUARD_DESCRIPTION)],
  ["logoUrl", nonEmpty(process.env.GUARD_LOGO_URL)],
  ["loginLabel", nonEmpty(process.env.GUARD_LOGIN_LABEL)],
  ["reopenLabel", nonEmpty(process.env.GUARD_REOPEN_LABEL)],
  ["retryLabel", nonEmpty(process.env.GUARD_RETRY_LABEL)],
  ["checkingLabel", nonEmpty(process.env.GUARD_CHECKING_LABEL)],
  ["footerText", nonEmpty(process.env.GUARD_FOOTER_TEXT)],
  ["healthUrl", nonEmpty(process.env.GUARD_HEALTH_URL)],
  ["authUrl", nonEmpty(process.env.GUARD_AUTH_URL)],
  ["storageKey", nonEmpty(process.env.GUARD_STORAGE_KEY)],
  ["broadcastChannel", nonEmpty(process.env.GUARD_BROADCAST_CHANNEL)],
];
for (const [key, val] of stringMappings) {
  if (val !== undefined) {
    (guardDefaults as Record<string, unknown>)[key] = val;
  }
}

const pollInterval = parseOptionalInterval(process.env.GUARD_POLL_INTERVAL, "GUARD_POLL_INTERVAL");
if (pollInterval !== undefined) guardDefaults.pollInterval = pollInterval;

const authPollInterval = parseOptionalInterval(
  process.env.GUARD_AUTH_POLL_INTERVAL,
  "GUARD_AUTH_POLL_INTERVAL"
);
if (authPollInterval !== undefined) guardDefaults.authPollInterval = authPollInterval;

const bypassLocalhost = parseOptionalBoolean(
  process.env.GUARD_BYPASS_LOCALHOST,
  "GUARD_BYPASS_LOCALHOST"
);
if (bypassLocalhost !== undefined) guardDefaults.bypassLocalhost = bypassLocalhost;

const debug = parseOptionalBoolean(process.env.GUARD_DEBUG, "GUARD_DEBUG");
if (debug !== undefined) guardDefaults.debug = debug;

const callbackDefaults: Record<string, string> = {};
const cbMappings: Array<[string, string | undefined]> = [
  ["title", nonEmpty(process.env.GUARD_CALLBACK_TITLE)],
  ["heading", nonEmpty(process.env.GUARD_CALLBACK_HEADING)],
  ["message", nonEmpty(process.env.GUARD_CALLBACK_MESSAGE)],
  ["badge", nonEmpty(process.env.GUARD_CALLBACK_BADGE)],
  ["storageKey", nonEmpty(process.env.GUARD_STORAGE_KEY)],
  ["broadcastChannel", nonEmpty(process.env.GUARD_BROADCAST_CHANNEL)],
];
for (const [key, val] of cbMappings) {
  if (val !== undefined) callbackDefaults[key] = val;
}

const guardDefaultsScript =
  Object.keys(guardDefaults).length > 0
    ? `window.__PANGOLIN_GUARD_DEFAULTS__=${JSON.stringify(guardDefaults)};\n`
    : "";

const callbackDefaultsTag =
  Object.keys(callbackDefaults).length > 0
    ? `<script>window.__PANGOLIN_CALLBACK_DEFAULTS__=${JSON.stringify(callbackDefaults).replace(/</g, "\\u003c")};</script>`
    : "";

const ROOT_DIR = resolve(import.meta.dir, "..");

console.log(
  `[Pangolin Guard] Starting preview server on port ${PORT} (demo=${ENABLE_DEMO}, cors=${CORS_ALLOW_ORIGIN}, fallback=${FALLBACK_REDIRECT_URL ?? "404"})`
);

const server = serve({
  port: PORT,
  fetch(req) {
    const url = new URL(req.url);
    const pathname = url.pathname;

    const corsHeaders = {
      "Access-Control-Allow-Origin": CORS_ALLOW_ORIGIN,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "*",
    };

    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (pathname === "/health") {
      return Response.json(
        { status: "healthy", service: "pangolin-guard" },
        { headers: corsHeaders }
      );
    }

    if (
      ENABLE_DEMO &&
      (pathname === "/" ||
        pathname === "/ui" ||
        pathname === "/demo" ||
        pathname === "/demo.html" ||
        pathname === "/preview")
    ) {
      const demoPath = resolve(ROOT_DIR, "public", "demo.html");
      if (existsSync(demoPath)) {
        return new Response(readFileSync(demoPath), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-cache, no-store, must-revalidate",
            ...corsHeaders,
          },
        });
      }
    }

    if (pathname === "/pangolin-guard.js") {
      const bundlePath = resolve(ROOT_DIR, "dist", "pangolin-guard.js");
      if (existsSync(bundlePath)) {
        const body = guardDefaultsScript + readFileSync(bundlePath, "utf8");
        return new Response(body, {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Cache-Control": "no-cache, no-store, must-revalidate",
            ...corsHeaders,
          },
        });
      }
    }

    if (pathname === "/auth-callback.html") {
      const cbPath = resolve(ROOT_DIR, "public", "auth-callback.html");
      if (existsSync(cbPath)) {
        const html = readFileSync(cbPath, "utf8").replace(
          "<!-- PANGOLIN_CALLBACK_DEFAULTS -->",
          callbackDefaultsTag
        );
        return new Response(html, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-cache, no-store, must-revalidate",
            ...corsHeaders,
          },
        });
      }
    }

    if (FALLBACK_REDIRECT_URL) {
      return Response.redirect(FALLBACK_REDIRECT_URL, 302);
    }

    return new Response("Not Found", { status: 404, headers: corsHeaders });
  },
});

console.log(
  `[Pangolin Guard] Ready at http://localhost:${server.port}${ENABLE_DEMO ? "/ui" : "/health"}`
);
