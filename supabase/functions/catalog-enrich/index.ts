import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.0";
import { validGtin } from "../../../product-tools.js";
import { enrichCatalogProduct } from "../_shared/catalog-enrichment.mjs";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization,apikey,x-client-info,content-type",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
};
const send = (body: unknown, status = 200) => Response.json(body, {
  status, headers: { ...cors, "Cache-Control": "no-store" },
});

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return send({ error: "Use POST" }, 405);
  const token = request.headers.get("Authorization")?.match(/^Bearer\s+([^\s]+)$/i)?.[1];
  if (!token) return send({ error: "Sign in required" }, 401);
  const url = Deno.env.get("SUPABASE_URL"), secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !secret) return send({ error: "Service unavailable" }, 503);

  try {
    const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: account, error } = await db.auth.getUser(token);
    if (error || !account.user) return send({ error: "Session expired" }, 401);
    const { data: profile } = await db.from("profiles").select("role,active").eq("user_id", account.user.id).maybeSingle();
    if (!profile?.active || !["owner", "staff"].includes(profile.role)) {
      return send({ error: "Active Owner or Staff access required" }, 403);
    }
    const input = await request.json().catch(() => ({}));
    const id = String(input?.product_id ?? ""), hint = String(input?.barcode_hint ?? "").trim();
    if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) || (hint && (!validGtin(hint) || /^0+$/.test(hint)))) {
      return send({ error: "Invalid product or barcode" }, 400);
    }
    const { data: product, error: readError } = await db.from("products").select("*").eq("id", id).eq("active", true).maybeSingle();
    if (readError || !product) return send({ error: "Approved product not found" }, 404);
    // Fetch Owner-provided names from the database. This is trusted spelling
    // guidance, not proof of a product variant, barcode, or selling price.
    const { data: references, error: directoryError } = await db.from("brand_product_reference")
      .select("brand,product_line,segment,entry_kind").limit(500);
    if (directoryError) console.error("catalog-enrich directory unavailable", directoryError.code);
    return send(await enrichCatalogProduct(db, product, {
      hint, actorId: account.user.id, references: references || []
    }));
  } catch (error) {
    console.error("catalog-enrich", error instanceof Error ? error.message : "Unexpected error");
    return send({ error: "Public product verification unavailable" }, 503);
  }
});
