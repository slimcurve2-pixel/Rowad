import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

const ranking = z.object({ alias: z.string(), stars: z.number().int(), rank: z.number().int() });
const board = z.object({
  participant_id: z.string().uuid(), alias: z.string(), challenge_id: z.string().uuid(),
  title: z.string(), grade: z.number().int(), week_start: z.string(), rankings: z.array(ranking),
});
const joined = board.extend({ participant_token: z.string().uuid() }).omit({ week_start: true, rankings: true });
function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Class challenges are unavailable");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}
function publicError(message: string): Error {
  const messages: Record<string, string> = {
    CLASS_CODE_NOT_FOUND: "رمز الفصل غير صحيح أو التحدي مغلق / Class code not found or closed",
    ALIAS_TAKEN: "هذا الاسم المستعار مستخدم؛ اختر اسمًا آخر / Choose another nickname",
    ALIAS_LENGTH: "اكتب اسمًا مستعارًا من 2 إلى 30 حرفًا / Use a nickname of 2–30 characters",
    PARTICIPANT_NOT_FOUND: "تعذّر العثور على مشاركتك؛ انضم من جديد / Join the class again",
    LESSON_NOT_IN_CLASS: "هذا الدرس لا ينتمي إلى صف التحدي / This lesson belongs to another grade",
    INVALID_PROGRESS: "تعذّر تسجيل التقدم / Invalid progress",
  };
  const key = Object.keys(messages).find((code) => message.includes(code));
  return new Error(key ? messages[key]! : "تعذّر تحميل تحدي الفصل / Class challenge unavailable");
}
export const joinClassChallenge = createServerFn({ method: "POST" }).inputValidator(z.object({ join_code: z.string().trim().min(4).max(20), alias: z.string().trim().min(2).max(30) })).handler(async ({ data }) => {
  const result = await publicClient().rpc("join_class_challenge", { p_join_code: data.join_code, p_alias: data.alias });
  if (result.error) throw publicError(result.error.message);
  return joined.parse(result.data);
});
export const readClassChallenge = createServerFn({ method: "POST" }).inputValidator(z.object({ participant_token: z.string().uuid() })).handler(async ({ data }) => {
  const result = await publicClient().rpc("read_class_challenge", { p_participant_token: data.participant_token });
  if (result.error) throw publicError(result.error.message);
  return board.parse(result.data);
});
export const recordClassLesson = createServerFn({ method: "POST" }).inputValidator(z.object({ participant_token: z.string().uuid(), lesson_id: z.string().min(1).max(100), stars: z.number().int().min(1).max(3) })).handler(async ({ data }) => {
  const result = await publicClient().rpc("record_class_lesson", { p_participant_token: data.participant_token, p_lesson_id: data.lesson_id, p_stars: data.stars });
  if (result.error) throw publicError(result.error.message);
  return { ok: true };
});
export const listClassChallenges = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const challenges = await context.supabase.from("class_challenges").select("*").order("created_at", { ascending: false }).limit(50);
  if (challenges.error) throw new Error(challenges.error.message);
  const participants = await context.supabase.from("class_participants").select("id,challenge_id,alias").limit(500);
  if (participants.error) throw new Error(participants.error.message);
  const stars = await context.supabase.from("class_weekly_stars").select("participant_id,week_start,lesson_id,stars").limit(5000);
  if (stars.error) throw new Error(stars.error.message);
  return { challenges: challenges.data, participants: participants.data, stars: stars.data };
});
export const createClassChallenge = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ title: z.string().trim().min(1).max(100), grade: z.number().int().min(1).max(12) })).handler(async ({ data, context }) => {
  const result = await context.supabase.from("class_challenges").insert({ ...data, owner_id: context.userId }).select().single();
  if (result.error) throw new Error(result.error.message);
  return result.data;
});
export const setClassChallengeActive = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), active: z.boolean() })).handler(async ({ data, context }) => {
  const result = await context.supabase.from("class_challenges").update({ active: data.active }).eq("id", data.id).eq("owner_id", context.userId).select("id").single();
  if (result.error) throw new Error(result.error.message);
  return result.data;
});
