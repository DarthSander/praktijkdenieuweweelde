// Mollie meldt hier dat er iets met een betaling is gebeurd. Het bericht
// bevat alleen een nummer. Wat die betaling waard is, vragen we bij Mollie
// zelf na. Daarom kan een vals bericht niets forceren.
import type { NextRequest } from "next/server";
import { markeerBetaald } from "@/lib/advies-server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let id = "";
  try {
    const form = await req.formData();
    id = String(form.get("id") ?? "");
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!id) return new Response(null, { status: 400 });

  try {
    await markeerBetaald(id);
  } catch (err) {
    // Mollie probeert het opnieuw bij een foutcode, dus die geven we terug.
    console.error("Webhook van Mollie mislukt", err);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 200 });
}
