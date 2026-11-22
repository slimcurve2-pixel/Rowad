export async function requestSpeech(text: string) {
  const key = process.env['LOVABLE_API_KEY'];
  if (!key) return Response.json({ message: "خدمة النطق غير مهيأة / Speech is not configured" }, { status: 401 });
  return fetch("https://ai.gateway.lovable.dev/v1/audio/speech", {
    method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "google/gemini-3.1-flash-tts-preview", contents: [{ role: "user", parts: [{ text: `Read clearly for a primary-school English learner, at a gentle pace: ${text}` }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } } }, stream_format: "sse" }),
  });
}