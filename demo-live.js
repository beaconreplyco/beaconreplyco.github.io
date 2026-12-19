/* BeaconReply — demo interactiva con chat de texto libre (simulación local con reglas, sin servidor). */
(function () {
  "use strict";

  var LANG = (document.body.getAttribute("data-lang") === "en") ? "en" : "es";

  var T = {
    es: {
      industries: [
        { key: "hotel", label: "🏨 Hotel boutique / turismo", name: "Hotel Casa del Parque", city: "Santa Marta", hours: "Recepción 24 horas · check-in desde 3:00 p. m.", services: "Habitación estándar desde $180.000 COP la noche; suite con desayuno incluido", noun: "reserva", book: "reservar", slotNoun: "fecha de llegada" },
        { key: "law", label: "⚖️ Firma de abogados", name: "Martínez & Asociados Abogados", city: "Valledupar", hours: "Lun–Vie 8:00 a. m. – 6:00 p. m.", services: "Primera asesoría según el área: laboral, familia, civil o comercial", noun: "asesoría", book: "agendar una asesoría", slotNoun: "horario para la asesoría" },
        { key: "auto", label: "🚗 Taller automotriz", name: "Taller MotorPro", city: "Barranquilla", hours: "Lun–Sáb 7:30 a. m. – 5:30 p. m.", services: "Cambio de aceite, revisión técnico-mecánica, frenos y diagnóstico", noun: "cita", book: "agendar la revisión", slotNoun: "horario para la revisión" },
        { key: "realestate", label: "🏢 Inmobiliaria", name: "Inmobiliaria Horizonte", city: "Bogotá", hours: "Lun–Sáb 8:00 a. m. – 6:00 p. m.", services: "Arriendos y ventas; visitas a inmuebles con cita previa", noun: "visita", book: "agendar la visita", slotNoun: "horario para la visita" },
        { key: "estetica", label: "💆 Estética / spa / salón", name: "Spa Aura Belleza", city: "Medellín", hours: "Lun–Sáb 9:00 a. m. – 7:00 p. m.", services: "Limpieza facial, masajes, manicure y cortes", noun: "cita", book: "agendar la cita", slotNoun: "horario para la cita" },
        { key: "vet", label: "🐾 Veterinaria", name: "Veterinaria Patitas", city: "Bucaramanga", hours: "Lun–Sáb 8:00 a. m. – 6:00 p. m.", services: "Consulta general, vacunación, baño y peluquería", noun: "cita", book: "agendar la cita", slotNoun: "horario para la cita" },
        { key: "tecnico", label: "❄️ Aire acondicionado / técnicos", name: "ClimaFrío Servicios", city: "Valledupar", hours: "Lun–Sáb 7:00 a. m. – 6:00 p. m. · urgencias fuera de horario", services: "Mantenimiento, instalación y reparación de aires acondicionados", noun: "visita técnica", book: "agendar la visita técnica", slotNoun: "horario para la visita técnica" },
        { key: "otro", label: "🛠️ Otro negocio de servicios", name: "Mi Negocio", city: "Valledupar", hours: "Lun–Sáb 8:00 a. m. – 6:00 p. m.", services: "", noun: "cita", book: "agendar", slotNoun: "horario" }
      ],
      slots: ["mañana a las 9:00 a. m.", "mañana a las 3:00 p. m.", "pasado mañana a las 10:00 a. m."],
      status: { none: "Sin conversación", new: "Nuevo", qualified: "Calificado", booked: "Agendado", urgent: "Urgente · avisado", human: "Pasar a persona", cancelled: "Cancelación solicitada" },
      urg: { low: "Normal", high: "Alta · urgente" },
      welcome: function (b) { return "¡Hola! Gracias por escribir a " + b + ". Soy el asistente virtual y le respondo al instante. ¿En qué le puedo ayudar hoy?"; },
      chips: ["¿Cuánto cuesta?", "¿Tienen disponibilidad mañana?", "Es urgente, necesito ayuda hoy", "¿Cuál es su horario?", "Quiero hablar con una persona", "Necesito cancelar mi cita", "Soy Laura, quiero agendar"],
      hide: "Ocultar", show: "Editar",
      copied: "✅ Copiado al portapapeles", copyFail: "No se pudo copiar automáticamente. Seleccione y copie el texto descargado.",
      downloaded: "✅ Archivo descargado",
      you: "Cliente", bot: "Asistente",
      transcriptTitle: "BeaconReply · Transcripción de la demo interactiva (simulación local)",
      setupTitle: "CONFIGURACIÓN DEL NEGOCIO", convTitle: "CONVERSACIÓN", leadTitle: "FICHA DEL CLIENTE",
      labels: { biz: "Negocio", city: "Ciudad", industry: "Sector", hours: "Horario", services: "Servicios", name: "Nombre", need: "Necesidad", urgency: "Urgencia", slot: "Horario sugerido", status: "Estado" },
      footer: "Simulación local generada en beaconreplyco.github.io. No se envió nada a ningún servidor."
    },
    en: {
      industries: [
        { key: "plumbing", label: "🚰 Plumbing", name: "Summit Plumbing Co.", city: "Austin, TX", hours: "Mon–Sat 7:00 AM – 6:00 PM · emergency line after hours", services: "Drain cleaning, leak repair, water heater service and installs", noun: "visit", book: "book a visit", slotNoun: "visit time" },
        { key: "hvac", label: "❄️ HVAC", name: "BlueAir Heating & Cooling", city: "Phoenix, AZ", hours: "Mon–Sat 7:00 AM – 7:00 PM · emergency line after hours", services: "AC repair, tune-ups, installations and indoor air quality", noun: "visit", book: "book a service visit", slotNoun: "visit time" },
        { key: "roofing", label: "🏠 Roofing", name: "IronPeak Roofing", city: "Denver, CO", hours: "Mon–Fri 8:00 AM – 5:00 PM", services: "Roof inspections, leak repair, storm damage and replacements", noun: "inspection", book: "book an inspection", slotNoun: "inspection time" },
        { key: "electrical", label: "⚡ Electrical", name: "BrightLine Electric", city: "Charlotte, NC", hours: "Mon–Fri 7:30 AM – 5:30 PM", services: "Panel upgrades, outlets, lighting and troubleshooting", noun: "visit", book: "book a visit", slotNoun: "visit time" },
        { key: "auto", label: "🚗 Auto repair", name: "Main Street Auto Repair", city: "Columbus, OH", hours: "Mon–Sat 8:00 AM – 6:00 PM", services: "Oil changes, brakes, diagnostics and inspections", noun: "appointment", book: "book an appointment", slotNoun: "appointment time" },
        { key: "law", label: "⚖️ Law firm", name: "Harper & Lane Law", city: "Tampa, FL", hours: "Mon–Fri 9:00 AM – 5:00 PM", services: "Initial consultations for family, business and personal injury matters", noun: "consultation", book: "schedule a consultation", slotNoun: "consultation time" },
        { key: "realestate", label: "🏢 Real estate", name: "Harbor & Co. Realty", city: "San Diego, CA", hours: "Mon–Sat 9:00 AM – 6:00 PM", services: "Buyer, seller and rental inquiries; property showings by appointment", noun: "showing", book: "schedule a showing", slotNoun: "showing time" },
        { key: "other", label: "🛠️ Other service business", name: "My Business", city: "Your city", hours: "Mon–Sat 8:00 AM – 6:00 PM", services: "", noun: "appointment", book: "book an appointment", slotNoun: "time" }
      ],
      slots: ["tomorrow at 9:00 AM", "tomorrow at 3:00 PM", "the day after tomorrow at 10:00 AM"],
      status: { none: "No conversation yet", new: "New", qualified: "Qualified", booked: "Booked", urgent: "Urgent · flagged", human: "Hand off to person", cancelled: "Cancellation requested" },
      urg: { low: "Normal", high: "High · urgent" },
      welcome: function (b) { return "Hi! Thanks for contacting " + b + ". I'm the virtual assistant and I reply right away. How can I help you today?"; },
      chips: ["How much does it cost?", "Do you have availability tomorrow?", "It's an emergency, I need help today", "What are your hours?", "I want to talk to a person", "I need to cancel my appointment", "This is Sarah, I'd like to book"],
      hide: "Hide", show: "Edit",
      copied: "✅ Copied to clipboard", copyFail: "Couldn't copy automatically. Use Download .txt instead.",
      downloaded: "✅ File downloaded",
      you: "Customer", bot: "Assistant",
      transcriptTitle: "BeaconReply · Interactive demo transcript (local simulation)",
      setupTitle: "BUSINESS SETUP", convTitle: "CONVERSATION", leadTitle: "LEAD CARD",
      labels: { biz: "Business", city: "City", industry: "Industry", hours: "Hours", services: "Services", name: "Name", need: "Need", urgency: "Urgency", slot: "Suggested time", status: "Status" },
      footer: "Local simulation generated on beaconreplyco.github.io. Nothing was sent to any server."
    }
  }[LANG];

  var $ = function (id) { return document.getElementById(id); };
  var cfg = { name: "", city: "", industry: T.industries[0].key, hours: "", services: "" };
  var messages = [];
  var lead = {};
  var busy = false;
  var STORE = "beacon_demo_cfg_" + LANG;

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function ind() {
    for (var i = 0; i < T.industries.length; i++) if (T.industries[i].key === cfg.industry) return T.industries[i];
    return T.industries[0];
  }
  function biz() { return cfg.name.trim() || ind().name; }
  function city() { return cfg.city.trim() || ind().city; }
  function hours() { return cfg.hours.trim() || ind().hours; }
  function services() { return cfg.services.trim(); }
  function nowTime() {
    var d = new Date();
    try { return d.toLocaleTimeString(LANG === "es" ? "es-CO" : "en-US", { hour: "numeric", minute: "2-digit" }); }
    catch (e) { return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function hello() { return lead.name ? (LANG === "es" ? lead.name + ", " : lead.name + ", ") : ""; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  /* ---------- Setup ---------- */
  function fillIndustrySelect() {
    var sel = $("cfgIndustry");
    sel.innerHTML = "";
    T.industries.forEach(function (i) {
      var o = document.createElement("option"); o.value = i.key; o.textContent = i.label; sel.appendChild(o);
    });
  }
  function renderPresets() {
    var box = $("presetChips"); box.innerHTML = "";
    T.industries.forEach(function (i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = i.label; b.setAttribute("data-preset", i.key);
      b.setAttribute("aria-pressed", i.key === cfg.industry ? "true" : "false");
      b.addEventListener("click", function () { applyPreset(i); });
      box.appendChild(b);
    });
  }
  function applyPreset(i) {
    cfg = { name: i.name, city: i.city, industry: i.key, hours: i.hours, services: i.services };
    syncInputs(); saveCfg(); renderPresets(); resetConversation();
  }
  function syncInputs() {
    $("cfgName").value = cfg.name; $("cfgCity").value = cfg.city; $("cfgIndustry").value = cfg.industry;
    $("cfgHours").value = cfg.hours; $("cfgServices").value = cfg.services;
  }
  function readInputs() {
    cfg.name = $("cfgName").value; cfg.city = $("cfgCity").value; cfg.industry = $("cfgIndustry").value;
    cfg.hours = $("cfgHours").value; cfg.services = $("cfgServices").value;
  }
  function saveCfg() { try { localStorage.setItem(STORE, JSON.stringify(cfg)); } catch (e) {} }
  function loadCfg() {
    try { var s = localStorage.getItem(STORE); if (s) { var o = JSON.parse(s); if (o && o.industry) cfg = Object.assign(cfg, o); return true; } } catch (e) {}
    return false;
  }
  function tidy(s) { return String(s).replace(/\.\s*\./g, ".").replace(/\?\s*\./g, "?"); }
  function refreshBizUI() {
    $("chatBizName").textContent = biz();
    $("chatAv").textContent = (biz().trim().charAt(0) || "B").toUpperCase();
    $("leadBiz").textContent = biz() + " · " + city();
    renderPresets();
  }

  /* ---------- Chat rendering ---------- */
  function scrollChat() { var b = $("chatBody"); b.scrollTop = b.scrollHeight; }
  function addBubble(role, text, time) {
    var row = document.createElement("div");
    row.className = "msg " + (role === "user" ? "msg-user" : "msg-bot");
    row.innerHTML = '<div class="msg-bubble">' + esc(text) + '<small>' + esc(role === "user" ? T.you : T.bot) + " · " + esc(time) + "</small></div>";
    $("chatBody").appendChild(row);
    scrollChat();
  }
  function showTyping() {
    var row = document.createElement("div");
    row.className = "msg msg-bot typing-row"; row.id = "typingRow";
    row.innerHTML = '<div class="msg-bubble typing" aria-label="…"><span></span><span></span><span></span></div>';
    $("chatBody").appendChild(row); scrollChat();
  }
  function hideTyping() { var t = $("typingRow"); if (t) t.remove(); }
  function dayStamp() {
    var row = document.createElement("div"); row.className = "chat-day";
    row.textContent = LANG === "es" ? "Hoy · conversación simulada" : "Today · simulated conversation";
    $("chatBody").appendChild(row);
  }

  /* ---------- Lead card ---------- */
  function resetLead() {
    lead = { name: "", need: "", urgency: "", slot: "", status: "none", offered: [], pending: "", cancelType: "" };
  }
  function renderLead() {
    $("leadName").textContent = lead.name || "—";
    $("leadNeed").textContent = lead.need || "—";
    $("leadUrgency").textContent = lead.urgency ? T.urg[lead.urgency] : "—";
    $("leadSlot").textContent = lead.slot || "—";
    var st = $("leadStatus");
    st.textContent = T.status[lead.status] || T.status.none;
    st.className = "status-pill st-" + lead.status;
    $("leadBiz").textContent = biz() + " · " + city();
  }

  /* ---------- Intent engine ---------- */
  var RX = LANG === "es" ? {
    cancel: /\b(cancelar|cancelo|cancela|anular|anula)\b/,
    resched: /\b(reprogramar|reprogramo|reagendar|cambiar (la|mi) (cita|reserva|hora)|mover (la|mi) (cita|reserva)|aplazar|posponer)\b/,
    human: /\b(persona|humano|asesor|asesora|agente|alguien real|hablar con (un|una|el|la)|operador|representante)\b/,
    urgent: /\b(urgente|urgencia|emergencia|ya mismo|lo antes posible|inund\w*|fuga|gotea|se dano|no enfria|no sirve|varado|accidente|ahora mismo|hoy mismo|desesperad\w*)\b/,
    price: /\b(precio|precios|cuanto|cuesta|cuestan|vale|valen|tarifa|tarifas|cotiza\w*|costo|costos|valor|presupuesto)\b/,
    hours: /\b(horario|hora abren|a que hora|abren|cierran|abierto|atienden|atiende)\b/,
    location: /\b(donde|ubicacion|ubicados|direccion|quedan|queda|como llego|ciudad)\b/,
    book: /\b(cita|citas|reserv\w*|agendar|agenda|disponib\w*|turno|visita|espacio|cupo|apartar|separar|programar)\b/,
    greet: /^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|hi|hello|que tal|saludos)\b/,
    affirm: /^(si|s[ií]|claro|dale|ok|okay|listo|perfecto|de acuerdo|confirmo|esta bien|me sirve|vale|hagalo|por favor|la primera|la segunda|la tercera|opcion \d|1|2|3)\b/,
    thanks: /\b(gracias|muchas gracias|mil gracias)\b/,
    bye: /\b(adios|chao|hasta luego|nos vemos)\b/
  } : {
    cancel: /\b(cancel|cancellation)\b/,
    resched: /\b(reschedul\w*|change (my|the) (appointment|booking|time)|move (my|the) (appointment|booking)|push back|postpone)\b/,
    human: /\b(human|person|real person|representative|agent|someone|speak to|talk to|staff)\b/,
    urgent: /\b(urgent|emergency|asap|right now|burst|leak\w*|flood\w*|no heat|no ac|not cooling|broken down|stranded|today)\b/,
    price: /\b(price|prices|pricing|cost|costs|how much|quote|estimate|rate|rates|fee|charge)\b/,
    hours: /\b(hours|opening|open|close|closing|what time)\b/,
    location: /\b(where|located|location|address|directions|find you)\b/,
    book: /\b(book|booking|appointment|schedule|availability|available|slot|reserve|reservation|visit|showing|consultation|opening)\b/,
    greet: /^(hi|hello|hey|good morning|good afternoon|good evening|howdy)\b/,
    affirm: /^(yes|yeah|yep|sure|ok|okay|sounds good|perfect|confirm|please|that works|works for me|the first|the second|the third|option \d|1|2|3)\b/,
    thanks: /\b(thanks|thank you|thx)\b/,
    bye: /\b(bye|goodbye|see you)\b/
  };

  function extractName(raw) {
    var m;
    if (LANG === "es") {
      m = raw.match(/\b(?:me llamo|mi nombre es|soy)\s+([A-Za-zÁÉÍÓÚÑáéíóúñ]{2,20})/i);
      if (m && /^(un|una|el|la|de|cliente|nuevo|nueva|urgente)$/i.test(m[1])) m = null;
    } else {
      m = raw.match(/\b(?:my name is|i am|i'm|this is|it's)\s+([A-Za-z]{2,20})/i);
      if (m && /^(an|a|the|urgent|looking|interested|having|calling|trying|here|just|not|from)$/i.test(m[1])) m = null;
    }
    if (m) return cap(m[1].toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }));
    return "";
  }

  function dayHint(n) {
    if (LANG === "es") {
      if (/\bpasado manana\b/.test(n)) return "pasado mañana";
      if (/\bmanana\b/.test(n)) return "mañana";
      if (/\bhoy\b/.test(n)) return "hoy";
      var d = n.match(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/); if (d) return "el " + d[1].replace("miercoles", "miércoles").replace("sabado", "sábado");
    } else {
      if (/\bday after tomorrow\b/.test(n)) return "the day after tomorrow";
      if (/\btomorrow\b/.test(n)) return "tomorrow";
      if (/\btoday\b/.test(n)) return "today";
      var e = n.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/); if (e) return "on " + cap(e[1]);
    }
    return "";
  }

  function offeredSlots(n) {
    var hint = dayHint(n);
    var base = T.slots.slice();
    if (!hint) return base;
    if (LANG === "es") return [hint + " a las 9:00 a. m.", hint + " a las 11:30 a. m.", hint + " a las 3:00 p. m."];
    return [hint + " at 9:00 AM", hint + " at 11:30 AM", hint + " at 3:00 PM"];
  }

  function pickSlot(n) {
    if (!lead.offered.length) return "";
    if (/\b(2|dos|two|segund\w*|second)\b/.test(n)) return lead.offered[1];
    if (/\b(3|tres|three|tercer\w*|third)\b/.test(n)) return lead.offered[2];
    if (/\b(1|uno|one|primer\w*|first)\b/.test(n)) return lead.offered[0];
    var t = n.match(/\b(\d{1,2})(?::(\d{2}))?\s*(a\.?\s?m\.?|p\.?\s?m\.?|am|pm)?/);
    if (t) {
      for (var i = 0; i < lead.offered.length; i++) {
        var o = lead.offered[i].match(/(\d{1,2}):(\d{2})/);
        if (o && o[1] === String(Number(t[1]))) return lead.offered[i];
      }
    }
    return lead.offered[0];
  }

  function shortNeed(raw) {
    var s = raw.trim().replace(/\s+/g, " ");
    return s.length > 90 ? s.slice(0, 87) + "…" : s;
  }

  function markQualified() {
    if (lead.status === "none" || lead.status === "new") lead.status = "qualified";
  }

  function respond(raw) {
    var n = norm(raw);
    var I = ind();
    var nm = extractName(raw);
    if (nm) lead.name = nm;
    var h = hello();
    var es = LANG === "es";
    var reply = "";

    if (lead.status === "none") lead.status = "new";

    // Cancellation / reschedule
    if (RX.cancel.test(n) || RX.resched.test(n)) {
      var isCancel = RX.cancel.test(n) && !RX.resched.test(n);
      lead.cancelType = isCancel ? "cancel" : "resched";
      lead.status = "cancelled";
      if (!lead.need) lead.need = isCancel ? (es ? "Cancelar " + I.noun : "Cancel " + I.noun) : (es ? "Reprogramar " + I.noun : "Reschedule " + I.noun);
      lead.pending = "cancel_confirm";
      reply = es
        ? (isCancel
          ? "Entendido" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". Puedo registrar la cancelación de su " + I.noun + " con " + biz() + ". ¿Me confirma el nombre con el que quedó registrada y la fecha?"
          : "Claro" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". Con gusto le ayudo a reprogramar su " + I.noun + " con " + biz() + ". ¿Qué día y hora le quedarían mejor?")
        : (isCancel
          ? "Understood" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". I can log the cancellation of your " + I.noun + " with " + biz() + ". Could you confirm the name it was booked under and the date?"
          : "Sure" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". Happy to help you reschedule your " + I.noun + " with " + biz() + ". Which day and time would work better for you?");
      return reply;
    }
    if (lead.pending === "cancel_confirm") {
      lead.pending = "";
      reply = es
        ? "Gracias. Dejé registrada su solicitud y el equipo de " + biz() + " la confirmará por este medio. " + (lead.cancelType === "cancel" ? "Si más adelante desea volver a agendar, aquí estaré." : "Le propondremos el nuevo horario según disponibilidad.")
        : "Thank you. I've logged your request and the " + biz() + " team will confirm it here. " + (lead.cancelType === "cancel" ? "If you'd like to book again later, I'm here." : "We'll propose the new time based on availability.");
      return reply;
    }

    // Human handoff
    if (RX.human.test(n)) {
      lead.status = "human";
      reply = es
        ? "Por supuesto" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". Le paso con una persona del equipo de " + biz() + " en " + city() + ". Mientras tanto, ¿me deja su nombre y qué necesita para que le respondan más rápido?"
        : "Of course" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". I'll hand you over to a person on the " + biz() + " team in " + city() + ". Meanwhile, could you share your name and what you need so they can reply faster?";
      return reply;
    }

    // Urgent
    if (RX.urgent.test(n) && !RX.hours.test(n.replace(/\bhoy\b|\btoday\b/, ""))) {
      lead.urgency = "high";
      lead.status = "urgent";
      if (!lead.need) lead.need = shortNeed(raw);
      lead.slot = es ? "Lo antes posible (prioridad)" : "As soon as possible (priority)";
      lead.pending = "urgent_details";
      reply = es
        ? "Entiendo que es urgente. Ya marqué su solicitud como prioritaria para el equipo de " + biz() + " en " + city() + ". ¿Me indica su nombre, qué está pasando y en qué zona se encuentra?"
        : "I understand it's urgent. I've flagged your request as a priority for the " + biz() + " team in " + city() + ". Could you tell me your name, what's happening and what area you're in?";
      return reply;
    }
    if (lead.pending === "urgent_details") {
      lead.pending = "";
      if (!lead.need || lead.need.length < 12) lead.need = shortNeed(raw);
      reply = es
        ? "Gracias" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". Su caso quedó registrado como urgente y el equipo de " + biz() + " fue avisado. Si puede, comparta un número o dato de contacto para confirmarle lo antes posible."
        : "Thank you" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". Your case is logged as urgent and the " + biz() + " team has been notified. If you can, share a phone number or contact detail so they can confirm as soon as possible.";
      return reply;
    }

    // Slot confirmation
    if (lead.pending === "slot" && (RX.affirm.test(n) || /\d/.test(n) || /\b(primer|segund|tercer|first|second|third)/.test(n))) {
      lead.slot = pickSlot(n);
      lead.pending = lead.name ? "" : "name_after_slot";
      lead.status = "booked";
      markBookedNeed();
      if (lead.name) {
        reply = es
          ? "¡Listo, " + lead.name + "! Dejé su solicitud de " + I.noun + " para " + lead.slot + " con " + biz() + ". El equipo le confirmará por este medio. ¿Desea agregar algún detalle?"
          : "All set, " + lead.name + "! I've logged your " + I.noun + " request for " + lead.slot + " with " + biz() + ". The team will confirm it here. Anything you'd like to add?";
      } else {
        reply = es
          ? "¡Perfecto! Dejé su solicitud de " + I.noun + " para " + lead.slot + " con " + biz() + ". ¿A nombre de quién la registro?"
          : "Perfect! I've logged your " + I.noun + " request for " + lead.slot + " with " + biz() + ". What name should I put it under?";
      }
      return reply;
    }
    if (lead.pending === "name_after_slot") {
      var guess = raw.trim().split(/\s+/).slice(0, 3).join(" ").replace(/[.,!]/g, "");
      if (!lead.name && /^[A-Za-zÁÉÍÓÚÑáéíóúñ ]{2,40}$/.test(guess)) lead.name = guess.replace(/^(a nombre de|mi nombre es|soy|es|name is|it's|it is)\s+/i, "");
      lead.pending = "";
      reply = es
        ? "Gracias" + (lead.name ? ", " + lead.name : "") + ". Su solicitud quedó registrada para " + lead.slot + " y el equipo de " + biz() + " le confirmará por este medio."
        : "Thank you" + (lead.name ? ", " + lead.name : "") + ". Your request is logged for " + lead.slot + " and the " + biz() + " team will confirm it here.";
      return reply;
    }

    // Pricing
    if (RX.price.test(n)) {
      markQualified();
      if (!lead.need) lead.need = es ? "Consulta de precios" : "Pricing inquiry";
      var sv = services();
      reply = es
        ? (sv ? "En " + biz() + " manejamos: " + sv + ". El valor final depende de lo que necesite. " : "Con gusto le ayudo con los precios de " + biz() + ". El valor depende del servicio que necesite. ") + "¿Qué servicio le interesa? Así el equipo le confirma el valor exacto."
        : (sv ? "At " + biz() + " we offer: " + sv + ". The final price depends on what you need. " : "Happy to help with pricing at " + biz() + ". The price depends on the service you need. ") + "Which service are you interested in? That way the team can confirm the exact price.";
      lead.pending = "need_after_price";
      return reply;
    }
    if (lead.pending === "need_after_price" && !RX.greet.test(n)) {
      lead.pending = "";
      lead.need = shortNeed(raw);
      markQualified();
      lead.offered = offeredSlots(n);
      lead.pending = "slot";
      reply = es
        ? "Gracias" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". Anoté: “" + lead.need + "”. ¿Desea que le " + (I.key === "hotel" ? "deje la reserva" : "agende") + "? Tengo disponible " + lead.offered[0] + ", " + lead.offered[1] + " o " + lead.offered[2] + "."
        : "Thanks" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". Noted: “" + lead.need + "”. Would you like me to " + I.book + "? I have " + lead.offered[0] + ", " + lead.offered[1] + " or " + lead.offered[2] + ".";
      return reply;
    }

    // Location / hours
    if (RX.location.test(n) || RX.hours.test(n)) {
      var parts = [];
      if (RX.location.test(n)) parts.push(es ? biz() + " atiende en " + city() + " y alrededores; el equipo le comparte la dirección exacta y cómo llegar" : biz() + " serves " + city() + " and surrounding areas; the team can share the exact address and directions");
      if (RX.hours.test(n) || !RX.location.test(n)) parts.push(es ? "nuestro horario es: " + hours() : "our hours are: " + hours());
      reply = cap(h) + parts.join(es ? ". Además, " : ". Also, ") + (es ? ". Fuera de horario igual le respondo por aquí. ¿Desea " + I.book + "?" : ". Outside those hours I still reply here. Would you like to " + I.book + "?");
      return reply;
    }

    // Booking
    if (RX.book.test(n) || dayHint(n)) {
      markQualified();
      if (!lead.need) lead.need = es ? cap(I.noun) + " solicitada" : cap(I.noun) + " request";
      if (!lead.urgency) lead.urgency = "low";
      lead.offered = offeredSlots(n);
      lead.pending = "slot";
      reply = es
        ? "¡Claro" + (h ? ", " + h.trim().replace(/,$/, "") : "") + "! Para " + I.book + " con " + biz() + " en " + city() + " tengo estos horarios: 1) " + lead.offered[0] + ", 2) " + lead.offered[1] + " y 3) " + lead.offered[2] + ". ¿Cuál prefiere?"
        : "Sure" + (h ? ", " + h.trim().replace(/,$/, "") : "") + "! To " + I.book + " with " + biz() + " in " + city() + ", I have these times: 1) " + lead.offered[0] + ", 2) " + lead.offered[1] + " and 3) " + lead.offered[2] + ". Which one works for you?";
      return reply;
    }

    if (RX.thanks.test(n)) {
      return es ? "¡Con gusto! En " + biz() + " estamos para ayudarle. ¿Hay algo más en lo que le pueda colaborar?" : "You're welcome! The team at " + biz() + " is here to help. Is there anything else I can do for you?";
    }
    if (RX.bye.test(n)) {
      return es ? "¡Hasta luego! Gracias por escribir a " + biz() + "." : "Goodbye! Thanks for contacting " + biz() + ".";
    }

    // Greeting or name only
    if (RX.greet.test(n) || (nm && raw.trim().split(/\s+/).length <= 4)) {
      return es
        ? "¡Hola" + (lead.name ? ", " + lead.name : "") + "! Le damos la bienvenida a " + biz() + " en " + city() + ". Puedo ayudarle con precios, disponibilidad, " + I.noun + "s y horarios. ¿Qué necesita?"
        : "Hi" + (lead.name ? ", " + lead.name : "") + "! Welcome to " + biz() + " in " + city() + ". I can help with pricing, availability, " + I.noun + "s and hours. What do you need?";
    }

    // Fallback: treat as a described need
    if (!lead.need || lead.status === "new") lead.need = shortNeed(raw);
    markQualified();
    if (!lead.urgency) lead.urgency = "low";
    lead.offered = offeredSlots(n);
    lead.pending = "slot";
    return es
      ? "Gracias por contarnos" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". Anoté su solicitud para " + biz() + ": “" + lead.need + "”. Para ayudarle mejor, ¿desea " + I.book + "? Tengo " + lead.offered[0] + ", " + lead.offered[1] + " o " + lead.offered[2] + ". Si prefiere hablar con una persona, dígamelo."
      : "Thanks for letting us know" + (h ? ", " + h.trim().replace(/,$/, "") : "") + ". I noted your request for " + biz() + ": “" + lead.need + "”. To help you best, would you like to " + I.book + "? I have " + lead.offered[0] + ", " + lead.offered[1] + " or " + lead.offered[2] + ". If you'd rather talk to a person, just say so.";
  }
  function markBookedNeed() {
    var I = ind();
    if (!lead.need || /solicitada|request|precios|pricing/i.test(lead.need)) lead.need = (LANG === "es" ? cap(I.noun) + " solicitada" : cap(I.noun) + " request");
    if (!lead.urgency) lead.urgency = "low";
  }

  /* ---------- Send flow ---------- */
  function send(text) {
    text = String(text || "").trim();
    if (!text || busy) return;
    busy = true;
    var t = nowTime();
    addBubble("user", text, t);
    messages.push({ role: "user", text: text, time: t });
    showTyping();
    var delay = Math.min(1400, 550 + text.length * 12);
    setTimeout(function () {
      hideTyping();
      var reply = tidy(respond(text));
      var t2 = nowTime();
      addBubble("bot", reply, t2);
      messages.push({ role: "bot", text: reply, time: t2 });
      renderLead();
      busy = false;
    }, delay);
  }

  function resetConversation() {
    messages = [];
    resetLead();
    $("chatBody").innerHTML = "";
    dayStamp();
    var t = nowTime();
    var w = tidy(T.welcome(biz()));
    addBubble("bot", w, t);
    messages.push({ role: "bot", text: w, time: t });
    renderLead();
    $("copyStatus").textContent = "";
    refreshBizUI();
  }
  function resetConversationSoft() {
    messages = [];
    $("chatBody").innerHTML = "";
    dayStamp();
    var t = nowTime();
    var w = tidy(T.welcome(biz()));
    addBubble("bot", w, t);
    messages.push({ role: "bot", text: w, time: t });
  }

  function buildTranscript() {
    var L = T.labels, I = ind();
    var lines = [T.transcriptTitle, new Date().toLocaleString(LANG === "es" ? "es-CO" : "en-US"), "", "=== " + T.setupTitle + " ==="];
    lines.push(L.biz + ": " + biz());
    lines.push(L.city + ": " + city());
    lines.push(L.industry + ": " + I.label.replace(/^\S+\s/, ""));
    lines.push(L.hours + ": " + hours());
    lines.push(L.services + ": " + (services() || "—"));
    lines.push("", "=== " + T.convTitle + " ===");
    messages.forEach(function (m) { lines.push("[" + m.time + "] " + (m.role === "user" ? T.you : T.bot) + ": " + m.text); });
    lines.push("", "=== " + T.leadTitle + " ===");
    lines.push(L.name + ": " + (lead.name || "—"));
    lines.push(L.need + ": " + (lead.need || "—"));
    lines.push(L.urgency + ": " + (lead.urgency ? T.urg[lead.urgency] : "—"));
    lines.push(L.slot + ": " + (lead.slot || "—"));
    lines.push(L.status + ": " + (T.status[lead.status] || "—"));
    lines.push("", T.footer);
    return lines.join("\n");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      ta.remove();
    });
  }

  function renderChips() {
    var row = $("suggestRow"); row.innerHTML = "";
    T.chips.forEach(function (c) {
      var b = document.createElement("button"); b.type = "button"; b.className = "chip chip-suggest"; b.textContent = c;
      b.addEventListener("click", function () { send(c); $("chatInput").focus({ preventScroll: true }); });
      row.appendChild(b);
    });
  }

  function init() {
    if (!$("chatForm")) return;
    fillIndustrySelect();
    var had = loadCfg();
    var params = new URLSearchParams(location.search);
    var q = params.get("industry");
    if (q) {
      var alias = { local: LANG === "es" ? "tecnico" : "plumbing", hvac: LANG === "es" ? "tecnico" : "hvac", plumbing: LANG === "es" ? "tecnico" : "plumbing" };
      var key = alias[q] || q;
      var found = T.industries.filter(function (i) { return i.key === key; })[0];
      if (found) { cfg = { name: found.name, city: found.city, industry: found.key, hours: found.hours, services: found.services }; had = true; }
    }
    if (!had) { var f = T.industries[0]; cfg = { name: f.name, city: f.city, industry: f.key, hours: f.hours, services: f.services }; }
    if (!T.industries.some(function (i) { return i.key === cfg.industry; })) cfg.industry = T.industries[0].key;
    syncInputs();
    renderChips();
    resetConversation();

    ["cfgName", "cfgCity", "cfgHours", "cfgServices"].forEach(function (id) {
      $(id).addEventListener("input", function () { readInputs(); saveCfg(); refreshBizUI(); if (!messages.some(function (m) { return m.role === "user"; })) resetConversationSoft(); });
    });
    $("cfgIndustry").addEventListener("change", function () {
      var prev = ind();
      var keepName = cfg.name && cfg.name !== prev.name;
      readInputs();
      var ni = ind();
      if (!keepName) { cfg.name = ni.name; }
      if (!cfg.hours || cfg.hours === prev.hours) cfg.hours = ni.hours;
      if (!cfg.services || cfg.services === prev.services) cfg.services = ni.services;
      syncInputs(); saveCfg(); resetConversation();
    });

    $("chatForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = $("chatInput").value; $("chatInput").value = "";
      send(v);
    });
    ["resetChat", "resetChatTop"].forEach(function (id) { $(id).addEventListener("click", function () { resetConversation(); }); });
    $("copyTranscript").addEventListener("click", function () {
      copyText(buildTranscript()).then(function () { $("copyStatus").textContent = T.copied; }, function () { $("copyStatus").textContent = T.copyFail; });
    });
    $("downloadTranscript").addEventListener("click", function () {
      var blob = new Blob([buildTranscript()], { type: "text/plain;charset=utf-8" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "beaconreply-demo-" + LANG + ".txt"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      $("copyStatus").textContent = T.downloaded;
    });

    var toggle = $("setupToggle");
    toggle.addEventListener("click", function () {
      var body = $("setupBody");
      var hidden = body.classList.toggle("is-collapsed");
      toggle.setAttribute("aria-expanded", hidden ? "false" : "true");
      toggle.textContent = hidden ? T.show : T.hide;
    });
    if (window.matchMedia && window.matchMedia("(max-width: 760px)").matches) {
      // keep open on mobile too; user can collapse
    }
    var mb = $("mbDemo");
    if (mb) mb.addEventListener("click", function (e) { e.preventDefault(); $("chatInput").focus(); $("chatInput").scrollIntoView({ block: "center", behavior: "smooth" }); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
