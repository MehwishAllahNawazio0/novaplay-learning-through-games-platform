/* ==========================================================
   NOVAPLAY — Discover More Games: cards + auto-scrolling rows + arrow buttons
   ========================================================== */
(function () {
  'use strict';

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  function artHTML(g) {
    var art = window.NV_DISCOVER_ART || {};
if (g.img) return '<img src="' + esc(g.img) + '" alt="" loading="eager">';
    if (art[g.id]) return art[g.id];
    return '<span class="nv-art" style="--a:' + esc(g.a) + ';--b:' + esc(g.b) + '"><i class="fa-solid ' + esc(g.icon) + '" aria-hidden="true"></i></span>';
  }

  function cardHTML(g, base) {
    return (
      '<li class="nv-mq__item">' +
        '<a class="nv-card" href="' + esc(base + g.id + '/') + '" aria-label="Play ' + esc(g.title) + ', ' + esc(g.topic) + ', ' + esc(g.grade) + '">' +
          '<span class="nv-free" aria-hidden="true">FREE</span>' +
          '<span class="nv-card__media">' + artHTML(g) + '</span>' +
          '<span class="nv-card__title">' + esc(g.title) + '</span>' +
          '<span class="nv-card__topic">' + esc(g.topic) + '</span>' +
          '<span class="nv-card__meta"><span>' + esc(g.grade) + '</span>' +
          '<span class="nv-card__icon" aria-hidden="true"><i class="fa-solid fa-gamepad"></i></span></span>' +
        '</a>' +
      '</li>'
    );
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var userPaused = false;

  /* wrap = .nv-mq-wrap (events + buttons), el = .nv-mq (the scroller) */
  function Marquee(wrap, dir, speedFn) {
    var el = wrap.querySelector('.nv-mq');
    var track = el.querySelector('.nv-mq__track');
    var prev = wrap.querySelector('.nv-mq-btn--prev');
    var next = wrap.querySelector('.nv-mq-btn--next');
    var baseHTML = track.innerHTML;
    var setW = 0;
    var pos = 0;
    var queue = 0;           /* px still to slide after an arrow click */
    var hoverPaused = false;
    var autoResumeAt = 0;
    var inView = true;
    var last = 0;
    var resumeTimer = 0;

    function build() {
      track.innerHTML = baseHTML;
      setW = track.offsetWidth;
      if (!setW) return;
      var count = track.children.length;
      var guard = 0;
      while (track.offsetWidth < setW + el.clientWidth && guard < 12) {
        track.insertAdjacentHTML('beforeend', baseHTML);
        guard += 1;
      }
      Array.prototype.slice.call(track.children, count).forEach(function (li) {
        li.setAttribute('aria-hidden', 'true');
        var a = li.querySelector('a');
        if (a) a.tabIndex = -1;
      });
      pos = dir === 'right' ? setW : 0;
      queue = 0;
      el.scrollLeft = pos;
    }

    function step() {
      var first = track.children[0];
      if (!first) return 0;
      var gap = parseFloat(window.getComputedStyle(first).marginRight) || 0;
      var cards = window.innerWidth >= 1024 ? 2 : 1;
      return (first.offsetWidth + gap) * cards;
    }

    function nudge(sign) {
      queue += sign * step();
      autoResumeAt = performance.now() + 2600; /* arrow ke baad thori der auto-scroll ruka rahe */
    }

    function tick(t) {
      window.requestAnimationFrame(tick);
      var dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      if (!setW) return;

      var auto = !(hoverPaused || userPaused || !inView || reduce.matches || t < autoResumeAt);
      var sliding = Math.abs(queue) > 0.5;
      if (!auto && !sliding) { pos = el.scrollLeft; return; }

      if (sliding) {
        var s = queue * Math.min(1, dt * 9);
        pos += s;
        queue -= s;
        if (Math.abs(queue) <= 0.5) { pos += queue; queue = 0; }
      }
      if (auto) pos += (dir === 'left' ? 1 : -1) * speedFn() * dt;

      while (pos >= setW) pos -= setW;
      while (pos <= 0) pos += setW;
      el.scrollLeft = pos;
    }

    function pause() { hoverPaused = true; window.clearTimeout(resumeTimer); }
    function resume(delay) {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(function () { hoverPaused = false; }, delay || 0);
    }

    wrap.addEventListener('mouseenter', pause);
    wrap.addEventListener('mouseleave', function () { resume(0); });
    wrap.addEventListener('focusin', function (e) {
      if (e.target.matches && e.target.matches(':focus-visible')) pause();
    });
    wrap.addEventListener('focusout', function () { resume(0); });
    wrap.addEventListener('touchstart', pause, { passive: true });
    wrap.addEventListener('touchend', function () { resume(2200); }, { passive: true });
    wrap.addEventListener('touchcancel', function () { resume(2200); }, { passive: true });

    if (prev) prev.addEventListener('click', function () { nudge(-1); });
    if (next) next.addEventListener('click', function () { nudge(1); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; }).observe(wrap);
    }

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 200);
    });

    build();
    window.addEventListener('load', build);
    window.requestAnimationFrame(tick);
  }

  /* Har game ke liye <imageBase><id>.<ext> dhoondta hai; mil jaye to g.img set kar deta hai. */
  function resolveImages(D) {
    var jobs = [];
    if (D.imageBase) {
      D.rows.forEach(function (row) {
        row.forEach(function (g) {
          if (g.img) return;
          jobs.push(new Promise(function (done) {
            var urls = (D.extensions || ['webp']).map(function (e) { return D.imageBase + g.id + '.' + e; });
            var i = 0;
            (function tryNext() {
              if (i >= urls.length) { done(); return; }
              var im = new Image();
              im.onload = function () { g.img = urls[i]; done(); };
              im.onerror = function () { i += 1; tryNext(); };
              im.src = urls[i];
            })();
          }));
        });
      });
    }
    return Promise.race([Promise.all(jobs), new Promise(function (r) { window.setTimeout(r, 2500); })]);
  }

  function init() {
    var D = window.NV_DISCOVER;
    var wraps = document.querySelectorAll('.nv-mq-wrap');
    if (!D || !wraps.length) return;

    var speed = function () {
      return window.innerWidth < 640 ? D.speed.mobile : D.speed.desktop;
    };

    resolveImages(D).then(function () {
      Array.prototype.forEach.call(wraps, function (wrap, i) {
        var list = D.rows[i] || [];
        wrap.querySelector('.nv-mq__track').innerHTML = list.map(function (g) { return cardHTML(g, D.hrefBase); }).join('');
        new Marquee(wrap, wrap.dataset.dir === 'right' ? 'right' : 'left', speed);
      });
    });

    var toggle = document.getElementById('nvMqToggle');
    if (toggle) {
      if (reduce.matches) { userPaused = true; window.NvAutoPaused = true; }
      var label = function () {
        toggle.setAttribute('aria-pressed', String(userPaused));
        toggle.querySelector('span').textContent = userPaused ? 'Play animation' : 'Pause animation';
        toggle.querySelector('i').className = 'fa-solid ' + (userPaused ? 'fa-play' : 'fa-pause');
      };
      toggle.addEventListener('click', function () { userPaused = !userPaused; window.NvAutoPaused = userPaused; label(); });
      label();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();