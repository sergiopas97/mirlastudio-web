// Proveedor alternativo: OpenAI. Solo se usa si PROVEEDOR = "openai" en wrangler.toml
// y existe el secreto OPENAI_API_KEY. Mismas instrucciones y mismo formato de mensajes.

export async function responderConOpenAI({ env, instrucciones, mensajes }) {
  if (!env.OPENAI_API_KEY) throw new Error("Falta el secreto OPENAI_API_KEY en el Worker");
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.MODELO_OPENAI || "gpt-4.1-mini",
      max_tokens: 600,
      messages: [{ role: "system", content: instrucciones }, ...mensajes],
    }),
  });
  if (!r.ok) throw new Error(`OpenAI respondió ${r.status}`);
  const datos = await r.json();
  return datos.choices?.[0]?.message?.content?.trim() || null;
}
