/* عزيز — portfolio v2: motion engine (no libraries) */
(function () {
  "use strict";

  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  var AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  function num(n, lang) {
    var s = String(n);
    if (lang !== "en") s = s.replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
    return s;
  }
  function lang() { return html.getAttribute("data-lang") === "en" ? "en" : "ar"; }

  /* ---------- year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- pointer state ---------- */
  var ptr = { x: window.innerWidth / 2, y: window.innerHeight / 2, tx: window.innerWidth / 2, ty: window.innerHeight / 2 };

  if (fine) {
    window.addEventListener("pointermove", function (e) {
      ptr.tx = e.clientX; ptr.ty = e.clientY;
      document.body.classList.add("has-ptr");
    }, { passive: true });
  }

  /* ---------- cursor ---------- */
  var cursor = document.getElementById("cursor");
  var curDot = cursor && cursor.querySelector(".cur-dot");
  var curRing = cursor && cursor.querySelector(".cur-ring");
  var cur = { x: ptr.x, y: ptr.y, rx: ptr.x, ry: ptr.y };

  if (cursor && fine && !reduce) {
    document.addEventListener("pointerenter", function () { cursor.classList.add("on"); });
    document.addEventListener("pointerleave", function () { cursor.classList.remove("on"); });
    document.querySelectorAll("a,button,.card,.chip,.stage-row,.mail").forEach(function (el) {
      el.addEventListener("pointerenter", function () { cursor.classList.add("grow"); });
      el.addEventListener("pointerleave", function () { cursor.classList.remove("grow"); });
    });
  }

  /* ---------- scroll driven elements ---------- */
  var hero = document.getElementById("hero");
  var scrollBar = document.getElementById("scrollBar");
  var scrollFill = scrollBar && scrollBar.querySelector("i");
  var chapters = Array.prototype.slice.call(document.querySelectorAll(".ch"));
  var lastCh = -1;

  function frame() {
    ptr.x = lerp(ptr.x, ptr.tx, 0.12);
    ptr.y = lerp(ptr.y, ptr.ty, 0.12);

    if (cursor && fine && !reduce) {
      cur.x = lerp(cur.x, ptr.tx, 0.35);
      cur.y = lerp(cur.y, ptr.ty, 0.35);
      cur.rx = lerp(cur.rx, ptr.tx, 0.14);
      cur.ry = lerp(cur.ry, ptr.ty, 0.14);
      if (curDot) curDot.style.transform = "translate3d(" + cur.x + "px," + cur.y + "px,0)";
      if (curRing) curRing.style.transform = "translate3d(" + cur.rx + "px," + cur.ry + "px,0)";
    }

    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var prog = docH > 0 ? clamp(window.scrollY / docH, 0, 1) : 0;
    if (scrollFill) scrollFill.style.width = (prog * 100).toFixed(2) + "%";

    if (hero) {
      var r = hero.getBoundingClientRect();
      var span = r.height - window.innerHeight;
      var p = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
      hero.style.setProperty("--hp", p.toFixed(4));
      hero.style.setProperty("--mx", ((ptr.x / window.innerWidth) - 0.5).toFixed(3));
      hero.style.setProperty("--my", ((ptr.y / window.innerHeight) - 0.5).toFixed(3));
      if (chapters.length) {
        var idx = p < 0.3 ? 0 : p < 0.62 ? 1 : 2;
        if (idx !== lastCh) {
          lastCh = idx;
          chapters.forEach(function (c, i) { c.classList.toggle("on", i === idx); });
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- nav ---------- */
  var nav = document.getElementById("nav");
  var burger = document.getElementById("burger");
  var links = document.getElementById("navLinks");

  function onScrollNav() {
    if (nav) nav.classList.toggle("solid", window.scrollY > 40);
  }
  onScrollNav();
  window.addEventListener("scroll", onScrollNav, { passive: true });

  if (burger) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- reveals (stagger by index inside a group) ---------- */
  var rvs = Array.prototype.slice.call(document.querySelectorAll(".rv"));
  document.querySelectorAll(".works, .price-grid, .stats-grid, .craft-body, .svc-grid, .q-grid").forEach(function (group) {
    Array.prototype.slice.call(group.querySelectorAll(".rv")).forEach(function (el, i) {
      el.style.setProperty("--d", String(i % 6));
    });
  });

  var bands = Array.prototype.slice.call(document.querySelectorAll(".band"));
  var sheads = Array.prototype.slice.call(document.querySelectorAll(".shead"));

  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.06 });
    rvs.forEach(function (el) { io.observe(el); });
    sheads.forEach(function (el) { io.observe(el); });
    bands.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add("in"); });
    sheads.forEach(function (el) { el.classList.add("in"); });
    bands.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  function runCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var prefix = el.getAttribute("data-prefix") || "";
    var l = lang();
    if (reduce) { el.textContent = prefix + num(target, l); return; }
    var t0 = null, dur = 1400;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = clamp((ts - t0) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = prefix + num(Math.round(target * eased), l);
      if (k < 1) requestAnimationFrame(step);
      else el.textContent = prefix + num(target, l);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCount);
  }

  /* ---------- showreel HUD ---------- */
  var reel = document.getElementById("reel");
  var reelTime = document.getElementById("reelTime");
  var reelProg = document.getElementById("reelProg");

  function fmt(t) {
    var f = Math.floor((t % 1) * 24);
    var s = Math.floor(t);
    return "00:" + pad(Math.floor(s / 60)) + ":" + pad(s % 60) + ":" + pad(f);
  }
  function reelTick() {
    if (!reel) return;
    var d = reel.duration || 24;
    var t = reel.currentTime || 0;
    if (reelTime) reelTime.textContent = fmt(t);
    if (reelProg) reelProg.style.width = Math.min(100, (t / d) * 100) + "%";
  }
  if (reel) {
    reel.addEventListener("timeupdate", reelTick);
    reel.addEventListener("loadedmetadata", reelTick);
    var pr = reel.play();
    if (pr && typeof pr.catch === "function") pr.catch(function () {});
    reelTick();
  }

  /* ---------- craft stages ---------- */
  var monitor = document.getElementById("monitor");
  var rows = Array.prototype.slice.call(document.querySelectorAll(".stage-row"));
  var monName = document.getElementById("monName");
  var monTc = document.getElementById("monTc");
  var monHint = document.getElementById("monHint");

  var STAGES = [
    { ar: "الفيرست كت", en: "First cut", hintAr: "قص → هيكل", hintEn: "trim → structure", tc: "00:00:04:12" },
    { ar: "الإيقاع", en: "Rhythm", hintAr: "نبض → تنفس", hintEn: "beat → breath", tc: "00:00:09:03" },
    { ar: "النص", en: "Type", hintAr: "يتقرأ في نص ثانية", hintEn: "readable in a blink", tc: "00:00:13:20" },
    { ar: "الجرافيك", en: "Graphics", hintAr: "يشرح، مش يزيّن", hintEn: "explain, don't decorate", tc: "00:00:17:08" },
    { ar: "الصوت", en: "Sound", hintAr: "تنضيف → ليفل → موازنة", hintEn: "clean → level → balance", tc: "00:00:20:16" },
    { ar: "الألوان", en: "Colour", hintAr: "تدرّج واحد للصورة", hintEn: "one grade, one look", tc: "00:00:23:11" }
  ];
  var stageIdx = 0;

  function setStage(idx) {
    if (!monitor || !STAGES[idx] || idx === stageIdx) {
      if (!monitor || !STAGES[idx]) return;
    }
    stageIdx = idx;
    var l = lang();
    monitor.setAttribute("data-stage", String(idx));
    if (monName) monName.textContent = STAGES[idx][l];
    if (monHint) monHint.textContent = STAGES[idx][l === "en" ? "hintEn" : "hintAr"];
    if (monTc) monTc.textContent = STAGES[idx].tc;
    rows.forEach(function (r, i) { r.classList.toggle("on", i === idx); });
  }

  rows.forEach(function (row, i) {
    row.setAttribute("tabindex", "0");
    row.setAttribute("role", "button");
    row.addEventListener("mouseenter", function () { setStage(i); });
    row.addEventListener("focus", function () { setStage(i); });
    row.addEventListener("click", function () { setStage(i); });
    row.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStage(i); }
    });
  });
  setStage(0);

  /* scroll-linked active stage while the craft section is on screen */
  var craft = document.getElementById("craft");
  if (craft && rows.length && !reduce) {
    window.addEventListener("scroll", function () {
      var cr = craft.getBoundingClientRect();
      if (cr.bottom < 0 || cr.top > window.innerHeight) return;
      var mid = window.innerHeight * 0.5;
      var best = 0, bestD = Infinity;
      rows.forEach(function (r, i) {
        var b = r.getBoundingClientRect();
        var d = Math.abs((b.top + b.bottom) / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      setStage(best);
    }, { passive: true });
  }

  /* ---------- works: filters ---------- */
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) { c.classList.toggle("is-on", c === chip); });
      cards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
        var show = f === "all" || cats.indexOf(f) > -1;
        if (show) {
          card.classList.remove("hide");
          requestAnimationFrame(function () { card.classList.remove("is-hidden"); });
        } else {
          card.classList.add("is-hidden");
          setTimeout(function () {
            if (card.classList.contains("is-hidden")) card.classList.add("hide");
          }, 320);
        }
      });
    });
  });

  /* ---------- works: pointer tilt ---------- */
  if (fine && !reduce) {
    cards.forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var b = card.getBoundingClientRect();
        var rx = ((e.clientY - b.top) / b.height - 0.5) * -5;
        var ry = ((e.clientX - b.left) / b.width - 0.5) * 5;
        card.style.setProperty("--rx", rx.toFixed(2) + "deg");
        card.style.setProperty("--ry", ry.toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- lightbox ---------- */
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbTitle = document.getElementById("lbTitle");
  var lbDesc = document.getElementById("lbDesc");
  var lbClose = document.getElementById("lbClose");
  var lbOpen = false;

  function openLb(card) {
    if (!lb) return;
    var l = lang();
    var img = card.querySelector(".card-media img");
    var poster = card.querySelector(".poster b");
    if (img) { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt || ""; lbImg.style.display = "block"; }
    else if (poster) { lbImg.removeAttribute("src"); lbImg.style.display = "none"; }
    if (lbTitle) lbTitle.textContent = card.getAttribute("data-title-" + l) || (card.querySelector("h3") ? card.querySelector("h3").textContent : "");
    if (lbDesc) lbDesc.textContent = card.getAttribute("data-desc-" + l) || "";
    lb.classList.add("on");
    lb.setAttribute("aria-hidden", "false");
    lbOpen = true;
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }
  function closeLb() {
    if (!lb || !lbOpen) return;
    lb.classList.remove("on");
    lb.setAttribute("aria-hidden", "true");
    lbOpen = false;
    document.body.style.overflow = "";
  }
  cards.forEach(function (card) {
    card.addEventListener("click", function () { openLb(card); });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); openLb(card); }
    });
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
  });
  if (lbClose) lbClose.addEventListener("click", closeLb);
  if (lb) lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    Array.prototype.slice.call(document.querySelectorAll(".btn, .mail, .chip")).forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var b = el.getBoundingClientRect();
        var dx = (e.clientX - (b.left + b.width / 2)) / b.width;
        var dy = (e.clientY - (b.top + b.height / 2)) / b.height;
        el.style.transform = "translate(" + (dx * 7).toFixed(2) + "px," + (dy * 5).toFixed(2) + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- active nav link ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navAs = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  if ("IntersectionObserver" in window && sections.length) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        navAs.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { sio.observe(s); });
  }

  /* ---------- timeline reveal ---------- */
  var tl = Array.prototype.slice.call(document.querySelectorAll(".ac-list li"));
  if ("IntersectionObserver" in window && tl.length) {
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); tio.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    tl.forEach(function (li) { tio.observe(li); });
  } else {
    tl.forEach(function (li) { li.classList.add("in"); });
  }

  /* ---------- language ---------- */
  var langBtn = document.getElementById("langBtn");

  function applyLang(l) {
    html.setAttribute("data-lang", l);
    html.setAttribute("lang", l);
    html.setAttribute("dir", l === "en" ? "ltr" : "rtl");

    document.querySelectorAll("[data-en]").forEach(function (el) {
      if (!el.dataset.ar) el.dataset.ar = el.innerHTML;
      el.innerHTML = l === "en" ? el.dataset.en : el.dataset.ar;
    });

    if (langBtn) langBtn.textContent = l === "en" ? "ع" : "EN";
    document.title = l === "en"
      ? "Aziz — Video editor & motion designer"
      : "عزيز — مونتير وموشن جرافيك";

    /* numbers that are not counters */
    counters.forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      el.textContent = (el.getAttribute("data-prefix") || "") + num(target, l);
    });

    if (monitor) setStage(stageIdx);
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      var next = lang() === "ar" ? "en" : "ar";
      applyLang(next);
      try { localStorage.setItem("aziz-lang", next); } catch (err) {}
    });
  }
  var saved = null;
  try { saved = localStorage.getItem("aziz-lang"); } catch (err) {}
  if (saved === "en") applyLang("en");

  /* ---------- boot ---------- */
  requestAnimationFrame(function () {
    document.body.classList.add("loaded");
  });
})();
