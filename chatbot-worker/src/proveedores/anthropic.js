// Proveedor Claude (Anthropic). Necesita el secreto ANTHROPIC_API_KEY.
import Anthropic from "@anthropic-ai/sdk";

export async function responderConAnthropic({ env, instrucciones, mensajes }) {
  if (!env.ANTHROPIC_API_KEY) {
    throw new Error("Falta el secreto ANTHROPIC_API_KEY en el Worker (Settings → Variables and Secrets, no en Build)");
  }
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 30_000 });

  const respuesta = await client.messages.create({
    model: env.MODELO_ANTHROPIC || "claude-haiku-5-5",
    max_tokens: 1500,
    // Respuestas cortas de atención al cliente: poco razonamiento, menos coste.
    output_config: { effort: "low" },
    system: [{ type: "text", text: instrucciones, cache_control: { type: "ephemeral" } }],
    messages: mensajes,
  });

  if (respuesta.stop_reason === "refusal") return null;

  const texto = respuesta.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();
  return texto || null;
}
