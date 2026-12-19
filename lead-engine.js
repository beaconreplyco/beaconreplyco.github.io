/* BeaconReply — shared engine (pure browser JS, deterministic, no network).
 * - ROI calculator math + per-industry starting assumptions (editable estimates, not statistics)
 * - Multi-industry missed-call simulation scripts for /demo/
 * Scope: service & B2B businesses. Booking/contact details only — no health or medical data.
 */
(function (root) {
  "use strict";

  var industryPresets = {
    roofing:    { leads: 50,  missedPct: 35, jobValue: 1800, closeRate: 25, recovery: 40 },
    hvac:       { leads: 60,  missedPct: 35, jobValue: 850,  closeRate: 30, recovery: 40 },
    plumbing:   { leads: 70,  missedPct: 40, jobValue: 650,  closeRate: 35, recovery: 40 },
    electrical: { leads: 55,  missedPct: 35, jobValue: 700,  closeRate: 35, recovery: 40 },
    auto:       { leads: 90,  missedPct: 30, jobValue: 550,  closeRate: 40, recovery: 40 },
    law:        { leads: 40,  missedPct: 30, jobValue: 2500, closeRate: 20, recovery: 40 },
    realestate: { leads: 60,  missedPct: 30, jobValue: 1500, closeRate: 15, recovery: 40 },
    vet:        { leads: 120, missedPct: 25, jobValue: 250,  closeRate: 50, recovery: 40 },
    medspa:     { leads: 80,  missedPct: 25, jobValue: 400,  closeRate: 45, recovery: 40 },
    cleaning:   { leads: 60,  missedPct: 35, jobValue: 600,  closeRate: 35, recovery: 40 },
    b2b:        { leads: 30,  missedPct: 25, jobValue: 3000, closeRate: 20, recovery: 40 },
    restaurant: { leads: 150, missedPct: 25, jobValue: 50,   closeRate: 60, recovery: 40 }
  };

  function num(v) { var n = Number(v); return Number.isFinite(n) ? n : 0; }

  function computeRoi(i) {
    var leads = Math.max(0, num(i.leads));
    var missed = leads * Math.min(100, Math.max(0, num(i.missedPct))) / 100;
    var slipping = missed * (num(i.closeRate) / 100) * num(i.jobValue);
    var recoverable = slipping * (num(i.recovery) / 100);
    var plan = num(i.plan);
    return { missed: missed, slipping: slipping, recoverable: recoverable, net: recoverable - plan, roi: plan > 0 ? recoverable / plan : 0 };
  }
  function formatMoney(n) { return num(n).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }); }
  function formatCount(n) { return num(n).toLocaleString("en-US", { maximumFractionDigits: 1 }); }
  function formatRoi(n) { return num(n).toLocaleString("en-US", { maximumFractionDigits: 1 }) + "×"; }

  /* Demo industries. Each scenario is a scripted conversation:
     steps: {t: seconds since missed call, kind: "missed"|"biz"|"lead"|"typing"|"qualify"|"booked", text} */
  var OPT = " Reply STOP to opt out.";
  var industries = [
    {
      id: "roofing", icon: "🏠", label: "Roofing",
      business: "Northline Roofing", city: "Dallas, TX", owner: "Marcus Hale",
      scenarios: [
        { id: "roof-storm", title: "Storm-damage inspection", when: "Tuesday, 9:41 PM", caller: "Maya Chen", phone: "(555) 014-2281",
          steps: [
            { t: 0, kind: "missed", text: "Missed call from Maya Chen · crew off the clock" },
            { t: 8, kind: "biz", text: "Hi Maya, this is Northline Roofing. Sorry we missed your call! Is this about a leak, storm damage, or a roof replacement?" + OPT },
            { t: 95, kind: "lead", text: "Storm damage on the back slope after last night. A few shingles are gone. Need someone this week." },
            { t: 99, kind: "biz", text: "Sorry to hear that, Maya. What's the property address or ZIP so we can check our storm schedule in your area?" },
            { t: 170, kind: "lead", text: "75214" },
            { t: 173, kind: "qualify" },
            { t: 176, kind: "biz", text: "Thanks! We have free inspection openings Thu 10:00 AM or Fri 2:00 PM in 75214. Which works better for you?" },
            { t: 240, kind: "lead", text: "Thursday 10 works." },
            { t: 244, kind: "biz", text: "You're booked for a storm-damage roof inspection on Thursday at 10:00 AM. Marcus will text you when the inspector is on the way." },
            { t: 246, kind: "booked" }
          ],
          qualification: { service: "Storm-damage inspection", location: "ZIP 75214", urgency: "High", urgencyClass: "high", timeline: "This week", score: 91, intent: "Book inspection" },
          booking: { title: "✅ Inspection booked", slot: "Thu 10:00 AM", job: "Storm-damage roof inspection" } },
        { id: "roof-replace", title: "Roof replacement quote", when: "Saturday, 11:05 AM", caller: "Owen Brooks", phone: "(555) 014-7730",
          steps: [
            { t: 0, kind: "missed", text: "Missed call from Owen Brooks · crew on a job site" },
            { t: 6, kind: "biz", text: "Hi Owen, Northline Roofing here — sorry we missed you! Are you looking for a repair, an inspection, or a replacement estimate?" + OPT },
            { t: 60, kind: "lead", text: "Replacement estimate. Roof is about 22 years old, two-story house." },
            { t: 64, kind: "biz", text: "Happy to help. What ZIP is the home in, and when are you hoping to start?" },
            { t: 130, kind: "lead", text: "75024, within the next month or two." },
            { t: 133, kind: "qualify" },
            { t: 136, kind: "biz", text: "Great. We can do a free on-site estimate Mon 9:00 AM or Tue 4:30 PM. Which one suits you?" },
            { t: 200, kind: "lead", text: "Monday 9am please." },
            { t: 204, kind: "biz", text: "Booked: free replacement estimate on Monday at 9:00 AM. We'll confirm by text the day before." },
            { t: 206, kind: "booked" }
          ],
          qualification: { service: "Replacement estimate (22-yr roof)", location: "ZIP 75024", urgency: "Normal", urgencyClass: "normal", timeline: "1–2 months", score: 78, intent: "Get quote" },
          booking: { title: "✅ Estimate booked", slot: "Mon 9:00 AM", job: "Free roof replacement estimate" } }
      ]
    },
    {
      id: "hvac", icon: "❄️", label: "HVAC / Plumbing",
      business: "Summit Comfort HVAC & Plumbing", city: "Austin, TX", owner: "Dana Ruiz",
      scenarios: [
        { id: "hvac-nocool", title: "No-cool emergency", when: "Sunday, 9:12 PM", caller: "Jordan Hale", phone: "(555) 014-0148",
          steps: [
            { t: 0, kind: "missed", text: "Missed call from Jordan Hale · after hours" },
            { t: 7, kind: "biz", text: "Hi Jordan, this is Summit Comfort. Sorry we missed your call! What's going on — no cooling, no heat, or something else?" + OPT },
            { t: 50, kind: "lead", text: "AC stopped cooling an hour ago and the house is 84 degrees. Can someone come tonight?" },
            { t: 54, kind: "biz", text: "We can help tonight. What ZIP are you in?" },
            { t: 110, kind: "lead", text: "78704" },
            { t: 113, kind: "qualify" },
            { t: 116, kind: "biz", text: "Thanks. Our on-call technician covers 78704 tonight. Can we reach you at this number to confirm a 10:30 PM arrival window?" },
            { t: 150, kind: "lead", text: "Yes, please." },
            { t: 153, kind: "biz", text: "You're set — emergency AC visit tonight, arrival window around 10:30 PM. Dana will call you shortly to confirm." },
            { t: 155, kind: "booked" }
          ],
          qualification: { service: "No cooling / AC repair", location: "ZIP 78704", urgency: "Urgent", urgencyClass: "urgent", timeline: "Tonight", score: 96, intent: "Emergency service" },
          booking: { title: "🚨 Emergency job booked", slot: "Tonight ~10:30 PM", job: "No-cool AC repair (on-call tech)" } },
        { id: "plumb-burst", title: "Burst pipe (plumbing)", when: "Saturday, 7:40 PM", caller: "Sam Alvarez", phone: "(555) 014-0133",
          steps: [
            { t: 0, kind: "missed", text: "Missed call from Sam Alvarez · technician on another job" },
            { t: 5, kind: "biz", text: "Hi Sam, Summit Comfort Plumbing here. Sorry we missed you! Is this a leak, a clog, a water heater issue, or something else?" + OPT },
            { t: 40, kind: "lead", text: "Kitchen supply line burst, water everywhere. I shut off the main." },
            { t: 44, kind: "biz", text: "Good call shutting off the main. What's your ZIP so we can send the nearest on-call plumber?" },
            { t: 90, kind: "lead", text: "78745" },
            { t: 93, kind: "qualify" },
            { t: 96, kind: "biz", text: "Thanks. We have an on-call plumber who can be there within about 90 minutes. Should we dispatch them?" },
            { t: 120, kind: "lead", text: "Yes please, ASAP." },
            { t: 123, kind: "biz", text: "Dispatched — on-call plumber on the way, ETA about 90 minutes. Keep the main shut off until they arrive." },
            { t: 125, kind: "booked" }
          ],
          qualification: { service: "Burst supply line", location: "ZIP 78745", urgency: "Urgent", urgencyClass: "urgent", timeline: "ASAP", score: 98, intent: "Emergency dispatch" },
          booking: { title: "🚨 Emergency dispatch booked", slot: "ETA ~90 min", job: "Burst supply line repair" } }
      ]
    },
    {
      id: "auto", icon: "🚗", label: "Auto Repair",
      business: "Redline Auto Care", city: "Phoenix, AZ", owner: "Tanya Brooks",
      scenarios: [
        { id: "auto-brakes", title: "Brake noise repair", when: "Wednesday, 12:18 PM", caller: "Luis Romero", phone: "(555) 014-5520",
          steps: [
            { t: 0, kind: "missed", text: "Missed call from Luis Romero · front desk busy with customers" },
            { t: 6, kind: "biz", text: "Hi Luis, this is Redline Auto Care. Sorry we missed your call! What can we help with — repairs, diagnostics, maintenance, or an estimate?" + OPT },
            { t: 70, kind: "lead", text: "My brakes are squealing and the pedal feels soft. 2018 Honda Civic." },
            { t: 74, kind: "biz", text: "Thanks, Luis. We'd recommend a brake inspection before driving much further. Would you like to drop it off tomorrow morning or afternoon?" },
            { t: 140, kind: "lead", text: "Morning is better." },
            { t: 143, kind: "qualify" },
            { t: 146, kind: "biz", text: "We have drop-off slots tomorrow at 7:30 AM or 9:00 AM. Which works for you?" },
            { t: 190, kind: "lead", text: "7:30." },
            { t: 194, kind: "biz", text: "Booked: brake inspection for your 2018 Honda Civic tomorrow at 7:30 AM. We'll text you the estimate before any work starts." },
            { t: 196, kind: "booked" }
          ],
          qualification: { service: "Brake inspection / repair", location: "Phoenix, AZ", urgency: "High", urgencyClass: "high", timeline: "Tomorrow", score: 88, intent: "Book repair" },
          booking: { title: "✅ Repair booked", slot: "Tomorrow 7:30 AM", job: "Brake inspection · 2018 Honda Civic" } }
      ]
    },
    {
      id: "law", icon: "⚖️", label: "Law Firm",
      business: "Carter & Wells Law", city: "Denver, CO", owner: "Elena Carter",
      scenarios: [
        { id: "law-consult", title: "New consultation request", when: "Thursday, 6:55 PM", caller: "Priya Nair", phone: "(555) 014-3392",
          steps: [
            { t: 0, kind: "missed", text: "Missed call from Priya Nair · office closed" },
            { t: 9, kind: "biz", text: "Hello Priya, this is Carter & Wells Law. Sorry we missed your call. Which practice area is your inquiry about, and would you like to schedule a consultation? (Please don't share case details by text.)" + OPT },
            { t: 120, kind: "lead", text: "Business formation. I'd like a consultation next week." },
            { t: 124, kind: "biz", text: "Thank you. Is this a new matter for our firm, and do you prefer a phone, video, or in-office consultation?" },
            { t: 200, kind: "lead", text: "New matter, video is fine." },
            { t: 203, kind: "qualify" },
            { t: 206, kind: "biz", text: "Great. We have video consultation openings Tue 11:00 AM or Wed 3:00 PM. Which would you prefer?" },
            { t: 260, kind: "lead", text: "Tuesday 11." },
            { t: 264, kind: "biz", text: "Your video consultation is requested for Tuesday at 11:00 AM. Our intake coordinator will email you a confirmation and the consultation details." },
            { t: 266, kind: "booked" }
          ],
          qualification: { service: "Business formation consult", location: "Denver, CO", urgency: "Normal", urgencyClass: "normal", timeline: "Next week", score: 82, intent: "Schedule consultation" },
          booking: { title: "✅ Consultation booked", slot: "Tue 11:00 AM (video)", job: "New-matter consultation · business formation" } }
      ]
    },
    {
      id: "realestate", icon: "🏢", label: "Real Estate",
      business: "Harbor & Pine Realty", city: "Charlotte, NC", owner: "Noah Bennett",
      scenarios: [
        { id: "re-showing", title: "Buyer showing request", when: "Sunday, 2:30 PM", caller: "Grace Kim", phone: "(555) 014-8871",
          steps: [
            { t: 0, kind: "missed", text: "Missed call from Grace Kim · agent at an open house" },
            { t: 6, kind: "biz", text: "Hi Grace, this is Harbor & Pine Realty. Sorry we missed your call! Are you looking to buy, sell, or rent?" + OPT },
            { t: 80, kind: "lead", text: "Buy. I saw the 3-bed listing on Maple Ave and want to see it." },
            { t: 84, kind: "biz", text: "Great choice! When would you like to tour it, and are you already pre-approved for a mortgage?" },
            { t: 150, kind: "lead", text: "This weekend if possible. Yes, pre-approved." },
            { t: 153, kind: "qualify" },
            { t: 156, kind: "biz", text: "Perfect. We can show Maple Ave Saturday at 11:00 AM or Sunday at 1:00 PM. Which works for you?" },
            { t: 210, kind: "lead", text: "Saturday 11." },
            { t: 214, kind: "biz", text: "Your showing at Maple Ave is requested for Saturday at 11:00 AM. Noah will confirm the appointment by text." },
            { t: 216, kind: "booked" }
          ],
          qualification: { service: "Buyer showing · Maple Ave", location: "Charlotte, NC", urgency: "High", urgencyClass: "high", timeline: "This weekend", score: 89, intent: "Schedule showing" },
          booking: { title: "✅ Showing booked", slot: "Sat 11:00 AM", job: "Buyer showing · Maple Ave listing" } }
      ]
    },
    {
      id: "medspa", icon: "💆", label: "MedSpa / Salon",
      business: "Lumen Glow MedSpa & Salon", city: "Miami, FL", owner: "Sofia Alvarez",
      scenarios: [
        { id: "spa-consult", title: "Consultation booking", when: "Friday, 8:10 PM", caller: "Amelia Ross", phone: "(555) 014-6614",
          steps: [
            { t: 0, kind: "missed", text: "Missed call from Amelia Ross · after closing" },
            { t: 7, kind: "biz", text: "Hi Amelia, this is Lumen Glow MedSpa & Salon. Sorry we missed your call! Would you like to book an appointment or a consultation?" + OPT },
            { t: 90, kind: "lead", text: "A consultation for a facial package, maybe next week." },
            { t: 94, kind: "biz", text: "Lovely! Do you prefer a weekday or weekend appointment?" },
            { t: 140, kind: "lead", text: "Weekday evening." },
            { t: 143, kind: "qualify" },
            { t: 146, kind: "biz", text: "We have consultation openings Tue 6:00 PM or Thu 6:30 PM. Which works best?" },
            { t: 190, kind: "lead", text: "Thursday 6:30." },
            { t: 194, kind: "biz", text: "You're booked for a consultation on Thursday at 6:30 PM. We'll send a reminder the day before. See you soon!" },
            { t: 196, kind: "booked" }
          ],
          qualification: { service: "Facial package consultation", location: "Miami, FL", urgency: "Normal", urgencyClass: "normal", timeline: "Next week", score: 80, intent: "Book consultation" },
          booking: { title: "✅ Consultation booked", slot: "Thu 6:30 PM", job: "Facial package consultation" } }
      ]
    },
    {
      id: "general", icon: "💼", label: "General B2B / Other",
      business: "Brightpath Business Services", city: "Chicago, IL", owner: "Daniel Ortiz",
      scenarios: [
        { id: "b2b-demo", title: "B2B quote / demo request", when: "Monday, 7:25 AM", caller: "Rachel Stein", phone: "(555) 014-2047",
          steps: [
            { t: 0, kind: "missed", text: "Missed call from Rachel Stein · before office hours" },
            { t: 8, kind: "biz", text: "Hi Rachel, this is Brightpath Business Services. Sorry we missed your call! What are you looking for help with?" + OPT },
            { t: 100, kind: "lead", text: "We need a quote for ongoing office cleaning for two locations." },
            { t: 104, kind: "biz", text: "Thanks, Rachel. Roughly how large are the locations, and when would you like to start?" },
            { t: 180, kind: "lead", text: "About 6,000 sq ft each, starting next month." },
            { t: 183, kind: "qualify" },
            { t: 186, kind: "biz", text: "Got it. Could we schedule a 20-minute call or site walkthrough Wed 10:00 AM or Thu 1:00 PM?" },
            { t: 230, kind: "lead", text: "Wednesday 10 works." },
            { t: 234, kind: "biz", text: "Scheduled: site walkthrough on Wednesday at 10:00 AM. Daniel will send a calendar invite to your email." },
            { t: 236, kind: "booked" }
          ],
          qualification: { service: "Commercial cleaning quote · 2 sites", location: "Chicago, IL", urgency: "Normal", urgencyClass: "normal", timeline: "Next month", score: 84, intent: "Request quote" },
          booking: { title: "✅ Walkthrough booked", slot: "Wed 10:00 AM", job: "Commercial cleaning quote · 2 locations" } }
      ]
    }
  ];

  root.BeaconLead = {
    industryPresets: industryPresets,
    computeRoi: computeRoi,
    formatMoney: formatMoney,
    formatCount: formatCount,
    formatRoi: formatRoi,
    industries: industries
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
