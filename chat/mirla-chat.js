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
    ".mc-teaser{position:absolute;right:0;bottom:102px;width:max-content;max-width:min(270px,calc(100vw - 32px));background:var(--mc-card);color:var(--mc-ink);border:1px solid var(--mc-line);border-radius:16px 16px 4px 16px;box-shadow:0 14px 40px rgba(0,0,0,.18);padding:12px 34px 12px 14px;cursor:pointer;opacity:0;transform:translateY(10px) scale(.96);transform-origin:bottom right;pointer-events:none;visibility:hidden;transition:opacity .35s,transform .5s cubic-bezier(.16,1,.3,1),visibility 0s .5s}" +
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
    ".mc-ave{position:absolute;right:2px;bottom:52px;width:64px;height:44px;pointer-events:none;opacity:0;z-index:2;color:var(--mc-ink);will-change:transform}" +
    ".mc-ave svg{display:block;width:100%;height:100%;overflow:visible}" +
    ".mc-ave .lejos{opacity:.6}.mc-ave .patas{opacity:0;transition:opacity .15s}.mc-ave.posado .patas{opacity:1}" +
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
    '<div class="mc-ave" aria-hidden="true"><svg viewBox="0 0 64 44"><g class="cuerpo">' +
      '<path class="ala lejos" fill="currentColor" d=""/>' +
      '<path fill="currentColor" d="M20 27 L3 31 L5 34 L21 30 Z"/>' +
      '<path fill="currentColor" d="M18 27 C22 21 32 19 40 20 C44 20 46 22 46 25 C44 30 36 32 26 31 C22 30.5 19 29 18 27 Z"/>' +
      '<circle cx="45" cy="19.5" r="5.6" fill="currentColor"/>' +
      '<circle cx="46.8" cy="18.4" r="1" fill="var(--mc-paper)"/>' +
      '<path d="M49.8 18.2 L57 20 L49.8 21.6 Z" fill="var(--mc-pico)"/>' +
      '<g class="patas" stroke="var(--mc-pico)" stroke-width="1.3" stroke-linecap="round"><path d="M33 31 L32 37 M37 31 L37.5 37"/></g>' +
      '<path class="ala cerca" fill="currentColor" d=""/>' +
    '</g></svg></div>' +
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
  function ocultarAviso() { teaser.classList.remove("ver"); raiz.classList.remove("saluda"); if (typeof seVa === "function") seVa(); }
  teaser.addEventListener("click", function (e) {
    if (e.target.closest(".mc-teaser-x")) { e.stopPropagation(); ocultarAviso(); btn.focus(); return; }
    ocultarAviso(); abrir(true);
  });
  btn.addEventListener("click", ocultarAviso);
  // Un mirlo llega volando hasta la burbuja, frena con las alas abiertas y se posa encima.
  var ave = raiz.querySelector(".mc-ave");
  var cuerpo = ave.querySelector(".cuerpo");
  var alaCerca = ave.querySelector(".cerca"), alaLejos = ave.querySelector(".lejos");
  // Ala vista de lado: hombro fijo, la punta gira con el ángulo (grados; + arriba, - abajo).
  function ala(angulo, largo, abierta) {
    var r = angulo * Math.PI / 180, hx = 33, hy = 23;
    var tx = hx - Math.cos(r) * largo * 0.55 - 6 * (1 - abierta), ty = hy - Math.sin(r) * largo;
    var mx = hx - 9 - Math.cos(r) * largo * 0.15, my = hy - Math.sin(r) * largo * 0.55;
    return "M" + hx + " " + hy + " Q" + (mx + 4) + " " + (my - 3) + " " + tx.toFixed(1) + " " + ty.toFixed(1) +
      " Q" + (mx - 3) + " " + (my + 4) + " " + (hx - 13) + " " + (hy + 3) + " Z";
  }
  function pintarAlas(a, abierta) {
    alaCerca.setAttribute("d", ala(a, 20, abierta));
    alaLejos.setAttribute("d", ala(a * 0.85 + 6, 16, abierta));
  }
  function bezier(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  }
  function llegaVolando(alTerminar) {
    if (reducido || !window.requestAnimationFrame) { alTerminar(); return; }
    var dx = -Math.min(window.innerWidth * 0.62, 760), dy = -Math.min(window.innerHeight * 0.5, 380);
    var X = [dx, dx * 0.55, dx * 0.12, 0], Y = [dy, dy * 0.15, 46, 0];
    var DUR = 2900, inicio = null, fase = Math.random() * 6;
    ave.style.opacity = "1";
    function paso(ahora) {
      if (inicio === null) inicio = ahora;
      var t = Math.min((ahora - inicio) / DUR, 1);
      // Avanza rápido y frena al final, como al posarse.
      var k = 1 - Math.pow(1 - t, 2.2);
      var x = bezier(X[0], X[1], X[2], X[3], k), y = bezier(Y[0], Y[1], Y[2], Y[3], k);
      var k2 = Math.min(k + 0.01, 1);
      var ang = Math.atan2(bezier(Y[0], Y[1], Y[2], Y[3], k2) - y, bezier(X[0], X[1], X[2], X[3], k2) - x + 0.0001) * 180 / Math.PI;
      var inclinacion = Math.max(-25, Math.min(25, ang * 0.6));
      var s = ahora / 1000, a, abierta = 1;
      if (t < 0.3) a = 20 + 55 * Math.sin(s * 2 * Math.PI * 7 + fase);           // aleteo
      else if (t < 0.5) a = 12 + 4 * Math.sin(s * 3);                              // planeo
      else if (t < 0.78) a = 18 + 52 * Math.sin(s * 2 * Math.PI * 6.5 + fase);      // aleteo
      else if (t < 0.97) {                                                          // frenada: alas arriba y abiertas, cuerpo erguido
        a = 62 + 14 * Math.sin(s * 2 * Math.PI * 4);
        inclinacion = -28 * Math.sin((t - 0.78) / 0.19 * Math.PI / 2);
      } else {                                                                      // pliega las alas
        var f = (t - 0.97) / 0.03;
        a = 62 * (1 - f) - 8 * f; abierta = 1 - f; inclinacion = -28 * (1 - f);
      }
      pintarAlas(a, abierta);
      ave.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + inclinacion.toFixed(1) + "deg)";
      if (t < 1) { requestAnimationFrame(paso); return; }
      ave.classList.add("posado");
      pintarAlas(-8, 0);
      // Pequeño rebote y movimiento de cola al posarse.
      if (cuerpo.animate) cuerpo.animate([{ transform: "translateY(0)" }, { transform: "translateY(2px)" }, { transform: "translateY(0)" }], { duration: 260 });
      alTerminar();
    }
    requestAnimationFrame(paso);
  }
  function seVa() {
    if (!ave.classList.contains("posado")) return;
    ave.classList.remove("posado");
    if (ave.animate) {
      ave.animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: "translate(40px,-60px) rotate(-20deg)", opacity: 0 }], { duration: 500, easing: "ease-in" })
        .onfinish = function () { ave.style.opacity = "0"; };
      pintarAlas(55, 1);
    } else ave.style.opacity = "0";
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
