/* CCU hero — 3D service fan. Plain script: no libraries, no network.
   Cursor tilt, scroll depth, auto-cycle (paused on hover/focus/hidden tab).
   Does not touch forms, payments or any other section. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = document.querySelector(".hx");
  var fan = document.getElementById("fan");
  var header = document.getElementById("header");
  if (!hero) return;
  document.body.classList.add("hx-on");

  /* header contrast while over the dark hero */
  function updateHeader() {
    if (!header) return;
    header.classList.toggle("hx-over", hero.getBoundingClientRect().bottom > header.offsetHeight + 8);
  }
  addEventListener("scroll", updateHeader, { passive: true });
  addEventListener("resize", updateHeader);
  updateHeader();

  /* magnetic CTA buttons */
  if (!reduced && matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".hx .btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left) / r.width - 0.5) * 12 + "px," + ((e.clientY - r.top) / r.height - 0.5) * 8 + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  if (!fan) return;
  var cards = Array.prototype.slice.call(fan.querySelectorAll(".fan__card"));
  var navs = Array.prototype.slice.call(fan.querySelectorAll(".fan__nav button"));
  var tilt = fan.querySelector(".fan__tilt");
  var n = cards.length, active = 0, timer = null, DUR = 4500;
  fan.style.setProperty("--dur", DUR + "ms");

  function show(i) {
    active = (i + n) % n;
    cards.forEach(function (c, k) { c.dataset.pos = (k - active + n) % n; });
    navs.forEach(function (b, k) {
      var on = k === active;
      b.classList.remove("is-on");
      if (on) { void b.offsetWidth; b.classList.add("is-on"); }
      b.setAttribute("aria-current", on ? "true" : "false");
    });
  }
  function stop() { clearInterval(timer); timer = null; fan.classList.add("is-paused"); }
  function play() {
    if (reduced || document.hidden) return;
    clearInterval(timer); fan.classList.remove("is-paused");
    show(active);                       // restart the progress bar in sync
    timer = setInterval(function () { show(active + 1); }, DUR);
  }

  navs.forEach(function (b, k) { b.addEventListener("click", function () { show(k); if (!reduced) play(); }); });
  cards.forEach(function (c, k) {
    c.addEventListener("click", function (e) {
      if (c.dataset.pos !== "0") { e.preventDefault(); show(k); if (!reduced) play(); }
    });
  });

  fan.addEventListener("pointerenter", stop);
  fan.addEventListener("pointerleave", function () { play(); if (tilt) { tilt.style.setProperty("--rx", "0deg"); tilt.style.setProperty("--ry", "0deg"); } });
  fan.addEventListener("focusin", stop);
  fan.addEventListener("focusout", play);
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : play(); });

  /* cursor tilt + glare on the front card */
  if (!reduced && matchMedia("(hover: hover)").matches) {
    fan.addEventListener("pointermove", function (e) {
      var r = fan.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.setProperty("--ry", (x * 9).toFixed(2) + "deg");
      tilt.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
      var front = fan.querySelector('.fan__card[data-pos="0"]');
      if (front) {
        var fr = front.getBoundingClientRect();
        front.style.setProperty("--gx", ((e.clientX - fr.left) / fr.width * 100).toFixed(0) + "%");
        front.style.setProperty("--gy", ((e.clientY - fr.top) / fr.height * 100).toFixed(0) + "%");
      }
    });
  }

  /* scroll depth */
  if (!reduced) {
    var ticking = false;
    addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var r = hero.getBoundingClientRect();
        tilt.style.setProperty("--sp", Math.min(Math.max(-r.top / Math.max(r.height, 1), 0), 1).toFixed(3));
        ticking = false;
      });
    }, { passive: true });
  }

  if (reduced) fan.classList.add("is-static"); else play();
})();
