/* BeaconReply — demo interactiva con chat de texto libre (simulación local con reglas, sin servidor). */
(function () {
  "use strict";

  var LANG = (document.body.getAttribute("data-lang") === "en") ? "en" : "es";

  var T = {
    es: {
      industries: [
        { key: "restaurant", label: "Restaurante", name: "Restaurante La Brasa", city: "Valledupar", hours: "Lun–Dom 11:30 a.m. – 10:30 p.m.", services: "Reservas de mesa, domicilios por WhatsApp, platos a la parrilla, eventos y cumpleaños", noun: "reserva", book: "reservar una mesa", slotNoun: "fecha y hora de la reserva", chips: ["Quiero reservar mesa para 4 hoy a las 8 pm", "¿Tienen domicilio y cuál es la carta?", "¿Hacen reservas para cumpleaños de 15 personas?", "¿Cuál es su horario y dónde quedan?", "Quiero pedir 2 hamburguesas y 2 limonadas a domicilio, pago por Bre-B"] },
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
      status: { none: "Sin conversación", new: "Nuevo", qualified: "Calificado", booked: "Agendado", urgent: "Urgente · avisado", human: "Pasar a persona", cancelled: "Cancelación solicitada", requested: "Reserva solicitada", order: "Pedido en curso", manager: "Evento · seguimiento del encargado" },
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
        { key: "restaurant", label: "Restaurant", name: "Oak & Ember Bistro", city: "Austin, TX", hours: "Daily 11:00 AM – 10:30 PM", services: "Table reservations, takeout & delivery orders, menu & dietary info, private group dining", noun: "reservation", book: "book a table", slotNoun: "reservation date & time", chips: ["Book a table for 4 tonight at 7:30 PM", "Do you offer takeout or delivery?", "Private table for 12 this Saturday", "What are your hours and where are you located?", "Order 2 classic burgers and 2 lemonades for delivery"] },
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
      status: { none: "No conversation yet", new: "New", qualified: "Qualified", booked: "Booked", urgent: "Urgent · flagged", human: "Hand off to person", cancelled: "Cancellation requested", requested: "Reservation requested", order: "Order in progress", manager: "Event · manager follow-up" },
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
    syncInputs(); saveCfg(); renderPresets(); resetConversation(); renderChips();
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
    lead = { name: "", need: "", urgency: "", slot: "", status: "none", offered: [], pending: "", cancelType: "", party: 0, day: "", time: "", kind: "", pay: "", addr: false, items: false };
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


  /* ---------- Restaurant vertical ---------- */
  function isRestaurant() { return cfg.industry === "restaurant"; }
  var RR = LANG === "es" ? {
    event: /\b(evento|eventos|grupo|grupos|grupo grande|privad\w*|catering|celebraci\w*|aniversario|despedida|empresarial|salon privado)\b/,
    delivery: /\b(domicilio|domicilios|pedido|pedidos|pedir|pid\w*|llevar|para llevar|enviar|envio|envios|delivery|rappi|recoger)\b/,
    menu: /\b(menu|carta|plato|platos|vegano|vegana|veganos|vegetarian\w*|sin gluten|gluten|bebidas|postre|postres|especial|especiales|especialidad|ingredientes|alergi\w*|parrilla)\b/,
    reserve: /\b(mesa|mesas|reserv\w*|personas|cumpleanos|cena|cenar|almuerzo|almorzar|desayuno|terraza)\b/,
    parking: /\b(parqueadero|parqueo|estacionamiento|parking|parquear|aparcar)\b/,
    pay: /\b(bre-?b|efectivo|tarjeta|transferencia|nequi|daviplata|pse|datafono)\b/,
    addr: /\b(calle|carrera|cra|cll|kra|kr|avenida|av|diagonal|transversal|barrio|conjunto|apartamento|apto|torre|casa|direccion|manzana)\b|\b\d+\s*#\s*\d+/
  } : {
    event: /\b(event|events|group|groups|private|catering|celebration|anniversary|birthday party|corporate)\b/,
    delivery: /\b(delivery|deliver|takeout|take-out|take out|pickup|pick up|pick-up|order|orders|to go|carryout)\b/,
    menu: /\b(menu|dish|dishes|specials|special|vegan|vegetarian|gluten|dietary|allerg\w*|drinks|dessert|ingredients)\b/,
    reserve: /\b(table|tables|reserv\w*|book\w*|party of|dinner|lunch|brunch|birthday)\b/,
    parking: /\b(parking|park|valet)\b/,
    pay: /\b(card|credit|debit|cash|apple pay|google pay|online)\b/,
    addr: /\b(street|st|avenue|ave|road|rd|drive|dr|lane|ln|blvd|boulevard|apartment|apt|unit|suite|address|zip)\b|\b\d{2,5}\s+[a-z]+\b/
  };
  var NUMW = LANG === "es"
    ? { dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, veinte: 20 }
    : { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20 };

  function partyOf(n) {
    var m = n.match(/\b(\d{1,3})\s*(?:personas|persona|comensales|invitados|people|persons|guests|pax|adultos|adults)\b/)
      || n.match(/\b(?:para|somos|seremos|serian|party of|table for|group of|for)\s+(\d{1,3})\b(?!\s*(?::|\.|a\.?\s?m|p\.?\s?m|am|pm|mil|pesos|dolares|usd|cop))/)
      || n.match(/\b(?:mesa|table)\s+(?:para|for)\s+(\d{1,3})\b/);
    if (m) return Number(m[1]);
    var words = Object.keys(NUMW).join("|");
    var w = n.match(new RegExp("\\b(" + words + ")\\s*(?:personas|people|persons|guests|invitados)\\b"))
      || n.match(new RegExp("\\b(?:para|somos|party of|table for|for)\\s+(" + words + ")\\b"));
    if (w) return NUMW[w[1]];
    if (/\b(pareja|dos personas|couple|two of us)\b/.test(n)) return 2;
    return 0;
  }
  function timeOf(raw) {
    var n = norm(raw);
    var m = n.match(/\b(?:a las|las|at|around|sobre las|hacia las)?\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?\s?m\.?|p\.?\s?m\.?)(?![a-z])/);
    var h, mm = "00", ap = "";
    if (m) { h = Number(m[1]); mm = m[2] || "00"; ap = /p/.test(m[3]) ? "pm" : "am"; }
    else {
      m = n.match(/\b(?:a las|las|at|around)\s+(\d{1,2})(?::(\d{2}))?\b/);
      if (!m) {
        if (/\b(mediodia|noon)\b/.test(n)) return LANG === "es" ? "12:00 m." : "12:00 PM";
        return "";
      }
      h = Number(m[1]); mm = m[2] || "00";
      ap = (h >= 1 && h <= 11) ? "pm" : "am";
      if (/\b(manana temprano|desayuno|breakfast|morning)\b/.test(n)) ap = "am";
    }
    if (h < 1 || h > 12) return "";
    if (LANG === "es") return h + ":" + mm + (ap === "pm" ? " p. m." : " a. m.");
    return h + ":" + mm + (ap === "pm" ? " PM" : " AM");
  }
  function peopleWord(k) { return LANG === "es" ? k + (k === 1 ? " persona" : " personas") : "party of " + k; }
  function whenText() {
    var d = lead.day, t = lead.time;
    if (LANG === "es") return [d, t ? "a las " + t : ""].filter(Boolean).join(" ");
    return [d, t ? "at " + t : ""].filter(Boolean).join(" ");
  }
  function captureWhen(n, raw) {
    var d = dayHint(n); if (d) lead.day = d;
    if (!d && /\b(tonight|esta noche|noche)\b/.test(n) && !lead.day) lead.day = LANG === "es" ? "hoy" : "tonight";
    var t = timeOf(raw); if (t) lead.time = t;
    var p = partyOf(n); if (p) lead.party = p;
  }
  function hh() { var h = hello(); return h ? ", " + h.trim().replace(/,$/, "") : ""; }
  function typeLabel(kind) {
    var es = LANG === "es";
    return kind === "reserva" ? (es ? "Tipo: Reserva de mesa" : "Type: Table reservation")
      : kind === "pedido" ? (es ? "Tipo: Pedido / Domicilio" : "Type: Order / Takeout & delivery")
      : (es ? "Tipo: Evento / Grupo" : "Type: Event / Large group");
  }
  function refreshRestaurantNeed() {
    var parts = [typeLabel(lead.kind)];
    if (lead.party) parts.push(peopleWord(lead.party));
    var w = whenText(); if (w) parts.push(w);
    if (lead.kind === "pedido") {
      if (lead.items) parts.push(LANG === "es" ? "pedido anotado" : "items noted");
      if (lead.addr) parts.push(LANG === "es" ? "dirección recibida" : "address received");
      if (lead.pay) parts.push((LANG === "es" ? "pago: " : "payment: ") + lead.pay);
    }
    lead.need = parts.join(" · ");
  }
  function payOf(n) { var m = n.match(RR.pay); if (!m) return ""; var p = m[1]; if (/bre/.test(p)) return "Bre-B"; return p; }

  function restaurantMissing() {
    var es = LANG === "es", miss = [];
    if (!lead.party) miss.push(es ? "cuántas personas" : "how many people");
    if (!lead.day) miss.push(es ? "qué día" : "which day");
    if (!lead.time) miss.push(es ? "a qué hora" : "what time");
    return miss;
  }
  function joinList(a) {
    if (a.length <= 1) return a.join("");
    return a.slice(0, -1).join(", ") + (LANG === "es" ? " y " : " and ") + a[a.length - 1];
  }

  function reservationStep(raw, n, first) {
    var es = LANG === "es";
    lead.kind = "reserva";
    captureWhen(n, raw);
    refreshRestaurantNeed();
    if (!lead.urgency) lead.urgency = "low";
    var miss = restaurantMissing();
    if (miss.length) {
      lead.status = "requested";
      lead.pending = "rest_res";
      var known = [lead.party ? peopleWord(lead.party) : "", whenText()].filter(Boolean).join(", ");
      return es
        ? (first ? "¡Con gusto" + hh() + "! Le ayudo a reservar mesa en " + biz() + ". " : "Gracias" + hh() + ". ") + (known ? "Llevo anotado: " + known + ". " : "") + "¿Me indica " + joinList(miss) + (miss.length === 1 && !lead.party ? " sería la mesa" : "") + "?"
        : (first ? "Happy to help" + hh() + "! I can set up a table at " + biz() + ". " : "Thanks" + hh() + ". ") + (known ? "So far I have: " + known + ". " : "") + "Could you tell me " + joinList(miss) + "?";
    }
    var summary = peopleWord(lead.party) + " " + whenText();
    lead.slot = summary;
    if (!lead.name) {
      lead.status = "requested";
      lead.pending = "rest_res_name";
      return es
        ? "¡Perfecto! Tengo disponibilidad para " + summary + " en " + biz() + ". ¿A nombre de quién dejo la reserva?"
        : "Perfect! I have availability for a " + summary + " at " + biz() + ". What name should I put the reservation under?";
    }
    lead.status = "booked";
    lead.pending = "";
    return es
      ? "¡Listo, " + lead.name + "! Dejé solicitada su reserva de mesa para " + summary + " en " + biz() + ". El equipo la confirmará por este medio. ¿Desea agregar alguna nota (cumpleaños, silla para bebé, alergias)?"
      : "All set, " + lead.name + "! I've requested your table for a " + summary + " at " + biz() + ". The team will confirm it here. Anything to add (birthday, high chair, allergies)?";
  }

  function orderStep(raw, n, first) {
    var es = LANG === "es";
    lead.kind = "pedido";
    if (!lead.urgency) lead.urgency = "low";
    var pickup = /\b(llevar|recoger|pickup|pick up|pick-up|to go)\b/.test(n);
    if (pickup) lead.pickup = true;
    var question = /\?|¿|\b(tienen|hacen|manejan|ofrecen|do you|can i|is there)\b/.test(n);
    var pm = payOf(n); if (pm) lead.pay = pm;
    if (RR.addr.test(n) && !first) lead.addr = true;
    if (RR.addr.test(n) && first && /\d/.test(n)) lead.addr = true;
    if (!first && !pm && !RR.addr.test(n) && !question) lead.items = true;
    if (first && !question && /\b(quiero|quisiera|me gustaria|deme|i want|i'd like|i would like)\b/.test(n) && n.split(/\s+/).length > 4) lead.items = true;
    if (first && RR.menu.test(n) && question) { /* menu + delivery question */ }
    refreshRestaurantNeed();
    var sv = services();
    if (first && question) {
      lead.status = lead.status === "new" ? "qualified" : lead.status;
      lead.pending = "rest_order";
      var menuPart = RR.menu.test(n)
        ? (es ? (sv ? " En " + biz() + " ofrecemos: " + sv + "." : "") + " La carta completa con precios se la comparte el equipo por aquí." : (sv ? " At " + biz() + " we offer: " + sv + "." : "") + " The team can share the full menu with prices right here.")
        : "";
      return es
        ? "¡Sí" + hh() + "! " + biz() + " recibe pedidos para domicilio y para recoger." + menuPart + " ¿Qué desea pedir? Si es domicilio, indíqueme también la dirección de entrega."
        : "Yes" + hh() + "! " + biz() + " takes takeout and delivery orders." + menuPart + " What would you like to order? If it's for delivery, please include the delivery address.";
    }
    var miss = [];
    if (!lead.items) miss.push(es ? "qué desea pedir" : "what you'd like to order");
    if (!lead.addr && !lead.pickup) miss.push(es ? "la dirección de entrega (o si prefiere recoger)" : "the delivery address (or if you'd like pickup)");
    if (!lead.pay) miss.push(es ? "cómo desea pagar (Bre-B, efectivo o tarjeta)" : "how you'd like to pay (card or cash at pickup)");
    if (miss.length) {
      lead.status = "order";
      lead.pending = "rest_order";
      return es
        ? (first ? "¡Con gusto" + hh() + "! Tomo su pedido para " + biz() + ". " : "Anotado" + hh() + ". ") + "¿Me indica " + joinList(miss) + "?"
        : (first ? "Happy to help" + hh() + "! I'll take your order for " + biz() + ". " : "Got it" + hh() + ". ") + "Could you tell me " + joinList(miss) + "?";
    }
    lead.status = "booked";
    lead.pending = "rest_order_confirm";
    lead.slot = lead.pickup ? (es ? "Para recoger en el restaurante" : "Pickup at the restaurant") : (es ? "Domicilio a la dirección indicada" : "Delivery to the address provided");
    refreshRestaurantNeed();
    return es
      ? "¡Gracias" + hh() + "! Su pedido quedó registrado para " + biz() + " (" + (lead.pickup ? "para recoger" : "domicilio") + ", pago con " + lead.pay + "). El equipo le confirma el valor total y el tiempo estimado por este medio." + (lead.name ? "" : " ¿A nombre de quién lo dejo?")
      : "Thank you" + hh() + "! Your order is logged with " + biz() + " (" + (lead.pickup ? "pickup" : "delivery") + ", paying by " + lead.pay + "). The team will confirm the total and estimated time here." + (lead.name ? "" : " What name should I put it under?");
  }

  function eventStep(raw, n, first) {
    var es = LANG === "es";
    lead.kind = "evento";
    captureWhen(n, raw);
    refreshRestaurantNeed();
    lead.status = "manager";
    if (!lead.urgency) lead.urgency = "low";
    var miss = [];
    if (!lead.party) miss.push(es ? "cuántas personas serían" : "how many guests");
    if (!lead.day) miss.push(es ? "qué fecha tienen en mente" : "which date you have in mind");
    if (miss.length && first) {
      lead.pending = "rest_event";
      return es
        ? "¡Claro" + hh() + "! En " + biz() + " organizamos eventos, cumpleaños y grupos." + (lead.party ? " Anoté " + peopleWord(lead.party) + "." : "") + " ¿Me indica " + joinList(miss) + "? Así el encargado le prepara una propuesta."
        : "Of course" + hh() + "! " + biz() + " hosts events, birthdays and group dining." + (lead.party ? " Noted: " + peopleWord(lead.party) + "." : "") + " Could you tell me " + joinList(miss) + "? That way the manager can prepare a proposal.";
    }
    if (miss.length && !first && lead.pending === "rest_event") {
      return es ? "Gracias. ¿Me indica " + joinList(miss) + "?" : "Thanks. Could you tell me " + joinList(miss) + "?";
    }
    lead.pending = lead.name ? "" : "rest_event_name";
    lead.slot = [lead.party ? peopleWord(lead.party) : "", whenText()].filter(Boolean).join(" · ") || "—";
    return es
      ? "¡Excelente! Dejé registrada su solicitud de evento en " + biz() + (lead.party ? " para " + peopleWord(lead.party) : "") + (whenText() ? ", " + whenText() : "") + ". El encargado le hará seguimiento por este medio con disponibilidad y opciones." + (lead.name ? "" : " ¿A nombre de quién la registro y a qué número le contactamos?")
      : "Great! I've logged your event request at " + biz() + (lead.party ? " for a " + peopleWord(lead.party) : "") + (whenText() ? ", " + whenText() : "") + ". The manager will follow up here with availability and options." + (lead.name ? "" : " What name should I put it under, and what's the best number to reach you?");
  }

  function menuReply(n) {
    var es = LANG === "es", sv = services();
    markQualified();
    if (!lead.kind) lead.need = (es ? "Consulta de menú / carta" : "Menu inquiry") + ": " + shortNeed(lead.lastRaw || "");
    var diet = /\b(vegano|vegana|veganos|vegetarian\w*|gluten|alergi\w*|vegan|dietary|allerg\w*)\b/.test(n);
    if (es) {
      return (sv ? "En " + biz() + " ofrecemos: " + sv + ". " : "Con gusto le comparto la carta de " + biz() + ". ") +
        (diet ? "Si tiene alguna restricción alimentaria, dígamela y el equipo le confirma las opciones adecuadas. " : "Si desea, el equipo le envía la carta completa con precios por aquí. ") +
        "¿Quiere reservar una mesa o hacer un pedido a domicilio?";
    }
    return (sv ? "At " + biz() + " we offer: " + sv + ". " : "Happy to share the menu at " + biz() + ". ") +
      (diet ? "If you have any dietary restrictions, let me know and the team will confirm suitable options. " : "The team can send the full menu with prices right here. ") +
      "Would you like to reserve a table or place a takeout order?";
  }

  function restaurantRespond(raw, n) {
    var es = LANG === "es";
    lead.lastRaw = raw;
    var p = lead.pending || "";
    var gotItems = ingestOrder(raw, n);
    if (gotItems || (p === "rest_receipt" && order.active && !RX.greet.test(n) && !RR.reserve.test(n) && !RX.hours.test(n) && !RX.location.test(n) && !RR.menu.test(n))) {
      var rr = receiptOrderReply();
      renderOrder();
      return rr;
    }

    // Follow-ups
    if (p === "rest_res" || p === "rest_res_name") {
      if (p === "rest_res_name" && !lead.name) {
        var guess = raw.trim().replace(/^(a nombre de|mi nombre es|soy|es|under|name is|it's|it is|for)\s+/i, "").replace(/[.,!]/g, "");
        if (/^[A-Za-zÁÉÍÓÚÑáéíóúñ ]{2,40}$/.test(guess) && guess.split(/\s+/).length <= 3) lead.name = cap(guess);
      }
      if (p === "rest_res_name" && lead.name) {
        captureWhen(n, raw);
        lead.status = "booked"; lead.pending = "";
        refreshRestaurantNeed();
        return es
          ? "¡Listo, " + lead.name + "! Dejé solicitada su reserva de mesa para " + peopleWord(lead.party) + " " + whenText() + " en " + biz() + ". El equipo la confirmará por este medio. ¿Desea agregar alguna nota?"
          : "All set, " + lead.name + "! I've requested your table for a " + peopleWord(lead.party) + " " + whenText() + " at " + biz() + ". The team will confirm it here. Anything you'd like to add?";
      }
      return reservationStep(raw, n, false);
    }
    if (p === "rest_order") return orderStep(raw, n, false);
    if (p === "rest_order_confirm") {
      lead.pending = "";
      if (!lead.name) {
        var g2 = raw.trim().replace(/^(a nombre de|mi nombre es|soy|es|under|name is|it's|it is)\s+/i, "").replace(/[.,!]/g, "");
        if (/^[A-Za-zÁÉÍÓÚÑáéíóúñ ]{2,40}$/.test(g2) && g2.split(/\s+/).length <= 3 && !/\d/.test(g2)) lead.name = cap(g2);
      }
      return es
        ? "Gracias" + hh() + ". Su pedido está en manos del equipo de " + biz() + ", que le confirmará por este medio. ¿Algo más?"
        : "Thanks" + hh() + ". Your order is with the " + biz() + " team, who will confirm it here. Anything else?";
    }
    if (p === "rest_event") return eventStep(raw, n, false);
    if (p === "rest_event_name") {
      lead.pending = "";
      if (!lead.name) {
        var g3 = raw.trim().replace(/^(a nombre de|mi nombre es|soy|es|under|name is|it's|it is)\s+/i, "").split(/[,.]/)[0];
        if (/^[A-Za-zÁÉÍÓÚÑáéíóúñ ]{2,40}$/.test(g3)) lead.name = cap(g3.trim());
      }
      return es
        ? "Gracias" + hh() + ". El encargado de " + biz() + " le contactará por este medio para confirmar los detalles del evento."
        : "Thank you" + hh() + ". The manager at " + biz() + " will contact you here to confirm the event details.";
    }

    // Hours / location / parking
    if (RX.location.test(n) || RX.hours.test(n) || RR.parking.test(n)) {
      var parts = [];
      if (RX.hours.test(n) || (!RX.location.test(n) && !RR.parking.test(n))) parts.push(es ? "nuestro horario es: " + hours() : "our hours are: " + hours());
      if (RX.location.test(n)) parts.push(es ? biz() + " está en " + city() + "; el equipo le comparte la dirección exacta y cómo llegar" : biz() + " is in " + city() + "; the team can share the exact address and directions");
      if (RR.parking.test(n)) parts.push(es ? "sobre parqueadero, el equipo le confirma las opciones disponibles cerca" : "for parking, the team can confirm the options available nearby");
      return cap(parts.join(es ? ". Además, " : ". Also, ")) + (es ? ". ¿Desea reservar una mesa o hacer un pedido?" : ". Would you like to reserve a table or place an order?");
    }

    var ev = RR.event.test(n) || (/\b(?:cumpleanos|birthday)\b/.test(n) && partyOf(n) >= 8) || (partyOf(n) >= 10 && !RR.delivery.test(n));
    if (ev) return eventStep(raw, n, true);
    if (RR.delivery.test(n)) return orderStep(raw, n, true);
    if (RR.menu.test(n) || RX.price.test(n)) return menuReply(n);
    if (RR.reserve.test(n) || dayHint(n) || timeOf(raw) || RX.book.test(n)) return reservationStep(raw, n, true);
    if (RX.thanks.test(n)) return es ? "¡Con gusto! En " + biz() + " estamos para atenderle. ¿Desea reservar una mesa o hacer un pedido?" : "You're welcome! The team at " + biz() + " is happy to help. Would you like to reserve a table or place an order?";
    if (RX.bye.test(n)) return es ? "¡Hasta luego! Gracias por escribir a " + biz() + "." : "Goodbye! Thanks for contacting " + biz() + ".";
    if (RX.greet.test(n)) return es
      ? "¡Hola" + hh() + "! Le damos la bienvenida a " + biz() + " en " + city() + ". Puedo ayudarle con reservas de mesa, domicilios, la carta, eventos y horarios. ¿Qué necesita?"
      : "Hi" + hh() + "! Welcome to " + biz() + " in " + city() + ". I can help with table reservations, takeout and delivery, the menu, events and hours. What do you need?";
    // Unknown: offer the restaurant options
    markQualified();
    if (!lead.need) lead.need = shortNeed(raw);
    return es
      ? "Gracias por escribir a " + biz() + hh() + ". Anoté: “" + shortNeed(raw) + "”. ¿Desea reservar una mesa, hacer un pedido a domicilio o consultar la carta? Si prefiere hablar con una persona, dígamelo."
      : "Thanks for contacting " + biz() + hh() + ". I noted: “" + shortNeed(raw) + "”. Would you like to reserve a table, place a takeout order or check the menu? If you'd rather talk to a person, just say so.";
  }


  /* ---------- Restaurant: menu, order intake & simple receipt ---------- */
  var MENU_DEFAULT = LANG === "es" ? [
    { name: "Hamburguesa clásica", price: 24000, alias: /\bhamburguesas?\b|\bburgers?\b/ },
    { name: "Churrasco 300g", price: 38000, alias: /\bchurrascos?\b/ },
    { name: "Pechuga a la plancha", price: 28000, alias: /\bpechugas?\b/ },
    { name: "Limonada natural", price: 8000, alias: /\blimonadas?\b/ }
  ] : [
    { name: "Classic Burger", price: 14, alias: /\b(?:classic )?burgers?\b|\bhamburgers?\b/ },
    { name: "Ribeye Steak", price: 28, alias: /\bribeyes?\b|\brib eye\b|\bsteaks?\b/ },
    { name: "Grilled Chicken", price: 19, alias: /\b(?:grilled )?chicken\b/ },
    { name: "Fresh Lemonade", price: 4, alias: /\blemonades?\b/ }
  ];
  var DELIVERY_DEFAULT = LANG === "es" ? 6000 : 5;
  var menu = MENU_DEFAULT.map(function (m) { return { name: m.name, price: m.price, alias: m.alias }; });
  var order = { num: 1042, qty: [0, 0, 0, 0], fee: DELIVERY_DEFAULT, mode: "", address: "", pay: "", customer: "", active: false, when: null };
  var QWORDS = LANG === "es"
    ? { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 }
    : { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

  function moneyR(v) {
    v = Math.round((Number(v) || 0) * 100) / 100;
    if (LANG === "es") return "$" + Math.round(v).toLocaleString("es-CO") + " COP";
    return "$" + v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }
  function parsePrice(s) {
    s = String(s || "").replace(/[^\d.,]/g, "");
    if (LANG === "es") s = s.replace(/\./g, "").replace(",", ".");
    else s = s.replace(/,/g, "");
    var v = Number(s); return Number.isFinite(v) && v >= 0 ? v : 0;
  }
  function qtyBefore(n, idx) {
    var before = n.slice(Math.max(0, idx - 22), idx);
    var m = before.match(/(\d{1,2})\s*(?:x\s*)?$/);
    if (m) return Math.max(1, Math.min(50, Number(m[1])));
    m = before.match(/\b([a-z]+)\s+(?:x\s*)?$/);
    if (m && QWORDS[m[1]]) return QWORDS[m[1]];
    return 1;
  }
  function detectMenuItems(n) {
    var found = [];
    menu.forEach(function (m, i) {
      var rx = m.alias;
      if (!rx) {
        var base = norm(m.name).split(/\s+/)[0].replace(/[^a-z]/g, "");
        if (base.length < 3) return;
        rx = new RegExp("\\b" + base + "s?\\b");
      }
      var mm = rx.exec(n);
      if (mm) found.push({ i: i, qty: qtyBefore(n, mm.index) });
    });
    return found;
  }
  function extractAddress(raw) {
    var m = raw.match(/\b((?:calle|carrera|cra\.?|cll\.?|kr\.?|kra\.?|avenida|av\.?|diagonal|transversal|transv\.?|dg\.?)\s*[^,.;]*?(?:\s*(?:#|no\.?|n°)\s*[\d\w\s-]+)?(?:\s*,\s*(?:apto|apartamento|torre|casa|barrio|interior|int)\.?\s*[\w\d-]+)?)(?=\s*(?:,|\.| pago| y pago| con pago|$))/i);
    if (m && /\d/.test(m[1])) return m[1].trim();
    if (LANG !== "es") {
      var e = raw.match(/\b(?:to|at|deliver to|address:?)\s+(\d{1,6}\s+[A-Za-z0-9 .'-]+?(?:street|st|avenue|ave|road|rd|drive|dr|lane|ln|blvd|boulevard|way|court|ct)\b\.?(?:\s*,?\s*(?:apt|unit|suite|#)\s*[\w-]+)?)/i);
      if (e) return e[1].trim();
    }
    return "";
  }
  function payLabel(n) {
    var m = n.match(RR.pay); if (!m) return "";
    var p = m[1];
    if (/bre/.test(p)) return "Bre-B";
    if (/efectivo|cash/.test(p)) return LANG === "es" ? "Efectivo" : "Cash";
    if (/transfer|nequi|daviplata|pse/.test(p)) return LANG === "es" ? "Transferencia" : "Transfer";
    if (/tarjeta|card|datafono|apple|google|debit|credit|online/.test(p)) return LANG === "es" ? "Tarjeta" : "Card";
    return cap(p);
  }
  function orderHasItems() { return order.qty.some(function (q) { return q > 0; }); }
  function orderSubtotal() { return order.qty.reduce(function (s, q, i) { return s + q * (menu[i] ? menu[i].price : 0); }, 0); }
  function orderTotal() { return orderSubtotal() + (order.mode === "delivery" ? order.fee : 0); }
  function orderLines() { return order.qty.map(function (q, i) { return { q: q, m: menu[i] }; }).filter(function (x) { return x.q > 0 && x.m; }); }

  // Called for every customer message while the restaurant preset is active.
  function ingestOrder(raw, n) {
    var items = detectMenuItems(n);
    var addr = extractAddress(raw);
    var pay = payLabel(n);
    var wantsDelivery = /\b(domicilio|domicilios|delivery|deliver|enviar|envio|a la casa)\b/.test(n) || !!addr;
    var wantsPickup = /\b(recoger|para llevar|pickup|pick up|pick-up|to go|carryout)\b/.test(n);
    if (!items.length && !(order.active && (addr || pay || wantsPickup))) return false;
    if (!order.active) { order.active = true; order.when = new Date(); }
    items.forEach(function (it) { order.qty[it.i] = it.qty; });
    if (addr) { order.address = addr; order.mode = "delivery"; }
    else if (wantsPickup && !wantsDelivery) order.mode = "pickup";
    else if (wantsDelivery) order.mode = "delivery";
    if (pay) order.pay = pay;
    return items.length > 0;
  }
  function receiptMissing() {
    var es = LANG === "es", miss = [];
    if (!orderHasItems()) miss.push(es ? "qué desea pedir" : "what you'd like to order");
    if (!order.mode) miss.push(es ? "si es a domicilio o para recoger" : "whether it's for delivery or pickup");
    if (order.mode === "delivery" && !order.address) miss.push(es ? "la dirección de entrega" : "the delivery address");
    if (!order.pay) miss.push(es ? "cómo desea pagar (Bre-B, efectivo, transferencia o tarjeta)" : "how you'd like to pay (card or cash)");
    return miss;
  }
  function orderSummaryShort() {
    return orderLines().map(function (x) { return x.q + " × " + x.m.name; }).join(", ");
  }
  function receiptOrderReply() {
    var es = LANG === "es";
    lead.kind = "pedido";
    if (!lead.urgency) lead.urgency = "low";
    var miss = receiptMissing();
    var lines = orderSummaryShort();
    var modeTxt = order.mode === "delivery" ? (es ? "domicilio" + (order.address ? " a " + order.address : "") : "delivery" + (order.address ? " to " + order.address : "")) : order.mode === "pickup" ? (es ? "para recoger" : "pickup") : "";
    lead.need = typeLabel("pedido") + (lines ? " · " + lines : "") + (modeTxt ? " · " + modeTxt : "") + (order.pay ? (es ? " · pago: " : " · payment: ") + order.pay : "");
    lead.slot = modeTxt ? cap(modeTxt) : "—";
    if (miss.length) {
      lead.status = "order"; lead.pending = "rest_receipt";
      return es
        ? "¡Con gusto" + hh() + "! " + (lines ? "Anoté: " + lines + " (" + moneyR(orderSubtotal()) + "). " : "Tomo su pedido para " + biz() + ". ") + "¿Me indica " + joinList(miss) + "?"
        : "Happy to help" + hh() + "! " + (lines ? "Noted: " + lines + " (" + moneyR(orderSubtotal()) + "). " : "I'll take your order for " + biz() + ". ") + "Could you tell me " + joinList(miss) + "?";
    }
    lead.status = "booked"; lead.pending = "rest_order_confirm";
    var total = moneyR(orderTotal());
    return es
      ? "¡Listo" + hh() + "! Su pedido #" + "BR-" + order.num + " quedó registrado: " + lines + (order.mode === "delivery" ? ", domicilio " + moneyR(order.fee) : ", para recoger") + ". Total: " + total + ", pago con " + order.pay + ". Generé el comprobante del pedido; el equipo de " + biz() + " lo confirma por este medio."
      : "All set" + hh() + "! Your order #BR-" + order.num + " is logged: " + lines + (order.mode === "delivery" ? ", delivery " + moneyR(order.fee) : ", pickup") + ". Total: " + total + ", paying by " + order.pay + ". I've generated the order receipt; the " + biz() + " team will confirm it here.";
  }

  function receiptDate() {
    var d = order.when || new Date();
    try { return d.toLocaleString(LANG === "es" ? "es-CO" : "en-US", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return d.toLocaleString(); }
  }
  function receiptText(forWhatsApp) {
    var es = LANG === "es";
    var b = forWhatsApp ? "*" : "";
    var L = [];
    L.push(b + (es ? "🧾 COMPROBANTE / CUENTA DE COBRO SIMPLE" : "🧾 ORDER RECEIPT / BILL SUMMARY") + b);
    L.push((es ? "Pedido #" : "Order #") + "BR-" + order.num + " · " + receiptDate());
    L.push(biz() + " · " + city());
    L.push((es ? "Cliente: " : "Customer: ") + (order.customer || lead.name || "—"));
    L.push((es ? "Entrega: " : "Fulfillment: ") + (order.mode === "delivery" ? (es ? "Domicilio" : "Delivery") + (order.address ? " · " + order.address : "") : order.mode === "pickup" ? (es ? "Para recoger en el restaurante" : "Pickup at the restaurant") : "—"));
    L.push("");
    orderLines().forEach(function (x) { L.push(x.q + " × " + x.m.name + " = " + moneyR(x.q * x.m.price)); });
    if (!orderHasItems()) L.push(es ? "(sin productos todavía)" : "(no items yet)");
    L.push((es ? "Subtotal: " : "Subtotal: ") + moneyR(orderSubtotal()));
    if (order.mode === "delivery") L.push((es ? "Domicilio: " : "Delivery: ") + moneyR(order.fee));
    L.push(b + "TOTAL: " + moneyR(orderTotal()) + b);
    L.push((es ? "Pago: " : "Payment: ") + (order.pay || "—"));
    L.push("");
    L.push(es ? "Comprobante interno / cuenta de cobro simple (no reemplaza facturación electrónica DIAN)." : "Simple order receipt / bill summary.");
    return L.join("\n");
  }

  function buildOrderPanel() {
    var es = LANG === "es";
    var aside = document.querySelector(".lead-panel");
    if (!aside || $("orderPanel")) return;
    var sec = document.createElement("section");
    sec.className = "order-panel"; sec.id = "orderPanel"; sec.hidden = true;
    sec.setAttribute("aria-labelledby", "orderTitle");
    var pays = es ? ["", "Bre-B", "Efectivo", "Transferencia", "Tarjeta"] : ["", "Card", "Cash", "Transfer"];
    sec.innerHTML =
      '<div class="order-head"><h2 id="orderTitle">🧾 ' + (es ? "Comprobante / Facturación simple" : "Order &amp; Simple Receipt") + '</h2></div>' +
      '<p class="muted-sm">' + (es ? "Escriba el pedido en el chat o ajuste productos y cantidades aquí. El comprobante se arma solo." : "Type the order in the chat or adjust items and quantities here. The receipt builds itself.") + '</p>' +
      '<div class="menu-edit" id="menuEdit"></div>' +
      '<div class="order-fields">' +
        '<div class="field"><label for="ordMode">' + (es ? "Entrega" : "Fulfillment") + '</label><select id="ordMode"><option value="">' + (es ? "Por confirmar" : "To confirm") + '</option><option value="delivery">' + (es ? "Domicilio" : "Delivery") + '</option><option value="pickup">' + (es ? "Para recoger" : "Pickup") + '</option></select></div>' +
        '<div class="field"><label for="ordFee">' + (es ? "Valor domicilio" : "Delivery fee") + '</label><input type="text" id="ordFee" inputmode="decimal"></div>' +
        '<div class="field full"><label for="ordAddr">' + (es ? "Dirección de entrega" : "Delivery address") + '</label><input type="text" id="ordAddr" maxlength="120"></div>' +
        '<div class="field"><label for="ordCustomer">' + (es ? "Cliente" : "Customer") + '</label><input type="text" id="ordCustomer" maxlength="60"></div>' +
        '<div class="field"><label for="ordPay">' + (es ? "Medio de pago" : "Payment method") + '</label><select id="ordPay">' + pays.map(function (p) { return '<option value="' + p + '">' + (p || "—") + '</option>'; }).join("") + '</select></div>' +
      '</div>' +
      '<div class="receipt" id="receiptCard"><div id="receiptPrint">' +
        '<div class="rc-title" id="rcTitle"></div>' +
        '<div class="rc-meta" id="rcMeta"></div>' +
        '<div class="rc-biz" id="rcBiz"></div>' +
        '<div class="rc-cust" id="rcCust"></div>' +
        '<table class="rc-table"><tbody id="rcLines"></tbody></table>' +
        '<div class="rc-pay" id="rcPay"></div>' +
        '<p class="rc-note" id="rcNote"></p>' +
      '</div></div>' +
      '<div class="receipt-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" id="rcCopy">📲 ' + (es ? "Copiar para WhatsApp" : "Copy for WhatsApp") + '</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="rcDownload">⬇ ' + (es ? "Descargar (.txt)" : "Download (.txt)") + '</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="rcPrint">🖨 ' + (es ? "Imprimir / PDF" : "Print / PDF") + '</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="rcClear">↺ ' + (es ? "Nuevo pedido" : "New order") + '</button>' +
        '<p class="copy-status" id="rcStatus" role="status" aria-live="polite"></p>' +
      '</div>';
    var card = $("leadCard");
    aside.insertBefore(sec, card ? card.nextSibling : aside.firstChild);

    $("ordMode").addEventListener("change", function () { order.mode = this.value; order.active = true; renderOrder(true); });
    $("ordFee").addEventListener("input", function () { order.fee = parsePrice(this.value); renderReceipt(); });
    $("ordAddr").addEventListener("input", function () { order.address = this.value; if (this.value.trim() && !order.mode) { order.mode = "delivery"; $("ordMode").value = "delivery"; } renderReceipt(); });
    $("ordCustomer").addEventListener("input", function () { order.customer = this.value; renderReceipt(); });
    $("ordPay").addEventListener("change", function () { order.pay = this.value; renderReceipt(); });
    $("rcCopy").addEventListener("click", function () {
      copyText(receiptText(true)).then(function () { $("rcStatus").textContent = es ? "✅ Comprobante copiado. Péguelo en WhatsApp." : "✅ Receipt copied. Paste it into WhatsApp."; }, function () { $("rcStatus").textContent = T.copyFail; });
    });
    $("rcDownload").addEventListener("click", function () {
      var blob = new Blob([receiptText(false)], { type: "text/plain;charset=utf-8" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "beaconreply-" + (es ? "comprobante" : "receipt") + "-BR-" + order.num + ".txt"; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      $("rcStatus").textContent = T.downloaded;
    });
    $("rcPrint").addEventListener("click", function () {
      document.body.classList.add("print-receipt");
      var done = function () { document.body.classList.remove("print-receipt"); window.removeEventListener("afterprint", done); };
      window.addEventListener("afterprint", done);
      window.print();
      setTimeout(done, 1500);
    });
    $("rcClear").addEventListener("click", function () { resetOrder(); renderOrder(true); $("rcStatus").textContent = ""; });
  }
  function resetOrder() {
    order.qty = menu.map(function () { return 0; });
    order.mode = ""; order.address = ""; order.pay = ""; order.customer = ""; order.active = false; order.when = null;
    order.num += 1;
  }
  function renderMenuEdit() {
    var box = $("menuEdit"); if (!box) return;
    var es = LANG === "es";
    box.innerHTML = '<div class="menu-row menu-row-head"><span>' + (es ? "Producto (editable)" : "Item (editable)") + '</span><span>' + (es ? "Precio" : "Price") + '</span><span>' + (es ? "Cant." : "Qty") + '</span></div>';
    menu.forEach(function (m, i) {
      var row = document.createElement("div"); row.className = "menu-row";
      row.innerHTML = '<input type="text" maxlength="40" aria-label="' + (es ? "Nombre del producto" : "Item name") + '" value="' + esc(m.name) + '">' +
        '<input type="text" inputmode="decimal" aria-label="' + (es ? "Precio" : "Price") + '" value="' + esc(moneyR(m.price)) + '">' +
        '<span class="qty-ctl"><button type="button" aria-label="−">−</button><output>' + order.qty[i] + '</output><button type="button" aria-label="+">+</button></span>';
      var ins = row.querySelectorAll("input");
      ins[0].addEventListener("input", function () { m.name = this.value; m.alias = null; renderReceipt(); });
      ins[1].addEventListener("change", function () { m.price = parsePrice(this.value); this.value = moneyR(m.price); renderReceipt(); });
      var btns = row.querySelectorAll(".qty-ctl button");
      btns[0].addEventListener("click", function () { order.qty[i] = Math.max(0, order.qty[i] - 1); if (orderHasItems() && !order.active) { order.active = true; order.when = new Date(); } renderOrder(); });
      btns[1].addEventListener("click", function () { order.qty[i] = Math.min(50, order.qty[i] + 1); if (!order.active) { order.active = true; order.when = new Date(); } renderOrder(); });
      box.appendChild(row);
    });
  }
  function renderReceipt() {
    if (!$("receiptCard")) return;
    var es = LANG === "es";
    $("rcTitle").textContent = es ? "🧾 Comprobante / cuenta de cobro simple" : "🧾 Order receipt / bill summary";
    $("rcMeta").textContent = (es ? "Pedido #" : "Order #") + "BR-" + order.num + " · " + receiptDate();
    $("rcBiz").textContent = biz() + " · " + city();
    $("rcCust").textContent = (es ? "Cliente: " : "Customer: ") + (order.customer || lead.name || "—") + " · " + (es ? "Entrega: " : "Fulfillment: ") +
      (order.mode === "delivery" ? (es ? "Domicilio" : "Delivery") + (order.address ? " · " + order.address : "") : order.mode === "pickup" ? (es ? "Para recoger" : "Pickup") : "—");
    var tb = $("rcLines"); tb.innerHTML = "";
    function tr(a, b, cls) { var r = document.createElement("tr"); if (cls) r.className = cls; r.innerHTML = "<td>" + esc(a) + "</td><td>" + esc(b) + "</td>"; tb.appendChild(r); }
    orderLines().forEach(function (x) { tr(x.q + " × " + x.m.name, moneyR(x.q * x.m.price)); });
    if (!orderHasItems()) tr(es ? "(sin productos todavía)" : "(no items yet)", "—", "rc-empty");
    tr("Subtotal", moneyR(orderSubtotal()));
    if (order.mode === "delivery") tr(es ? "Domicilio" : "Delivery", moneyR(order.fee));
    tr("Total", moneyR(orderTotal()), "rc-total");
    $("rcPay").textContent = (es ? "Pago: " : "Payment: ") + (order.pay || "—");
    $("rcNote").textContent = es ? "Comprobante interno / cuenta de cobro simple (no reemplaza facturación electrónica DIAN)." : "Simple order receipt / bill summary.";
  }
  function renderOrder(rebuildMenu) {
    var p = $("orderPanel"); if (!p) return;
    p.hidden = !isRestaurant();
    if (p.hidden) return;
    if (rebuildMenu || !$("menuEdit").children.length) renderMenuEdit();
    else {
      var outs = $("menuEdit").querySelectorAll(".qty-ctl output");
      order.qty.forEach(function (q, i) { if (outs[i]) outs[i].textContent = q; });
    }
    if (document.activeElement !== $("ordFee")) $("ordFee").value = moneyR(order.fee);
    $("ordMode").value = order.mode;
    if (document.activeElement !== $("ordAddr")) $("ordAddr").value = order.address;
    if (document.activeElement !== $("ordCustomer")) $("ordCustomer").value = order.customer;
    var sel = $("ordPay");
    if (order.pay && !Array.prototype.some.call(sel.options, function (o) { return o.value === order.pay; })) { var o = document.createElement("option"); o.value = order.pay; o.textContent = order.pay; sel.appendChild(o); }
    sel.value = order.pay;
    renderReceipt();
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

    // Restaurant vertical (dedicated intents)
    if (isRestaurant()) {
      return restaurantRespond(raw, n);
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
      if (isRestaurant()) renderOrder();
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
    order.qty = menu.map(function () { return 0; });
    order.mode = ""; order.address = ""; order.pay = ""; order.customer = ""; order.active = false; order.when = null;
    renderOrder();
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
    var list = (cfg.industry === "restaurant" && ind().chips) ? ind().chips : T.chips;
    list.forEach(function (c) {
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
    buildOrderPanel();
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
      syncInputs(); saveCfg(); resetConversation(); renderChips();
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
