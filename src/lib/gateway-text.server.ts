import { streamChatCompletion, type GeminiChatMessage } from "@lovable.dev/ai-gateway";

/** Keeps the gateway-resolved successor of the existing Gemini model, with streamed execution. */
export async function gatewayText(messages: GeminiChatMessage[], search = false) {
  const stream = await streamChatCompletion({
    model: "google/gemini-3.8-flash",
    messages,
    ...(search ? { tools: [{ type: "google_search" as const }] } : {}),
  });
  let text = "";
  for await (const event of stream) {
    if ("choices" in event) for (const choice of event.choices) text += choice.delta.content ?? "";
  }
  if (!text.trim()) throw new Error("Tsy nahazo valiny avy amin'ny IA.");
  return text;
}
