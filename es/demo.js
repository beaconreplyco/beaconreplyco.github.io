/* BeaconReply Colombia — controlador de la demo por sector (depende de lead-engine.js).
 * Simula: mensaje entrante -> respuesta automática (<10 s) -> calificación con IA -> cita/reserva + aviso al dueño.
 * Solo en el navegador; nada se envía a ningún lado. */
(function () {
  "use strict";

  function init() {
    var E = window.BeaconLead;
    var tabs = document.getElementById("industryTabs");
    if (!E || !tabs || !E.industries) return;

    var state = { industry: E.industries[0].id, scenario: 0, timers: [], running: false, stage: 0 };
    var $ = function (id) { return document.getElementById(id); };

    function reduced() { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
    function industry() {
      for (var i = 0; i < E.industries.length; i++) if (E.industries[i].id === state.industry) return E.industries[i];
      return E.industries[0];
    }
    function scenario() { var s = industry().scenarios; return s[state.scenario] || s[0]; }

    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

    function parseClock(when) {
      var m = /(\d{1,2}):(\d{2})\s*([ap])\.\s*m\./i.exec(when || "");
      if (!m) return 12 * 60;
      var h = Number(m[1]) % 12; if (/p/i.test(m[3])) h += 12;
      return h * 60 + Number(m[2]);
    }
    function fmtClock(baseMin, secs) {
      var total = baseMin * 60 + secs;
      var h = Math.floor(total / 3600) % 24, m = Math.floor((total % 3600) / 60), s = total % 60;
      var ap = h >= 12 ? "p. m." : "a. m."; var hh = h % 12 || 12;
      return hh + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0") + " " + ap;
    }
    function fmtShort(baseMin, secs) { return fmtClock(baseMin, secs).replace(/:\d\d(\s[ap]\. m\.)$/, "$1"); }

    function renderTabs() {
      tabs.replaceChildren();
      E.industries.forEach(function (ind) {
        var b = el("button", "ind-tab");
        b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("data-industry", ind.id);
        b.setAttribute("aria-selected", ind.id === state.industry ? "true" : "false");
        b.append(el("span", "", ind.icon), el("span", "", ind.label));
        b.addEventListener("click", function () { selectIndustry(ind.id); });
        tabs.appendChild(b);
      });
    }

    function renderScenarios() {
      var list = $("scenarioList"); list.replaceChildren();
      industry().scenarios.forEach(function (sc, i) {
        var b = el("button", "scenario-btn");
        b.type = "button"; b.setAttribute("aria-pressed", i === state.scenario ? "true" : "false");
        b.append(el("b", "", sc.title), el("small", "", sc.caller + " · " + sc.channel + " · " + sc.when));
        b.addEventListener("click", function () { state.scenario = i; renderScenarios(); reset(); });
        list.appendChild(b);
      });
    }

    function renderHeader() {
      var ind = industry(), sc = scenario();
      $("industryTitle").textContent = ind.icon + " " + ind.label;
      $("bizName").textContent = ind.business;
      $("bizMeta").textContent = ind.city + ", Colombia · Responsable: " + ind.owner;
      $("chatBiz").textContent = ind.business;
      $("chatChannel").textContent = sc.channel + " · asistente automático";
      $("bizInitial").textContent = ind.business.charAt(0);
      $("ownerName").textContent = ind.owner;
      var base = parseClock(sc.when);
      $("callerClock").textContent = fmtShort(base, 0);
      $("ownerClock").textContent = fmtShort(base, 0);
    }

    function setStage(n) {
      state.stage = Math.max(state.stage, n);
      document.querySelectorAll(".p-step").forEach(function (p) {
        var s = Number(p.getAttribute("data-stage"));
        p.classList.toggle("done", s < state.stage || (s === state.stage && !state.running && state.stage === 4));
        p.classList.toggle("active", s === state.stage && !p.classList.contains("done"));
      });
    }

    function clearTimers() { state.timers.forEach(clearTimeout); state.timers = []; }

    function reset() {
      clearTimers(); state.running = false; state.stage = 0;
      var chat = $("chat");
      Array.prototype.slice.call(chat.children).forEach(function (c) { if (!c.classList.contains("chat-head")) c.remove(); });
      chat.appendChild(Object.assign(el("div", "owner-empty", "Presione reproducir para simular un mensaje entrante."), { id: "chatEmpty" }));
      var feed = $("ownerFeed");
      Array.prototype.slice.call(feed.children).forEach(function (c) { if (!c.classList.contains("owner-head")) c.remove(); });
      feed.appendChild(Object.assign(el("div", "owner-empty", "Aquí aparecerán los avisos al dueño."), { id: "ownerEmpty" }));
      document.querySelectorAll(".p-step").forEach(function (p) { p.classList.remove("done", "active"); });
      $("crmJson").textContent = "// Reproduzca la simulación para generar el registro.";
      $("simStatus").textContent = "Listo. Presione “Reproducir simulación”.";
      $("playBtn").disabled = false; $("playBtn").textContent = "▶ Reproducir simulación";
      renderHeader();
    }

    function removeEmpty(id) { var n = $(id); if (n) n.remove(); }

    function addBubble(kind, text, timeLabel) {
      removeEmpty("chatEmpty");
      var b = el("div", "bubble " + (kind === "biz" ? "in" : "out"));
      b.append(document.createTextNode(text));
      b.appendChild(el("small", "", (kind === "biz" ? "BeaconReply · " : scenario().caller.split(" ")[0] + " · ") + timeLabel));
      $("chat").appendChild(b);
    }

    function addIncoming(timeLabel) {
      removeEmpty("chatEmpty");
      var sc = scenario();
      var c = el("div", "missed-banner");
      c.appendChild(el("span", "call-ico", sc.channel === "Chat web" ? "🌐" : "💬"));
      var d = el("div"); d.append(el("b", "", "Nuevo mensaje · " + sc.channel), el("small", "", sc.caller + " · " + timeLabel + " · sin respuesta humana todavía"));
      c.appendChild(d); $("chat").appendChild(c);
    }

    function ownerNote(opts) {
      removeEmpty("ownerEmpty");
      var n = el("div", "owner-note" + (opts.booked ? " booked" : ""));
      var app = el("div", "app"); app.append(el("span", "", "BeaconReply"), el("span", "", opts.time));
      n.appendChild(app);
      n.appendChild(el("b", "title", opts.title));
      if (opts.rows) {
        var dl = el("dl");
        opts.rows.forEach(function (r) { dl.append(el("dt", "", r[0]), el("dd", "", r[1])); });
        n.appendChild(dl);
      }
      if (opts.tag) { var t = el("span", "tag " + opts.tagClass, "Urgencia: " + opts.tag); t.style.marginTop = "8px"; n.appendChild(t); }
      if (opts.score != null) {
        var sl = el("div", "score-line"); sl.append(el("span", "", "Puntaje del cliente " + opts.score + "/100"));
        var m = el("div", "meter"); var bar = el("span"); m.appendChild(bar); sl.appendChild(m); n.appendChild(sl);
        setTimeout(function () { bar.style.width = opts.score + "%"; }, 50);
      }
      $("ownerFeed").appendChild(n);
    }

    function crmRecord(done) {
      var ind = industry(), sc = scenario(), q = sc.qualification;
      var reply = sc.steps.filter(function (s) { return s.kind === "biz"; })[0];
      return JSON.stringify({
        id_cliente: "BR-CO-" + sc.id.toUpperCase(),
        negocio: ind.business, sector: ind.label,
        canal: sc.channel, recibido: sc.when,
        contacto: { nombre: sc.caller },
        respuesta_automatica_segundos: reply ? reply.t : null,
        calificacion: { servicio: q.service, ubicacion: q.location, urgencia: q.urgency, plazo: q.timeline, intencion: q.intent, puntaje: q.score },
        estado: done ? "agendado" : "calificando",
        agenda: done ? { servicio: sc.booking.job, horario: sc.booking.slot } : null,
        responsable_notificado: ind.owner
      }, null, 2);
    }

    function play() {
      reset();
      state.running = true;
      $("playBtn").disabled = true; $("playBtn").textContent = "Reproduciendo…";
      var sc = scenario(), ind = industry(), base = parseClock(sc.when);
      var fast = $("fastMode").checked || reduced();
      var scale = fast ? 110 : 330;
      var acc = 300, prevT = 0;
      $("simStatus").textContent = "Simulando “" + sc.title + "” para " + ind.business + "…";

      sc.steps.forEach(function (step, idx) {
        var gap = Math.min(Math.max(step.t - prevT, 0), 6); prevT = step.t;
        acc += idx === 0 ? 0 : 500 + gap * scale;
        var at = acc;
        state.timers.push(setTimeout(function () { runStep(step, base, ind, sc); }, at));
        if (step.kind === "lead") {
          state.timers.push(setTimeout(function () {
            var next = sc.steps[idx + 1]; if (!next || next.kind !== "biz") return;
            removeEmpty("chatEmpty");
            var t = el("div", "typing"); t.id = "typingDots"; t.append(el("i"), el("i"), el("i"));
            $("chat").appendChild(t);
          }, at + 250));
        }
      });
      state.timers.push(setTimeout(function () {
        state.running = false; setStage(4);
        $("playBtn").disabled = false; $("playBtn").textContent = "↻ Repetir";
        var reply = sc.steps.filter(function (s) { return s.kind === "biz"; })[0];
        $("simStatus").textContent = "Listo. La respuesta automática salió " + (reply ? reply.t : "—") + " segundos después del mensaje, y la cita quedó agendada sin que nadie del equipo tuviera que responder.";
      }, acc + 400));
    }

    function runStep(step, base, ind, sc) {
      var typing = $("typingDots"); if (typing && step.kind === "biz") typing.remove();
      var time = fmtShort(base, step.t);
      $("callerClock").textContent = fmtClock(base, step.t);
      $("ownerClock").textContent = fmtClock(base, step.t);
      var q = sc.qualification;
      if (step.kind === "missed") {
        addIncoming(time); setStage(1);
        ownerNote({ time: time, title: "💬 Nuevo mensaje recibido", rows: [["Cliente", sc.caller], ["Canal", sc.channel], ["Cuándo", sc.when]] });
      } else if (step.kind === "biz") {
        addBubble("biz", step.text, time);
        if (state.stage < 2) {
          setStage(2);
          ownerNote({ time: time, title: "⚡ Respuesta automática en " + step.t + " s", rows: [["Para", sc.caller], ["Canal", sc.channel + " de su negocio"]] });
        }
      } else if (step.kind === "lead") {
        addBubble("lead", step.text, time);
      } else if (step.kind === "qualify") {
        setStage(3);
        ownerNote({ time: time, title: "🎯 Cliente calificado", rows: [["Servicio", q.service], ["Ubicación", q.location], ["Plazo", q.timeline], ["Intención", q.intent]], tag: q.urgency, tagClass: q.urgencyClass, score: q.score });
        $("crmJson").textContent = crmRecord(false);
      } else if (step.kind === "booked") {
        setStage(4);
        ownerNote({ booked: true, time: time, title: sc.booking.title, rows: [["Servicio", sc.booking.job], ["Horario", sc.booking.slot], ["Cliente", sc.caller + " · " + sc.channel], ["Urgencia", q.urgency]], score: q.score });
        $("crmJson").textContent = crmRecord(true);
      }
    }

    function selectIndustry(id, autoplay) {
      state.industry = id; state.scenario = 0;
      renderTabs(); renderScenarios(); reset();
      try { history.replaceState(null, "", "?industry=" + encodeURIComponent(id)); } catch (e) {}
      if (autoplay) play();
    }

    $("playBtn").addEventListener("click", play);
    $("resetBtn").addEventListener("click", reset);

    var wanted = "";
    try { wanted = new URLSearchParams(location.search).get("industry") || ""; } catch (e) {}
    var alias = { hoteles: "hotel", hotel_boutique: "hotel", abogados: "law", lawfirm: "law", taller: "auto", inmobiliaria: "realestate", real_estate: "realestate", servicios: "local", estetica: "local", vet: "local", veterinaria: "local", tecnico: "local" };
    if (alias[wanted]) wanted = alias[wanted];
    if (wanted && E.industries.some(function (i) { return i.id === wanted; })) state.industry = wanted;

    renderTabs(); renderScenarios(); reset();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
