import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assignmentInput, assignmentQuestion, gradeAnswers } from "./assignments";

export const listAssignments = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("assignments").select("*").eq("owner_id", context.userId).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  const results = await context.supabase.from("assignment_submissions").select("*").order("created_at", { ascending: false });
  if (results.error) throw new Error(results.error.message);
  return { assignments: data, submissions: results.data };
});
export const createAssignment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(assignmentInput).handler(async ({ data, context }) => {
  const result = await context.supabase.from("assignments").insert({ ...data, owner_id: context.userId }).select().single();
  if (result.error) throw new Error(result.error.message);
  return result.data;
});
export const setAssignmentActive = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), active: z.boolean() })).handler(async ({ data, context }) => {
  const result = await context.supabase.from("assignments").update({ active: data.active }).eq("id", data.id).eq("owner_id", context.userId).select("id").single();
  if (result.error) throw new Error(result.error.message);
  return result.data;
});
export const readAssignment = createServerFn({ method: "POST" }).inputValidator(z.object({ token: z.string().uuid() })).handler(async ({ data }) => {
  // The unguessable share token authorizes only this assignment, never its submissions.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const result = await supabaseAdmin.from("assignments").select("title,kind,grade,instructions,questions,active").eq("share_token", data.token).single();
  if (result.error || !result.data.active) throw new Error("الواجب غير متاح أو أغلقه المعلم / Assignment unavailable or closed");
  const questions = z.array(assignmentQuestion).parse(result.data.questions);
  return { ...result.data, questions: questions.map(({ correct_index: _c, explanation_ar: _e, ...q }) => q) };
});
export const submitAssignment = createServerFn({ method: "POST" }).inputValidator(z.object({ token: z.string().uuid(), student_name: z.string().trim().min(1).max(100), answers: z.array(z.number().int().min(0).max(5)).min(1).max(50) })).handler(async ({ data }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const assignment = await supabaseAdmin.from("assignments").select("id,questions,active").eq("share_token", data.token).single();
  if (assignment.error || !assignment.data.active) throw new Error("أغلق المعلم هذا الواجب / Assignment closed");
  const questions = z.array(assignmentQuestion).parse(assignment.data.questions);
  const score = gradeAnswers(questions, data.answers);
  const result = await supabaseAdmin.from("assignment_submissions").insert({ assignment_id: assignment.data.id, student_name: data.student_name, answers: data.answers, ...score });
  if (result.error) throw new Error(result.error.message);
  return { ...score, questions };
});