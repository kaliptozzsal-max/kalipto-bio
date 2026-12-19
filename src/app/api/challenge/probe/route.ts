import { API_SECURITY_HEADERS } from "@/lib/api-security";

// Level 04: flag delivered hex-encoded in a response header.
const HEADER_HEX = "4b414c4950544f7b4845585f4845414445527d";
// Level 05: flag delivered Base64url in a training cookie.
const COOKIE_B64URL = "S0FMSVBUT3tDT09LSUVfQjY0VVJMfQ";
// Level 08 (methods): flag delivered Base64-encoded, but only on OPTIONS.
const METHOD_B64 = "S0FMSVBUT3tIVFRQX01FVEhPRF9NQVNURVJ9";

/** Fixed fictional probe. It accepts no target or user-controlled input. */
export function GET() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const headers = new Headers({
    ...API_SECURITY_HEADERS,
    "X-Kalipto-Hex": HEADER_HEX,
    // Non-HttpOnly by design so the CTF cookie reader level can inspect it.
    "Set-Cookie": `ctf_trail=${COOKIE_B64URL}; Path=/challenge; SameSite=Strict${secure}; Max-Age=3600`,
  });
  headers.append("Content-Type", "application/json; charset=utf-8");

  return new Response(
    JSON.stringify({
      node: "challenge-sandbox",
      status: "isolated",
      message: "Hex-encoded flag in X-Kalipto-Hex; Base64url flag in ctf_trail cookie.",
      inspect: "X-Kalipto-Hex",
      cookie: "ctf_trail",
    }),
    { headers },
  );
}

/**
 * Level 08 (methods): the same sandbox answers OPTIONS — a verb most scanners
 * never send — with a Base64 flag in X-Kalipto-Method plus an Allow list.
 */
export function OPTIONS() {
  const headers = new Headers({
    ...API_SECURITY_HEADERS,
    Allow: "GET, HEAD, OPTIONS",
    "X-Kalipto-Method": METHOD_B64,
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
  });

  return new Response(
    JSON.stringify({
      node: "challenge-sandbox",
      message: "Non-GET verb accepted. Inspect X-Kalipto-Method.",
    }),
    { status: 200, headers },
  );
}
