import "server-only";
import { getDb } from "@/lib/db";

/** A total typed in admin is the FINAL price, tax included (owner's rule,
    2026-12-01): split it so the invoice shows accommodation + the home's tax
    (e.g. $2,800 at 16% → $2,413.79 + $386.21). It used to become a single
    "Accommodation" line and the tax line vanished. */
export async function overrideBreakdown(listingId: string, totalCents: number, checkIn: string, checkOut: string) {
  const r = await getDb().query<{ tax_pct: string | null }>(
    "select tax_pct from listing_rates where listing_id=$1 and season is null limit 1", [listingId]);
  const taxPct = Number(r.rows[0]?.tax_pct ?? 0);
  const accommodationCents = taxPct > 0 ? Math.round(totalCents / (1 + taxPct / 100)) : totalCents;
  const nights = Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86_400_000);
  return { nights, accommodationCents, taxCents: totalCents - accommodationCents, taxPct, adminOverride: true };
}
