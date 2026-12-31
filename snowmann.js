/* ==========================================================================
   NovaPlay — Make a Snowman Challenge Engine
   - Left Slide-out History Drawer with 3-Dots Menu (⋮)
   - Delete Confirmation Modal
   - Dynamic Random Target on Refresh
   - Accurate % Match Scoring
   ========================================================================== */

(function () {
    'use strict';

    if (!document.getElementById('smStage')) return;

    const $ = id => document.getElementById(id);
    const LS = localStorage;
    const E = (a, b) => `<circle cx="${a}" cy="${b}" r="`;

    // ALL GRAPHIC PARTS
    const P = {
        eyes: [
            ['Small Eyes', `<g fill="#222">${E(180, 180)}5"/>${E(220, 180)}5"/></g>`],
            ['Big Round', `${E(178, 180)}12" fill="#fff" stroke="#333"/>${E(222, 180)}12" fill="#fff" stroke="#333"/><g fill="#222">${E(180, 182)}6"/>${E(220, 182)}6"/></g>`],
            ['Blue Cartoon', `${E(178, 180)}11" fill="#fff" stroke="#333"/>${E(222, 180)}11" fill="#fff" stroke="#333"/><g fill="#1e90ff">${E(178, 181)}7"/>${E(222, 181)}7"/></g><g fill="#000">${E(178, 181)}3"/>${E(222, 181)}3"/></g>`],
            ['Happy Wink', `<g fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"><path d="M168 184q12-16 24 0"/><path d="M208 184q12-16 24 0"/></g>`],
            ['Sparkle Eyes', `<g fill="#222">${E(180, 180)}8"/>${E(220, 180)}8"/></g><g fill="#fff">${E(183, 177)}3"/>${E(223, 177)}3"/></g>`],
            ['Funny Eyes', `${E(176, 178)}14" fill="#fff" stroke="#333"/>${E(224, 184)}9" fill="#fff" stroke="#333"/><g fill="#222">${E(180, 178)}5"/>${E(222, 186)}4"/></g>`]
        ],
        nose: [
            ['Carrot', `<path d="M200 190l48 8-48 8z" fill="#ff8a1f" stroke="#c4610c"/>`],
            ['Small Carrot', `<path d="M200 192l28 6-28 6z" fill="#ff8a1f" stroke="#c4610c"/>`],
            ['Long Carrot', `<path d="M200 190l70 8-70 8z" fill="#ff7a00" stroke="#c4610c"/>`],
            ['Round Button', `${E(206, 198)}9" fill="#ff8a1f" stroke="#c4610c"/>`],
            ['Red Nose', `${E(206, 198)}13" fill="#e63946" stroke="#9d1c28"/>`]
        ],
        mouth: [
            ['Coal Smile', `<g fill="#222">${E(172, 214)}3.5"/>${E(184, 222)}3.5"/>${E(200, 225)}3.5"/>${E(216, 222)}3.5"/>${E(228, 214)}3.5"/></g>`],
            ['Small Curve', `<path d="M185 218q15 12 30 0" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>`],
            ['Big Grin', `<path d="M170 212q30 34 60 0z" fill="#7a1f2b" stroke="#222" stroke-width="3"/>`],
            ['Open Surprise', `<ellipse cx="200" cy="222" rx="13" ry="16" fill="#7a1f2b" stroke="#222" stroke-width="3"/>`],
            ['Zigzag Fun', `<path d="M172 222q10-12 20 0t20 0t20 0" fill="none" stroke="#222" stroke-width="4" stroke-linecap="round"/>`]
        ],
        hat: [
            ['None', ''],
            ['Top Hat', `<g><ellipse cx="200" cy="140" rx="62" ry="12" fill="#222"/><rect x="164" y="82" width="72" height="58" rx="6" fill="#2b2b2b"/><rect x="164" y="122" width="72" height="12" fill="#e63946"/></g>`],
            ['Red Cap', `<g><path d="M146 150q54-70 108 0z" fill="#e63946"/><rect x="142" y="146" width="116" height="16" rx="8" fill="#fff"/>${E(200, 98)}10" fill="#fff"/></g>`],
            ['Blue Beanie', `<g><path d="M148 152q52-72 104 0z" fill="#1e90ff"/><rect x="144" y="146" width="112" height="16" rx="8" fill="#0b5fb0"/>${E(200, 96)}9" fill="#fff"/></g>`],
            ['Santa Hat', `<g><path d="M148 152q10-74 80-60l24 40q-6 14-4 20z" fill="#d62828"/><rect x="142" y="146" width="116" height="16" rx="8" fill="#fff"/>${E(236, 100)}10" fill="#fff"/></g>`],
            ['Green Cap', `<g><path d="M146 150q54-66 108 0z" fill="#2bb673"/><rect x="142" y="146" width="116" height="14" rx="7" fill="#fff8"/></g>`]
        ],
        scarf: [
            ['None', ''],
            ['Red Scarf', `<g><rect x="140" y="238" width="120" height="26" rx="13" fill="#e63946"/><rect x="224" y="250" width="26" height="62" rx="8" fill="#c1272d"/></g>`],
            ['Blue Scarf', `<g><rect x="140" y="238" width="120" height="26" rx="13" fill="#1e90ff"/><rect x="224" y="250" width="26" height="62" rx="8" fill="#0b5fb0"/></g>`],
            ['Green Scarf', `<g><rect x="140" y="238" width="120" height="26" rx="13" fill="#2bb673"/><rect x="224" y="250" width="26" height="62" rx="8" fill="#1a8a53"/></g>`],
            ['Striped Scarf', `<g><rect x="140" y="238" width="120" height="26" rx="13" fill="#ffd23f"/><path d="M160 238v26M184 238v26M208 238v26M232 238v26" stroke="#e63946" stroke-width="8"/><rect x="224" y="250" width="26" height="62" rx="8" fill="#ffd23f" stroke="#e63946" stroke-width="4"/></g>`]
        ],
        buttons: [
            ['None', ''],
            ['Coal Dots', `<g fill="#222">${E(200, 285)}7"/>${E(200, 315)}7"/>${E(200, 345)}7"/></g>`],
            ['Red Buttons', `<g fill="#e63946">${E(200, 285)}8"/>${E(200, 315)}8"/>${E(200, 345)}8"/></g>`],
            ['Colorful', `${E(200, 285)}8" fill="#e63946"/>${E(200, 315)}8" fill="#ffd23f"/>${E(200, 345)}8" fill="#1e90ff"/>`],
            ['Star Badges', `<g fill="#ffd23f" stroke="#c98400" font-size="26" text-anchor="middle"><text x="200" y="295">★</text><text x="200" y="325">★</text><text x="200" y="355">★</text></g>`]
        ],
        arms: [
            ['None', ''],
            ['Stick Arms', `<g stroke="#6b4423" stroke-width="7" stroke-linecap="round" fill="none"><path d="M128 290L50 250M70 260l-6-24M72 261l-22-4"/><path d="M272 290L350 250M330 260l6-24M328 261l22-4"/></g>`],
            ['Waving Arm', `<g stroke="#6b4423" stroke-width="7" stroke-linecap="round" fill="none"><path d="M128 290L58 210M72 226l-18-8"/><path d="M272 290L342 330"/></g>`],
            ['Warm Mittens', `<g stroke="#6b4423" stroke-width="7" stroke-linecap="round"><path d="M128 290L66 256"/><path d="M272 290L334 256"/></g><g fill="#e63946">${E(60, 252)}15"/>${E(340, 252)}15"/></g>`]
        ],
        bg: [
            ['Snowy White', `<rect width="400" height="520" fill="#eaf6ff"/>`],
            ['Pine Forest', `<rect width="400" height="520" fill="#cfe8f7"/><g fill="#2e7d4f"><path d="M20 420l40-120 40 120zM300 420l50-150 50 150zM110 420l30-90 30 90z"/></g>`],
            ['Winter Village', `<rect width="400" height="520" fill="#d8ecff"/><g><rect x="20" y="330" width="90" height="90" fill="#c1440e"/><path d="M10 330l55-50 55 50z" fill="#fff"/><rect x="290" y="350" width="90" height="70" fill="#e07b39"/><path d="M280 350l55-45 55 45z" fill="#fff"/></g>`],
            ['Night Stars', `<rect width="400" height="520" fill="#0b1f4b"/><g fill="#fff"><circle cx="60" cy="60" r="2"/><circle cx="150" cy="110" r="2"/><circle cx="320" cy="70" r="2"/><circle cx="260" cy="150" r="2"/><circle cx="90" cy="180" r="2"/></g><circle cx="330" cy="70" r="26" fill="#fff6c9"/>`]
        ]
    };

    const CATS = [
        ['eyes', 'Eyes', '👀'],
        ['nose', 'Nose', '🥕'],
        ['mouth', 'Mouth', '😀'],
        ['hat', 'Hats', '🎩'],
        ['scarf', 'Scarves', '🧣'],
        ['buttons', 'Buttons', '🔘'],
        ['arms', 'Arms', '🙌'],
        ['bg', 'Background', '🏔️']
    ];

    const ORDER = ['bg', 'arms', 'buttons', 'scarf', 'eyes', 'nose', 'mouth', 'hat'];
    const BASE = `<defs><radialGradient id="g" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".65" stop-color="#e3f0fb"/><stop offset="1" stop-color="#b6cfe6"/></radialGradient></defs>`;
    const GROUND = `<ellipse cx="200" cy="500" rx="170" ry="26" fill="#fff" opacity=".9"/><ellipse cx="205" cy="498" rx="120" ry="12" fill="#6b86a3" opacity=".25"/>`;
    const BALLS = [
        '<circle cx="200" cy="395" r="106" fill="url(#g)"/>',
        '<circle cx="200" cy="290" r="80" fill="url(#g)"/>',
        '<circle cx="200" cy="190" r="60" fill="url(#g)"/>'
    ];

    const DEF = { eyes: 0, nose: 0, mouth: 0, hat: 0, scarf: 0, buttons: 0, arms: 0, bg: 0 };
    let st = Object.assign({}, DEF);
    let hist = [];
    let fut = [];
    let cat = 'eyes';
    let soundOn = LS.getItem('sm-sound') !== 'off';
    let builtBalls = 0;

    let currentRef = {};
    let itemToDeleteId = null;

    function generateRandomTargetSnowman() {
        currentRef = {
            eyes: Math.floor(Math.random() * P.eyes.length),
            nose: Math.floor(Math.random() * P.nose.length),
            mouth: Math.floor(Math.random() * P.mouth.length),
            hat: 1 + Math.floor(Math.random() * (P.hat.length - 1)),
            scarf: 1 + Math.floor(Math.random() * (P.scarf.length - 1)),
            buttons: 1 + Math.floor(Math.random() * (P.buttons.length - 1)),
            arms: 1 + Math.floor(Math.random() * (P.arms.length - 1)),
            bg: Math.floor(Math.random() * P.bg.length)
        };
        drawSnowman($('smRef'), currentRef, 3);
    }

    const drawSnowman = (svg, s, b = 0) => {
        let content = BASE + P.bg[s.bg][1] + GROUND;
        if (b >= 1) content += BALLS[0];
        if (b >= 2) content += BALLS[1];
        if (b >= 3) content += BALLS[2] + ORDER.slice(1).map(k => P[k][s[k]][1]).join('');
        svg.innerHTML = content;
    };

    // Web Audio Engine
    let ac = null;
    function getAudioCtx() {
        if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume();
        return ac;
    }

    document.addEventListener('pointerdown', () => getAudioCtx(), { once: true });

    function playTone(freq, duration = 0.12, type = 'sine', endFreq) {
        if (!soundOn) return;
        try {
            const ctx = getAudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
            osc.connect(gain).connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + duration);
        } catch (e) {}
    }

    const SOUNDS = {
        roll: () => playTone(180, 0.25, 'triangle', 320),
        pop: () => playTone(540, 0.09, 'sine', 820),
        soft: () => playTone(340, 0.12, 'sine'),
        cheer: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 0.2), i * 110)),
        win: () => [523, 659, 784, 1047, 1318].forEach((f, i) => setTimeout(() => playTone(f, 0.25), i * 120)),
        undo: () => playTone(420, 0.1, 'sine', 200)
    };

    function snap() {
        hist.push(JSON.stringify(st));
        if (hist.length > 50) hist.shift();
        fut = [];
    }

    function updateUI() {
        drawSnowman($('smSvg'), st, builtBalls);

        const panel = $('smCustomPanel');
        if (builtBalls < 3) {
            panel.classList.add('sm-locked');
        } else {
            panel.classList.remove('sm-locked');
        }

        $('smUndo').disabled = !hist.length;
        $('smRedo').disabled = !fut.length;

        document.querySelectorAll('.sm-opt-item').forEach(b => {
            b.classList.toggle('on', Number(b.dataset.i) === st[cat]);
        });

        const banner = $('smStepText');
        if (builtBalls === 0) banner.textContent = 'Step 1 of 3: Tap on the snow to roll your bottom snowball!';
        else if (builtBalls === 1) banner.textContent = 'Step 2 of 3: Great! Tap to roll the middle snowball!';
        else if (builtBalls === 2) banner.textContent = 'Step 3 of 3: Almost there! Tap to roll the head!';
        else banner.textContent = '🎉 Snowman built! Choose items on the left to match the Target Goal!';
    }

    function showToast(msg) {
        const m = $('smMsg');
        if (!m) return;
        m.textContent = msg;
        m.hidden = false;
        clearTimeout(showToast.t);
        showToast.t = setTimeout(() => m.hidden = true, 3000);
    }

    // Tap on Snow to Roll Balls
    $('smStage').addEventListener('click', () => {
        if (builtBalls >= 3) return;
        builtBalls++;
        SOUNDS.roll();

        if (builtBalls === 1) showToast('Bottom snowball rolled!');
        if (builtBalls === 2) showToast('Middle snowball rolled!');
        if (builtBalls === 3) {
            SOUNDS.cheer();
            showToast('Snowman built! Choose items to match the Target!');
        }
        updateUI();
    });

    function pickItem(idx) {
        if (builtBalls < 3) {
            showToast('Roll the 3 snowballs first by tapping on the snow!');
            return;
        }
        snap();
        st[cat] = idx;
        SOUNDS.pop();
        updateUI();
    }

    function renderTabs() {
        $('smTabs').innerHTML = CATS.map(c => `
            <button type="button" role="tab" data-c="${c[0]}" class="${c[0] === cat ? 'on' : ''}">${c[2]} ${c[1]}</button>
        `).join('');
        renderOptions();
    }

    function renderOptions() {
        $('smOptions').innerHTML = P[cat].map((o, i) => `
            <button type="button" class="sm-opt-item ${st[cat] === i ? 'on' : ''}" data-i="${i}" aria-label="${o[0]}">
                <svg viewBox="${cat === 'bg' ? '0 0 400 520' : '120 60 160 260'}" xmlns="http://www.w3.org/2000/svg">
                    ${o[1] || '<text x="200" y="200" text-anchor="middle" font-size="34">✖</text>'}
                </svg>
            </button>
        `).join('');
    }

    $('smTabs').addEventListener('click', e => {
        const b = e.target.closest('[data-c]');
        if (!b) return;
        cat = b.dataset.c;
        SOUNDS.soft();
        renderTabs();
    });

    $('smOptions').addEventListener('click', e => {
        const b = e.target.closest('.sm-opt-item');
        if (b) pickItem(Number(b.dataset.i));
    });

    $('smUndo').onclick = () => {
        if (!hist.length) return;
        fut.push(JSON.stringify(st));
        st = JSON.parse(hist.pop());
        SOUNDS.undo();
        updateUI();
    };

    $('smRedo').onclick = () => {
        if (!fut.length) return;
        hist.push(JSON.stringify(st));
        st = JSON.parse(fut.pop());
        SOUNDS.soft();
        updateUI();
    };

    $('smReset').onclick = () => {
        if (!confirm('Rebuild your snowman from scratch?')) return;
        snap();
        st = Object.assign({}, DEF);
        builtBalls = 0;
        SOUNDS.undo();
        updateUI();
    };

    $('smNewTargetBtn').onclick = () => {
        generateRandomTargetSnowman();
        SOUNDS.pop();
        showToast('New target snowman generated! Recreate it!');
    };

    // ==========================================================
    // CHECK MATCH SCORE & DISPLAY RESULT MODAL
    // ==========================================================
    function checkMatchScore() {
        if (builtBalls < 3) {
            alert('⚠️ Please roll the 3 snowballs and decorate your snowman first!');
            return;
        }

        const keys = ['eyes', 'nose', 'mouth', 'hat', 'scarf', 'buttons', 'arms', 'bg'];
        const labels = {
            eyes: '👀 Eyes', nose: '🥕 Nose', mouth: '😀 Mouth', hat: '🎩 Hat',
            scarf: '🧣 Scarf', buttons: '🔘 Buttons', arms: '🙌 Arms', bg: '🏔️ Background'
        };

        let matchedCount = 0;
        let checklistHtml = '';

        keys.forEach(k => {
            const isMatch = (st[k] === currentRef[k]);
            if (isMatch) matchedCount++;

            const yourItemName = P[k][st[k]][0];
            const targetItemName = P[k][currentRef[k]][0];

            checklistHtml += `
                <li>
                    <span>${labels[k]}</span>
                    <span class="${isMatch ? 'pass' : 'fail'}">
                        ${isMatch ? '✓ Matched (' + yourItemName + ')' : '✗ ' + yourItemName + ' (Expected: ' + targetItemName + ')'}
                    </span>
                </li>
            `;
        });

        const percent = Math.round((matchedCount / keys.length) * 100);

        // Populate Modal
        $('scorePercentBadge').textContent = `${percent}%`;
        $('scoreTitle').textContent = percent >= 85 ? '🎉 Incredible Job!' : percent >= 60 ? '👍 Great Match!' : '❄️ Good Try!';
        $('scoreSummary').textContent = `You matched ${matchedCount} of ${keys.length} parts. Look closely at the target!`;
        $('smMatchChecklist').innerHTML = checklistHtml;

        // Render Previews
        $('userSnowmanPreview').innerHTML = `<svg viewBox="0 0 400 520">${$('smSvg').innerHTML}</svg>`;
        $('targetSnowmanPreview').innerHTML = `<svg viewBox="0 0 400 520">${$('smRef').innerHTML}</svg>`;

        $('smScoreModal').classList.add('is-open');

        if (percent >= 60) SOUNDS.win(); else SOUNDS.soft();
    }

    $('smFinishMatchBtn').addEventListener('click', checkMatchScore);

    // CLOSE '✕' AND FINISH HANDLERS
    $('modalScoreCloseX').onclick = () => $('smScoreModal').classList.remove('is-open');
    $('modalCloseBtn').onclick = () => $('smScoreModal').classList.remove('is-open');
    $('modalBackdropClick').onclick = () => $('smScoreModal').classList.remove('is-open');

    $('modalFinishBtn').onclick = () => {
        $('smScoreModal').classList.remove('is-open');
        SOUNDS.win();
        showToast('🎉 Challenge Finished! Awesome job, champion!');
    };

    // PNG Download & Print
    function makePng(w, h, cb) {
        const svg = $('smSvg').cloneNode(true);
        svg.setAttribute('width', w);
        svg.setAttribute('height', h);
        const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
        const im = new Image();
        im.onload = () => {
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            c.getContext('2d').drawImage(im, 0, 0, w, h);
            URL.revokeObjectURL(url);
            cb(c.toDataURL('image/png'));
        };
        im.src = url;
    }

    $('smDownload').onclick = () => {
        if (builtBalls < 3) return showToast('Build your snowman first!');
        makePng(800, 1040, url => {
            const a = document.createElement('a');
            a.href = url;
            a.download = 'my-snowman.png';
            a.click();
            SOUNDS.cheer();
        });
    };

    $('modalDownloadBtn').onclick = $('smDownload').onclick;
    $('smPrint').onclick = () => window.print();
    $('modalPrintBtn').onclick = () => window.print();

    // ==========================================================
    // SAVE TO HISTORY (WITH UNIQUE ID & DRAWER INTEGRATION)
    // ==========================================================
    $('smSave').onclick = () => {
        if (builtBalls < 3) return showToast('Build your snowman first!');
        makePng(160, 208, dataUrl => {
            const list = JSON.parse(LS.getItem('sm-saves') || '[]');
            const studentInfo = JSON.parse(LS.getItem('novaplay-student') || '{}');
            const name = studentInfo.name ? `${studentInfo.name}'s Snowman` : `Snowman ${list.length + 1}`;
            
            // Unique ID per entry
            const entryId = 'sm-' + Date.now();
            
            // Calculate current match score for record
            let mCount = 0;
            ['eyes', 'nose', 'mouth', 'hat', 'scarf', 'buttons', 'arms', 'bg'].forEach(k => {
                if (st[k] === currentRef[k]) mCount++;
            });
            const matchScore = Math.round((mCount / 8) * 100);

            list.unshift({
                id: entryId,
                name: name,
                grade: studentInfo.classLevel || 'Class 1',
                score: matchScore,
                cfg: st,
                img: dataUrl,
                at: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
            });

            LS.setItem('sm-saves', JSON.stringify(list.slice(0, 20)));
            SOUNDS.cheer();
            showToast('Saved to History Drawer! 💾');
            renderHistoryDrawer();
        });
    };

    // ==========================================================
    // LEFT SLIDING DRAWER TOGGLE & RENDERING (WITH 3-DOTS MENU)
    // ==========================================================
    const histDrawer = $('smHistDrawer');
    const histBackdrop = $('smHistBackdrop');

    function openHistDrawer() {
        histDrawer.classList.add('is-open');
        histBackdrop.classList.add('is-open');
        renderHistoryDrawer();
    }

    function closeHistDrawer() {
        histDrawer.classList.remove('is-open');
        histBackdrop.classList.remove('is-open');
        closeAllDropdowns();
    }

    $('smHistOpenBtn').onclick = openHistDrawer;
    $('smHistCloseBtn').onclick = closeHistDrawer;
    histBackdrop.onclick = closeHistDrawer;

    function closeAllDropdowns() {
        document.querySelectorAll('.sm-more-dropdown').forEach(d => d.classList.remove('is-open'));
    }

    document.addEventListener('click', e => {
        if (!e.target.closest('.sm-dots-btn') && !e.target.closest('.sm-more-dropdown')) {
            closeAllDropdowns();
        }
    });

    function renderHistoryDrawer() {
        const list = JSON.parse(LS.getItem('sm-saves') || '[]');
        const ul = $('smHistoryList');
        const badge = $('smHistBadge');
        if (badge) badge.textContent = list.length;

        if (!ul) return;
        ul.innerHTML = '';

        if (!list.length) {
            ul.innerHTML = '<li style="text-align:center;padding:30px 10px;color:#a5f3fc;font-size:0.9rem;">No saved snowmen yet.<br>Decorate and click "Save"! ❄️</li>';
            return;
        }

        list.forEach((item, idx) => {
            const li = document.createElement('li');
            li.className = 'sm-hist-item-card';
            li.innerHTML = `
                <img src="${item.img}" class="sm-hist-thumb" alt="Saved Snowman">
                <div class="sm-hist-info">
                    <h4 class="sm-hist-name">${item.name}</h4>
                    <p class="sm-hist-meta">${item.grade} • ${item.at}</p>
                    <span class="sm-hist-pill-score">${item.score}% Match</span>
                </div>
                <button type="button" class="sm-dots-btn" data-dots-idx="${idx}" title="More Options">⋮</button>
                <div class="sm-more-dropdown" id="dropdown-${idx}">
                    <button type="button" class="load-act" data-load-id="${item.id}"><i class="fa-solid fa-folder-open"></i> Load</button>
                    <button type="button" class="rename-act" data-rename-id="${item.id}"><i class="fa-solid fa-pen"></i> Rename</button>
                    <button type="button" class="delete-act" data-delete-id="${item.id}"><i class="fa-solid fa-trash-can"></i> Delete</button>
                </div>
            `;
            ul.append(li);
        });

        // 3-Dots toggle listener
        ul.querySelectorAll('.sm-dots-btn').forEach(btn => {
            btn.onclick = e => {
                e.stopPropagation();
                const idx = btn.dataset.dotsIdx;
                const dd = $(`dropdown-${idx}`);
                const isOpen = dd.classList.contains('is-open');
                closeAllDropdowns();
                if (!isOpen) dd.classList.add('is-open');
            };
        });

        // Load Action
        ul.querySelectorAll('.load-act').forEach(btn => {
            btn.onclick = () => {
                const id = btn.dataset.loadId;
                const target = list.find(x => x.id === id);
                if (target) {
                    snap();
                    st = Object.assign({}, target.cfg);
                    builtBalls = 3;
                    updateUI();
                    SOUNDS.soft();
                    closeHistDrawer();
                    showToast(`Loaded "${target.name}"!`);
                }
            };
        });

        // Rename Action
        ul.querySelectorAll('.rename-act').forEach(btn => {
            btn.onclick = () => {
                const id = btn.dataset.renameId;
                const target = list.find(x => x.id === id);
                if (target) {
                    const newName = prompt('Enter new snowman name:', target.name);
                    if (newName && newName.trim()) {
                        target.name = newName.trim().slice(0, 30);
                        LS.setItem('sm-saves', JSON.stringify(list));
                        renderHistoryDrawer();
                    }
                }
            };
        });

        // Delete with Permission Modal!
        ul.querySelectorAll('.delete-act').forEach(btn => {
            btn.onclick = () => {
                itemToDeleteId = btn.dataset.deleteId;
                const target = list.find(x => x.id === itemToDeleteId);
                const promptEl = $('deletePromptText');
                if (promptEl && target) {
                    promptEl.innerHTML = `Are you sure you want to delete <strong>"${target.name}"</strong>?`;
                }
                closeAllDropdowns();
                $('smDeleteModal').classList.add('is-open');
            };
        });
    }

    // Delete Permission Handlers
    $('confirmDeleteBtn').onclick = () => {
        if (!itemToDeleteId) return;
        let list = JSON.parse(LS.getItem('sm-saves') || '[]');
        list = list.filter(x => x.id !== itemToDeleteId);
        LS.setItem('sm-saves', JSON.stringify(list));
        itemToDeleteId = null;
        $('smDeleteModal').classList.remove('is-open');
        renderHistoryDrawer();
        SOUNDS.undo();
        showToast('Snowman deleted successfully.');
    };

    $('cancelDeleteBtn').onclick = () => {
        itemToDeleteId = null;
        $('smDeleteModal').classList.remove('is-open');
    };

    $('deleteBackdrop').onclick = $('cancelDeleteBtn').onclick;

    // Student Setup Modal Logic
    const studentModal = $('smStudentModal');
    const studentForm = $('smStudentForm');
    const existingStudent = JSON.parse(LS.getItem('novaplay-student') || 'null');

    if (existingStudent && existingStudent.name) {
        $('smInputName').value = existingStudent.name;
        if (existingStudent.classLevel) $('smInputGrade').value = existingStudent.classLevel;
    }

    studentForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = $('smInputName').value.trim();
        const grade = $('smInputGrade').value;

        if (!name) return;

        LS.setItem('novaplay-student', JSON.stringify({ name, classLevel: grade }));
        $('smWho').textContent = `${name} • ${grade}`;
        studentModal.classList.remove('is-open');

        getAudioCtx();
        SOUNDS.cheer();
    });

    // Sound toggle
    $('smSound').onclick = () => {
        soundOn = !soundOn;
        LS.setItem('sm-sound', soundOn ? 'on' : 'off');
        $('smSound').innerHTML = `<i class="fa-solid ${soundOn ? 'fa-volume-high' : 'fa-volume-xmark'}"></i>`;
        if (soundOn) SOUNDS.pop();
    };

    $('smHelp').onclick = () => $('smHelpDialog').showModal();
    $('smHelpClose').onclick = () => $('smHelpDialog').close();

    // Snow animation
    $('smFlakes').innerHTML = Array.from({ length: 22 }, () => `
        <i style="left:${Math.random() * 100}%;animation-duration:${5 + Math.random() * 5}s;animation-delay:-${Math.random() * 6}s;width:${4 + Math.random() * 5}px;height:${4 + Math.random() * 5}px"></i>
    `).join('');

    // Init
    generateRandomTargetSnowman();
    renderTabs();
    updateUI();
    renderHistoryDrawer();
})();