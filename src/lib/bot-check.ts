/**
 * Server half of <BotTrap/>: true when a public form submission looks
 * automated — the hidden honeypot was filled, or the form was sent less
 * than 3 s after it appeared (or without the timer, i.e. not from the page).
 * Callers answer bots with a normal-looking success and do nothing.
 */
export const MIN_FILL_MS = 3000;

export function looksLikeBot(hp: unknown, ms: unknown): boolean {
  if (typeof hp === "string" && hp.trim() !== "") return true;
  const n = Number(ms);
  return !(typeof ms === "string" || typeof ms === "number") || ms === "" || !Number.isFinite(n) || n < MIN_FILL_MS;
}

// self-check: npx tsx src/lib/bot-check.ts
if (process.argv[1]?.endsWith("bot-check.ts")) {
  const assert = (c: boolean, m: string) => { if (!c) throw new Error(m); };
  assert(!looksLikeBot("", "8000"), "person filling for 8 s passes");
  assert(looksLikeBot("http://x", "8000"), "filled honeypot is a bot");
  assert(looksLikeBot("", "900"), "under 3 s is a bot");
  assert(looksLikeBot("", ""), "missing timer is a bot");
  assert(looksLikeBot(null, null), "no fields at all is a bot");
  assert(!looksLikeBot(undefined, 3000), "exactly 3 s passes");
  console.log("bot-check ok");
}
