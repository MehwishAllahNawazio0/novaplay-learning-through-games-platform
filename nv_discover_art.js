/* ==========================================================
   NOVAPLAY — Discover More Games: card pictures (original SVG scenes)
   ========================================================== */
(function () {
  'use strict';

  var F = "font-family:'Titan One','Fredoka',sans-serif";
  function scene(id, c1, c2, body) {
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="da-' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>' +
      '<rect width="400" height="300" fill="url(#da-' + id + ')"/>' + body + '</svg>';
  }
  var cloud = function (x, y, s) {
    return '<g fill="#fff" fill-opacity=".9" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><ellipse cx="0" cy="0" rx="34" ry="16"/><ellipse cx="-18" cy="-8" rx="18" ry="14"/><ellipse cx="14" cy="-12" rx="20" ry="16"/></g>';
  };

  var G = window.NovaGameArt || {};

  window.NV_DISCOVER_ART = {
    'rainbow-sort': scene('rs', '#8fe3ff', '#e4f9ff',
      cloud(70, 60, 1) + cloud(330, 90, .8) +
      '<g fill="none" stroke-width="15" stroke-linecap="round"><path d="M50 200A150 150 0 0 1 350 200" stroke="#ff4d5e"/><path d="M72 200A128 128 0 0 1 328 200" stroke="#ff9f1c"/><path d="M94 200A106 106 0 0 1 306 200" stroke="#ffd23f"/><path d="M116 200A84 84 0 0 1 284 200" stroke="#4cc76a"/><path d="M138 200A62 62 0 0 1 262 200" stroke="#2b8be8"/></g>' +
      '<rect x="40" y="228" width="84" height="56" rx="12" fill="#ff4d5e"/><rect x="158" y="228" width="84" height="56" rx="12" fill="#ffd23f"/><rect x="276" y="228" width="84" height="56" rx="12" fill="#2b8be8"/>' +
      '<circle cx="82" cy="222" r="17" fill="#ff4d5e" stroke="#fff" stroke-width="3"/><circle cx="200" cy="222" r="17" fill="#ffd23f" stroke="#fff" stroke-width="3"/><circle cx="318" cy="222" r="17" fill="#2b8be8" stroke="#fff" stroke-width="3"/>' +
      '<circle cx="150" cy="150" r="13" fill="#4cc76a" stroke="#fff" stroke-width="3"/><path d="M150 168v22" stroke="#fff" stroke-width="3" stroke-dasharray="3 5"/>'),




      
    'animal-count': scene('ac', '#d5f58b', '#7fd957',
      '<circle cx="330" cy="60" r="30" fill="#ffe27a"/>' +
      '<rect x="296" y="86" width="70" height="70" rx="14" fill="#fff"/><text x="331" y="140" text-anchor="middle" font-size="58" fill="#ff7a1a" style="' + F + '">3</text>' +
      [[80, 190], [170, 205], [260, 190]].map(function (p) {
        return '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><ellipse cx="0" cy="36" rx="30" ry="8" fill="#000" fill-opacity=".12"/><circle cx="0" cy="0" r="34" fill="#ffd23f"/><circle cx="-12" cy="-6" r="5" fill="#26323a"/><circle cx="12" cy="-6" r="5" fill="#26323a"/><path d="M-8 6 L8 6 L0 18Z" fill="#ff8a1f"/><path d="M-6 -34 Q0 -50 6 -34" fill="none" stroke="#ffb703" stroke-width="5" stroke-linecap="round"/><path d="M-12 34v10M12 34v10" stroke="#ff8a1f" stroke-width="5" stroke-linecap="round"/></g>';
      }).join('') +
      '<path d="M0 262 Q100 244 200 262 T400 258 V300 H0Z" fill="#4cb84a"/>'),

    'phonics-pop': scene('pp', '#ffb347', '#ff5d73',
      [['A', 100, 130, 62, '#ffd23f'], ['B', 210, 95, 52, '#4cc76a'], ['C', 300, 175, 58, '#2b8be8'], ['D', 190, 215, 40, '#ff4d9e']].map(function (b) {
        return '<g><circle cx="' + b[1] + '" cy="' + b[2] + '" r="' + b[3] + '" fill="' + b[4] + '" stroke="#fff" stroke-width="5"/><ellipse cx="' + (b[1] - b[3] * .35) + '" cy="' + (b[2] - b[3] * .4) + '" rx="' + b[3] * .2 + '" ry="' + b[3] * .11 + '" fill="#fff" fill-opacity=".6"/><text x="' + b[1] + '" y="' + (b[2] + b[3] * .36) + '" text-anchor="middle" font-size="' + b[3] * 1.05 + '" fill="#fff" style="' + F + '">' + b[0] + '</text></g>';
      }).join('') +
      '<g fill="#fff"><path d="M40 60 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5z"/><path d="M350 50 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z"/><circle cx="60" cy="230" r="5"/><circle cx="360" cy="250" r="6"/></g>'),

    'number-train': scene('nt', '#8fdcff', '#e6f8ff',
      cloud(90, 55, 1) + cloud(320, 80, .9) +
      '<rect y="228" width="400" height="72" fill="#7ccf4a"/><rect y="236" width="400" height="8" fill="#8a6a45"/>' +
      '<g><rect x="30" y="150" width="104" height="72" rx="10" fill="#2b8be8"/><rect x="86" y="118" width="48" height="40" rx="8" fill="#1f6fc2"/><rect x="40" y="122" width="22" height="30" rx="4" fill="#ff4d5e"/><circle cx="52" cy="108" r="12" fill="#fff" fill-opacity=".7"/><circle cx="68" cy="88" r="9" fill="#fff" fill-opacity=".5"/><rect x="96" y="128" width="26" height="20" rx="4" fill="#bfeaff"/><circle cx="62" cy="228" r="16" fill="#26323a"/><circle cx="110" cy="228" r="16" fill="#26323a"/></g>' +
      [['1', 150, '#ffd23f'], ['2', 232, '#4cc76a'], ['3', 314, '#ff4d9e']].map(function (c) {
        return '<g><rect x="' + c[1] + '" y="158" width="72" height="64" rx="10" fill="' + c[2] + '"/><text x="' + (c[1] + 36) + '" y="206" text-anchor="middle" font-size="46" fill="#fff" style="' + F + '">' + c[0] + '</text><circle cx="' + (c[1] + 18) + '" cy="228" r="13" fill="#26323a"/><circle cx="' + (c[1] + 54) + '" cy="228" r="13" fill="#26323a"/></g>';
      }).join('')),

    'make-a-snowman': G.snowman || '',
    'blocky-blast': G.blocky || '',
    'bubble-buster': G.bubbleBuster || '',
    'arithmetica': G.arithmetica || '',
    'tingly-bubble': G.tingly || '',
    'let-me-grow': G.letMeGrow || ''
  };
})();



