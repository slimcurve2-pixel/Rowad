import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { explanationInput, publicExplanationCards } from "./explanations";
export const getExplanations = createServerFn({ method: "POST" }).inputValidator(z.object({ lesson_id: z.string().min(1).max(100) })).handler(async ({ data }) => {
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']; const url = process.env['SUPABASE_URL'];
  if (!key || !url) throw new Error("Lesson explanations are unavailable");
  const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => { const headers = new Headers(init?.headers); if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization"); headers.set("apikey", key); return fetch(input, { ...init, headers }); } } });
  // Only educational fields for this lesson are public, never teacher metadata.
  const result = await client.rpc("read_lesson_explanation_cards", { p_lesson_id: data.lesson_id });
  if (result.error) throw new Error(result.error.message);
  return publicExplanationCards(result.data);
});
export const saveExplanations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(explanationInput).handler(async ({ data, context }) => {
  const result = await context.supabase.from("lesson_explanations").upsert(data.cards.map(card => ({ ...card, lesson_id: data.lesson_id, owner_id: context.userId })), { onConflict: "lesson_id,card_order" }).select();
  if (result.error) throw new Error(result.error.message); return result.data.sort((a, b) => a.card_order - b.card_order);
});