/* BeaconReply — estimador semanal y configurador del piloto (todo en el navegador, nada se envía a un servidor). */
(function () {
  "use strict";
  var es = (document.documentElement.lang || "").toLowerCase().indexOf("es") === 0;
  var $ = function (id) { return document.getElementById(id); };
  function money(n) {
    n = Math.round(n);
    if (es) return "$" + n.toLocaleString("es-CO") + " COP";
    return "$" + n.toLocaleString("en-US");
  }
  function num(n, d) { return n.toLocaleString(es ? "es-CO" : "en-US", { maximumFractionDigits: d == null ? 0 : d }); }
  function val(id) { var e = $(id); var v = e ? Number(e.value) : 0; return Number.isFinite(v) && v > 0 ? v : 0; }

  function initEstimator() {
    if (!$("weMissed")) return;
    function sync(from, to) { var a = $(from), b = $(to); if (a && b) b.value = a.value; }
    function render() {
      var weekly = val("weMissed"), ticket = val("weTicket"), close = val("weClose") / 100, rec = val("weRecover") / 100;
      var monthly = weekly * 4.33;
      var lost = monthly * close;
      var risk = lost * ticket;
      $("weCloseOut").textContent = Math.round(val("weClose")) + "%";
      $("weRecoverOut").textContent = Math.round(val("weRecover")) + "%";
      $("weMonthly").textContent = num(monthly, 0);
      $("weLost").textContent = num(lost, 1);
      $("weRisk").textContent = money(risk);
      $("weBack").textContent = money(risk * rec);
    }
    [["weMissed", "weMissedR"], ["weTicket", "weTicketR"]].forEach(function (p) {
      $(p[0]).addEventListener("input", function () { sync(p[0], p[1]); render(); });
      $(p[1]).addEventListener("input", function () { sync(p[1], p[0]); render(); });
    });
    ["weClose", "weRecover"].forEach(function (id) { $(id).addEventListener("input", render); });
    render();
  }

  var DEMO_MAP = es
    ? { "Hotel boutique / turismo": "hotel", "Firma de abogados": "law", "Taller automotriz": "auto", "Inmobiliaria": "realestate", "Clínica estética / spa / salón": "estetica", "Veterinaria": "vet", "Aire acondicionado / servicios técnicos": "tecnico", "Restaurantes y cafés": "restaurant" }
    : { "Plumbing": "plumbing", "HVAC": "hvac", "Roofing": "roofing", "Electrical": "electrical", "Auto Repair": "auto", "Law Firm": "law", "Real Estate / Property Management": "realestate", "Restaurants & Hospitality": "restaurant" };

  var PAY = es
    ? "Pago: Bre-B a la llave @ARQGERMANMARROQUIN ($0 comisión), con factura o comprobante formal. Sin cláusulas de permanencia."
    : "Billing: USD by US ACH or wire against an invoice, with a receipt. No long-term lock-in.";

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      ta.remove();
    });
  }

  function initConfigurator() {
    var indBox = $("cfgIndustries");
    if (!indBox) return;
    var state = { industry: "", volume: "", plan: "" };
    function pressed(box, attr) { var b = box.querySelector('[aria-pressed="true"]'); return b ? b.getAttribute(attr) : ""; }
    state.industry = pressed(indBox, "data-industry");
    state.volume = pressed($("cfgVolumes"), "data-volume");
    state.plan = pressed($("cfgPlans"), "data-plan-label");

    function group(box, attr, key) {
      box.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        box.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        state[key] = b.getAttribute(attr);
        render();
      });
    }
    group(indBox, "data-industry", "industry");
    group($("cfgVolumes"), "data-volume", "volume");
    group($("cfgPlans"), "data-plan-label", "plan");
    ["cfgBiz", "cfgCityL", "cfgPerson", "cfgChannel"].forEach(function (id) { $(id).addEventListener("input", render); $(id).addEventListener("change", render); });

    function summary() {
      var biz = $("cfgBiz").value.trim(), city = $("cfgCityL").value.trim(), person = $("cfgPerson").value.trim(), ch = $("cfgChannel").value;
      var L = [];
      if (es) {
        L.push("Solicitud BeaconReply — Piloto / Plan");
        if (person) L.push("Nombre: " + person);
        if (biz) L.push("Negocio: " + biz);
        if (city) L.push("Ciudad: " + city);
        L.push("Sector: " + state.industry);
        L.push("Consultas al mes (aprox.): " + state.volume);
        L.push("Canal principal: " + ch);
        L.push("Plan de interés: " + state.plan);
        L.push("Puesta en marcha: 24–48 horas");
        L.push(PAY);
      } else {
        L.push("BeaconReply request — Pilot / Plan");
        if (person) L.push("Name: " + person);
        if (biz) L.push("Business: " + biz);
        if (city) L.push("City: " + city);
        L.push("Industry: " + state.industry);
        L.push("Inquiries per month (approx.): " + state.volume);
        L.push("Main channel: " + ch);
        L.push("Plan of interest: " + state.plan);
        L.push("Launch: 24–48 hours");
        L.push(PAY);
      }
      return L.join("\n");
    }
    function render() {
      var s = summary();
      $("cfgSummaryText").textContent = s;
      var subject = es ? "Solicitud BeaconReply — " + state.plan : "BeaconReply request — " + state.plan;
      var body = s + (es ? "\n\nQuedo atento(a) a su respuesta." : "\n\nLooking forward to your reply.");
      $("cfgEmail").href = "mailto:beaconreply.co@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      var k = DEMO_MAP[state.industry];
      $("cfgDemo").href = "./demo/" + (k ? "?industry=" + encodeURIComponent(k) : "");
    }
    $("cfgCopy").addEventListener("click", function () {
      copyText(summary()).then(function () {
        $("cfgStatus").textContent = es ? "✅ Resumen copiado. Péguelo en su correo o WhatsApp." : "✅ Summary copied. Paste it into your email or message.";
      }, function () {
        $("cfgStatus").textContent = es ? "No se pudo copiar automáticamente. Seleccione el texto del resumen y cópielo." : "Couldn't copy automatically. Select the summary text and copy it.";
      });
    });
    render();
  }

  function init() { initEstimator(); initConfigurator(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
