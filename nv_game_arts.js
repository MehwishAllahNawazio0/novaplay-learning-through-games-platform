/* NOVAPLAY — fallback card artwork (inline SVG). Used only when a game image file is missing. */
(function () {
  'use strict';

  const FONT = "font-family:'Titan One','Fredoka',sans-serif";
  const svg = (label, body) =>
    `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;

  /* ---------- 1. Make a Snowman ---------- */
  const snowman = svg('Snowman in a snowy landscape', `
    <defs><linearGradient id="ga1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fcdf5"/><stop offset="1" stop-color="#e3f7ff"/></linearGradient></defs>
    <rect width="200" height="200" fill="url(#ga1)"/>
    <path d="M14 152 L38 96 L62 152Z" fill="#2c9a8c"/><path d="M144 152 L168 90 L194 152Z" fill="#2c9a8c"/>
    <path d="M0 152 Q55 132 105 148 T200 142 V200 H0Z" fill="#fff"/>
    <circle cx="100" cy="152" r="32" fill="#fff" stroke="#bfe3f3" stroke-width="2.5"/>
    <circle cx="100" cy="110" r="24" fill="#fff" stroke="#bfe3f3" stroke-width="2.5"/>
    <circle cx="100" cy="76" r="18" fill="#fff" stroke="#bfe3f3" stroke-width="2.5"/>
    <rect x="86" y="44" width="28" height="18" rx="2" fill="#26323a"/><rect x="78" y="60" width="44" height="6" rx="3" fill="#26323a"/><rect x="86" y="56" width="28" height="4" fill="#e0680e"/>
    <circle cx="94" cy="74" r="2.5" fill="#26323a"/><circle cx="106" cy="74" r="2.5" fill="#26323a"/>
    <path d="M100 78 L117 82 L100 85Z" fill="#ff8a1f"/>
    <rect x="82" y="90" width="36" height="8" rx="4" fill="#e63950"/><rect x="108" y="94" width="8" height="20" rx="3" fill="#e63950"/>
    <circle cx="100" cy="112" r="2.5" fill="#26323a"/><circle cx="100" cy="124" r="2.5" fill="#26323a"/>
    <circle cx="28" cy="38" r="3" fill="#fff"/><circle cx="58" cy="62" r="2" fill="#fff"/><circle cx="160" cy="44" r="3" fill="#fff"/><circle cx="178" cy="78" r="2" fill="#fff"/><circle cx="132" cy="28" r="2" fill="#fff"/>`);

  /* ---------- 2. Blocky Blast Puzzle ---------- */
  const blockyCells = [];
  const blockyFill = [
    [0, 7, '#ff9f1c'], [1, 7, '#ff9f1c'], [2, 7, '#9bd306'], [3, 7, '#9bd306'], [4, 7, '#00b7e5'], [5, 7, '#ff3366'], [6, 7, '#ff3366'], [7, 7, '#ffc400'],
    [0, 6, '#ff9f1c'], [2, 6, '#9bd306'], [4, 6, '#00b7e5'], [5, 6, '#00b7e5'], [7, 6, '#ffc400'],
    [2, 5, '#9bd306'], [5, 5, '#00b7e5'], [7, 5, '#ffc400'], [7, 4, '#ffc400']
  ];
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const hit = blockyFill.find((b) => b[0] === c && b[1] === r);
      blockyCells.push(`<rect x="${28 + c * 18}" y="${22 + r * 18}" width="16" height="16" rx="3" fill="${hit ? hit[2] : 'rgba(255,255,255,.08)'}"/>`);
    }
  }
  const blocky = svg('Colourful block puzzle grid', `
    <defs><linearGradient id="ga2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14508a"/><stop offset="1" stop-color="#071d3a"/></linearGradient></defs>
    <rect width="200" height="200" fill="url(#ga2)"/>${blockyCells.join('')}
    <g transform="translate(70 172)"><rect width="16" height="16" rx="3" fill="#ff3366"/><rect x="18" width="16" height="16" rx="3" fill="#ff3366"/><rect x="36" width="16" height="16" rx="3" fill="#ff3366"/></g>`);

  /* ---------- 3. Bubble Buster: Addition to 20 ---------- */
  const bub = (x, y, r, n, tint) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${tint}" fill-opacity=".45" stroke="#fff" stroke-opacity=".8" stroke-width="2.5"/>` +
    `<ellipse cx="${x - r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.22}" ry="${r * 0.12}" fill="#fff" fill-opacity=".7"/>` +
    `<text x="${x}" y="${y + r * 0.3}" text-anchor="middle" font-size="${r * 0.85}" fill="#fff" style="${FONT}">${n}</text>`;
  const bubbleBuster = svg('Number bubbles for addition', `
    <defs><linearGradient id="ga3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1fd0dc"/><stop offset="1" stop-color="#05697b"/></linearGradient></defs>
    <rect width="200" height="200" fill="url(#ga3)"/>
    <text x="100" y="38" text-anchor="middle" font-size="22" fill="#ffe27a" style="${FONT}">Make 12!</text>
    ${bub(48, 82, 26, 7, '#7ff3e5')}${bub(104, 70, 22, 5, '#ffd54a')}${bub(152, 92, 26, 9, '#ff9ac2')}
    ${bub(80, 128, 20, 3, '#9ad8ff')}${bub(130, 140, 22, 4, '#b6f26b')}
    <path d="M100 196 L88 176 L112 176Z" fill="#ffc400"/><circle cx="100" cy="170" r="10" fill="#ffd54a" stroke="#fff" stroke-width="2"/>`);

  /* ---------- 4. ArithmeticA ---------- */
  const arithmetica = svg('Arithmetic challenge 7 times 8', `
    <defs><linearGradient id="ga4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a2e"/><stop offset="1" stop-color="#e0480e"/></linearGradient></defs>
    <rect width="200" height="200" fill="url(#ga4)"/>
    <g fill="#fff" fill-opacity=".22" style="${FONT}" font-size="30"><text x="16" y="44" transform="rotate(-12 16 44)">+</text><text x="158" y="48" transform="rotate(10 158 48)">÷</text><text x="22" y="182" transform="rotate(8 22 182)">−</text><text x="160" y="180" transform="rotate(-8 160 180)">×</text></g>
    <text x="100" y="98" text-anchor="middle" font-size="58" fill="#fff" stroke="#8a2a05" stroke-width="5" paint-order="stroke" style="${FONT}">7 × 8</text>
    <text x="100" y="156" text-anchor="middle" font-size="46" fill="#ffe27a" stroke="#8a2a05" stroke-width="5" paint-order="stroke" style="${FONT}">= ?</text>`);

  /* ---------- 5. Tingly Bubble Shooter ---------- */
  const tingColors = ['#ff3366', '#ffc400', '#00d084', '#00b7e5', '#ff8a1f'];
  const tingBubbles = [];
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < (r % 2 ? 7 : 8); c += 1) {
      tingBubbles.push(`<circle cx="${(r % 2 ? 36 : 24) + c * 24}" cy="${24 + r * 21}" r="11" fill="${tingColors[(r * 3 + c * 2) % 5]}" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>`);
    }
  }
  const tingly = svg('Bubble shooter board', `
    <defs><linearGradient id="ga5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12417a"/><stop offset="1" stop-color="#071a38"/></linearGradient></defs>
    <rect width="200" height="200" fill="url(#ga5)"/>${tingBubbles.join('')}
    <line x1="100" y1="168" x2="100" y2="136" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 5"/>
    <circle cx="100" cy="182" r="11" fill="#00d084" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
    <path d="M76 198 Q100 160 124 198Z" fill="#ffc400" fill-opacity=".9"/>`);

  /* ---------- 6. Let Me Grow ---------- */
  const letMeGrow = svg('Water drop guiding to a flower', `
    <defs><linearGradient id="ga6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff0ff"/><stop offset="1" stop-color="#e6f9cf"/></linearGradient></defs>
    <rect width="200" height="200" fill="url(#ga6)"/>
    <rect y="140" width="200" height="60" fill="#6b4a2f"/><path d="M0 140 Q50 126 100 140 T200 140 V150 H0Z" fill="#5bc86a"/>
    <path d="M30 20 V70 Q30 90 50 90 H120 Q140 90 140 110 V140" fill="none" stroke="#38b6e8" stroke-width="12" stroke-linecap="round"/>
    <path d="M30 20 V70 Q30 90 50 90 H120 Q140 90 140 110 V140" fill="none" stroke="#9be4ff" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 10"/>
    <path d="M30 6 Q42 24 30 32 Q18 24 30 6Z" fill="#38b6e8"/>
    <rect x="138" y="116" width="4" height="40" fill="#2f9e4f"/><path d="M140 136 Q124 128 120 140 Q132 146 140 136Z" fill="#43b862"/>
    ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="140" cy="106" rx="9" ry="14" fill="#ff7eb6" transform="rotate(${a} 140 116)"/>`).join('')}
    <circle cx="140" cy="116" r="8" fill="#ffd54a"/>
    <circle cx="176" cy="164" r="12" fill="#e9e2d0"/><circle cx="172" cy="162" r="2" fill="#26323a"/><circle cx="181" cy="162" r="2" fill="#26323a"/>`);

  window.NovaGameArt = { snowman, blocky, bubbleBuster, arithmetica, tingly, letMeGrow };
})();