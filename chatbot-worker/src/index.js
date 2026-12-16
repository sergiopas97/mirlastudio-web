// Worker del chatbot de mirlastudio.es.
// Recibe la conversación desde la burbuja de chat de la web, la envía al proveedor
// de IA configurado (PROVEEDOR en wrangler.toml) y devuelve la respuesta.
// La clave de la API vive como secreto en Cloudflare, nunca en la web ni en el repo.

import { INSTRUCCIONES } from "./conocimiento.js";
import { responderConAnthropic } from "./proveedores/anthropic.js";
import { responderConOpenAI } from "./proveedores/openai.js";

const PROVEEDORES = { anthropic: responderConAnthropic, openai: responderConOpenAI };

const MAX_MENSAJES = 16; // historial que se envía (los más recientes)
const MAX_CARACTERES = 800; // por mensaje del visitante

const RESPUESTA_FALLO =
  "Ahora mismo no podemos responder por aquí. Escríbenos a hola@mirlastudio.es o por WhatsApp al 613 135 466 y te contestamos lo antes posible.";

function origenesPermitidos(env) {
  return (env.ORIGENES || "").split(",").map((o) => o.trim()).filter(Boolean);
}

function cabecerasCors(origen) {
  return {
    "access-control-allow-origin": origen,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    vary: "origin",
  };
}

function json(cuerpo, estado, cors) {
  return new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { "content-type": "application/json; charset=utf-8", ...cors },
  });
}

// Deja solo turnos user/assistant de texto, alternados, empezando y acabando en user.
function limpiarMensajes(entrada) {
  if (!Array.isArray(entrada)) return null;
  const limpios = [];
  for (const m of entrada.slice(-MAX_MENSAJES)) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) continue;
    if (typeof m.content !== "string") continue;
    const texto = m.content.trim().slice(0, m.role === "user" ? MAX_CARACTERES : 2000);
    if (!texto) continue;
    const ultimo = limpios[limpios.length - 1];
    if (ultimo && ultimo.role === m.role) ultimo.content += "\n" + texto;
    else limpios.push({ role: m.role, content: texto });
  }
  while (limpios.length && limpios[0].role !== "user") limpios.shift();
  if (!limpios.length || limpios[limpios.length - 1].role !== "user") return null;
  return limpios;
}

export default {
  async fetch(request, env) {
    const origen = request.headers.get("origin") || "";
    const permitidos = origenesPermitidos(env);
    const esLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origen) && env.PERMITIR_LOCAL === "1";
    if (!permitidos.includes(origen) && !esLocal) {
      return new Response("No permitido", { status: 403 });
    }
    const cors = cabecerasCors(origen);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: "Método no permitido" }, 405, cors);

    if (env.LIMITADOR) {
      const ip = request.headers.get("cf-connecting-ip") || "anon";
      const { success } = await env.LIMITADOR.limit({ key: ip });
      if (!success) {
        return json({ respuesta: "Vas muy rápido. Espera un minuto y vuelve a preguntarnos." }, 429, cors);
      }
    }

    if (Number(request.headers.get("content-length") || 0) > 40_000) {
      return json({ error: "Petición demasiado grande" }, 413, cors);
    }

    let cuerpo;
    try {
      cuerpo = await request.json();
    } catch {
      return json({ error: "Petición no válida" }, 400, cors);
    }
    const mensajes = limpiarMensajes(cuerpo?.mensajes);
    if (!mensajes) return json({ error: "Petición no válida" }, 400, cors);

    const proveedor = PROVEEDORES[env.PROVEEDOR] || PROVEEDORES.anthropic;
    try {
      const respuesta = await proveedor({ env, instrucciones: INSTRUCCIONES, mensajes });
      return json({ respuesta: respuesta || RESPUESTA_FALLO }, 200, cors);
    } catch (err) {
      console.error("Error del proveedor:", err?.status || "", err?.message || err);
      return json({ respuesta: RESPUESTA_FALLO }, 200, cors);
    }
  },
};
