/* ==========================================================
   NOVAPLAY — Featured Games cards + Grade badges (filter)
   ========================================================== */
(function () {
  'use strict';

  function init() {
    var D = window.NV_DATA;
    var grid = document.getElementById('nvGameGrid');
    var badges = document.getElementById('nvBadges');
    var note = document.getElementById('nvNote');
    if (!D || !grid || !badges) return;

    var order = D.gradeOrder;
    var idx = function (g) { return order.indexOf(g); };
    var fmt = function (g) { return g === 'prek' ? 'PRE-K' : g === 'k' ? 'K' : g === '6' ? '6+' : g; };
    var nice = function (g) {
      return g === 'all' ? 'all classes' : g === 'prek' ? 'Pre-K' : g === 'k' ? 'Kindergarten' : 'Grade ' + fmt(g);
    };

    /* ---------- Game cards ---------- */
    grid.innerHTML = D.games.map(function (g) {
      var grades = 'Grades ' + fmt(g.from) + ' – ' + fmt(g.to);
      return (
        '<li class="nv-card-item" data-from="' + g.from + '" data-to="' + g.to + '">' +
          '<a class="nv-card" href="' + g.href + '" aria-label="Play ' + g.title + ', ' + grades + '">' +
            (g.free ? '<span class="nv-free" aria-hidden="true">FREE</span>' : '') +
            '<span class="nv-card__media">' +
              '<img src="' + g.img + '" alt="" width="300" height="300" loading="lazy" decoding="async">' +
            '</span>' +
            '<span class="nv-card__title">' + g.title + '</span>' +
            '<span class="nv-card__meta">' +
              '<span>' + grades + '</span>' +
              '<span class="nv-card__icon" aria-hidden="true"><i class="fa-solid fa-gamepad"></i></span>' +
            '</span>' +
          '</a>' +
        '</li>'
      );
    }).join('');

    /* ---------- Grade badges (2 rows) ---------- */

var badge = function (b) {
  var isPrintables = b.id === '6';

  var img = '<img src="' + b.img +
    '" alt="' + b.label +
    '" width="110" height="110" loading="lazy">';

  var label = isPrintables
    ? '<span class="nv-badge__label">PRINTABLES</span>'
    : '';

  if (b.href) {
    return '<a class="nv-badge" href="' + b.href + '">' +
      img + '</a>';
  }

  return '<button type="button" class="nv-badge' +
    (isPrintables ? ' nv-badge--printables' : '') +
    '" data-grade="' + b.id +
    '" aria-label="' + b.label +
    '" aria-pressed="' + (b.id === 'all') + '">' +
    label + img + '</button>';
};






    var rows = [D.grades.slice(0, 5), D.grades.slice(5)];
    badges.innerHTML = rows.map(function (r, i) {
      return '<div class="nv-badge-row nv-badge-row--' + (i + 1) + '">' + r.map(badge).join('') + '</div>';
    }).join('');

    /* ---------- Filter ---------- */
    function filter(id) {
      var n = idx(id), shown = 0;
      grid.querySelectorAll('.nv-card-item').forEach(function (li) {
        var ok = id === 'all' || (n >= idx(li.dataset.from) && n <= idx(li.dataset.to));
        li.hidden = !ok;
        if (ok) shown++;
      });
      badges.querySelectorAll('[data-grade]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.grade === id));
      });
      if (note) {
        note.textContent = shown
          ? 'Showing games for ' + nice(id)
          : 'New games for ' + nice(id) + ' are coming soon!';
      }
    }

    badges.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-grade]');
      if (!btn) return;
      filter(btn.dataset.grade);
      document.getElementById('games').scrollIntoView({ behavior: 'smooth' });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();





