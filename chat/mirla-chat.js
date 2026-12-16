/* Burbuja de chat de Mirla Studio.
   Se carga en cada página con <script src="/chat/mirla-chat.js?v=..." defer></script>
   ENDPOINT es la dirección del Worker de Cloudflare (chatbot-worker/).
   Mientras esté vacío, la burbuja no aparece. */
(function () {
  "use strict";
  var ENDPOINT = "https://mirla-chat.sergio041997.workers.dev";
  if (!ENDPOINT) return;

  var CLAVE = "mirla-chat";
  var BIENVENIDA = "Hola. Somos Mirla Studio. Pregúntanos lo que quieras sobre webs, tiendas online, la ficha de Google o cómo trabajamos.";
  var MAX_PREGUNTAS = 15; // por visita: el chat es para dudas, no un asistente general
  var SUGERENCIAS = ["¿Qué servicios hacéis?", "¿Cómo pido presupuesto?", "¿Trabajáis fuera de Murcia?"];
  var reducido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = "" +
    ".mc{--mc-paper:var(--paper,#F7F3EC);--mc-paper2:var(--paper-2,#EFEADF);--mc-ink:var(--ink,#17150F);--mc-ink2:var(--ink-2,#5B5549);--mc-line:var(--line,#DED7CA);--mc-pico:var(--pico,#E07B12);--mc-pico-text:var(--pico-text,#A85608);--mc-card:var(--card,#FFFFFF);" +
    "font-family:var(--f-body,'Archivo','Helvetica Neue',Arial,sans-serif);position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:60;color:var(--mc-ink)}" +
    ".mc *{box-sizing:border-box}" +
    ".mc-btn{width:60px;height:60px;border-radius:50%;border:1px solid var(--mc-line);background:var(--mc-ink);display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.18);transition:transform .35s cubic-bezier(.16,1,.3,1)}" +
    ".mc-btn:hover{transform:translateY(-2px) scale(1.04)}" +
    ".mc-btn:focus-visible,.mc button:focus-visible,.mc textarea:focus-visible{outline:2px solid var(--mc-pico);outline-offset:3px}" +
    ".mc-btn img{width:34px;height:34px;border-radius:50%;background:var(--mc-paper)}" +
    ".mc-btn .mc-x{display:none;color:var(--mc-paper);font:500 26px/1 sans-serif}" +
    ".mc.abierto .mc-btn img{display:none}.mc.abierto .mc-btn .mc-x{display:block}" +
    ".mc-panel{position:absolute;right:0;bottom:74px;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 120px));height:min(560px,calc(100dvh - 120px));background:var(--mc-card);border:1px solid var(--mc-line);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.22);display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(12px);pointer-events:none;visibility:hidden;transition:opacity .3s,transform .4s cubic-bezier(.16,1,.3,1),visibility 0s .4s}" +
    ".mc.abierto .mc-panel{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .3s,transform .4s cubic-bezier(.16,1,.3,1)}" +
    ".mc-head{display:flex;align-items:center;gap:.7rem;padding:14px 16px;background:var(--mc-ink);color:var(--mc-paper)}" +
    ".mc-head img{width:32px;height:32px;border-radius:50%;background:var(--mc-paper);flex:none}" +
    ".mc-head b{display:block;font:600 1rem/1.2 var(--f-display,Georgia,serif)}" +
    ".mc-head small{display:block;font:400 .68rem/1.3 var(--f-mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;opacity:.75}" +
    ".mc-cerrar{margin-left:auto;background:none;border:0;color:inherit;font:400 24px/1 sans-serif;cursor:pointer;padding:4px 6px}" +
    ".mc-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain;background:var(--mc-paper)}" +
    ".mc-m{max-width:86%;padding:10px 13px;border-radius:14px;font-size:.93rem;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}" +
    ".mc-m a{color:inherit;text-decoration:underline;text-underline-offset:2px}" +
    ".mc-bot{align-self:flex-start;background:var(--mc-card);border:1px solid var(--mc-line);border-bottom-left-radius:4px}" +
    ".mc-bot a{color:var(--mc-pico-text)}.mc-m a[href^='https://wa.me']{white-space:nowrap}" +
    ".mc-yo{align-self:flex-end;background:var(--mc-ink);color:var(--mc-paper);border-bottom-right-radius:4px}" +
    ".mc-escribiendo{display:inline-flex;gap:4px}.mc-escribiendo i{width:6px;height:6px;border-radius:50%;background:var(--mc-ink2);animation:mc-p 1s infinite}.mc-escribiendo i:nth-child(2){animation-delay:.15s}.mc-escribiendo i:nth-child(3){animation-delay:.3s}" +
    "@keyframes mc-p{0%,100%{opacity:.25}50%{opacity:1}}" +
    ".mc-sug{display:flex;flex-wrap:wrap;gap:6px}" +
    ".mc-sug button{border:1px solid var(--mc-line);background:var(--mc-card);color:var(--mc-ink);border-radius:999px;padding:6px 11px;font:500 .8rem/1.2 inherit;font-family:inherit;cursor:pointer}" +
    ".mc-sug button:hover{border-color:var(--mc-ink)}" +
    ".mc-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--mc-line);background:var(--mc-card)}" +
    ".mc-form textarea{flex:1;resize:none;border:1px solid var(--mc-line);border-radius:12px;padding:9px 11px;font:400 16px/1.35 inherit;font-family:inherit;background:var(--mc-paper);color:var(--mc-ink);max-height:110px;min-height:40px}" +
    ".mc-form button{flex:none;border:0;border-radius:12px;background:var(--mc-ink);color:var(--mc-paper);font:600 .9rem/1 inherit;font-family:inherit;padding:0 14px;cursor:pointer}" +
    ".mc-form button:disabled{opacity:.5;cursor:default}" +
    ".mc-aviso{margin:0;padding:0 14px 10px;font-size:.7rem;line-height:1.4;color:var(--mc-ink2);background:var(--mc-card)}" +
    ".mc-aviso a{color:inherit}" +
    "@media (max-width:520px){.mc-panel{position:fixed;left:8px;right:8px;bottom:8px;width:auto;height:calc(100dvh - 16px);height:calc(100vh - 16px);height:calc(100dvh - 16px)}.mc.abierto .mc-btn{visibility:hidden}}" +
    ".mc-teaser{position:absolute;right:0;bottom:74px;width:max-content;max-width:min(270px,calc(100vw - 32px));background:var(--mc-card);color:var(--mc-ink);border:1px solid var(--mc-line);border-radius:16px 16px 4px 16px;box-shadow:0 14px 40px rgba(0,0,0,.18);padding:12px 34px 12px 14px;cursor:pointer;opacity:0;transform:translateY(10px) scale(.96);transform-origin:bottom right;pointer-events:none;visibility:hidden;transition:opacity .35s,transform .5s cubic-bezier(.16,1,.3,1),visibility 0s .5s}" +
    ".mc-teaser.ver{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .35s,transform .5s cubic-bezier(.16,1,.3,1)}" +
    ".mc-teaser b{display:block;font:600 .98rem/1.25 var(--f-display,Georgia,serif);margin-bottom:2px}" +
    ".mc-teaser span{display:block;font-size:.84rem;line-height:1.4;color:var(--mc-ink2)}" +
    ".mc-teaser-x{position:absolute;top:6px;right:6px;width:24px;height:24px;border:0;border-radius:50%;background:none;color:var(--mc-ink2);font:400 18px/1 sans-serif;cursor:pointer}" +
    ".mc-teaser-x:hover{background:var(--mc-paper2)}" +
    ".mc.abierto .mc-teaser{display:none}" +
    ".mc-btn::after{content:'';position:absolute;inset:-1px;border-radius:50%;border:2px solid var(--mc-pico);opacity:0;pointer-events:none}" +
    ".mc-btn{position:relative}" +
    ".mc.saluda .mc-btn{animation:mc-saludo 1.1s cubic-bezier(.16,1,.3,1) 2}" +
    ".mc.saluda .mc-btn::after{animation:mc-onda 1.1s ease-out 2}" +
    "@keyframes mc-saludo{0%,100%{transform:none}20%{transform:rotate(-12deg) scale(1.06)}40%{transform:rotate(10deg) scale(1.06)}60%{transform:rotate(-6deg)}80%{transform:rotate(3deg)}}" +
    ".mc-ave{position:absolute;right:0;bottom:12px;width:64px;height:40px;pointer-events:none;opacity:0;z-index:1;color:var(--mc-ink)}" +
    ".mc-ave svg{display:block;width:100%;height:100%;overflow:visible}" +
    ".mc-ave .ala{transform-origin:30px 21px;animation:mc-aleteo .22s ease-in-out infinite alternate}" +
    ".mc-ave .ala2{animation-delay:-.11s;opacity:.55}" +
    "@keyframes mc-aleteo{from{transform:scaleY(1)}to{transform:scaleY(-.55)}}" +
    "@keyframes mc-onda{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(1.55)}}" +
    (reducido ? ".mc-ave{display:none}.mc-panel,.mc-btn,.mc-teaser{transition:none!important}.mc-escribiendo i{animation:none}.mc.saluda .mc-btn,.mc.saluda .mc-btn::after{animation:none}" : "");

  var estilo = document.createElement("style");
  estilo.textContent = css;
  document.head.appendChild(estilo);

  var icono = "/favicon.svg";
  var raiz = document.createElement("div");
  raiz.className = "mc";
  raiz.innerHTML =
    '<div class="mc-panel" id="mc-panel" role="dialog" aria-modal="false" aria-labelledby="mc-titulo">' +
      '<div class="mc-head"><img src="' + icono + '" alt=""><div><b id="mc-titulo">Pregúntanos</b><small>Asistente de Mirla Studio</small></div>' +
      '<button type="button" class="mc-cerrar" aria-label="Cerrar chat">×</button></div>' +
      '<div class="mc-log" aria-live="polite"></div>' +
      '<form class="mc-form"><label class="mc-sr" for="mc-input" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Escribe tu pregunta</label>' +
      '<textarea id="mc-input" rows="1" maxlength="800" placeholder="Escribe tu pregunta…"></textarea>' +
      '<button type="submit">Enviar</button></form>' +
      '<p class="mc-aviso">Respuestas generadas con IA a partir de la información de esta web; pueden contener errores. No compartas datos personales aquí. Más en <a href="/aviso-legal.html#datos">privacidad</a>.</p>' +
    '</div>' +
    '<div class="mc-ave" aria-hidden="true"><svg viewBox="0 0 64 40"><path class="ala ala2" fill="currentColor" d="M27 21 C22 10 14 4 3 3 C11 10 16 17 24 24 Z"/><ellipse cx="31" cy="24" rx="12" ry="6.5" fill="currentColor"/><path d="M20 23 L8 20 L11 26 Z" fill="currentColor"/><circle cx="43" cy="20" r="5.5" fill="currentColor"/><circle cx="44.6" cy="18.8" r="1.1" fill="var(--mc-paper)"/><path d="M48 19 L55 21 L48 22.5 Z" fill="var(--mc-pico)"/><path class="ala" fill="currentColor" d="M33 21 C30 9 24 2 13 0 C19 8 22 16 28 24 Z"/></svg></div>' +
    '<div class="mc-teaser" role="status"><button type="button" class="mc-teaser-x" aria-label="Cerrar aviso">×</button><b>¿Tienes dudas sobre tu web?</b><span>Pregúntanos aquí. Te respondemos al momento.</span></div>' +
    '<button type="button" class="mc-btn" aria-controls="mc-panel" aria-expanded="false" aria-label="Abrir chat con Mirla Studio"><img src="' + icono + '" alt=""><span class="mc-x" aria-hidden="true">×</span></button>';
  document.body.appendChild(raiz);

  var btn = raiz.querySelector(".mc-btn");
  var log = raiz.querySelector(".mc-log");
  var form = raiz.querySelector(".mc-form");
  var input = raiz.querySelector("textarea");
  var enviar = form.querySelector("button");
  var mensajes = [];
  try { mensajes = JSON.parse(sessionStorage.getItem(CLAVE)) || []; } catch (e) { mensajes = []; }
  var ocupado = false;

  function guardar() {
    try { sessionStorage.setItem(CLAVE, JSON.stringify(mensajes.slice(-30))); } catch (e) {}
  }

  function escapar(t) {
    return t.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  // Convierte en enlaces: URLs, emails, el teléfono del estudio y rutas de la web.
  function enlazar(texto) {
    var t = escapar(texto.replace(/\*\*(.+?)\*\*/g, "$1"));
    t = t.replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)]/g, function (u) {
      var externo = !/^https?:\/\/(www\.)?mirlastudio\.es/.test(u);
      return '<a href="' + u + '"' + (externo ? ' target="_blank" rel="noopener"' : "") + ">" + u + "</a>";
    });
    t = t.replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.]+[a-z])/gi, '$1<a href="mailto:$2">$2</a>');
    t = t.replace(/(\+34\s?)?613\s?135\s?466/g, function (n) { return '<a href="https://wa.me/34613135466" target="_blank" rel="noopener">' + n + "</a>"; });
    return t;
  }

  function pintar(rol, texto) {
    var d = document.createElement("div");
    d.className = "mc-m " + (rol === "user" ? "mc-yo" : "mc-bot");
    if (rol === "user") d.textContent = texto; else d.innerHTML = enlazar(texto);
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  function pintarSugerencias() {
    var caja = document.createElement("div");
    caja.className = "mc-sug";
    SUGERENCIAS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s;
      b.addEventListener("click", function () { caja.remove(); preguntar(s); });
      caja.appendChild(b);
    });
    log.appendChild(caja);
  }

  function iniciar() {
    log.innerHTML = "";
    pintar("assistant", BIENVENIDA);
    mensajes.forEach(function (m) { pintar(m.role, m.content); });
    if (!mensajes.length) pintarSugerencias();
  }

  function preguntar(texto) {
    texto = (texto || "").trim();
    if (!texto || ocupado) return;
    var hechas = mensajes.filter(function (m) { return m.role === "user"; }).length;
    if (hechas >= MAX_PREGUNTAS) {
      pintar("assistant", "Para seguir hablando de tu caso, escríbenos a hola@mirlastudio.es, por WhatsApp al 613 135 466 o con el formulario: https://mirlastudio.es/contacto/");
      return;
    }
    ocupado = true;
    enviar.disabled = true;
    var sug = log.querySelector(".mc-sug");
    if (sug) sug.remove();
    mensajes.push({ role: "user", content: texto });
    guardar();
    pintar("user", texto);
    var espera = pintar("assistant", "");
    espera.innerHTML = '<span class="mc-escribiendo" aria-label="Escribiendo"><i></i><i></i><i></i></span>';

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mensajes: mensajes.slice(-16) })
    })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (d) {
        var resp = d && d.respuesta ? d.respuesta : "Ahora mismo no podemos responder por aquí. Escríbenos a hola@mirlastudio.es o por WhatsApp al 613 135 466.";
        espera.innerHTML = enlazar(resp);
        mensajes.push({ role: "assistant", content: resp });
        guardar();
      })
      .catch(function () {
        espera.innerHTML = enlazar("No hemos podido conectar. Prueba de nuevo o escríbenos a hola@mirlastudio.es o por WhatsApp al 613 135 466.");
        mensajes.pop();
        guardar();
      })
      .then(function () {
        ocupado = false;
        enviar.disabled = false;
        log.scrollTop = log.scrollHeight;
      });
  }

  function abrir(si) {
    raiz.classList.toggle("abierto", si);
    btn.setAttribute("aria-expanded", si ? "true" : "false");
    btn.setAttribute("aria-label", si ? "Cerrar chat" : "Abrir chat con Mirla Studio");
    if (si) { if (!log.childNodes.length) iniciar(); setTimeout(function () { input.focus(); }, 50); }
    else btn.focus();
  }

  btn.addEventListener("click", function () { abrir(!raiz.classList.contains("abierto")); });
  raiz.querySelector(".mc-cerrar").addEventListener("click", function () { abrir(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && raiz.classList.contains("abierto")) abrir(false); });
  form.addEventListener("submit", function (e) { e.preventDefault(); var t = input.value; input.value = ""; input.style.height = ""; preguntar(t); });
  input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); } });
  input.addEventListener("input", function () { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 110) + "px"; });

  // Aviso de bienvenida: sale una vez por visita, a los pocos segundos, y se va solo.
  var teaser = raiz.querySelector(".mc-teaser");
  var CLAVE_AVISO = "mirla-chat-aviso";
  var visto = false;
  try { visto = sessionStorage.getItem(CLAVE_AVISO) === "1"; } catch (e) {}
  function ocultarAviso() { teaser.classList.remove("ver"); raiz.classList.remove("saluda"); }
  teaser.addEventListener("click", function (e) {
    if (e.target.closest(".mc-teaser-x")) { e.stopPropagation(); ocultarAviso(); btn.focus(); return; }
    ocultarAviso(); abrir(true);
  });
  btn.addEventListener("click", ocultarAviso);
  // Un mirlo llega volando hasta la burbuja y se posa en ella.
  function llegaVolando(alTerminar) {
    var ave = raiz.querySelector(".mc-ave");
    if (reducido || !ave.animate) { alTerminar(); return; }
    var dx = -Math.min(window.innerWidth * 0.6, 720), dy = -Math.min(window.innerHeight * 0.55, 420);
    var vuelo = ave.animate([
      { transform: "translate(" + dx + "px," + dy + "px) rotate(-8deg) scale(1.15)", opacity: 0 },
      { transform: "translate(" + dx * 0.82 + "px," + dy * 0.8 + "px) rotate(-4deg) scale(1.15)", opacity: 1, offset: 0.12 },
      { transform: "translate(" + dx * 0.4 + "px," + dy * 0.18 + "px) rotate(6deg) scale(1.05)", opacity: 1, offset: 0.6 },
      { transform: "translate(-6px,-34px) rotate(14deg) scale(.95)", opacity: 1, offset: 0.9 },
      { transform: "translate(0,-6px) rotate(0deg) scale(.6)", opacity: 0 }
    ], { duration: 2600, easing: "cubic-bezier(.33,0,.2,1)" });
    vuelo.onfinish = alTerminar;
  }
  if (!visto && !mensajes.length) {
    setTimeout(function () {
      if (raiz.classList.contains("abierto")) return;
      try { sessionStorage.setItem(CLAVE_AVISO, "1"); } catch (e) {}
      llegaVolando(function () {
        raiz.classList.add("saluda");
        teaser.classList.add("ver");
        setTimeout(ocultarAviso, 12000);
      });
    }, 3500);
  }
})();
