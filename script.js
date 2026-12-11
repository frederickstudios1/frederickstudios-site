/* Frederick Studios — Premier Studio Build · Loud v2
   Vera's interaction layer: all motion is transform/opacity, IO-triggered,
   reduced-motion safe. Mobile (<=760px) NEVER loads the hero video. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desktop = window.matchMedia("(min-width: 761px)");

  /* ---- Mobile nav ---- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("mainNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- Card 11 + Card 10: hide-on-scroll header, back-to-top past ~1200px ---- */
  var header = document.getElementById("siteHeader");
  var toTop = document.getElementById("toTop");
  /* ---- Social rail (2026-10-21): below 1280px, on subpages the mini-rail
     waits until the visitor scrolls past the hero band (300px) so it never
     sits on a page title; the homepage keeps it in view (art zone). ---- */
  var rail = document.querySelector(".social-rail");
  var railWaits = !!rail
    && window.matchMedia("(max-width: 1279.98px)").matches
    && window.location.pathname !== "/";
  if (railWaits) rail.classList.add("rail-wait");
  /* ---- Social rail, scroll-aware (2026-10-21 late, Brad's order): while
     the page is actively scrolling the rail parks (.rail-away, styles.css);
     ~400ms after the last scroll event it pops back — the header's
     get-out-of-the-way instinct (Card 11), timed to the scroll itself
     rather than the direction. Guards: a pointer over the rail or keyboard
     focus inside it holds it in place — it never hides from a visitor who
     is reaching for it. Composes with the wait rule above and with the
     display:none suppressions (story pages, contact mobile): visible =
     base-visible AND not scrolling. ---- */
  var railAwayTimer = null;
  var railHeld = false;
  var railLastScrollT = 0;
  function railSetAway(away) {
    if (!rail) return;
    if (away && railHeld) return;
    rail.classList.toggle("rail-away", away);
  }
  function railNoteScroll() {
    railLastScrollT = Date.now();
    railSetAway(true);
    if (railAwayTimer) clearTimeout(railAwayTimer);
    railAwayTimer = setTimeout(function () { railSetAway(false); }, 400);
  }
  function railHold(on) {
    railHeld = on;
    if (on) {
      if (railAwayTimer) clearTimeout(railAwayTimer);
      railSetAway(false);
    } else if (Date.now() - railLastScrollT < 400) {
      railNoteScroll();
    }
  }
  if (rail) {
    window.addEventListener("scroll", railNoteScroll, { passive: true });
    rail.addEventListener("pointerenter", function () { railHold(true); });
    rail.addEventListener("pointerleave", function () { railHold(false); });
    rail.addEventListener("focusin", function () { railHold(true); });
    rail.addEventListener("focusout", function () {
      /* Tabbing link-to-link inside the rail fires focusout first; only
         release the hold once focus has truly left the rail. */
      setTimeout(function () {
        if (!rail.contains(document.activeElement)) railHold(false);
      }, 0);
    });
  }
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY || 0;
    if (header) {
      if (y > lastY && y > 160 && !(nav && nav.classList.contains("open"))) {
        header.classList.add("hide");
      } else {
        header.classList.remove("hide");
      }
    }
    if (toTop) toTop.classList.toggle("show", y > 1200);
    if (railWaits) rail.classList.toggle("rail-show", y > 300);
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---- Card 1: hero entrance — video settles, lines rise, lockup lands last ----
     Inject the video sources at both widths (Brad's order, 2026-11-09):
     the desktop pair at >=761px, the scaled mobile pair below it.
     Reduced-motion visitors get no video at any width. Fires on canplay;
     600ms fallback so the poster path never waits. */
  var heroDone = false;
  function heroIn() {
    if (heroDone) return;
    heroDone = true;
    document.body.classList.add("hero-in");
  }
  var video = document.getElementById("heroVideo");
  if (video && !reduced) {
    var s1 = document.createElement("source");
    s1.src = video.getAttribute(desktop.matches ? "data-webm" : "data-webm-mobile"); s1.type = "video/webm";
    var s2 = document.createElement("source");
    s2.src = video.getAttribute(desktop.matches ? "data-mp4" : "data-mp4-mobile"); s2.type = "video/mp4";
    video.appendChild(s1); video.appendChild(s2);
    video.addEventListener("canplay", function () {
      video.classList.add("playing");
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
      heroIn();
    });
    video.load();
    setTimeout(heroIn, 2500); /* hard fallback: copy never waits on the stream */
  } else {
    setTimeout(heroIn, 600);
  }

  /* Hero video pause/play button removed by Brad's order (2026-11-09).
     The ambient loop still never loads under reduced motion, and the
     reduced-motion CSS hides the video element outright. */

  /* ---- Cards 2/6/8/9: IO reveals — stagger grids, Ken Burns imagery, arrivals ---- */
  function cleanup(el) {
    setTimeout(function () { el.classList.remove("rv", "in", "img-rv"); }, 1600);
  }
  function stagger(grid, stepDesktop, stepMobile) {
    if (!grid) return;
    var step = desktop.matches ? stepDesktop : stepMobile;
    var items = grid.querySelectorAll(".rv");
    items.forEach(function (el, i) {
      el.style.setProperty("--d", ((i % 3) * step) + "ms");
    });
  }
  stagger(document.querySelector(".card-grid"), 90, 70);
  stagger(document.querySelector(".work-grid"), 90, 70);
  stagger(document.querySelector(".card-grid.three"), 90, 70);

  var io = null;
  function reveal(el) {
    if (el.classList.contains("in")) return;
    el.classList.add("in");
    cleanup(el);
    if (io) io.unobserve(el);
  }
  if ("IntersectionObserver" in window && !reduced) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) reveal(en.target); });
    }, { threshold: 0.15 });
    document.querySelectorAll(".rv, .img-rv").forEach(function (el) { io.observe(el); });
    /* Fallback sweep: IO can miss elements under fast flicks, smooth-scroll
       storms, or anchor jumps. Any reveal element at/above the fold line —
       including ones already scrolled past — gets its final state. */
    var sweepQueued = false;
    function sweep() {
      sweepQueued = false;
      var vh = window.innerHeight;
      document.querySelectorAll(".rv:not(.in), .img-rv:not(.in)").forEach(function (el) {
        var r = el.getBoundingClientRect();
        var line = el.hasAttribute("data-threshold") ? vh * 0.8 : vh * 0.94;
        if (r.top < line) reveal(el);
      });
    }
    function queueSweep() {
      if (sweepQueued) return;
      sweepQueued = true;
      requestAnimationFrame(sweep);
    }
    window.addEventListener("scroll", queueSweep, { passive: true });
    window.addEventListener("resize", queueSweep);
    queueSweep();
  } else {
    document.querySelectorAll(".rv, .img-rv").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Card 7 (as amended by the Principal): testimonial carousel, 10s,
          dots, pause on hover/touch, resume 1.5s after leave ---- */
  (function () {
    var wrap = document.getElementById("testimonials");
    var slides = document.querySelectorAll("#testimonials .t-slide");
    var dots = document.querySelectorAll("#testimonials .t-dot");
    if (!wrap || slides.length < 2) return;
    var i = 0, timer = null, resumeTimer = null;
    function go(n) {
      slides[i].classList.remove("is-active");
      if (dots[i]) dots[i].classList.remove("is-active");
      i = (n + slides.length) % slides.length;
      slides[i].classList.add("is-active");
      if (dots[i]) dots[i].classList.add("is-active");
    }
    function start() { stop(); timer = setInterval(function () { go(i + 1); }, 10000); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    function pause() { stop(); if (resumeTimer) clearTimeout(resumeTimer); }
    function resume() { resumeTimer = setTimeout(start, 1500); }
    wrap.addEventListener("mouseenter", pause);
    wrap.addEventListener("mouseleave", resume);
    wrap.addEventListener("touchstart", pause, { passive: true });
    wrap.addEventListener("touchend", resume, { passive: true });
    /* a11y fix (2026-11-06: WCAG 2.2.2): pause while keyboard focus is
       inside the carousel, mirroring the hover behavior */
    wrap.addEventListener("focusin", pause);
    wrap.addEventListener("focusout", resume);
    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        go(parseInt(d.getAttribute("data-slide"), 10) || 0);
        start();
      });
    });
    start();
  })();

  /* ---- Contact form (unchanged mechanics from v1) ---- */
  var form = document.getElementById("contactForm");
  if (form) {
    var errBox = document.getElementById("formError");
    var okBox = document.getElementById("formSuccess");
    var submitBtn = form.querySelector(".btn-submit");

    function showError(msg) {
      errBox.textContent = msg;
      errBox.hidden = false;
      okBox.hidden = true;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errBox.hidden = true;
      okBox.hidden = true;

      var data = {
        name: form.name.value.trim(),
        company: form.company.value.trim(),
        email: form.email.value.trim(),
        phone: form.phone.value.trim(),
        project_type: form.project_type.value,
        message: form.message.value.trim(),
        website: form.website.value /* honeypot */
      };

      /* Visitor journey (2026-11-15): attach this session's captured
         page sequence when the tracker is present. Never blocks a send. */
      try { if (window.FSJourney) data.journey = window.FSJourney.payload(); } catch (e) {}

      if (!data.name || !data.company || !data.email || !data.project_type || !data.message) {
        showError("Please fill in your name, company or business name, email, project type, and a few words about the project.");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        showError("That email doesn’t look right. Mind checking it?");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";

      fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          if (!res.ok) throw new Error("send failed");
          return res.json();
        })
        .then(function () {
          if (window.gtag) { gtag("event", "generate_lead", { method: "contact_form" }); }
          form.reset();
          okBox.hidden = false;
          submitBtn.textContent = "Start a Project";
          submitBtn.disabled = false;
          okBox.scrollIntoView({ behavior: "smooth", block: "center" });
        })
        .catch(function () {
          submitBtn.textContent = "Start a Project";
          submitBtn.disabled = false;
          showError("Something went wrong sending that. Please call us at (310) 693-5978 or email info@frederickstudios.com and we’ll take it from there.");
        });
    });
  }
})();

