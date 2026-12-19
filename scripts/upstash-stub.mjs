#!/usr/bin/env node
/**
 * Minimal Upstash Redis REST stub for local development and e2e tests.
 *
 * Implements exactly the command subset used by src/lib/redis.ts
 * (GET SET DEL INCR EXPIRE LPUSH LTRIM LRANGE LLEN) against an in-memory
 * store, over the real protocol: POST / with a JSON array of arguments and
 * `Authorization: Bearer <token>` (any non-empty token is accepted).
 *
 * Run:  node scripts/upstash-stub.mjs [port]
 * Then point UPSTASH_REDIS_REST_URL at http://127.0.0.1:<port>.
 */

import { createServer } from "node:http";

const port = Number.parseInt(process.argv[2] ?? "8790", 10);

/** @type {Map<string, {kind: "string", value: string} | {kind: "list", value: string[]}>} */
const store = new Map();
/** @type {Map<string, number>} expiry timestamps (ms) */
const expires = new Map();

function alive(key) {
  const at = expires.get(key);
  if (at !== undefined && Date.now() >= at) {
    store.delete(key);
    expires.delete(key);
    return false;
  }
  return true;
}

function getString(key) {
  if (!alive(key)) return null;
  const slot = store.get(key);
  return slot && slot.kind === "string" ? slot.value : null;
}

function getList(key) {
  if (!alive(key)) return null;
  const slot = store.get(key);
  return slot && slot.kind === "list" ? slot.value : null;
}

function runCommand(args) {
  const cmd = String(args[0] ?? "").toUpperCase();
  const key = args[1] !== undefined ? String(args[1]) : null;

  switch (cmd) {
    case "GET":
      return getString(key);
    case "SET": {
      if (key === null) return null;
      store.set(key, { kind: "string", value: String(args[2] ?? "") });
      expires.delete(key);
      return "OK";
    }
    case "DEL": {
      let removed = 0;
      for (const k of args.slice(1).map(String)) {
        if (alive(k) && store.delete(k)) removed += 1;
        expires.delete(k);
      }
      return removed;
    }
    case "INCR": {
      if (key === null) return null;
      const current = Number(getString(key) ?? "0");
      const next = (Number.isFinite(current) ? current : 0) + 1;
      store.set(key, { kind: "string", value: String(next) });
      return next;
    }
    case "EXPIRE": {
      if (key === null || !alive(key)) return 0;
      expires.set(key, Date.now() + Number(args[2] ?? 0) * 1000);
      return 1;
    }
    case "LPUSH": {
      if (key === null) return null;
      const list = getList(key) ?? [];
      list.unshift(String(args[2] ?? ""));
      store.set(key, { kind: "list", value: list });
      return list.length;
    }
    case "LTRIM": {
      if (key === null) return null;
      const list = getList(key);
      if (!list) return "OK"; // Redis: missing key → OK
      const start = Number(args[2] ?? 0);
      const stop = Number(args[3] ?? -1);
      const len = list.length;
      const norm = (i) => (i < 0 ? Math.max(len + i, 0) : Math.min(i, len - 1));
      const s = norm(start);
      const e = stop < 0 ? norm(stop) : Math.min(norm(stop), len - 1);
      store.set(key, {
        kind: "list",
        value: s <= e ? list.slice(s, e + 1) : [],
      });
      return "OK";
    }
    case "LRANGE": {
      if (key === null) return [];
      const list = getList(key) ?? [];
      const start = Number(args[2] ?? 0);
      const stop = Number(args[3] ?? -1);
      const len = list.length;
      const norm = (i) => (i < 0 ? Math.max(len + i, 0) : Math.min(i, len - 1));
      const s = norm(start);
      const e = stop < 0 ? norm(stop) : Math.min(norm(stop), len - 1);
      return s <= e ? list.slice(s, e + 1) : [];
    }
    case "LLEN": {
      const list = getList(key);
      return list ? list.length : 0;
    }
    case "KEYS": {
      const pattern = String(args[1] ?? "*");
      const rx = new RegExp(
        `^${pattern
          .replace(/[.+^${}()|[\]\\]/g, "\\$&")
          .replace(/\*/g, ".*")}$`,
      );
      return [...store.keys()].filter((k) => rx.test(k));
    }
    default:
      return { error: `ERR unknown command '${cmd}'` };
  }
}

const server = createServer((req, res) => {
  if (req.method !== "POST") {
    res.writeHead(405, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }
  const auth = req.headers.authorization ?? "";
  if (!auth.startsWith("Bearer ") || auth.length < 10) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Unauthorized" }));
    return;
  }
  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
    if (body.length > 1_000_000) req.destroy();
  });
  req.on("end", () => {
    try {
      const args = JSON.parse(body);
      if (!Array.isArray(args)) throw new Error("not array");
      const result = runCommand(args);
      const payload =
        result && typeof result === "object" && "error" in result
          ? result
          : { result: result === undefined ? null : result };
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(payload));
    } catch (err) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(err && err.message) }));
    }
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`upstash-stub listening on http://127.0.0.1:${port}`);
});
