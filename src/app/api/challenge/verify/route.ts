import { createHash, timingSafeEqual } from "node:crypto";
import {
  CHALLENGE_LEVEL_IDS,
  type ChallengeLevelId,
} from "@/data/challenge";
import {
  apiJson,
  createRateLimiter,
  isTrustedOrigin,
  readBoundedJsonObject,
} from "@/lib/api-security";

const MAX_BODY_BYTES = 1024;

const flagDigests: Record<ChallengeLevelId, string> = {
  source: "8ab02a606a5efde693b46a372f94cd0f8582c9dc34f2cb17d463390fd0beb1ae",
  robots: "06408d84e82ecb7d5444efbd3eb2e41ddeabf649d70359964a5e66d87eac9cad",
  wellknown: "989d2f3b53156dcf62019dd42fee14a87cc56bdeed35993a3d9042bb291abbd7",
  cipher: "116f0039cccb3666e8b9e4847ff6a36cddb943a01211c319863f9fa26439ad97",
  header: "89ea44c4edcb04dec18ed3d55c5f1e3d2a278534da19f7ff5d1a02dec1588474",
  cookie: "76cd6d864730d587eb5978029982551dbae076493959e5ebcda310947074c12d",
  githead: "673d775e92eb51c57c196c33dc130f7ed896448e2ffa87e04adb8268d025d950",
  methods: "61b0edbfe3f4a54e259e9c6dbfe0c2ba38000e55c1b4f0d030176fcedb0d2aea",
  meta: "84f3347291b0a43cc07dd5818237f0ef67ef42eb608ba2f1e1f9e25a125b638f",
  rot13: "43858cc6e1dae3e703e2c6213fa6b3daa266acf9ef9054e1f214a61b73bc767a",
  epoch: "3616809042b817a244bdf3f929a5f8089187443347e3d98b6260525d3cb8184e",
  xor: "93965613b41dd4e4b62edbbc68199eb8e10ae2ddf1b89b4ef09d2873d84cc761",
  vault: "b35e1ecca8cdfd0e695b10ee6753f8cd218f67c0f52c5d60fb2a89e8a71ecc5d",
  jwt: "74e93f2f12286a9a2db5452aefe655e4fc3a8a6279e29df3680874cc816faf38",
  crack: "936a42ae7c044a96b104332cb2b564f41e41360b86ef1f506fe34016e62812a2",
  xorkey: "3c155e1916c092d6b86f9e92e53dfae36a8875895cbfcea3fa0e2fe295442505",
  chain: "2705407ee77aa8762641c02092a0f0d5eb1037ac44d2695e3d9fab2fdbb956ed",
};

const levelIds = new Set<string>(CHALLENGE_LEVEL_IDS);

const isRateLimited = createRateLimiter({
  windowMs: 60_000,
  maxAttempts: 30,
  maxBuckets: 500,
});

function validPayload(
  value: Record<string, unknown>,
): value is { level: ChallengeLevelId; flag: string } {
  return (
    typeof value.level === "string" &&
    levelIds.has(value.level) &&
    typeof value.flag === "string" &&
    value.flag.length <= 96 &&
    /^KALIPTO\{[A-Z0-9_]{1,64}\}$/.test(value.flag)
  );
}

function flagMatches(level: ChallengeLevelId, flag: string): boolean {
  const supplied = createHash("sha256").update(flag).digest();
  const expected = Buffer.from(flagDigests[level], "hex");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return apiJson({ ok: false, message: "Forbidden origin." }, 403);
  }

  if (isRateLimited(request)) {
    return apiJson(
      { ok: false, message: "Too many attempts. Wait one minute." },
      429,
      { "Retry-After": "60" },
    );
  }

  const parsed = await readBoundedJsonObject(request, {
    maxBytes: MAX_BODY_BYTES,
    allowedKeys: ["level", "flag"],
  });
  if (!parsed.ok) return parsed.response;

  if (!validPayload(parsed.data)) {
    return apiJson({ ok: false, message: "Invalid flag format." }, 422);
  }

  if (!flagMatches(parsed.data.level, parsed.data.flag)) {
    return apiJson({ ok: false, message: "Flag rejected." });
  }

  return apiJson({
    ok: true,
    level: parsed.data.level,
    message: "Flag accepted.",
  });
}
