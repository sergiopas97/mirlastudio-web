# Mirla Studio · web (mirlastudio.es)

Web de una página en HTML estático, sin compilación. Se publica con GitHub Pages desde la rama `main` (raíz). El archivo `CNAME` fija el dominio mirlastudio.es; no borrarlo.

## Archivos
- `index.html`: página principal. CSS y JS van dentro del propio archivo.
- `aviso-legal.html`: aviso legal y privacidad (LSSI y RGPD).
- `404.html`: página de error (GitHub Pages la usa sola).
- `favicon.svg`, `logo.png`, `apple-touch-icon.png`, `og.png`: iconos e imagen para compartir.
- `contacto/` y `como-trabajamos/`: páginas propias (mismo CSS/JS que servicios). El menú enlaza a ellas.
- `servicios/`: una página por servicio (`servicios/<slug>/index.html`) y el índice `servicios/index.html`. Comparten `servicios/servicio.css` (base copiada del CSS de `index.html`) y `servicios/servicio.js` (bandada, menú, formulario, animaciones). Si cambias la identidad o el formulario en `index.html`, cámbialo también ahí. Al cambiar `servicio.css` o `servicio.js`, sube el `?v=` de sus enlaces en todas las páginas para que los navegadores no usen la versión antigua guardada. Cada página lleva su JSON-LD (Service, BreadcrumbList, FAQPage) y el formulario con el asunto del servicio.
- Pantalla de carga (splash): bloque `<style id="splash-css">` + `<script>` al final del `<head>` y `<div class="splash">` al principio del `<body>`, igual en index, contacto, cómo trabajamos y servicios. Sale solo al entrar en la web desde fuera: nunca al pasar de una página a otra (referrer del mismo dominio) ni si la última visita fue hace menos de 24 h (localStorage `mirla-splash`), nunca con movimiento reducido, y como mucho 3,2 s. La entrada del hero espera a `window.onMirlaReady`. Si la cambias, cámbiala en todas esas páginas.
- `chat/mirla-chat.js`: burbuja de chat con IA (se incluye al final de cada página con `?v=`; súbelo al cambiar el archivo). La URL del Worker va en `ENDPOINT` dentro del archivo; vacía = burbuja oculta.
- `chatbot-worker/`: backend del chat (Cloudflare Worker). La clave de la API es un secreto en Cloudflare, nunca en el repo. Las instrucciones y datos del bot están en `chatbot-worker/src/conocimiento.js`: si cambian servicios, zonas o contacto en la web, cámbialos también ahí. Proveedor (Claude u OpenAI) en `wrangler.toml`.
- `robots.txt`, `sitemap.xml`: SEO. Si añades una página, añádela al sitemap (y a `seo/sitemap.xml`).
- `fonts/`: tipografías alojadas en la propia web (woff2 aligerados). Se cargan con `@font-face` en cada página; no volver a enlazar Google Fonts.
- `seo/`: copia de referencia de las etiquetas SEO.

## Identidad (A)
- Colores: crema `#F7F3EC`, tinta `#17150F`, ámbar `#E07B12` (texto ámbar sobre crema solo en `#A85608`; nunca `#E07B12` como texto sobre claro).
- Tipografías: Fraunces (titulares), Archivo (texto), JetBrains Mono (etiquetas).
- Símbolo: cabeza de mirlo con pico ámbar. Hero: bandada de mirlos en canvas que sigue al ratón.
- Animaciones: GSAP + ScrollTrigger (cdnjs) y Lenis (jsdelivr). Respetar `prefers-reduced-motion`.
- Cabecera, bandada y banda de servicios ocupan todo el ancho de la pantalla.
- Tono: tuteo, frases cortas, sin jerga, cercano.

## Reglas que no se rompen
- **Sin precios** en la web: cada servicio lleva "Pedir presupuesto". La oferta de clientes fundadores terminó el 13/12/2026 y ya no aparece en la web.
- **Teléfono del estudio: +34 613 135 466** (también WhatsApp). Se publica en contacto, pie y JSON-LD (`telephone`). El 633 396 109 es el móvil personal de Sergio: nunca publicarlo. Contacto público: hola@mirlastudio.es, teléfono del estudio e Instagram @mirlastudio.es.
- **No inventar clientes, trabajos, reseñas ni cifras.** No mencionar SG Ingenieros.
- Mensaje: "webs de todo tipo"; las reservas online son solo un ejemplo más.
- Contacto: formulario con Web3Forms (envía a hola@mirlastudio.es; la access key es pública), más email e Instagram.
- Aviso legal: titular Sergio Pastor Castellón, NIF y solo "Murcia" como localidad.
- La web debe verse bien en móvil (sin scroll horizontal). Solo tiene los colores originales (crema): no hay modo oscuro, aunque el móvil o el ordenador lo tengan activado.
