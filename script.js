(function () {
  var header = document.querySelector(".site-header");
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  var scoreEl = document.querySelector("[data-score]");
  var stageEl = document.querySelector("[data-stage]");
  var links = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[href^='#']"));
  var sections = links
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);
  var stageKeys = {
    "1": "#about",
    "2": "#experience",
    "3": "#projects",
    "4": "#skills",
    "5": "#education",
    "6": "#contact"
  };
  var frame = 0;

  function reduced() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function desktopNav() {
    return window.matchMedia("(min-width: 960px)").matches;
  }

  function setNav(open) {
    if (!navToggle || !nav) return;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
  }

  function closeNav(focusToggle) {
    var wasOpen = navToggle && navToggle.getAttribute("aria-expanded") === "true";
    setNav(false);
    if (focusToggle && wasOpen && navToggle) navToggle.focus();
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") !== "true";
      setNav(open);
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      }
    });
  }

  if (nav) {
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav(false);
    });
  }

  document.addEventListener("click", function (event) {
    if (!navToggle || navToggle.getAttribute("aria-expanded") !== "true") return;
    if (header && header.contains(event.target)) return;
    closeNav(false);
  });

  document.addEventListener("keydown", function (event) {
    var open = navToggle && navToggle.getAttribute("aria-expanded") === "true";

    if (event.key === "Escape") {
      closeNav(true);
      return;
    }

    if (open && event.key === "Tab" && nav) {
      var items = [navToggle].concat(Array.prototype.slice.call(nav.querySelectorAll("a")));
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target && event.target.closest && event.target.closest("input, textarea, select")) return;
    var target = stageKeys[event.key];
    if (!target) return;
    var section = document.querySelector(target);
    if (!section) return;
    event.preventDefault();
    section.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    closeNav(false);
  });

  window.matchMedia("(min-width: 960px)").addEventListener("change", function (event) {
    if (event.matches) closeNav(false);
  });

  function paint() {
    frame = 0;
    if (scoreEl) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var progress = max > 0 ? window.scrollY / max : 0;
      var score = Math.round((progress * 99900) / 100) * 100;
      if (score > 99900) score = 99900;
      if (score < 0) score = 0;
      scoreEl.textContent = String(score).padStart(6, "0");
    }

    var activeIndex = -1;
    if (sections.length) {
      var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd) {
        activeIndex = sections.length - 1;
      } else {
        var line = (header ? header.offsetHeight : 0) + 72;
        sections.forEach(function (section, index) {
          if (section.getBoundingClientRect().top <= line) activeIndex = index;
        });
      }
    }

    if (stageEl) {
      stageEl.textContent = activeIndex < 0 ? "00" : String(activeIndex + 1).padStart(2, "0");
    }

    var currentId = activeIndex >= 0 ? "#" + sections[activeIndex].id : "";
    links.forEach(function (link) {
      if (currentId && link.getAttribute("href") === currentId) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function requestPaint() {
    if (frame) return;
    frame = window.requestAnimationFrame(paint);
  }

  paint();
  window.addEventListener("scroll", requestPaint, { passive: true });
  window.addEventListener("resize", requestPaint);

  if (desktopNav()) setNav(false);
})();
