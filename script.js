(function () {
  var root = document.documentElement;
  var header = document.querySelector(".topbar");
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var sections = ["about", "work", "skills", "projects", "experience", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var stageKeys = {
    "1": "#about",
    "2": "#work",
    "3": "#skills",
    "4": "#projects",
    "5": "#experience",
    "6": "#contact"
  };
  var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktopQuery = window.matchMedia("(min-width: 1024px)");

  root.classList.add("js");
  if (!motionQuery.matches) root.classList.add("motion");

  function reduced() {
    return motionQuery.matches;
  }

  function setNav(open) {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
  }

  function closeNav(focusToggle) {
    var wasOpen = menuBtn && menuBtn.getAttribute("aria-expanded") === "true";
    setNav(false);
    if (focusToggle && wasOpen && menuBtn) menuBtn.focus();
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") !== "true";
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
    if (!menuBtn || menuBtn.getAttribute("aria-expanded") !== "true") return;
    if (header && header.contains(event.target)) return;
    closeNav(false);
  });

  document.addEventListener("keydown", function (event) {
    var open = menuBtn && menuBtn.getAttribute("aria-expanded") === "true";

    if (event.key === "Escape") {
      closeNav(true);
      return;
    }

    if (open && event.key === "Tab" && nav) {
      var items = [menuBtn].concat(Array.prototype.slice.call(nav.querySelectorAll("a")));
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

    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target && event.target.closest && event.target.closest("input, textarea, select, button")) return;
    var target = stageKeys[event.key];
    if (!target) return;
    var section = document.querySelector(target);
    if (!section) return;
    event.preventDefault();
    section.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    closeNav(false);
  });

  function onDesktopChange(event) {
    if (event.matches) closeNav(false);
  }

  if (desktopQuery.addEventListener) desktopQuery.addEventListener("change", onDesktopChange);
  else if (desktopQuery.addListener) desktopQuery.addListener(onDesktopChange);

  function paintNav() {
    var activeIndex = -1;
    if (sections.length) {
      var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd) {
        activeIndex = sections.length - 1;
      } else {
        var line = (header ? header.offsetHeight : 0) + 28;
        sections.forEach(function (section, index) {
          if (section.getBoundingClientRect().top <= line) activeIndex = index;
        });
      }
    }
    var currentId = activeIndex >= 0 ? sections[activeIndex].id : "";
    links.forEach(function (link) {
      var href = (link.getAttribute("href") || "").slice(1);
      var isCta = link.parentElement && link.parentElement.classList.contains("nav-cta");
      if (!isCta && currentId && href === currentId) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  var frame = 0;
  function requestPaint() {
    if (frame) return;
    frame = window.requestAnimationFrame(function () {
      frame = 0;
      paintNav();
    });
  }

  paintNav();
  window.addEventListener("scroll", requestPaint, { passive: true });
  window.addEventListener("resize", requestPaint);

  var filters = document.querySelector(".filters");
  var filterButtons = filters ? Array.prototype.slice.call(filters.querySelectorAll("[data-filter]")) : [];
  var skillCards = Array.prototype.slice.call(document.querySelectorAll("[data-skill]"));
  if (filters && filterButtons.length) {
    filters.hidden = false;
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var name = button.getAttribute("data-filter");
        filterButtons.forEach(function (other) {
          var on = other === button;
          other.classList.toggle("is-on", on);
          other.setAttribute("aria-pressed", on ? "true" : "false");
        });
        skillCards.forEach(function (card) {
          var show = name === "all" || card.getAttribute("data-skill") === name;
          card.hidden = !show;
        });
      });
    });
  }

  var tickerBtn = document.querySelector(".ticker-toggle");
  var tickerBar = document.querySelector(".ticker-bar");
  if (tickerBtn && tickerBar) {
    tickerBtn.addEventListener("click", function () {
      var paused = tickerBtn.getAttribute("aria-pressed") === "true";
      tickerBtn.setAttribute("aria-pressed", paused ? "false" : "true");
      tickerBtn.textContent = paused ? "Pause" : "Play";
      tickerBar.classList.toggle("is-paused", !paused);
    });
  }

  var roleEl = document.getElementById("role-text");
  if (roleEl && root.classList.contains("motion")) {
    var roles = (roleEl.getAttribute("data-roles") || "").split("|").filter(Boolean);
    var roleIndex = 0;
    var charIndex = roles.length ? roles[0].length : 0;
    var deleting = false;
    function tickRole() {
      if (!roles.length || reduced()) return;
      var word = roles[roleIndex];
      if (!deleting) {
        charIndex += 1;
        roleEl.textContent = word.slice(0, charIndex);
        if (charIndex >= word.length) {
          deleting = true;
          window.setTimeout(tickRole, 1600);
          return;
        }
      } else {
        charIndex -= 1;
        roleEl.textContent = word.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }
      window.setTimeout(tickRole, deleting ? 42 : 78);
    }
    window.setTimeout(tickRole, 1400);
  }

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener("change", function () {
      root.classList.toggle("motion", !reduced());
    });
  }
})();
