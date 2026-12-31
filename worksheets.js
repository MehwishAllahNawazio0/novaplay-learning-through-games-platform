/* ==========================================================================
   NovaPlay Worksheets — Complete Production Engine
   Includes In-Modal Interactive Write, Strict Skip Validation & Scoring
   for Custom Created Worksheets!
   ========================================================================== */
(function () {
    'use strict';

    const $ = id => document.getElementById(id);
    const safeOn = (el, event, handler) => {
        const node = typeof el === 'string' ? $(el) : el;
        if (node) node.addEventListener(event, handler);
    };

    const PAGE_SIZE = 12;
    const CUSTOM_STORAGE_KEY = 'novaplay-custom-worksheets';
    let bank = [];
    let filtered = [];
    let page = 1;
    let selected = null;
    let student = null;

    let currentSubject = 'all';
    let currentClass = 'all';

    const subjects = window.NOVAPLAY_SUBJECTS || ['Maths', 'English', 'Science', 'Urdu', 'Islamiat', 'Drawing & Art'];

    try {
        student = JSON.parse(localStorage.getItem('novaplay-student') || 'null');
    } catch (e) {}

    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

    function loadCustomWorksheets() {
        try {
            const list = JSON.parse(localStorage.getItem(CUSTOM_STORAGE_KEY) || '[]');
            return Array.isArray(list) ? list : [];
        } catch (e) {
            return [];
        }
    }

    function saveCustomWorksheet(sheet) {
        const existing = loadCustomWorksheets().filter(x => x.id !== sheet.id);
        existing.unshift(sheet);
        localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(existing.slice(0, 25)));
    }

    function openModal(id) {
        const e = $(id);
        if (!e) return;
        e.classList.add('is-open');
        e.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(name) {
        const e = $('ws' + name[0].toUpperCase() + name.slice(1) + 'Modal');
        if (e) {
            e.classList.remove('is-open');
            e.setAttribute('aria-hidden', 'true');
        }
        if (!document.querySelector('.nv-ws-modal.is-open')) {
            document.body.style.overflow = '';
        }
    }

    function getSheetMode(w) {
        if (w.filterMode) return w.filterMode;
        const hasDrawing = (w.items || []).some(it => it.activityType === 'drawing' || it.activityType === 'label');
        return hasDrawing ? 'Printable' : 'Interactive';
    }

    function filter() {
        const heroQuery = ($('wsHeroInput')?.value || '').trim().toLowerCase();
        const sideQuery = ($('wsSearch')?.value || '').trim().toLowerCase();
        const q = heroQuery || sideQuery;

        const diff = $('wsDifficultyFilter')?.value || 'all';
        const type = $('wsTypeFilter')?.value || 'all';
        const sort = $('wsSort')?.value || 'popular';

        filtered = bank.filter(w => {
            const matchSub = (currentSubject === 'all' || w.subject.toLowerCase() === currentSubject.toLowerCase());
            const matchClass = (currentClass === 'all' || String(w.classLevel) === currentClass);
            const matchDiff = (diff === 'all' || (w.difficulty || '').toLowerCase() === diff.toLowerCase());
            const matchType = (type === 'all' || getSheetMode(w).toLowerCase() === type.toLowerCase());
            const textToSearch = `${w.title} ${w.topic || ''} ${w.subject} ${w.description || ''} ${(w.keywords || []).join(' ')}`.toLowerCase();
            const matchSearch = (!q || textToSearch.includes(q));

            return matchSub && matchClass && matchDiff && matchType && matchSearch;
        });

        if (sort === 'title') filtered.sort((a, b) => a.title.localeCompare(b.title));
        if (sort === 'time') filtered.sort((a, b) => (a.minutes || 0) - (b.minutes || 0));
        if (sort === 'difficulty') {
            const dMap = { Easy: 1, Medium: 2, Hard: 3 };
            filtered.sort((a, b) => (dMap[a.difficulty] || 2) - (dMap[b.difficulty] || 2));
        }

        page = 1;
        render();
    }

    function card(w) {
        const rows = (w.items || []).slice(0, 3).map(q => `
            <div class="nv-ws-paper-row">
                <i class="fa-regular fa-square"></i>
                <span>${esc(q.prompt ? q.prompt.slice(0, 48) : 'Activity')}...</span>
            </div>
        `).join('');

        return `
        <article class="nv-ws-card" data-sub="${esc(w.subject)}">
            <div class="nv-ws-thumb">
                <div class="nv-ws-paper">
                    <div class="nv-ws-paper-title">${esc(w.subject.toUpperCase())} • CLASS ${w.classLevel}</div>
                    ${rows}
                    <div class="nv-ws-paper-line"></div>
                </div>
            </div>
            <div class="nv-ws-card-body">
                <span class="nv-ws-free">${w.isCustom ? 'CUSTOM WORKSHEET' : 'FREE WORKSHEET'}</span>
                <h3>${esc(w.title)}</h3>
                <div class="nv-ws-meta">
                    <span class="nv-ws-tag nv-ws-tag--subject">${esc(w.subject)}</span>
                    <span class="nv-ws-tag">Class ${w.classLevel}</span>
                    <span class="nv-ws-tag nv-ws-tag--difficulty">${esc(w.difficulty)}</span>
                </div>
                <p class="nv-ws-description">${esc(w.description || 'Classroom worksheet.')}</p>
                <div class="nv-ws-card-stats">
                    <span><i class="fa-regular fa-pen-to-square"></i> ${w.questions || (w.items ? w.items.length : 4)} activities</span>
                    <span><i class="fa-regular fa-clock"></i> ${w.minutes || 20} min</span>
                </div>
                <div class="nv-ws-card-actions">
                    <button type="button" data-preview="${esc(w.id)}">Preview</button>
                    <button type="button" class="start" data-start="${esc(w.id)}">Start Worksheet</button>
                </div>
            </div>
        </article>`;
    }

    function render() {
        syncFilterButtons();
        const grid = $('wsGrid');
        if (!grid) return;

        const start = (page - 1) * PAGE_SIZE;
        const items = filtered.slice(start, start + PAGE_SIZE);

        grid.innerHTML = items.length ? items.map(card).join('') : '';

        if ($('wsTotalCount')) $('wsTotalCount').textContent = bank.length;
        if ($('wsResultCount')) $('wsResultCount').textContent = `Showing ${filtered.length ? start + 1 : 0}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length} worksheets`;
        if ($('wsEmpty')) $('wsEmpty').hidden = filtered.length !== 0;
        if ($('wsPagination')) $('wsPagination').hidden = filtered.length <= PAGE_SIZE;

        const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
        if ($('wsPageInfo')) $('wsPageInfo').textContent = `Page ${page} of ${totalPages}`;
        if ($('wsPrev')) $('wsPrev').disabled = page <= 1;
        if ($('wsNext')) $('wsNext').disabled = page >= totalPages;

        const chipsContainer = $('wsActiveFilters');
        if (chipsContainer) {
            const chips = [];
            const searchVal = $('wsHeroInput')?.value || $('wsSearch')?.value;
            const diffVal = $('wsDifficultyFilter')?.value;
            const typeVal = $('wsTypeFilter')?.value;

            if (searchVal) chips.push(`Search: "${esc(searchVal)}"`);
            if (currentClass !== 'all') chips.push(`Class ${currentClass}`);
            if (currentSubject !== 'all') chips.push(currentSubject);
            if (typeVal && typeVal !== 'all') chips.push(`Type: ${typeVal}`);
            if (diffVal && diffVal !== 'all') chips.push(`Difficulty: ${diffVal}`);

            chipsContainer.innerHTML = chips.map(x => `<span class="nv-ws-chip">${x}</span>`).join('');
        }
    }

    function syncFilterButtons() {
        document.querySelectorAll('[data-ws-subject]').forEach(b => {
            b.classList.toggle('is-active', b.dataset.wsSubject.toLowerCase() === currentSubject.toLowerCase());
        });
        document.querySelectorAll('.nv-ws-grade-btn[data-ws-class]').forEach(b => {
            b.classList.toggle('is-active', b.dataset.wsClass === currentClass);
        });
        const allGradeBtn = document.querySelector('.nv-ws-grade-all');
        if (allGradeBtn) allGradeBtn.classList.toggle('is-active', currentClass === 'all');
    }

    function clearFilters() {
        currentSubject = 'all';
        currentClass = 'all';
        if ($('wsSearch')) $('wsSearch').value = '';
        if ($('wsHeroInput')) $('wsHeroInput').value = '';
        if ($('wsDifficultyFilter')) $('wsDifficultyFilter').value = 'all';
        if ($('wsTypeFilter')) $('wsTypeFilter').value = 'all';
        if ($('wsSort')) $('wsSort').value = 'popular';
        filter();
    }

    function preview(id) {
        selected = bank.find(w => w.id === id);
        if (!selected) return;
        const w = selected;
        const isUrdu = /[\u0600-\u06FF]/.test(w.title) || w.subject === 'Urdu' || w.subject === 'Islamiat';
        const rtlAttr = isUrdu ? 'dir="rtl" style="text-align:right;"' : '';

        const previewContainer = $('wsPreviewContent');
        if (!previewContainer) return;

        previewContainer.innerHTML = `
            <div class="nv-ws-preview-head" ${rtlAttr}>
                <span class="nv-ws-eyebrow">${w.isCustom ? 'CUSTOM CREATED WORKSHEET' : 'CLASSROOM WORKSHEET PREVIEW'}</span>
                <h2 id="wsPreviewTitle">${esc(w.title)}</h2>
                <p>${esc(w.description || '')}</p>
            </div>
            <div class="nv-ws-preview-meta">
                <span class="nv-ws-chip">${esc(w.subject)}</span>
                <span class="nv-ws-chip">Class ${w.classLevel}</span>
                <span class="nv-ws-chip">${esc(w.difficulty)}</span>
                <span class="nv-ws-chip">${(w.items || []).length} activities</span>
                <span class="nv-ws-chip">${w.minutes || 20} minutes</span>
            </div>
            <div class="nv-ws-print-sheet" ${rtlAttr}>
                <h3>${esc(w.title)}</h3>
                <div class="nv-ws-print-student">
                    <span>Name: __________________________</span>
                    <span>Class: ${w.classLevel}</span>
                    <span>Date: ${new Date().toLocaleDateString('en-GB')}</span>
                </div>
                <p><strong>Subject:</strong> ${esc(w.subject)} &nbsp; <strong>Topic:</strong> ${esc(w.topic || w.title)}</p>
                ${(w.items || []).map((q, i) => `
                    <div class="nv-ws-preview-question" style="margin: 12px 0;">
                        <b>${i + 1}. ${esc(q.prompt)}</b>
                        <div class="nv-ws-paper-answer-lines" style="height: 40px; border-bottom: 1px dashed #ccc;"></div>
                    </div>
                `).join('')}
            </div>
            <div class="nv-ws-preview-actions">
                <button type="button" id="wsPreviewWriteNow">Write &amp; Solve Here</button>
                <button type="button" class="secondary" id="wsPreviewStart">Open Full Player</button>
                <button type="button" class="secondary" id="wsPrint">Print Worksheet</button>
                <button type="button" class="secondary" id="wsPdf">Download PDF</button>
            </div>`;

        openModal('wsPreviewModal');
    }

    /* ======================================================================
       IN-MODAL INTERACTIVE SOLVE, STRICT SKIP VALIDATION & SCORECARD
       ====================================================================== */
    function openInteractiveInModal(w) {
        selected = w;
        const previewContainer = $('wsPreviewContent');
        if (!previewContainer) return;

        const isUrdu = /[\u0600-\u06FF]/.test(w.title) || w.subject === 'Urdu' || w.subject === 'Islamiat';
        const rtlAttr = isUrdu ? 'dir="rtl" style="text-align:right;"' : '';
        const todayDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        const savedName = student?.name || '';
        const canvasHasDrawn = {};

        previewContainer.innerHTML = `
            <div class="nv-ws-preview-head" ${rtlAttr}>
                <span class="nv-ws-eyebrow">INTERACTIVE WORKSHEET • ALL QUESTIONS REQUIRED</span>
                <h2 id="wsPreviewTitle">${esc(w.title)}</h2>
                <p>${esc(w.subject)} • Class ${w.classLevel} • ${esc(w.difficulty)} • ${w.items.length} Questions</p>
            </div>

            <div class="nv-ws-print-sheet" id="modalInteractiveSheet" ${rtlAttr}>
                <div style="display:grid;grid-template-columns:1.5fr 1fr .8fr;gap:12px;margin-bottom:18px;padding-bottom:12px;border-bottom:2px solid #12b99c;align-items:end;">
                    <label style="font-size:.82rem;font-weight:800;color:#183941;margin:0;">
                        Student Name
                        <input id="modalStudentName" type="text" value="${esc(savedName)}" placeholder="Enter your name" style="margin-top:4px;min-height:36px;padding:6px 10px;border:1.5px solid #99ded2;border-radius:8px;">
                    </label>
                    <div style="font-size:.85rem;font-weight:800;color:#183941;">Class: <span style="color:#087e70;">Class ${w.classLevel}</span></div>
                    <div style="font-size:.85rem;font-weight:800;color:#183941;">Date: <span style="color:#e11d48;">${todayDate}</span></div>
                </div>

                <div id="modalNameError" class="field-error-msg" hidden style="margin-bottom:12px;">⚠️ Please enter your Student Name before submitting!</div>

                ${w.items.map((q, i) => `
                    <div class="nv-ws-student-task" id="modal-task-${i}" style="padding:14px 10px;border-bottom:1px dashed #cbd5e1;">
                        <div class="nv-ws-task-number">ACTIVITY ${i + 1}</div>
                        <h3 style="text-align:left;font-size:1.02rem;color:#173b43;margin:0 0 10px;">${esc(q.prompt)}</h3>
                        ${q.activityType === 'drawing' ? `
                            <div class="canvas-box" style="margin-bottom:8px;">
                                <canvas class="nv-ws-draw-canvas" data-modal-canvas="${i}" width="740" height="160"></canvas>
                            </div>
                            <button type="button" class="tool-btn clear" data-modal-clear="${i}" style="margin-bottom:8px;">Clear Drawing</button>
                        ` : ''}
                        <textarea class="nv-ws-answer-write" data-modal-ans="${i}" rows="2" placeholder="Write your answer for Activity ${i + 1} here..."></textarea>
                        <div class="field-error-msg" id="modal-err-${i}" hidden>⚠️ Please complete Activity ${i + 1} before submitting!</div>
                    </div>
                `).join('')}
            </div>

            <div id="modalScoreArea" hidden></div>

            <div class="nv-ws-preview-actions" id="modalSolveActions">
                <button type="button" id="modalSubmitBtn">Submit &amp; Check Score</button>
                <button type="button" class="secondary" id="wsPrint">Print Worksheet</button>
                <button type="button" class="secondary" id="wsPdf">Download PDF</button>
            </div>
        `;

        openModal('wsPreviewModal');

        // Enable drawing canvases inside modal if any
        previewContainer.querySelectorAll('[data-modal-canvas]').forEach(canvas => {
            const ctx = canvas.getContext('2d');
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 4;
            let painting = false;
            const idx = canvas.dataset.modalCanvas;

            const pos = e => {
                const r = canvas.getBoundingClientRect();
                return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
            };
            canvas.addEventListener('pointerdown', e => {
                painting = true;
                canvas.setPointerCapture(e.pointerId);
                const p = pos(e);
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
            });
            canvas.addEventListener('pointermove', e => {
                if (!painting) return;
                const p = pos(e);
                ctx.lineTo(p.x, p.y);
                ctx.stroke();
                canvasHasDrawn[idx] = true;
            });
            ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => {
                canvas.addEventListener(ev, () => { painting = false; });
            });
        });

        previewContainer.querySelectorAll('[data-modal-clear]').forEach(btn => {
            btn.addEventListener('click', () => {
                const c = previewContainer.querySelector(`[data-modal-canvas="${btn.dataset.modalClear}"]`);
                if (c) {
                    c.getContext('2d').clearRect(0, 0, c.width, c.height);
                    delete canvasHasDrawn[btn.dataset.modalClear];
                }
            });
        });

        const submitBtn = $('modalSubmitBtn');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                const nameInput = $('modalStudentName');
                const nameErr = $('modalNameError');
                const sName = (nameInput?.value || '').trim();
                if (nameErr) nameErr.hidden = true;

                if (!sName) {
                    if (nameErr) nameErr.hidden = false;
                    nameInput?.focus();
                    nameInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    return;
                }

                student = { name: sName, subject: w.subject, classLevel: w.classLevel };
                localStorage.setItem('novaplay-student', JSON.stringify(student));

                const missing = [];
                let firstMissingEl = null;
                const userAnswers = {};

                w.items.forEach((q, i) => {
                    const box = $(`modal-task-${i}`);
                    const err = $(`modal-err-${i}`);
                    const ta = previewContainer.querySelector(`[data-modal-ans="${i}"]`);
                    const val = (ta?.value || '').trim();
                    userAnswers[i] = val;

                    if (box) box.classList.remove('task-error-shake');
                    if (err) err.hidden = true;

                    const isAnswered = q.activityType === 'drawing' ? (Boolean(canvasHasDrawn[i]) || Boolean(val)) : Boolean(val);
                    if (!isAnswered) {
                        missing.push(i + 1);
                        if (box) box.classList.add('task-error-shake');
                        if (err) err.hidden = false;
                        if (!firstMissingEl) firstMissingEl = box;
                    }
                });

                if (missing.length > 0) {
                    alert(`⚠️ SUBMISSION BLOCKED!\n\nYou skipped Activity ${missing.join(', ')}.\nPlease complete all questions before submitting.`);
                    if (firstMissingEl) firstMissingEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    return;
                }

                // All answered -> Grade & Display Scorecard!
                let correct = 0;
                let wrong = 0;
                let breakdown = '';

                w.items.forEach((q, i) => {
                    const userAns = userAnswers[i];
                    const expected = (q.answerText || '').trim();
                    if (q.activityType === 'drawing') {
                        correct++;
                        breakdown += `<li class="result-row pass"><strong>Activity ${i + 1} (Drawing):</strong> <span>Completed ✓ (+1 Mark)</span></li>`;
                    } else {
                        const uLow = userAns.toLowerCase();
                        const expList = expected.toLowerCase().split(/[,/]/).map(s => s.trim()).filter(Boolean);
                        const ok = expected === 'Teacher reviewed'
                            ? userAns.length >= 2
                            : expList.some(ans => uLow === ans || uLow.includes(ans));
                        if (ok) {
                            correct++;
                            breakdown += `<li class="result-row pass"><strong>Activity ${i + 1}:</strong> <span>Correct! "${esc(userAns)}" (+1 Mark)</span></li>`;
                        } else {
                            wrong++;
                            breakdown += `<li class="result-row fail"><strong>Activity ${i + 1}:</strong> <span>Incorrect! Your Answer: "${esc(userAns)}" | Expected: "<strong>${esc(expected)}</strong>" (0 Marks)</span></li>`;
                        }
                    }
                });

                const total = w.items.length;
                const pct = Math.round((correct / total) * 100);
                const stars = '⭐'.repeat(Math.min(5, Math.max(1, Math.ceil(pct / 20))));

                const sheetEl = $('modalInteractiveSheet');
                const actionsEl = $('modalSolveActions');
                const scoreArea = $('modalScoreArea');
                if (sheetEl) sheetEl.hidden = true;
                if (actionsEl) actionsEl.hidden = true;
                if (scoreArea) {
                    scoreArea.hidden = false;
                    scoreArea.innerHTML = `
                        <div class="result-card-container" style="margin-top:12px;">
                            <div class="nv-ws-star-rating">${stars}</div>
                            <div class="stamp-score-circle">${correct}/${total}</div>
                            <h2>Score: ${pct}% — ${pct >= 75 ? '🎉 Excellent Job!' : '👍 Good Effort!'}</h2>
                            <p>Student: <strong>${esc(student.name)}</strong> | Class: <strong>${w.classLevel}</strong> | Date: <strong>${todayDate}</strong></p>
                            <div class="score-pills-row">
                                <span class="pill correct">Correct: ${correct}</span>
                                <span class="pill wrong">Wrong: ${wrong}</span>
                                <span class="pill total">Total: ${total}</span>
                            </div>
                            <ul class="score-breakdown-list">${breakdown}</ul>
                            <div class="result-actions-btns">
                                <button type="button" id="modalRetryBtn" class="btn-res retry"><i class="fa-solid fa-rotate-right"></i> Try Again</button>
                                <button type="button" id="modalPrintSolvedBtn" class="btn-res print"><i class="fa-solid fa-print"></i> Print Worksheet</button>
                                <button type="button" id="modalPdfSolvedBtn" class="btn-res back"><i class="fa-solid fa-file-pdf"></i> Download PDF</button>
                            </div>
                        </div>
                    `;
                    scoreArea.scrollIntoView({ behavior: 'smooth', block: 'start' });

                    $('modalRetryBtn')?.addEventListener('click', () => openInteractiveInModal(w));
                    $('modalPrintSolvedBtn')?.addEventListener('click', () => {
                        if (sheetEl) sheetEl.hidden = false;
                        window.print();
                        if (sheetEl) sheetEl.hidden = true;
                    });
                    $('modalPdfSolvedBtn')?.addEventListener('click', () => makePdf(w, userAnswers));
                }
            });
        }
    }

    function studentForm(id) {
        selected = bank.find(w => w.id === id);
        if (!selected) return;

        const subSelect = $('wsStudentSubject');
        if (subSelect) {
            subSelect.innerHTML = subjects.map(s => `
                <option value="${esc(s)}" ${s.toLowerCase() === selected.subject.toLowerCase() ? 'selected' : ''}>${esc(s)}</option>
            `).join('');
        }

        const classSelect = $('wsStudentClass');
        if (classSelect) {
            classSelect.innerHTML = Array.from({ length: 7 }, (_, i) => i + 1).map(n => `
                <option value="${n}" ${n === Number(selected.classLevel) ? 'selected' : ''}>Class ${n}</option>
            `).join('');
        }

        if ($('wsStudentName')) $('wsStudentName').value = student?.name || '';
        if ($('wsStudentError')) $('wsStudentError').textContent = '';

        openModal('wsStudentModal');
    }

    function startActivity() {
        const name = ($('wsStudentName')?.value || '').trim();
        const subject = $('wsStudentSubject')?.value || '';
        const grade = Number($('wsStudentClass')?.value || 0);

        if (!name) {
            if ($('wsStudentError')) $('wsStudentError').textContent = 'Please enter student name.';
            return;
        }

        student = { name, subject, classLevel: grade };
        localStorage.setItem('novaplay-student', JSON.stringify(student));
        location.href = `worksheet-player.html?id=${encodeURIComponent(selected.id)}`;
    }

    function makePdf(w, userAnswers) {
        if (!window.jspdf?.jsPDF) {
            window.print();
            return;
        }
        const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
        let y = 18;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.text(w.title, 105, y, { align: 'center' });
        y += 9;
        doc.setFontSize(10);
        doc.text(`Subject: ${w.subject}   |   Class: ${w.classLevel}   |   Difficulty: ${w.difficulty}`, 105, y, { align: 'center' });
        y += 7;
        doc.line(15, y, 195, y);
        y += 10;

        (w.items || []).forEach((q, i) => {
            if (y > 260) { doc.addPage(); y = 20; }
            doc.setFont('helvetica', 'bold');
            const lines = doc.splitTextToSize(`${i + 1}. ${q.prompt}`, 180);
            doc.text(lines, 15, y);
            y += lines.length * 6 + 4;
            doc.setFont('helvetica', 'normal');
            const ansText = userAnswers && userAnswers[i]
                ? `Answer: ${userAnswers[i]}`
                : 'Answer: ____________________________________________________';
            doc.text(doc.splitTextToSize(ansText, 180), 15, y);
            y += 13;
        });

        doc.save(`${w.id}.pdf`);
    }

    function buildCustomItems(subject, classLevel, topic, difficulty, count) {
        const cleanTopic = topic.trim();
        const topicLow = cleanTopic.toLowerCase();
        const items = [];
        const mult = classLevel * (difficulty === 'Hard' ? 4 : difficulty === 'Medium' ? 2 : 1);

        // 1. Prioritize curriculum questions matching the typed topic keyword across the subject
        const topicMatches = [];
        const subjectMatches = [];
        bank.forEach(w => {
            if (w.subject.toLowerCase() !== subject.toLowerCase()) return;
            (w.items || []).forEach(it => {
                const hay = `${w.title} ${w.topic} ${it.prompt}`.toLowerCase();
                if (hay.includes(topicLow)) {
                    topicMatches.push(it);
                } else if (Math.abs(Number(w.classLevel) - Number(classLevel)) <= 2) {
                    subjectMatches.push(it);
                }
            });
        });

        const pool = [...topicMatches, ...subjectMatches];

        for (let i = 0; i < count; i++) {
            if (i < topicMatches.length) {
                items.push({ ...topicMatches[i] });
            } else if (subject === 'Maths') {
                const a = (i + 3) * mult + classLevel;
                const b = (i + 2) * (difficulty === 'Easy' ? 2 : 3);
                if (i % 4 === 0) {
                    items.push({ activityType: 'calculation', prompt: `[${cleanTopic}] Calculate: ${a} + ${b} = ____`, answerText: String(a + b) });
                } else if (i % 4 === 1) {
                    items.push({ activityType: 'calculation', prompt: `[${cleanTopic}] Solve: ${a + b} - ${b} = ____`, answerText: String(a) });
                } else if (i % 4 === 2) {
                    items.push({ activityType: 'calculation', prompt: `[${cleanTopic}] Multiply: ${classLevel + 2} × ${i + 3} = ____`, answerText: String((classLevel + 2) * (i + 3)) });
                } else {
                    items.push({ activityType: 'word', prompt: `[${cleanTopic}] A student had ${a} points and earned ${b} more. What is the new total?`, answerText: String(a + b) });
                }
            } else if (subject === 'English' && topicLow.includes('noun')) {
                const nounBank = [
                    { prompt: 'Circle/write the noun in this sentence: "The brave dog barked loudly."', answerText: 'dog' },
                    { prompt: 'Write the plural noun for "Book": ____', answerText: 'Books' },
                    { prompt: 'Which word is a proper noun: city, Lahore, boy?', answerText: 'Lahore' },
                    { prompt: 'Identify the noun in: "Sara read an interesting story."', answerText: 'Sara, story' },
                    { prompt: 'Write two examples of common nouns found in a classroom.', answerText: 'desk, chair, book, pen' }
                ];
                const pick = nounBank[i % nounBank.length];
                items.push({ activityType: 'write', prompt: pick.prompt, answerText: pick.answerText });
            } else if (subject === 'Drawing & Art') {
                items.push({
                    activityType: 'drawing',
                    prompt: `Activity ${i + 1} (${cleanTopic}): Draw and colour an illustration showing "${cleanTopic}".`,
                    answerText: cleanTopic
                });
            } else if (i < pool.length) {
                items.push({
                    activityType: pool[i].activityType || 'write',
                    prompt: `[${cleanTopic}] ${pool[i].prompt}`,
                    answerText: pool[i].answerText || 'Teacher reviewed'
                });
            } else {
                items.push({
                    activityType: 'write',
                    prompt: `Explain key concept #${i + 1} about "${cleanTopic}" for Class ${classLevel} (${subject}).`,
                    answerText: 'Teacher reviewed'
                });
            }
        }
        return items;
    }

    function handleCreateSubmit(e) {
        e.preventDefault();
        const subject = $('wsCreateSubject')?.value || 'Maths';
        const classLevel = Number($('wsCreateClass')?.value || 1);
        const topic = ($('wsCreateTopic')?.value || '').trim();
        const difficulty = $('wsCreateDifficulty')?.value || 'Medium';
        const count = Number($('wsCreateCount')?.value || 5);

        if (!topic) return;

        const items = buildCustomItems(subject, classLevel, topic, difficulty, count);
        const newSheet = {
            id: `nv-custom-${Date.now()}`,
            title: `${topic} — Practice Sheet`,
            subject: subject,
            classLevel: classLevel,
            topic: topic,
            difficulty: difficulty,
            type: 'Printable + Interactive',
            filterMode: items.some(it => it.activityType === 'drawing') ? 'Printable' : 'Interactive',
            description: `Custom Class ${classLevel} ${subject} worksheet created for "${topic}" (${count} activities).`,
            minutes: count * 3,
            questions: items.length,
            items: items,
            keywords: [subject, topic, `Class ${classLevel}`, 'custom'],
            isCustom: true
        };

        saveCustomWorksheet(newSheet);
        bank.unshift(newSheet);
        closeModal('create');
        if ($('wsCreateForm')) $('wsCreateForm').reset();

        currentSubject = subject;
        currentClass = String(classLevel);
        filter();

        // Seedha interactive Write & Solve mode mein kholein!
        openInteractiveInModal(newSheet);
    }

    function toggleMobileFilters(open) {
        const drawer = $('wsFilters');
        const backdrop = $('wsFilterBackdrop');
        const btn = $('wsMobileFilter');
        if (drawer) drawer.classList.toggle('is-open', open);
        if (backdrop) backdrop.classList.toggle('is-visible', open);
        if (btn) btn.setAttribute('aria-expanded', String(open));
        document.body.classList.toggle('nv-ws-filter-open', open);
    }

    function init() {
        const baseBank = window.NOVAPLAY_WORKSHEETS || [];
        const customBank = loadCustomWorksheets();
        bank = [...customBank, ...baseBank];

        safeOn('wsHeroInput', 'input', filter);
        safeOn('wsSearch', 'input', filter);
        safeOn('wsHeroSearch', 'submit', e => { e.preventDefault(); filter(); });

        document.querySelectorAll('[data-ws-subject]').forEach(b => {
            b.addEventListener('click', () => {
                currentSubject = b.dataset.wsSubject;
                filter();
            });
        });

        document.querySelectorAll('.nv-ws-grade-btn[data-ws-class]').forEach(b => {
            b.addEventListener('click', () => {
                currentClass = b.dataset.wsClass;
                filter();
            });
        });

        safeOn(document.querySelector('.nv-ws-grade-all'), 'click', () => {
            currentClass = 'all';
            filter();
        });

        document.querySelectorAll('.nv-ws-category[data-subject]').forEach(b => {
            b.addEventListener('click', () => {
                currentSubject = b.dataset.subject;
                currentClass = 'all';
                filter();
                const lib = document.querySelector('.nv-ws-library');
                if (lib) lib.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        safeOn('wsDifficultyFilter', 'change', filter);
        safeOn('wsTypeFilter', 'change', filter);
        safeOn('wsSort', 'change', filter);
        safeOn('wsClearFilters', 'click', clearFilters);
        safeOn('wsEmptyClear', 'click', clearFilters);

        safeOn('wsPrev', 'click', () => {
            if (page > 1) { page--; render(); document.querySelector('.nv-ws-library')?.scrollIntoView({ behavior: 'smooth' }); }
        });
        safeOn('wsNext', 'click', () => {
            if (page < Math.ceil(filtered.length / PAGE_SIZE)) { page++; render(); document.querySelector('.nv-ws-library')?.scrollIntoView({ behavior: 'smooth' }); }
        });

        safeOn('wsGrid', 'click', e => {
            const p = e.target.closest('[data-preview]');
            const s = e.target.closest('[data-start]');
            if (p) preview(p.dataset.preview);
            if (s) studentForm(s.dataset.start);
        });

        safeOn('wsPreviewContent', 'click', e => {
            if (e.target.closest('#wsPreviewWriteNow')) openInteractiveInModal(selected);
            if (e.target.closest('#wsPreviewStart')) { closeModal('preview'); studentForm(selected.id); }
            if (e.target.closest('#wsPrint')) window.print();
            if (e.target.closest('#wsPdf')) makePdf(selected);
        });

        safeOn('wsStudentForm', 'submit', e => { e.preventDefault(); startActivity(); });
        safeOn('wsCreateOpen', 'click', () => openModal('wsCreateModal'));
        safeOn('wsCreateForm', 'submit', handleCreateSubmit);

        safeOn('wsMobileFilter', 'click', () => toggleMobileFilters(true));
        safeOn('wsCloseFilters', 'click', () => toggleMobileFilters(false));
        safeOn('wsFilterBackdrop', 'click', () => toggleMobileFilters(false));

        document.addEventListener('click', e => {
            const c = e.target.closest('[data-close]');
            if (c) closeModal(c.dataset.close);
        });

        filter();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();