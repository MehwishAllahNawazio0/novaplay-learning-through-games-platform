/* ==========================================================
   NOVAPLAY — Games Page logic
   Only the 5 subjects that have games + Grade filter + Search + Mobile slider.
   ========================================================== */
(function () {
  'use strict';

  var PAGE_SIZE = 16;

  var SUBJECTS = [
    { id: 'Maths',            icon: 'fa-calculator' },
    { id: 'English',          icon: 'fa-book-open' },
    { id: 'Science',          icon: 'fa-flask' },
    { id: 'Coding & Logic',   icon: 'fa-code' },
    { id: 'Creativity & Art', icon: 'fa-palette' }
  ];

  var GRADES = [
    { v: -1, cls: 'prek', top: 'Pre-', big: 'K', label: 'Pre-K' },
    { v: 0,  cls: 'k',    top: 'Grade', big: 'K', label: 'Kindergarten' },
    { v: 1,  cls: '1',    top: 'Class', big: '1', label: 'Class 1' },
    { v: 2,  cls: '2',    top: 'Class', big: '2', label: 'Class 2' },
    { v: 3,  cls: '3',    top: 'Class', big: '3', label: 'Class 3' },
    { v: 4,  cls: '4',    top: 'Class', big: '4', label: 'Class 4' },
    { v: 5,  cls: '5',    top: 'Class', big: '5', label: 'Class 5' },
    { v: 6,  cls: '6',    top: 'Class', big: '6', label: 'Class 6' },
    { v: 7,  cls: '7',    top: 'Class', big: '7', label: 'Class 7' }
  ];

  var DETECTIVE_SVG =
    '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><linearGradient id="gp-ld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b4f6c"/><stop offset="1" stop-color="#14b89c"/></linearGradient></defs>' +
      '<rect width="400" height="300" fill="url(#gp-ld)"/>' +
      '<rect x="60" y="55" width="130" height="170" rx="14" fill="#fff4d6" stroke="#e0a100" stroke-width="5"/>' +
      '<rect x="210" y="55" width="130" height="170" rx="14" fill="#fff4d6" stroke="#e0a100" stroke-width="5"/>' +
      '<circle cx="125" cy="120" r="28" fill="#ff9f1c"/><rect x="92" y="165" width="66" height="32" rx="8" fill="#2b8be8"/>' +
      '<circle cx="275" cy="120" r="28" fill="#ff4d5e"/><rect x="242" y="165" width="66" height="32" rx="8" fill="#4cc76a"/>' +
      '<circle cx="275" cy="120" r="36" fill="none" stroke="#ffd23f" stroke-width="6" stroke-dasharray="8 6"/>' +
      '<g transform="translate(210 180) rotate(-35)"><circle cx="0" cy="0" r="44" fill="#8fdcff" fill-opacity=".45" stroke="#001e26" stroke-width="10"/><rect x="-7" y="42" width="14" height="58" rx="7" fill="#e0680e" stroke="#001e26" stroke-width="4"/></g>' +
    '</svg>';

  var GAMES = [
    { title: 'Make a Snowman',           subject: 'Creativity & Art', topic: 'Creativity & Winter',   grades: [-1, 5], img: './public/images/games/make_snowman.webp',  href: 'snowman.html' },
    { title: 'Blocky Blast',             subject: 'Coding & Logic',   topic: 'Logic & Spatial',       grades: [0, 6],  img: './public/images/games/blocky_blast.jfif',  href: 'blocky_blast.html' },
    { title: 'Bubble Buster',            subject: 'Maths',            topic: 'Addition to 20',        grades: [-1, 6], img: './public/images/games/bubble-buster.jfif', href: 'bubble_buster.html' },
    { title: 'Arithmetica',              subject: 'Maths',            topic: 'Fast Math Facts',       grades: [2, 6],  img: './public/images/games/arithmetica.jfif',   href: 'arithmetica.html' },
    { title: 'Tingly Bubble',            subject: 'English',          topic: 'Aim & Match Colors',    grades: [0, 4],  img: './public/images/games/tingly-bubble.jfif', href: 'tingly_bubble.html' },
    { title: 'Let Me Grow',              subject: 'Science',          topic: 'Water & Nature Puzzle', grades: [1, 5],  img: './public/images/games/let_me_grow.jfif',   href: 'letme_grow.html' },
    { title: 'Rainbow Sort Adventure',   subject: 'Creativity & Art', topic: 'Colors & Sorting',      grades: [-1, 1], img: './public/images/games/rainbow.png',        href: 'rainbow_paint.html' },
    { title: 'Little Animal Count',      subject: 'Maths',            topic: 'Counting',              grades: [-1, 1], img: './public/images/games/animal_count.jfif',  href: 'animal-count.html' },
    { title: 'Phonics Pop',              subject: 'English',          topic: 'Phonics & Sounds',      grades: [0, 2],  img: './public/images/games/phonics_pop.jfif',   href: 'phonics-pop.html' },
    { title: 'Place Value Machine',      subject: 'Maths',            topic: 'Number Sequencing',     grades: [0, 4],  img: './public/images/games/number-train.jfif',  href: 'place-value-machine.html' },
    { title: 'Little Detective Mystery', subject: 'Coding & Logic',   topic: 'Observation & Clues',   grades: [5, 7], img: './public/images/games/little_detective.jpg', href: 'little-detective.template.html' }
  ];

  var state = { subjects: new Set(), grades: new Set(), query: '', page: 1 };

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    subjects: $('gpSubjects'),
    grades: $('gpGrades'),
    grid: $('gpGrid'),
    empty: $('gpEmpty'),
    count: $('gpResultsHeading'),
    pager: $('gpPager'),
    prev: $('gpPrev'),
    next: $('gpNext'),
    info: $('gpPageInfo'),
    clear: $('gpClear'),
    emptyClear: $('gpEmptyClear'),
    toggle: $('gpFilterToggle'),
    toggleCount: $('gpFilterCount'),
    sidebar: $('gpSidebar'),
    searchDesktop: $('siteSearch'),
    searchFormDesktop: $('searchForm'),
    searchMobile: $('mobileSiteSearch'),
    searchFormMobile: $('mobileSearchForm')
  };

  if (!els.grid || !els.subjects || !els.grades) { return; }

  function isMobileSlider() {
    return window.innerWidth <= 767;
  }

  function shortGrade(v) {
    return v === -1 ? 'Pre-K' : v === 0 ? 'K' : String(v);
  }

  function gradeText(range) {
    var min = range[0], max = range[1];
    if (min === max) {
      return min === 0 ? 'Kindergarten' : min === -1 ? 'Pre-K' : 'Class ' + min;
    }
    return 'Grades ' + shortGrade(min) + ' \u2013 ' + shortGrade(max);
  }

  function matches(game) {
    var subjectOk = state.subjects.size === 0 || state.subjects.has(game.subject);
    var gradeOk = state.grades.size === 0 || Array.from(state.grades).some(function (g) {
      return g >= game.grades[0] && g <= game.grades[1];
    });
    if (!subjectOk || !gradeOk) { return false; }
    if (!state.query) { return true; }

    var haystack = (game.title + ' ' + game.subject + ' ' + game.topic + ' ' + gradeText(game.grades)).toLowerCase();
    return haystack.indexOf(state.query) !== -1;
  }

  function toggleIn(set, value) {
    if (set.has(value)) { set.delete(value); } else { set.add(value); }
  }

  function buildSidebar() {
    els.subjects.innerHTML = SUBJECTS.map(function (s) {
      return '<button type="button" class="nv-gp-subject" data-subject="' + s.id + '" aria-pressed="false">' +
        '<span class="nv-gp-subject__icon"><i class="fa-solid ' + s.icon + '" aria-hidden="true"></i></span>' +
        '<span class="nv-gp-subject__label">' + s.id.replace('&', '&amp;') + '</span>' +
        '<span class="nv-gp-subject__check"><i class="fa-solid fa-check" aria-hidden="true"></i></span>' +
        '</button>';
    }).join('');

    els.grades.innerHTML = GRADES.map(function (g) {
      return '<button type="button" class="nv-gp-grade nv-gp-grade--' + g.cls + '" data-grade="' + g.v + '" ' +
        'aria-pressed="false" aria-label="' + g.label + '">' +
        '<small>' + g.top + '</small><strong>' + g.big + '</strong></button>';
    }).join('');
  }

  function cardHTML(game) {
    var media = game.svg
      ? game.svg
      : '<img src="' + game.img + '" alt="' + game.title + ' thumbnail" loading="eager">';

    return '<li><a class="nv-gp-card" href="' + game.href + '" aria-label="Play ' + game.title + '">' +
      '<span class="nv-gp-card__badge" aria-hidden="true">FREE</span>' +
      '<span class="nv-gp-card__thumb">' + media + '</span>' +
      '<span class="nv-gp-card__body">' +
        '<h3 class="nv-gp-card__title">' + game.title + '</h3>' +
        '<p class="nv-gp-card__subject">' + game.topic.replace('&', '&amp;') + '</p>' +
        '<span class="nv-gp-card__foot">' +
          '<span class="nv-gp-card__grade">' + gradeText(game.grades) + '</span>' +
          '<span class="nv-gp-card__play" aria-hidden="true"><i class="fa-solid fa-gamepad"></i></span>' +
        '</span>' +
      '</span></a></li>';
  }

  function render() {
    var list = GAMES.filter(matches);
    var mobile = isMobileSlider();
    var pages = mobile ? 1 : Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (state.page > pages) { state.page = pages; }
    if (state.page < 1) { state.page = 1; }

    var start = mobile ? 0 : (state.page - 1) * PAGE_SIZE;
    var visible = mobile ? list : list.slice(start, start + PAGE_SIZE);

    els.grid.innerHTML = visible.map(cardHTML).join('');
    els.grid.scrollLeft = 0;
    colorRows();
    els.grid.hidden = list.length === 0;
    els.empty.hidden = list.length !== 0;

    els.count.textContent = list.length === 0
      ? 'No games found'
      : 'Showing ' + (start + 1) + '\u2013' + (start + visible.length) + ' of ' + list.length + ' games';

    if (mobile) {
      els.pager.hidden = list.length <= 2;
      els.prev.disabled = false;
      els.next.disabled = false;
      els.info.hidden = true;
    } else {
      els.pager.hidden = pages <= 1;
      els.info.textContent = 'Page ' + state.page + ' of ' + pages;
      els.info.hidden = pages <= 1;
      els.prev.disabled = state.page <= 1;
      els.next.disabled = state.page >= pages;
    }

    var active = state.subjects.size + state.grades.size + (state.query ? 1 : 0);
    els.clear.disabled = active === 0;
    els.toggleCount.hidden = active === 0;
    els.toggleCount.textContent = String(active);

    Array.prototype.forEach.call(els.subjects.querySelectorAll('.nv-gp-subject'), function (b) {
      b.setAttribute('aria-pressed', String(state.subjects.has(b.dataset.subject)));
    });
    Array.prototype.forEach.call(els.grades.querySelectorAll('.nv-gp-grade'), function (b) {
      b.setAttribute('aria-pressed', String(state.grades.has(Number(b.dataset.grade))));
    });

    Array.prototype.forEach.call(els.grid.querySelectorAll('img'), function (img) {
      img.addEventListener('error', function () {
        img.style.display = 'none';
        img.parentNode.classList.add('is-fallback');
      }, { once: true });
    });
  }

  var ROW_COLORS = 4;
  function colorRows() {
    if (isMobileSlider()) {
      Array.prototype.forEach.call(els.grid.children, function (li, i) {
        li.setAttribute('data-row', String(i % ROW_COLORS));
      });
      return;
    }
    var cols = getComputedStyle(els.grid).gridTemplateColumns.split(' ').length || 1;
    Array.prototype.forEach.call(els.grid.children, function (li, i) {
      li.setAttribute('data-row', String(Math.floor(i / cols) % ROW_COLORS));
    });
  }

  function scrollToGridTop() {
    var top = els.grid.getBoundingClientRect().top + window.pageYOffset - 150;
    if (top < window.pageYOffset) { window.scrollTo({ top: top, behavior: 'smooth' }); }
  }

  function clearFilters() {
    state.subjects.clear();
    state.grades.clear();
    state.query = '';
    if (els.searchDesktop) { els.searchDesktop.value = ''; }
    if (els.searchMobile) { els.searchMobile.value = ''; }
    state.page = 1;
    render();
  }

  function handleSearchInput(val) {
    state.query = String(val || '').trim().toLowerCase();
    state.page = 1;
    render();
  }

  if (els.searchDesktop) {
    els.searchDesktop.addEventListener('input', function () {
      if (els.searchMobile) { els.searchMobile.value = els.searchDesktop.value; }
      handleSearchInput(els.searchDesktop.value);
    });
  }
  if (els.searchFormDesktop) {
    els.searchFormDesktop.addEventListener('submit', function (e) {
      e.preventDefault();
      handleSearchInput(els.searchDesktop ? els.searchDesktop.value : '');
    });
  }
  if (els.searchMobile) {
    els.searchMobile.addEventListener('input', function () {
      if (els.searchDesktop) { els.searchDesktop.value = els.searchMobile.value; }
      handleSearchInput(els.searchMobile.value);
    });
  }
  if (els.searchFormMobile) {
    els.searchFormMobile.addEventListener('submit', function (e) {
      e.preventDefault();
      handleSearchInput(els.searchMobile ? els.searchMobile.value : '');
    });
  }

  els.subjects.addEventListener('click', function (e) {
    var btn = e.target.closest('.nv-gp-subject');
    if (!btn) { return; }
    toggleIn(state.subjects, btn.dataset.subject);
    state.page = 1;
    render();
  });

  els.grades.addEventListener('click', function (e) {
    var btn = e.target.closest('.nv-gp-grade');
    if (!btn) { return; }
    toggleIn(state.grades, Number(btn.dataset.grade));
    state.page = 1;
    render();
  });

  els.prev.addEventListener('click', function () {
    if (isMobileSlider()) {
      els.grid.scrollBy({ left: -240, behavior: 'smooth' });
      return;
    }
    state.page -= 1;
    render();
    scrollToGridTop();
  });

  els.next.addEventListener('click', function () {
    if (isMobileSlider()) {
      els.grid.scrollBy({ left: 240, behavior: 'smooth' });
      return;
    }
    state.page += 1;
    render();
    scrollToGridTop();
  });

  els.clear.addEventListener('click', clearFilters);
  els.emptyClear.addEventListener('click', clearFilters);

  els.toggle.addEventListener('click', function () {
    var open = els.sidebar.classList.toggle('is-open');
    els.toggle.setAttribute('aria-expanded', String(open));
  });

  var rowTimer = 0;
  var lastMobile = isMobileSlider();
  window.addEventListener('resize', function () {
    cancelAnimationFrame(rowTimer);
    rowTimer = requestAnimationFrame(function () {
      var nowMobile = isMobileSlider();
      if (nowMobile !== lastMobile) {
        lastMobile = nowMobile;
        render();
      } else {
        colorRows();
      }
    });
    if (window.innerWidth > 991) {
      els.sidebar.classList.remove('is-open');
      els.toggle.setAttribute('aria-expanded', 'false');
    }
  });

  var pageEl = document.getElementById('games-page');
  var headerEl = document.querySelector('.site-header');

  function syncStickyOffset() {
    if (!pageEl || !headerEl) { return; }
    var h = Math.ceil(headerEl.getBoundingClientRect().height);
    var gap = parseFloat(getComputedStyle(pageEl).getPropertyValue('--nv-gp-sticky-gap')) || 20;
    pageEl.style.setProperty('--nv-gp-sticky-top', (h + gap) + 'px');
  }

  window.addEventListener('resize', syncStickyOffset);
  window.addEventListener('load', syncStickyOffset);
  if (window.ResizeObserver && headerEl) { new ResizeObserver(syncStickyOffset).observe(headerEl); }

  buildSidebar();
  render();
  syncStickyOffset();
})();