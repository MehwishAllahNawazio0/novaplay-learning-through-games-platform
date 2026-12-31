/* ==========================================================
   NOVAPLAY — Featured Games: tablet + mobile par Discover jaisi row
   (auto-scroll, hover/touch par pause, left/right arrow buttons, seamless loop)
   Desktop (1025px+) par normal 6-column grid hi rehta hai.
   ========================================================== */
(function () {
  'use strict';

  var small = window.matchMedia('(max-width: 1024px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  function init() {
    var grid = document.getElementById('nvGameGrid');
    if (!grid || (grid.parentNode.classList && grid.parentNode.classList.contains('nv-fs'))) return;

    var wrap = document.createElement('div');
    wrap.className = 'nv-fs';
    grid.parentNode.insertBefore(wrap, grid);
    wrap.appendChild(grid);
    wrap.insertAdjacentHTML('afterbegin',
      '<button type="button" class="nv-fs-btn nv-fs-btn--prev" aria-label="Show previous games"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>');
    wrap.insertAdjacentHTML('beforeend',
      '<button type="button" class="nv-fs-btn nv-fs-btn--next" aria-label="Show next games"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>');

    var prev = wrap.querySelector('.nv-fs-btn--prev');
    var next = wrap.querySelector('.nv-fs-btn--next');
    var observer = null;
    var setW = 0;
    var pos = 0;
    var queue = 0;
    var hoverPaused = false;
    var autoResumeAt = 0;
    var inView = true;
    var last = 0;
    var resumeTimer = 0;
    var buildTimer = 0;

    function originals() {
      return Array.prototype.filter.call(grid.children, function (li) { return !li.hasAttribute('data-clone'); });
    }

    function watch() {
      if (!observer) return;
      observer.observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    }

    /* Cards ke clones bana kar loop seamless banata hai (sirf tablet/mobile par). */
    function build() {
      if (observer) observer.disconnect();
      Array.prototype.slice.call(grid.children).forEach(function (n) {
        if (n.hasAttribute('data-clone')) n.remove();
      });
      setW = 0;

      if (small.matches) {
        var vis = originals().filter(function (li) { return !li.hidden; });
        if (vis.length) {
          var addSet = function () {
            vis.forEach(function (li) {
              var c = li.cloneNode(true);
              c.setAttribute('data-clone', '');
              c.setAttribute('aria-hidden', 'true');
              Array.prototype.forEach.call(c.querySelectorAll('a,button'), function (a) { a.tabIndex = -1; });
              grid.appendChild(c);
            });
          };
          addSet();
          var firstClone = grid.querySelector('[data-clone]');
          setW = firstClone.offsetLeft - vis[0].offsetLeft;
          var guard = 0;
          while (grid.scrollWidth < setW + grid.clientWidth && guard < 10) { addSet(); guard += 1; }
        }
        pos = 0;
        queue = 0;
        grid.scrollLeft = 0;
      }
      watch();
    }

    function step() {
      var li = originals().filter(function (n) { return !n.hidden; })[0];
      if (!li) return 0;
      var gap = parseFloat(window.getComputedStyle(grid).columnGap) || 0;
      return (li.offsetWidth + gap) * (window.innerWidth >= 768 ? 2 : 1);
    }

    function nudge(sign) {
      queue += sign * step();
      autoResumeAt = performance.now() + 2600;
    }

    function speed() { return window.innerWidth < 640 ? 28 : 36; }

    function tick(t) {
      window.requestAnimationFrame(tick);
      var dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      if (!setW || !small.matches) return;

      var auto = !(hoverPaused || window.NvAutoPaused || !inView || reduce.matches || t < autoResumeAt);
      var sliding = Math.abs(queue) > 0.5;
      if (!auto && !sliding) { pos = grid.scrollLeft; return; }

      if (sliding) {
        var s = queue * Math.min(1, dt * 9);
        pos += s;
        queue -= s;
        if (Math.abs(queue) <= 0.5) { pos += queue; queue = 0; }
      }
      if (auto) pos += speed() * dt;

      while (pos >= setW) pos -= setW;
      while (pos < 0) pos += setW;
      grid.scrollLeft = pos;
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

    prev.addEventListener('click', function () { nudge(-1); });
    next.addEventListener('click', function () { nudge(1); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { inView = entries[0].isIntersecting; }).observe(wrap);
    }

    /* Filter / re-render hone par loop dobara banta hai */
    if ('MutationObserver' in window) {
      observer = new MutationObserver(function () {
        window.clearTimeout(buildTimer);
        buildTimer = window.setTimeout(build, 60);
      });
    }

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(build, 200);
    });
    if (small.addEventListener) small.addEventListener('change', build);
    window.addEventListener('load', build);

    build();
    window.requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();