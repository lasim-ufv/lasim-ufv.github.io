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

  /* ---- Fundo animado da página inicial: moléculas em "vibração térmica" ----
     Todas iguais: esfera verde no centro, duas esferas brancas nas pontas e ligações brancas.
     Para deixar mais (ou menos) visível, ajuste os valores de MOL abaixo.            */
  var MOL = {
    density: 1 / 11000,   // moléculas por px² (quanto maior, mais moléculas)
    max: 70,              // limite de moléculas
    opacity: 0.55,        // opacidade geral das moléculas (0 = invisível, 1 = total)
    size: 1,              // tamanho (1 = padrão)
    speed: 0.15           // velocidade de deriva
  };
  var canvas = document.querySelector("[data-molecules]");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var mols = [], W = 0, H = 0, running = false, visible = true, rafId = null, DPR = 1;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var rand = function (a, b) { return a + Math.random() * (b - a); };
    var spriteGreen, spriteWhite;

    // Esferas com brilho (desenhadas uma vez e reaproveitadas em todos os quadros)
    function sphere(r, c0, c1, c2, stroke) {
      var d = Math.ceil((r + 2) * 2 * DPR), cv = document.createElement("canvas");
      cv.width = cv.height = d;
      var g = cv.getContext("2d"), c = d / 2, R = r * DPR;
      var grad = g.createRadialGradient(c - R * .35, c - R * .38, R * .1, c, c, R);
      grad.addColorStop(0, c0); grad.addColorStop(.6, c1); grad.addColorStop(1, c2);
      g.fillStyle = grad; g.beginPath(); g.arc(c, c, R, 0, 6.283); g.fill();
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2 * DPR; g.stroke(); }
      return { cv: cv, r: d / 2 / DPR };
    }
    function makeSprites() {
      spriteGreen = sphere(6.5 * MOL.size, "#3C7A67", "#0B3D32", "#062C24");
      spriteWhite = sphere(4.4 * MOL.size, "#FFFFFF", "#F6F8F7", "#D9E2DD", "rgba(6, 44, 36, .22)");
    }
    function makeMols() {
      var n = Math.min(MOL.max, Math.round(W * H * MOL.density));
      mols = [];
      for (var i = 0; i < n; i++) {
        mols.push({ x: rand(0, W), y: rand(0, H), a: rand(0, 6.283), va: rand(-.004, .004),
          vx: rand(-MOL.speed, MOL.speed), vy: rand(-MOL.speed, MOL.speed), ph: rand(0, 6.283), s: rand(.85, 1.2) });
      }
    }
    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      makeSprites(); makeMols();
    }
    function ball(sp, x, y, s) { var r = sp.r * s; ctx.drawImage(sp.cv, x - r, y - r, r * 2, r * 2); }
    function draw(t, move) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = MOL.opacity;
      ctx.lineCap = "round";
      for (var i = 0; i < mols.length; i++) {
        var o = mols[i];
        if (move) {
          o.vx += rand(-.012, .012); o.vy += rand(-.012, .012);
          if (Math.hypot(o.vx, o.vy) > MOL.speed * 1.6) { o.vx *= .9; o.vy *= .9; }
          o.x += o.vx; o.y += o.vy; o.va += rand(-.0006, .0006); o.va *= .995; o.a += o.va;
          if (o.x < -25) o.x = W + 25; if (o.x > W + 25) o.x = -25;
          if (o.y < -25) o.y = H + 25; if (o.y > H + 25) o.y = -25;
        }
        var k = o.s * MOL.size;
        var stretch = 1 + .1 * Math.sin(t / 110 + o.ph), bend = .1 * Math.sin(t / 170 + o.ph);
        var len = 16 * k * stretch, half = .91 + bend;
        var x1 = o.x + len * Math.cos(o.a - half), y1 = o.y + len * Math.sin(o.a - half);
        var x2 = o.x + len * Math.cos(o.a + half), y2 = o.y + len * Math.sin(o.a + half);
        // ligação branca com contorno sutil (para aparecer sobre o fundo cinza claro)
        ctx.strokeStyle = "rgba(6, 44, 36, .18)"; ctx.lineWidth = 5.2 * k;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(o.x, o.y); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3.2 * k;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(o.x, o.y); ctx.lineTo(x2, y2); ctx.stroke();
        ball(spriteWhite, x1, y1, o.s); ball(spriteWhite, x2, y2, o.s); ball(spriteGreen, o.x, o.y, o.s);
      }
      ctx.globalAlpha = 1;
    }
    function frame(t) { draw(t, true); rafId = window.requestAnimationFrame(frame); }
    function update() {
      var should = !reduceMotion && visible && !document.hidden;
      if (should && !running) { running = true; rafId = window.requestAnimationFrame(frame); }
      else if (!should && running) { running = false; window.cancelAnimationFrame(rafId); }
    }
    resize();
    draw(0, false);                       // quadro estático (também para quem prefere menos movimento)
    var rt;
    var onResize = function () { clearTimeout(rt); rt = setTimeout(function () { resize(); draw(0, false); }, 150); };
    // a altura do destaque muda quando fontes e imagens terminam de carregar: acompanha o tamanho real
    if ("ResizeObserver" in window) new ResizeObserver(onResize).observe(canvas);
    else window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", update);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; update(); }).observe(canvas);
    }
    update();
  }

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
    // Vídeos: só o slide visível toca; os outros ficam parados no início
    var videos = Array.prototype.map.call(slides, function (s) { return s.querySelector("[data-slide-video]"); });
    function syncVideos() {
      videos.forEach(function (v, k) {
        if (!v) return;
        if (reduce) {                                   // quem prefere menos movimento dá o play
          v.controls = true;
          if (k !== current) v.pause();
          return;
        }
        if (k === current && !userPaused) {
          v.loop = hoverPaused;
          var p = v.play();
          if (p && p.catch) p.catch(function () { v.controls = true; videoBlocked = true; start(); });
        } else {
          v.pause();
          if (k !== current) { try { v.currentTime = 0; } catch (e) { /* ignorado */ } }
        }
      });
    }
    var videoBlocked = false;
    videos.forEach(function (v, k) {
      if (!v) return;
      v.addEventListener("ended", function () {
        if (k !== current) return;
        if (userPaused || hoverPaused) { v.currentTime = 0; if (!userPaused) v.play(); return; }
        goTo(current + 1, false); start();
      });
    });
    function goTo(i, announce) {
      i = (i + n) % n;
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
      setActive(i);
      syncVideos();
      if (announce && live) {
        var title = slides[i].querySelector(".slide-title");
        live.textContent = (i + 1) + " / " + n + (title ? " – " + title.textContent : "");
      }
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      // num slide com vídeo, quem avança é o fim do vídeo (evento "ended"), não o relógio
      if (videos[current] && !reduce && !videoBlocked) return;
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
    if (pauseBtn) pauseBtn.addEventListener("click", function () { userPaused = !userPaused; updatePauseBtn(); syncVideos(); start(); });

    // Teclado: setas esquerda/direita quando o carrossel está em foco
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goTo(current + 1, true); start(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(current - 1, true); start(); }
    });
    // Pausa enquanto o mouse está em cima ou algo dentro tem foco
    root.addEventListener("mouseenter", function () { hoverPaused = true; stop(); if (videos[current]) videos[current].loop = true; });
    root.addEventListener("mouseleave", function () { hoverPaused = false; if (videos[current]) videos[current].loop = false; start(); });
    root.addEventListener("focusin", function () { hoverPaused = true; stop(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { hoverPaused = false; start(); } });
    document.addEventListener("visibilitychange", start);

    // Arrastar com o dedo / rolar: atualiza o indicador ao final da rolagem
    var scrollTimer;
    track.addEventListener("scroll", function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
        if (i !== current) { setActive(Math.max(0, Math.min(n - 1, i))); syncVideos(); start(); }
      }, 120);
    }, { passive: true });
    track.addEventListener("touchstart", function () { stop(); }, { passive: true });
    window.addEventListener("resize", function () { track.scrollTo({ left: current * track.clientWidth, behavior: "auto" }); });

    setActive(0);
    updatePauseBtn();
    syncVideos();
    start();
  });

  /* ---- Busca nas publicações ------------------------------------------ */
  var search = document.querySelector("[data-pub-search]");
  if (search) {
    var pubs = document.querySelectorAll("[data-pub]");
    var years = document.querySelectorAll("[data-pub-year]");
    var count = document.querySelector("[data-pub-count]");
    var empty = document.querySelector("[data-pub-empty]");
    var yearNavs = document.querySelectorAll("[data-pub-years]");
    var sections = document.querySelectorAll("[data-pub-section]");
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
      Array.prototype.forEach.call(yearNavs, function (nav) { nav.hidden = terms.length > 0; });
      Array.prototype.forEach.call(sections, function (sec) {
        sec.hidden = !sec.querySelector("[data-pub]:not([hidden])");
      });
    });
  }
})();
