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
        setText(
          "calcLive",
          "Missed " + engine.formatCount(result.missed) +
            ". Recoverable " + engine.formatMoney(result.recoverable) +
            ". Net " + engine.formatMoney(result.net) + "."
        );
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

    calcForm.addEventListener("submit", function (event) {
      event.preventDefault();
    });

    calcForm.addEventListener("input", function (event) {
      if (event.target && event.target.id === "industry") applyPreset(event.target.value);
      render(false);
    });

    calcForm.addEventListener("change", function () {
      render(true);
    });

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

    function fieldValue(id) {
      var el = document.getElementById(id);
      return el ? String(el.value || "").trim() : "";
    }

    function oneLine(value) {
      return String(value || "").replace(/[\r\n]+/g, " ").trim();
    }

    function validEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function safeHttpUrl(value) {
      try {
        var url = new URL(value);
        if (url.protocol !== "https:" && url.protocol !== "http:") return "";
        return url.href;
      } catch (err) {
        return "";
      }
    }

    function normalizeWebsite(value) {
      var v = String(value || "").trim();
      if (!v) return "";
      if (!/^https?:\/\//i.test(v)) v = "https://" + v;
      try {
        var url = new URL(v);
        if (url.protocol !== "http:" && url.protocol !== "https:") return null;
        if (!url.hostname || url.hostname.indexOf(".") === -1) return null;
        return url.href;
      } catch (err) {
        return null;
      }
    }

    function wireCalendar(anchor, note) {
      if (!anchor) return;
      anchor.textContent = config.calendarLabel || "Book a 15-minute call";
      var href = safeHttpUrl(config.calendarUrl || "");
      if (href) {
        anchor.href = href;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        return;
      }
      anchor.href = "#request";
      anchor.addEventListener("click", function (event) {
        event.preventDefault();
        if (!note) return;
        note.hidden = false;
        note.textContent = "A scheduling link is not connected yet. Email this request and include a time that works.";
      });
    }

    function mailtoHref(subject, body) {
      var email = String(config.email || "").trim();
      if (!validEmail(email)) return "";
      return "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    }

    function genericBody() {
      return {
        subject: "BeaconReply pilot request",
        body: "Hello,\n\nI would like to start a BeaconReply 7-Day Express Pilot ($199) for my business.\n"
      };
    }

    function requestBody(data) {
      var lines = [
        "BeaconReply pilot request",
        "",
        "Name: " + oneLine(data.name),
        "Email: " + oneLine(data.email),
        "Business: " + oneLine(data.company),
        "City: " + oneLine(data.city),
        "Website: " + oneLine(data.website),
        "Industry: " + oneLine(data.industry),
        "Inquiries per month: " + oneLine(data.leads),
        "Typical first response: " + oneLine(data.response),
        "Plan: " + oneLine(data.plan),
        "Channels: " + oneLine(data.channels),
        "Notes: " + oneLine(data.notes)
      ];
      var body = lines.join("\n");
      if (body.length > 1600) body = body.slice(0, 1600) + "\n…";
      return {
        subject: "BeaconReply pilot request — " + oneLine(data.company),
        body: body
      };
    }

    function applyMailto(anchor, builder) {
      if (!anchor) return;
      var payload = builder();
      var href = mailtoHref(payload.subject, payload.body);
      anchor.href = href || "#request";
    }

    var emailShortcut = document.getElementById("emailShortcut");
    var emailRequest = document.getElementById("emailRequest");
    if (emailShortcut && validEmail(String(config.email || "").trim())) {
      emailShortcut.textContent = "Email " + String(config.email).trim();
    }
    applyMailto(emailShortcut, genericBody);
    wireCalendar(document.getElementById("calendarShortcut"), document.getElementById("calendarNote"));
    wireCalendar(document.getElementById("calendarRequest"), document.getElementById("calendarRequestNote"));

    if (emailShortcut) {
      emailShortcut.addEventListener("click", function () {
        applyMailto(emailShortcut, genericBody);
      });
    }
    if (emailRequest) {
      emailRequest.addEventListener("click", function () {
        applyMailto(emailRequest, function () {
          return lastRequest ? requestBody(lastRequest) : genericBody();
        });
      });
    }

    var editBtn = document.getElementById("editRequest");
    if (editBtn) {
      editBtn.addEventListener("click", function () {
        showForm();
        var name = document.getElementById("aName");
        if (name) name.focus();
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var ids = ["aName", "aEmail", "aCompany", "aCity", "aWebsite", "aIndustry", "aLeads", "aResponse", "aPlan", "aNotes", "aConsent"];
      ids.forEach(function (id) { setError(id, ""); });

      var name = fieldValue("aName");
      var email = fieldValue("aEmail");
      var company = fieldValue("aCompany");
      var city = fieldValue("aCity");
      var websiteRaw = fieldValue("aWebsite");
      var industry = fieldValue("aIndustry");
      var leads = fieldValue("aLeads");
      var response = fieldValue("aResponse");
      var plan = fieldValue("aPlan");
      var notes = fieldValue("aNotes");
      var consent = document.getElementById("aConsent");
      var firstInvalid = null;

      function fail(id, message) {
        setError(id, message);
        if (!firstInvalid) firstInvalid = document.getElementById(id);
      }

      if (name.length < 2) fail("aName", "Enter your name.");
      if (!validEmail(email)) fail("aEmail", "Enter a valid work email.");
      if (company.length < 2) fail("aCompany", "Enter the business name.");
      if (!industry) fail("aIndustry", "Select an industry.");
      var website = normalizeWebsite(websiteRaw);
      if (websiteRaw && !website) fail("aWebsite", "Enter a valid website, or leave this blank.");
      if (leads) {
        var leadsNumber = Number(leads);
        if (!Number.isFinite(leadsNumber) || leadsNumber < 0 || leadsNumber > 100000 || !/^\d+$/.test(leads)) {
          fail("aLeads", "Enter a whole number, or leave this blank.");
        }
      }
      if (!consent || !consent.checked) fail("aConsent", "Confirm you understand this request stays in the browser until you send it.");

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var channels = Array.prototype.map.call(
        form.querySelectorAll('input[name="channels"]:checked'),
        function (el) { return el.value; }
      );

      lastRequest = {
        name: name,
        email: email,
        company: company,
        city: city || "Not provided",
        website: website || "Not provided",
        industry: industry,
        leads: leads || "Not provided",
        response: response || "Not provided",
        plan: plan || "Not sure yet",
        channels: channels.length ? channels.join(", ") : "Not provided",
        notes: notes || "None"
      };

      applyMailto(emailRequest, function () { return requestBody(lastRequest); });
      setText("requestFor", "Prepared for " + company + ".");
      form.hidden = true;
      confirmBox.hidden = false;
      setText("requestStatus", "Demo request confirmed in this browser. Nothing was posted to a server.");
      var title = document.getElementById("requestConfirmTitle");
      if (title) title.focus();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
