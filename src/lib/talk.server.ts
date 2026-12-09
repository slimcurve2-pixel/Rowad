import { streamResponse } from "@lovable.dev/ai-gateway";
import type { TalkMsg, TalkReply } from "./free-talk";

export async function talkTurn(grade: number, topics: string[], history: TalkMsg[]): Promise<TalkReply> {
  const level = grade <= 6 ? "a primary-school beginner (A1)" : "an intermediate-school learner (A2)";
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    reasoning: { effort: "low" },
    instructions: `You are a kind, child-safe English conversation friend for ${level} in Sudan (Grade ${grade}). Talk about everyday school life and these book topics: ${topics.join("; ")}. Reply in 1-2 very short, simple English sentences and end with one easy question. Never discuss unsafe, adult, violent or personal-contact topics; gently steer back to the lesson topics. Check the student's LAST message for grammar or vocabulary mistakes (ignore capitalisation and punctuation, since it comes from speech recognition). If there is a mistake, set has_mistake true, give the corrected sentence, and explain the mistake in one short simple Arabic sentence. Otherwise has_mistake false and empty strings.`,
    input: history.map((m) => ({ role: m.role, content: m.text })),
    text: { format: { type: "json_schema", name: "talk_reply", strict: true, schema: {
      type: "object", additionalProperties: false, required: ["reply", "has_mistake", "corrected", "mistake_ar"],
      properties: { reply: { type: "string" }, has_mistake: { type: "boolean" }, corrected: { type: "string" }, mistake_ar: { type: "string" } },
    } } },
  });
  let out = "";
  for await (const ev of stream) if (ev.type === "response.output_text.delta") out += ev.delta;
  return JSON.parse(out) as TalkReply;
}
