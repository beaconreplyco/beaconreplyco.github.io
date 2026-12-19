(function () {
  "use strict";

  function init() {
    var config = window.BEACON_CONFIG || {};
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    if (config.brand) {
      document.querySelectorAll("[data-brand]").forEach(function (node) {
        node.textContent = config.brand;
      });
    }

    var email = String(config.email || "").trim();
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    document.querySelectorAll("[data-contact-email]").forEach(function (node) {
      if (!email) return;
      node.textContent = email;
      if (node.tagName === "A") {
        node.setAttribute("href", emailOk ? "mailto:" + email : "#request");
      }
    });

    var toggle = document.getElementById("navToggle");
    var links = document.getElementById("navLinks");
    if (!toggle || !links) return;

    function closeNav() {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && links.classList.contains("is-open")) {
        closeNav();
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!links.classList.contains("is-open")) return;
      if (links.contains(event.target) || toggle.contains(event.target)) return;
      closeNav();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
