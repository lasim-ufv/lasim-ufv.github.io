/* LaSIM – interações do site (menu, idioma, voltar ao topo, busca de publicações) */
(function () {
  "use strict";
  var cfg = window.LASIM || {};
  var header = document.querySelector("[data-header]");
  var navToggle = document.querySelector("[data-nav-toggle]");

  /* ---- Preferência de idioma ---------------------------------------- */
  function getPref() { try { return localStorage.getItem("lasim-lang"); } catch (e) { return null; } }
  function setPref(v) { try { localStorage.setItem("lasim-lang", v); } catch (e) { /* ignorado */ } }

  var langSwitch = document.querySelector("[data-lang-switch]");
  if (langSwitch) {
    langSwitch.addEventListener("click", function () { setPref(langSwitch.getAttribute("data-lang-switch")); });
  }
  // Primeira visita à página inicial em inglês com navegador em português -> /pt/
  if (cfg.autoRedirect && cfg.isHome && cfg.lang === "en" && !getPref()) {
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    if (/^pt/i.test(nav) && langSwitch) {
      setPref("pt");
      window.location.replace(langSwitch.href);
      return;
    }
  }

  /* ---- Cabeçalho ao rolar e botão "voltar ao topo" -------------------- */
  var toTop = document.querySelector("[data-to-top]");
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 40);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) {
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---- Menu para celular ---------------------------------------------- */
  function closeNav() {
    if (!header || !navToggle) return;
    header.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
  if (navToggle && header) {
    navToggle.addEventListener("click", function () {
      var open = !header.classList.contains("is-open");
      header.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 960) closeNav(); });
  }

  /* ---- Submenu (Research) --------------------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-sub]"), function (item) {
    var btn = item.querySelector("[data-sub-toggle]");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("click", function (e) {
    if (window.innerWidth <= 960) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-sub].is-open"), function (item) {
      if (!item.contains(e.target)) {
        item.classList.remove("is-open");
        var b = item.querySelector("[data-sub-toggle]");
        if (b) b.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* ---- Carrossel de projetos -------------------------------------------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-carousel]"), function (root) {
    var track = root.querySelector("[data-track]");
    var slides = root.querySelectorAll("[data-slide]");
    var dots = root.querySelectorAll("[data-dot]");
    var controls = root.querySelector("[data-controls]");
    var pauseBtn = root.querySelector("[data-pause]");
    var live = root.querySelector("[data-live]");
    var n = slides.length;
    if (!track || n < 2) return;
    if (controls) controls.hidden = false;

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var interval = parseInt(root.getAttribute("data-interval"), 10) || 7000;
    var current = 0, timer = null;
    var userPaused = reduce;          // sem animação automática para quem prefere menos movimento
    var hoverPaused = false;

    function setActive(i) {
      current = i;
      Array.prototype.forEach.call(dots, function (d, k) { d.setAttribute("aria-current", k === i ? "true" : "false"); });
      Array.prototype.forEach.call(slides, function (s, k) {
        s.setAttribute("aria-hidden", k === i ? "false" : "true");
        Array.prototype.forEach.call(s.querySelectorAll("a"), function (a) { a.tabIndex = k === i ? 0 : -1; });
      });
    }
    function goTo(i, announce) {
      i = (i + n) % n;
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
      setActive(i);
      if (announce && live) {
        var title = slides[i].querySelector(".slide-title");
        live.textContent = (i + 1) + " / " + n + (title ? " – " + title.textContent : "");
      }
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (!userPaused && !hoverPaused && !document.hidden) timer = setInterval(function () { goTo(current + 1, false); }, interval);
    }
    function updatePauseBtn() {
      root.classList.toggle("is-paused", userPaused);
      if (pauseBtn) pauseBtn.setAttribute("aria-label", pauseBtn.getAttribute(userPaused ? "data-label-play" : "data-label-pause"));
    }

    var prev = root.querySelector("[data-prev]"), next = root.querySelector("[data-next]");
    if (prev) prev.addEventListener("click", function () { goTo(current - 1, true); start(); });
    if (next) next.addEventListener("click", function () { goTo(current + 1, true); start(); });
    Array.prototype.forEach.call(dots, function (d) {
      d.addEventListener("click", function () { goTo(parseInt(d.getAttribute("data-dot"), 10), true); start(); });
    });
    if (pauseBtn) pauseBtn.addEventListener("click", function () { userPaused = !userPaused; updatePauseBtn(); start(); });

    // Teclado: setas esquerda/direita quando o carrossel está em foco
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(current + 1, true); start(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(current - 1, true); start(); }
    });
    // Pausa enquanto o mouse está em cima ou algo dentro tem foco
    root.addEventListener("mouseenter", function () { hoverPaused = true; stop(); });
    root.addEventListener("mouseleave", function () { hoverPaused = false; start(); });
    root.addEventListener("focusin", function () { hoverPaused = true; stop(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { hoverPaused = false; start(); } });
    document.addEventListener("visibilitychange", start);

    // Arrastar com o dedo / rolar: atualiza o indicador ao final da rolagem
    var scrollTimer;
    track.addEventListener("scroll", function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
        if (i !== current) { setActive(Math.max(0, Math.min(n - 1, i))); start(); }
      }, 120);
    }, { passive: true });
    track.addEventListener("touchstart", function () { stop(); }, { passive: true });
    window.addEventListener("resize", function () { track.scrollTo({ left: current * track.clientWidth, behavior: "auto" }); });

    setActive(0);
    updatePauseBtn();
    start();
  });

  /* ---- Busca nas publicações ------------------------------------------ */
  var search = document.querySelector("[data-pub-search]");
  if (search) {
    var pubs = document.querySelectorAll("[data-pub]");
    var years = document.querySelectorAll("[data-pub-year]");
    var count = document.querySelector("[data-pub-count]");
    var empty = document.querySelector("[data-pub-empty]");
    var yearNav = document.querySelector("[data-pub-years]");
    var norm = function (s) {
      return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    };
    Array.prototype.forEach.call(pubs, function (p) { p._text = norm(p.textContent); });
    search.addEventListener("input", function () {
      var terms = norm(search.value).split(/\s+/).filter(Boolean);
      var visible = 0;
      Array.prototype.forEach.call(pubs, function (p) {
        var ok = terms.every(function (t) { return p._text.indexOf(t) !== -1; });
        p.hidden = !ok;
        if (ok) visible++;
      });
      Array.prototype.forEach.call(years, function (y) {
        y.hidden = !y.querySelector("[data-pub]:not([hidden])");
      });
      if (count) count.textContent = visible;
      if (empty) empty.hidden = visible !== 0;
      if (yearNav) yearNav.hidden = terms.length > 0;
    });
  }
})();
