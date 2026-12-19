/* BeaconReply Colombia — calculadora de retorno y formulario de solicitud del piloto.
 * El formulario es estático: prepara la solicitud en el navegador y no envía nada a un servidor. */
(function () {
  "use strict";

  function init() {
    var engine = window.BeaconLead;
    if (!engine || !document.getElementById("calcForm")) return;

    var config = window.BEACON_CONFIG || {};
    var form = document.getElementById("demoRequest");
    var calcForm = document.getElementById("calcForm");
    var confirmBox = document.getElementById("requestConfirm");
    var lastRequest = null;

    function setText(id, text) {
      var node = document.getElementById(id);
      if (node) node.textContent = text == null ? "" : String(text);
    }
    function readNumber(id) {
      var el = document.getElementById(id);
      var n = el ? Number(el.value) : NaN;
      return Number.isFinite(n) ? n : 0;
    }

    function render(announce) {
      var result = engine.computeRoi({
        leads: readNumber("leads"),
        missedPct: readNumber("missed"),
        jobValue: readNumber("jobValue"),
        closeRate: readNumber("closeRate"),
        recovery: readNumber("recovery"),
        plan: readNumber("plan")
      });
      setText("leadsOut", String(readNumber("leads")));
      setText("missedOut", String(readNumber("missed")) + "%");
      setText("jobValueOut", engine.formatMoney(readNumber("jobValue")));
      setText("closeRateOut", String(readNumber("closeRate")) + "%");
      setText("recoveryOut", String(readNumber("recovery")) + "%");
      setText("rMissed", engine.formatCount(result.missed));
      setText("rRisk", engine.formatMoney(result.slipping));
      setText("rRecover", engine.formatMoney(result.recoverable));
      setText("rNet", engine.formatMoney(result.net));
      setText("rRoi", engine.formatRoi(result.roi));
      var netEl = document.getElementById("rNet");
      var netRow = netEl ? netEl.closest(".result") : null;
      if (netRow) netRow.classList.toggle("is-negative", result.net < 0);
      if (announce) {
        setText("calcLive", "Sin respuesta: " + engine.formatCount(result.missed) + ". Recuperable: " + engine.formatMoney(result.recoverable) + ". Neto: " + engine.formatMoney(result.net) + ".");
      }
    }

    function applyPreset(key) {
      var preset = engine.industryPresets[key];
      if (!preset) return;
      ["leads", "missed", "jobValue", "closeRate", "recovery"].forEach(function (id, index) {
        var el = document.getElementById(id);
        if (!el) return;
        var values = [preset.leads, preset.missedPct, preset.jobValue, preset.closeRate, preset.recovery];
        el.value = String(values[index]);
      });
    }

    calcForm.addEventListener("submit", function (event) { event.preventDefault(); });
    calcForm.addEventListener("input", function (event) {
      if (event.target && event.target.id === "industry") applyPreset(event.target.value);
      render(false);
    });
    calcForm.addEventListener("change", function () { render(true); });
    applyPreset((document.getElementById("industry") || {}).value || "hotel");
    render(false);

    function showForm() {
      if (form) form.hidden = false;
      if (confirmBox) confirmBox.hidden = true;
    }

    document.querySelectorAll("[data-plan]").forEach(function (link) {
      link.addEventListener("click", function () {
        var select = document.getElementById("aPlan");
        var value = link.getAttribute("data-plan") || "";
        if (select && value) select.value = value;
        showForm();
      });
    });

    if (!form || !confirmBox) return;
    var submitBtn = document.getElementById("requestSubmit");
    if (submitBtn) submitBtn.disabled = false;

    function setError(id, message) {
      var span = document.querySelector('[data-error-for="' + id + '"]');
      var field = document.getElementById(id);
      if (span) span.textContent = message || "";
      if (field) {
        field.classList.toggle("invalid", Boolean(message));
        if (message) field.setAttribute("aria-invalid", "true");
        else field.removeAttribute("aria-invalid");
      }
    }
    function fieldValue(id) { var el = document.getElementById(id); return el ? String(el.value || "").trim() : ""; }
    function oneLine(value) { return String(value || "").replace(/[\r\n]+/g, " ").trim(); }
    function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

    function normalizeWebsite(value) {
      var v = String(value || "").trim();
      if (!v) return "";
      if (/^@?[A-Za-z0-9._]{2,40}$/.test(v) && v.indexOf(".") !== -1 && !/\.[a-z]{2,}$/i.test(v)) return v;
      if (!/^https?:\/\//i.test(v)) v = "https://" + v;
      try {
        var url = new URL(v);
        if (url.protocol !== "http:" && url.protocol !== "https:") return null;
        if (!url.hostname || url.hostname.indexOf(".") === -1) return null;
        return url.href;
      } catch (err) { return null; }
    }

    function mailtoHref(subject, body) {
      var email = String(config.email || "").trim();
      if (!validEmail(email)) return "";
      return "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    }
    function genericBody() {
      return { subject: "Solicitud Piloto Express BeaconReply", body: "Hola,\n\nQuiero iniciar el Piloto Express de 7 días de BeaconReply ($190.000 COP) para mi negocio.\n" };
    }
    function makeRef(company) {
      var d = new Date();
      var ymd = String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
      var slug = String(company || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 4) || "NEGO";
      var rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
      return "BR-CO-" + ymd + "-" + slug + "-" + rnd;
    }
    function requestBody(data) {
      var lines = [
        "Solicitud Piloto Express BeaconReply (Colombia)",
        "",
        "Referencia: " + oneLine(data.ref),
        "Nombre: " + oneLine(data.name),
        "Correo: " + oneLine(data.email),
        "Negocio: " + oneLine(data.company),
        "Ciudad: " + oneLine(data.city),
        "Web / Instagram: " + oneLine(data.website),
        "Sector: " + oneLine(data.industry),
        "Consultas al mes: " + oneLine(data.leads),
        "Tiempo de primera respuesta: " + oneLine(data.response),
        "Plan: " + oneLine(data.plan),
        "Canales: " + oneLine(data.channels),
        "Notas: " + oneLine(data.notes)
      ];
      var body = lines.join("\n");
      if (body.length > 1600) body = body.slice(0, 1600) + "\n…";
      return { subject: "Solicitud Piloto Express — " + oneLine(data.company) + " (" + oneLine(data.ref) + ")", body: body };
    }
    function applyMailto(anchor, builder) {
      if (!anchor) return;
      var payload = builder();
      var href = mailtoHref(payload.subject, payload.body);
      anchor.href = href || "#request";
    }

    var emailShortcut = document.getElementById("emailShortcut");
    if (emailShortcut && validEmail(String(config.email || "").trim())) emailShortcut.textContent = "Escribir a " + String(config.email).trim();
    applyMailto(emailShortcut, genericBody);
    if (emailShortcut) emailShortcut.addEventListener("click", function () { applyMailto(emailShortcut, genericBody); });

    var emailRequest = document.getElementById("emailRequest");
    if (emailRequest) emailRequest.addEventListener("click", function () {
      applyMailto(emailRequest, function () { return lastRequest ? requestBody(lastRequest) : genericBody(); });
    });

    var editBtn = document.getElementById("editRequest");
    if (editBtn) editBtn.addEventListener("click", function () {
      showForm();
      var name = document.getElementById("aName");
      if (name) name.focus();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      ["aName", "aEmail", "aCompany", "aCity", "aWebsite", "aIndustry", "aLeads", "aResponse", "aPlan", "aNotes", "aConsent"].forEach(function (id) { setError(id, ""); });

      var name = fieldValue("aName"), email = fieldValue("aEmail"), company = fieldValue("aCompany");
      var city = fieldValue("aCity"), websiteRaw = fieldValue("aWebsite"), industry = fieldValue("aIndustry");
      var leads = fieldValue("aLeads"), response = fieldValue("aResponse"), plan = fieldValue("aPlan"), notes = fieldValue("aNotes");
      var consent = document.getElementById("aConsent");
      var firstInvalid = null;
      function fail(id, message) { setError(id, message); if (!firstInvalid) firstInvalid = document.getElementById(id); }

      if (name.length < 2) fail("aName", "Escriba su nombre.");
      if (!validEmail(email)) fail("aEmail", "Escriba un correo válido.");
      if (company.length < 2) fail("aCompany", "Escriba el nombre del negocio.");
      if (!industry) fail("aIndustry", "Seleccione un sector.");
      var website = normalizeWebsite(websiteRaw);
      if (websiteRaw && !website) fail("aWebsite", "Escriba una página web válida o deje este campo vacío.");
      if (leads) {
        var leadsNumber = Number(leads);
        if (!Number.isFinite(leadsNumber) || leadsNumber < 0 || leadsNumber > 100000 || !/^\d+$/.test(leads)) fail("aLeads", "Escriba un número entero o deje este campo vacío.");
      }
      if (!consent || !consent.checked) fail("aConsent", "Confirme que entiende que la solicitud queda en su navegador hasta que la envíe.");
      if (firstInvalid) { firstInvalid.focus(); return; }

      var channels = Array.prototype.map.call(form.querySelectorAll('input[name="channels"]:checked'), function (el) { return el.value; });
      lastRequest = {
        ref: (lastRequest && lastRequest.company === company && lastRequest.email === email) ? lastRequest.ref : makeRef(company),
        name: name, email: email, company: company,
        city: city || "No indicado", website: website || "No indicado", industry: industry,
        leads: leads || "No indicado", response: response || "No indicado", plan: plan || "Aún no sé",
        channels: channels.length ? channels.join(", ") : "No indicado", notes: notes || "Ninguna"
      };

      applyMailto(emailRequest, function () { return requestBody(lastRequest); });
      setText("requestFor", "Preparada para " + company + ".");
      setText("requestRef", lastRequest.ref);
      form.hidden = true;
      confirmBox.hidden = false;
      setText("requestStatus", "Solicitud preparada en este navegador. Todavía no se ha enviado: use el botón de correo para mandarla.");
      var title = document.getElementById("requestConfirmTitle");
      if (title) title.focus();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
