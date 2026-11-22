import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/api/public/speech")({ server: { handlers: { POST: async ({ request }) => {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ message: "Forbidden" }, { status: 403 });
  const parsed = z.object({ text: z.string().trim().min(1).max(1000) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "نص غير صالح / Invalid speech text" }, { status: 400 });
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const state = await supabaseAdmin.from("speech_access").select("*").eq("id", "tts").maybeSingle();
  if (state.error) return Response.json({ message: state.error.message }, { status: 503 });
  if (state.data?.blocked) return Response.json({ message: state.data.reason }, { status: 403 });
  const { requestSpeech } = await import("@/lib/speech.server");
  const upstream = await requestSpeech(parsed.data.text);
  if (!upstream.ok) {
    const payload = await upstream.json().catch(() => ({ message: "تعذّر تشغيل النطق / Speech unavailable" }));
    const reason = typeof payload.message === "string" ? payload.message : typeof payload.error?.message === "string" ? payload.error.message : "تعذّر تشغيل النطق / Speech unavailable";
    if (upstream.status === 403 || upstream.status === 402) await supabaseAdmin.from("speech_access").upsert({ id: "tts", blocked: true, reason });
    return Response.json({ message: reason }, { status: upstream.status });
  }
  return new Response(upstream.body, { status: upstream.status, headers: { "Content-Type": upstream.headers.get("content-type") ?? "text/event-stream", "Cache-Control": "no-cache" } });
} } } });