/* ---- Starfield parallax (Brad, 2026-10-30): feeds --sf-y from scroll
   progress; the fixed starfield layer (styles.css body::before) drifts
   up to 28vh across the page's full scroll — slower than the content,
   on phone browsers too. Reduced-motion visitors get a still field. */
(function(){
  if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var body = document.body, doc = document.documentElement, ticking = false;
  function update(){
    ticking = false;
    var y = Math.min((window.scrollY || doc.scrollTop || 0) * 0.2, window.innerHeight * 0.8);
    body.style.setProperty("--sf-y", y.toFixed(1) + "px");
  }
  function onScroll(){
    if(!ticking){ ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener("scroll", onScroll, {passive:true});
  window.addEventListener("resize", onScroll);
  update();
})();

/* ---- Visitor journey capture (2026-11-15, lead visitor picture) ----
   First-party, session-scoped: keeps this session's page sequence in
   sessionStorage (paths + second offsets; landing, referrer and UTM
   captured at session start) so a form submission can carry its own
   exact journey. Paths and times only — no keystrokes, no form content.
   Exposes window.FSJourney.payload() for the form code. */
(function () {
  var KEY = "fsj1";
  function load() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }
  function save(j) {
    try { sessionStorage.setItem(KEY, JSON.stringify(j)); } catch (e) {}
  }
  function deviceKind() {
    var ua = navigator.userAgent || "";
    if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
    if (/Mobi|iPhone|iPod|Android|webOS|BlackBerry/i.test(ua)) return "mobile";
    return "desktop";
  }
  function gaClientId() {
    try {
      var m = document.cookie.match(/(?:^|;\s*)_ga=GA\d\.\d\.(\d+\.\d+)/);
      return m ? m[1] : "";
    } catch (e) { return ""; }
  }
  var now = Date.now();
  var j = load();
  if (!j || !j.start) {
    j = {
      v: 1,
      start: now,
      landing: window.location.pathname + window.location.search,
      referrer: document.referrer || "",
      pages: []
    };
  }
  var path = window.location.pathname;
  var last = j.pages.length ? j.pages[j.pages.length - 1] : null;
  if (!last || last.p !== path) {
    j.pages.push({ p: path, t: Math.max(0, Math.round((now - j.start) / 1000)) });
    if (j.pages.length > 50) j.pages = j.pages.slice(j.pages.length - 50);
  }
  save(j);
  window.FSJourney = {
    payload: function () {
      var cur = load() || j;
      var utm = {};
      try {
        var q = new URLSearchParams((cur.landing.split("?")[1] || ""));
        ["source", "medium", "campaign"].forEach(function (k) {
          var v = q.get("utm_" + k);
          if (v) utm[k] = v.slice(0, 100);
        });
      } catch (e) {}
      var out = {
        started_at: new Date(cur.start).toISOString(),
        landing: cur.landing,
        referrer: cur.referrer || "",
        pages: cur.pages,
        duration_s: Math.max(0, Math.round((Date.now() - cur.start) / 1000)),
        device: deviceKind()
      };
      if (Object.keys(utm).length) out.utm = utm;
      var cid = gaClientId();
      if (cid) out.ga_client_id = cid;
      return out;
    }
  };
})();


/* Cookie notice (2026-11-18, Brad's order): one-time bar carrying the studio's
   data standard in plain words. Acceptance is kept in localStorage (no new
   cookie). The studio's own flagged browsers (fs_internal) never see it. */
(function () {
  try {
    if (/(?:^|;\s*)fs_internal=1(?:;|$)/.test(document.cookie)) return;
    if (localStorage.getItem("fs_cookie_ok") === "1") return;
  } catch (e) {}
  function show() {
    if (document.getElementById("cookieBar")) return;
    var bar = document.createElement("div");
    bar.id = "cookieBar";
    bar.className = "cookie-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Cookie notice");
    bar.innerHTML = "<p class=\"cookie-bar-text\">We use cookies to see how this site gets used and to make it better. What you tell us stays with us: we never sell your information, and we never hand it to anyone for their marketing. You\u2019re a guest here, and we\u2019ve got your back. <a href=\"/privacy/\">Privacy Policy</a></p>" +
      "<button class=\"cookie-bar-btn\" type=\"button\">I Understand</button>";
    document.body.appendChild(bar);
    bar.querySelector(".cookie-bar-btn").addEventListener("click", function () {
      try { localStorage.setItem("fs_cookie_ok", "1"); } catch (e) {}
      bar.classList.add("cookie-bar-hide");
      setTimeout(function () { bar.remove(); }, 350);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show); else show();
})();
