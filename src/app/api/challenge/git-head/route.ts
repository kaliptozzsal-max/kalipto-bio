// Level 07 (githead): SIMULATED Git head file served for the CTF honeypot
// path /.git/HEAD (via a beforeFiles rewrite in next.config.ts).
// Nothing here is a real repository; the ref line carries a fictional flag.
const HEAD_CONTENT = `ref: refs/heads/KALIPTO{GIT_HEAD_REVEALED}
# simulated .git metadata — fictional CTF training data, not a real repo
`;

export function GET() {
  return new Response(HEAD_CONTENT, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
