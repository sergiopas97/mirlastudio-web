# Chat con IA de mirlastudio.es

La burbuja «Pregúntanos» de la web (`/chat/mirla-chat.js`) envía las preguntas a este
**Cloudflare Worker**, que las pasa a Claude (Anthropic) con la información de la web
(`src/conocimiento.js`) y devuelve la respuesta. La clave de la API **solo** vive como
secreto en Cloudflare: nunca en este repositorio (es público) ni en el chat.

```
Web (GitHub Pages)  →  Worker en Cloudflare (guarda la clave)  →  API de Claude
```

## Puesta en marcha (una sola vez)

### 1. Cuenta de API de Anthropic, con tope de gasto

1. Entra en https://console.anthropic.com (ahora se llama Claude Console, platform.claude.com) y crea la cuenta. Es distinta de la suscripción de claude.ai.
2. **Billing**: añade una tarjeta y compra un poco de crédito (con 5 € sobra para empezar). Deja la **recarga automática desactivada**: así nunca se gasta más de lo que has cargado.
3. **Settings → Limits**: pon un límite de gasto mensual bajo (por ejemplo 10 €). Si se alcanza, el chat deja de responder con IA y muestra tu email y WhatsApp.
4. **API Keys → Create Key**, ponle de nombre `mirla-chat-web` y **copia la clave** (empieza por `sk-ant-`). Solo se ve una vez. No la pegues en ningún chat ni archivo: va directa al paso 2.4.

### 2. Worker en Cloudflare (desde el navegador, sin instalar nada)

1. Crea una cuenta gratis en https://dash.cloudflare.com (no hace falta mover el dominio; sigue en Hostinger).
2. **Workers & Pages → Create → Import a repository** → conecta GitHub y elige `sergiopas97/mirlastudio-web`.
3. En la configuración:
   - Project name: `mirla-chat`
   - **Root directory**: `chatbot-worker`
   - Build command: vacío · Deploy command: `npx wrangler deploy`
   - Rama: `main`
4. Cuando termine el primer despliegue: **Settings → Variables and Secrets → Add** → tipo **Secret**, nombre `ANTHROPIC_API_KEY`, valor: la clave del paso 1.4. Guarda.
5. Copia la dirección del Worker que aparece arriba (algo como `https://mirla-chat.TU-SUBDOMINIO.workers.dev`).

> Alternativa por terminal (en la carpeta `chatbot-worker`): `npm install`, `npx wrangler login`, `npx wrangler deploy` y `npx wrangler secret put ANTHROPIC_API_KEY` (te pide la clave y la escribes tú en tu ordenador).

### 3. Encender la burbuja en la web

En `chat/mirla-chat.js` pon la dirección del paso 2.5 en `var ENDPOINT = "";` y sube el `?v=` del script en las páginas. Mientras `ENDPOINT` esté vacío, la burbuja no aparece.

## Qué sabe y qué no hace el bot

- Todo lo que sabe está en `src/conocimiento.js`: servicios, zonas, cómo trabajamos y contacto. Si cambia algo en la web, cámbialo ahí también.
- No da precios ni plazos, no inventa clientes ni trabajos, no pide datos personales y deriva a presupuesto (formulario, hola@mirlastudio.es o WhatsApp 613 135 466).
- Si la IA falla o se acaba el crédito, responde con el email y el WhatsApp del estudio.

## Coste y protección

- Modelo: `claude-haiku-5-5` (el más barato de Claude) con razonamiento bajo y respuestas cortas. Cada pregunta cuesta una fracción de céntimo.
- Solo acepta peticiones desde mirlastudio.es, recorta mensajes largos y limita a 10 mensajes por minuto por visitante. El tope real es el límite de gasto del paso 1.3.
- Cloudflare Workers gratis cubre 100.000 peticiones al día.

## Cambiar a OpenAI

1. Crea una clave en https://platform.openai.com con límite de gasto.
2. En Cloudflare añade el secreto `OPENAI_API_KEY`.
3. En `wrangler.toml` cambia `PROVEEDOR = "openai"` (y si quieres, `MODELO_OPENAI`) y sube el cambio: se vuelve a publicar solo.

Para volver a Claude, `PROVEEDOR = "anthropic"`.

## Probar en local

Crea `chatbot-worker/.dev.vars` (no se sube al repo) con:

```
ANTHROPIC_API_KEY=tu-clave
PERMITIR_LOCAL=1
```

y ejecuta `npm install` y `npx wrangler dev`.
