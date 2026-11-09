import { serve } from "bun";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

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

const PORT = parsePort(process.env.PORT, 3333);
const CORS_ALLOW_ORIGIN = (process.env.CORS_ALLOW_ORIGIN || "*").trim() || "*";
const ENABLE_DEMO = parseBoolean(process.env.ENABLE_DEMO, true, "ENABLE_DEMO");
const FALLBACK_REDIRECT_URL = parseOptionalHttpUrl(
  process.env.FALLBACK_REDIRECT_URL,
  "FALLBACK_REDIRECT_URL"
);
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
        return new Response(readFileSync(bundlePath), {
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
        return new Response(readFileSync(cbPath), {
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
