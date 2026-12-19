/* BeaconReply — multi-industry missed-call demo controller (depends on lead-engine.js).
 * Simulates: missed call -> SMS auto-reply (<10s) -> qualification -> booked-job owner alert.
 * Pure front-end; nothing is sent anywhere. */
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
      var m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(when || "");
      if (!m) return 12 * 60;
      var h = Number(m[1]) % 12; if (/pm/i.test(m[3])) h += 12;
      return h * 60 + Number(m[2]);
    }
    function fmtClock(baseMin, secs) {
      var total = baseMin * 60 + secs;
      var h = Math.floor(total / 3600) % 24, m = Math.floor((total % 3600) / 60), s = total % 60;
      var ap = h >= 12 ? "PM" : "AM"; var hh = h % 12 || 12;
      return hh + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0") + " " + ap;
    }
    function fmtShort(baseMin, secs) { return fmtClock(baseMin, secs).replace(/:\d\d(\s[AP]M)$/, "$1"); }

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
        b.append(el("b", "", sc.title), el("small", "", sc.caller + " · " + sc.when));
        b.addEventListener("click", function () { state.scenario = i; renderScenarios(); reset(); });
        list.appendChild(b);
      });
    }

    function renderHeader() {
      var ind = industry(), sc = scenario();
      $("industryTitle").textContent = ind.icon + " " + ind.label;
      $("bizName").textContent = ind.business;
      $("bizMeta").textContent = ind.city + " · Owner: " + ind.owner;
      $("chatBiz").textContent = ind.business;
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
      chat.appendChild(Object.assign(el("div", "owner-empty", "Press play to simulate an incoming call."), { id: "chatEmpty" }));
      var feed = $("ownerFeed");
      Array.prototype.slice.call(feed.children).forEach(function (c) { if (!c.classList.contains("owner-head")) c.remove(); });
      feed.appendChild(Object.assign(el("div", "owner-empty", "Owner alerts will appear here."), { id: "ownerEmpty" }));
      document.querySelectorAll(".p-step").forEach(function (p) { p.classList.remove("done", "active"); });
      $("crmJson").textContent = "// Run the simulation to generate the record.";
      $("simStatus").textContent = "Ready. Press “Play simulation”.";
      $("playBtn").disabled = false; $("playBtn").textContent = "▶ Play simulation";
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

    function addMissed(text, timeLabel) {
      removeEmpty("chatEmpty");
      var c = el("div", "missed-banner");
      c.appendChild(el("span", "call-ico", "📵"));
      var d = el("div"); d.append(el("b", "", "Missed call"), el("small", "", scenario().caller + " · " + scenario().phone + " · " + timeLabel));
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
      if (opts.tag) { var t = el("span", "tag " + opts.tagClass, opts.tag); t.style.marginTop = "8px"; n.appendChild(t); }
      if (opts.score != null) {
        var sl = el("div", "score-line"); sl.append(el("span", "", "Lead score " + opts.score + "/100"));
        var m = el("div", "meter"); var bar = el("span"); m.appendChild(bar); sl.appendChild(m); n.appendChild(sl);
        setTimeout(function () { bar.style.width = opts.score + "%"; }, 50);
      }
      $("ownerFeed").appendChild(n);
    }

    function crmRecord(done) {
      var ind = industry(), sc = scenario(), q = sc.qualification;
      var reply = sc.steps.filter(function (s) { return s.kind === "biz"; })[0];
      return JSON.stringify({
        lead_id: "BR-" + sc.id.toUpperCase(),
        business: ind.business, industry: ind.label,
        source: "Missed call", received: sc.when,
        contact: { name: sc.caller, phone: sc.phone },
        auto_reply_seconds: reply ? reply.t : null,
        qualification: { service: q.service, location: q.location, urgency: q.urgency, timeline: q.timeline, intent: q.intent, score: q.score },
        status: done ? "booked" : "qualifying",
        booking: done ? { job: sc.booking.job, slot: sc.booking.slot } : null,
        owner_notified: ind.owner, opt_out_included: true
      }, null, 2);
    }

    function play() {
      reset();
      state.running = true;
      $("playBtn").disabled = true; $("playBtn").textContent = "Running…";
      var sc = scenario(), ind = industry(), base = parseClock(sc.when);
      var fast = $("fastMode").checked || reduced();
      var scale = fast ? 110 : 330; // ms per simulated gap unit
      var acc = 300, prevT = 0;
      $("simStatus").textContent = "Simulating " + sc.title.toLowerCase() + " for " + ind.business + "…";

      sc.steps.forEach(function (step, idx) {
        var gap = Math.min(Math.max(step.t - prevT, 0), 6); prevT = step.t;
        acc += idx === 0 ? 0 : 500 + gap * scale;
        var at = acc;
        state.timers.push(setTimeout(function () { runStep(step, base, ind, sc); }, at));
        if (step.kind === "lead") {
          // show typing indicator from the business before its next reply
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
        $("playBtn").disabled = false; $("playBtn").textContent = "↻ Replay";
        var reply = sc.steps.filter(function (s) { return s.kind === "biz"; })[0];
        $("simStatus").textContent = "Done. Auto-reply sent " + (reply ? reply.t : "—") + " seconds after the missed call, and the job was booked without anyone picking up the phone.";
      }, acc + 400));
    }

    function runStep(step, base, ind, sc) {
      var typing = $("typingDots"); if (typing && step.kind === "biz") typing.remove();
      var time = fmtShort(base, step.t);
      $("callerClock").textContent = fmtClock(base, step.t);
      $("ownerClock").textContent = fmtClock(base, step.t);
      var q = sc.qualification;
      if (step.kind === "missed") {
        addMissed(step.text, time); setStage(1);
        ownerNote({ time: time, title: "📵 Missed call", rows: [["Caller", sc.caller], ["Number", sc.phone], ["When", sc.when]] });
      } else if (step.kind === "biz") {
        addBubble("biz", step.text, time);
        if (state.stage < 2) {
          setStage(2);
          ownerNote({ time: time, title: "💬 Auto-reply sent in " + step.t + "s", rows: [["To", sc.caller], ["Channel", "SMS from your business line"]] });
        }
      } else if (step.kind === "lead") {
        addBubble("lead", step.text, time);
      } else if (step.kind === "qualify") {
        setStage(3);
        ownerNote({ time: time, title: "🎯 Lead qualified", rows: [["Service", q.service], ["Location", q.location], ["Timeline", q.timeline], ["Intent", q.intent]], tag: q.urgency, tagClass: q.urgencyClass, score: q.score });
        $("crmJson").textContent = crmRecord(false);
      } else if (step.kind === "booked") {
        setStage(4);
        ownerNote({ booked: true, time: time, title: sc.booking.title, rows: [["Job", sc.booking.job], ["When", sc.booking.slot], ["Customer", sc.caller + " · " + sc.phone], ["Urgency", q.urgency]], score: q.score });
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
    var alias = { plumbing: "hvac", electrical: "general", vet: "general", veterinary: "general", cleaning: "general", b2b: "general", salon: "medspa", real_estate: "realestate", lawfirm: "law" };
    if (alias[wanted]) wanted = alias[wanted];
    if (wanted && E.industries.some(function (i) { return i.id === wanted; })) state.industry = wanted;

    renderTabs(); renderScenarios(); reset();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
