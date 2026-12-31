/* NovaPlay rocket-lab skin. Load BEFORE place-value-machine.js */
(function () {
  const tank = (p, x, id, word, one) => `<g class="pvm-win-col" data-place="${p}">
<rect x="${x}" y="180" width="150" height="200" rx="75" fill="#00303c" stroke="#22d3ee" stroke-width="4"/>
<rect class="pvm-win-box" x="${x+20}" y="212" width="110" height="112" rx="55" fill="#001724" stroke="#19e3cf" stroke-width="3"/>
<text id="${id}" x="${x+75}" y="290" text-anchor="middle" fill="#fff" font-family="Fredoka" font-weight="700" font-size="62">0</text>
<text x="${x+75}" y="355" text-anchor="middle" fill="#ffd23f" font-family="Fredoka" font-weight="700" font-size="21">${word}</text>
<g class="pvm-svg-minus" data-p="${p}" role="button" tabindex="0" aria-label="Remove one ${one}" style="cursor:pointer"><circle cx="${x+124}" cy="208" r="17" fill="#E0680E"/><path d="M${x+116},208h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></g>`;

  const svg = document.querySelector('.pvm-svg-machine');
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', 'NovaPlay rocket fuel machine');
  svg.innerHTML = `
<g id="pvmHopper"><rect x="375" y="100" width="170" height="44" rx="22" fill="#E0680E" stroke="#ffd23f" stroke-width="4"/><text x="460" y="129" text-anchor="middle" fill="#fff" font-family="Fredoka" font-weight="700" font-size="18">chips in</text><g id="pvmDropAnim"></g></g>
<path d="M460,144V165M290,180V165H630V180" fill="none" stroke="#22d3ee" stroke-width="10" stroke-linejoin="round"/>
<rect x="190" y="370" width="540" height="44" rx="14" fill="#004552" stroke="#22d3ee" stroke-width="3"/>
<g class="nv-rocket"><path d="M95,90Q132,135 122,240H68Q58,135 95,90Z" fill="#f1f5f9"/><circle cx="95" cy="165" r="17" fill="#22d3ee"/><path d="M68,205L40,260L72,240ZM122,205L150,260L118,240ZM74,240Q95,320 116,240Z" fill="#E0680E"/></g>
<g id="pvmLeverGroup" class="pvm-lever-svg" role="button" tabindex="0" aria-label="Launch: check my number" style="cursor:pointer;transform-origin:95px 370px"><circle cx="95" cy="370" r="46" fill="#E0680E" stroke="#ffd23f" stroke-width="5"/><text x="95" y="377" text-anchor="middle" fill="#fff" font-family="Fredoka" font-weight="700" font-size="20">Launch</text></g>
${tank('h',215,'pvmCountH','hundreds','hundred')}${tank('t',385,'pvmCountT','tens','ten')}${tank('o',555,'pvmCountO','ones','one')}
<g id="pvmOwl" class="pvm-owl" style="transform-origin:820px 340px"><path d="M820,165V135" stroke="#22d3ee" stroke-width="5"/><circle cx="820" cy="130" r="9" fill="#ffd23f"/>
<rect x="765" y="163" width="110" height="80" rx="34" fill="#19e3cf"/><circle cx="798" cy="200" r="11" fill="#001724"/><circle cx="842" cy="200" r="11" fill="#001724"/><path d="M805,221q15,12 30,0" fill="none" stroke="#001724" stroke-width="4" stroke-linecap="round"/>
<rect x="772" y="250" width="96" height="120" rx="22" fill="#0b8fb0"/><path d="M792,370v36M848,370v36" stroke="#19e3cf" stroke-width="20" stroke-linecap="round"/></g>
<rect x="760" y="270" width="120" height="68" rx="12" fill="#fff" stroke="#ffd23f" stroke-width="5"/><text id="pvmTarget" x="820" y="318" text-anchor="middle" fill="#001724" font-family="Fredoka" font-weight="700" font-size="42">507</text>`;

  // Stops Enter/Space on SVG buttons from checking the answer a second time
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); });

  document.querySelector('.pvm-ceiling')?.remove();
  document.querySelector('.pvm-hlist').innerHTML = `<li>Look at the robot's number.</li><li>Tap or drag chips to load hundreds, tens and ones.</li><li>When all 3 tanks match, the rocket flies.</li><li>Tap <b>-</b> or <b>reset</b> to fix a mistake.</li>`;
  document.querySelector('.pvm-hkeys').innerHTML = 'Keyboard: <b>1</b> (+100), <b>2</b> (+10), <b>3</b> (+1), <b>Enter</b> (Launch), <b>R</b> (Reset).';
  document.querySelector('.pvm-wdesc').textContent = 'Load the right 100, 10 and 1 chips to fuel the rocket!';

  const css = document.createElement('style');
  css.textContent = `.pvm-stage{background:rgba(0,30,38,.82)}
.pvm-floor{margin-top:0;background:#001724;border-top:2px solid #19e3cf}
.pvm-machine.repaired .nv-rocket{animation:nv-launch 2s ease-in forwards}
.pvm-lever-svg.pulled{transform:scale(.9)}
@keyframes nv-launch{to{transform:translateY(-330px);opacity:0}}
@media(prefers-reduced-motion:reduce){.pvm-machine.repaired .nv-rocket{animation:none}}`;
  document.head.appendChild(css);
})();