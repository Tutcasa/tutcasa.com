"use client";

import { useEffect, useRef } from "react";

/**
 * Invisible spam check for public forms that email someone. Two hidden
 * fields: `hp` (a honeypot people never see, bots fill in) and `ms` (how
 * long the form was open, measured on the visitor's own clock and written
 * at submit time). The server drops submissions that fail either check —
 * see looksLikeBot in src/lib/bot-check.ts.
 */
export function BotTrap() {
  const ms = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const t0 = Date.now();
    const form = ms.current?.form;
    if (!form) return;
    // runs on the form itself, before React's root handler reads FormData
    const stamp = () => { if (ms.current) ms.current.value = String(Date.now() - t0); };
    form.addEventListener("submit", stamp);
    return () => form.removeEventListener("submit", stamp);
  }, []);
  return (
    <>
      <input
        name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" defaultValue=""
        style={{ position: "absolute", left: "-10000px", width: 1, height: 1, opacity: 0 }}
      />
      <input type="hidden" name="ms" ref={ms} defaultValue="" />
    </>
  );
}
