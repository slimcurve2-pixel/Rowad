import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const Body = z.object({
  grade: z.number().int().min(5).max(12),
  topics: z.array(z.string().max(80)).max(12),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().trim().min(1).max(400) })).min(1).max(16),
});

export const Route = createFileRoute("/api/public/talk")({ server: { handlers: { POST: async ({ request }) => {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ message: "Forbidden" }, { status: 403 });
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "طلب غير صالح / Invalid request" }, { status: 400 });
  try {
    const { talkTurn } = await import("@/lib/talk.server");
    return Response.json(await talkTurn(parsed.data.grade, parsed.data.topics, parsed.data.history));
  } catch (e) {
    console.error("talk failed", e);
    const status = (e as { httpStatus?: number }).httpStatus === 402 ? 402 : 503;
    return Response.json({ message: status === 402 ? "انتهى رصيد المحادثة حاليًا / Conversation credits are used up" : "تعذّرت المحادثة الآن، حاول لاحقًا / Conversation unavailable" }, { status });
  }
} } } });
