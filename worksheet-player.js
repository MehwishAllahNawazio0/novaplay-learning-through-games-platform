/* ==========================================================================
   NovaPlay — Worksheet Player Engine (Custom Sheets + PDF + Answer Guide + Art Studio)
   ========================================================================== */
(function () {
    'use strict';

    const $ = id => document.getElementById(id);
    const params = new URLSearchParams(location.search);
    const id = params.get('id');

    let customBank = [];
    try {
        customBank = JSON.parse(localStorage.getItem('novaplay-custom-worksheets') || '[]');
    } catch (e) {}

    const bank = [...(Array.isArray(customBank) ? customBank : []), ...(window.NOVAPLAY_WORKSHEETS || [])];
    let student = null;
    let answers = {};
    let drawings = {};
    let hasDrawn = {};

    let currentColor = '#EF4444';
    let currentSize = 4;
    let currentTool = 'brush';
    let currentStamp = '🎈';

    try {
        student = JSON.parse(localStorage.getItem('novaplay-student') || 'null');
    } catch (e) {}

    const w = bank.find(x => x.id === id);

    if (!w) {
        location.replace('worksheets.html');
        return;
    }

    if (!student) {
        student = { name: "Student", subject: w.subject, classLevel: w.classLevel };
    }

    const key = `nv-ws-progress-${w.id}-${student.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

    try {
        const saved = JSON.parse(localStorage.getItem(key) || 'null');
        if (saved) {
            answers = saved.answers || {};
            drawings = saved.drawings || {};
        }
    } catch (e) {}

    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

    const todayDate = new Date().toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric'
    });

    if ($('playerTitle')) $('playerTitle').textContent = w.title;
    if ($('playerMeta')) $('playerMeta').textContent = `${w.subject} • Class ${w.classLevel} • ${w.difficulty} • ${w.minutes || 20} mins`;
    if ($('playerStudent')) $('playerStudent').textContent = `Student: ${student.name}`;
    if ($('playerStudentName')) $('playerStudentName').textContent = student.name;
    if ($('playerClass')) $('playerClass').textContent = `Class ${w.classLevel}`;

    const dateContainer = document.querySelector('.nv-ws-student-fields label:nth-child(2) span');
    if (dateContainer) {
        dateContainer.textContent = todayDate;
        dateContainer.style.color = '#e11d48';
        dateContainer.style.fontWeight = '800';
    }

    function render() {
        const questionContainer = $('playerQuestion');
        if (!questionContainer) return;

        $('playerQuestionCount').textContent = `${w.items.length} Activities • All questions are required!`;
        $('playerProgressBar').style.width = '100%';

        questionContainer.innerHTML = w.items.map((q, i) => {
            const val = answers[i] || '';

            if (q.activityType === 'drawing' || q.activityType === 'label') {
                return `
                <article class="nv-ws-student-task" id="task-block-${i}" data-task-index="${i}">
                    <div class="nv-ws-task-number">ACTIVITY ${i + 1}</div>
                    <h2>${esc(q.prompt)}</h2>
                    <div class="kids-art-studio">
                        <div class="studio-top-bar">
                            <div class="studio-colors">
                                <span class="studio-label"><i class="fa-solid fa-palette"></i> Colors:</span>
                                <button type="button" class="swatch-circle active" data-color="#EF4444" style="background:#EF4444;" title="Red"></button>
                                <button type="button" class="swatch-circle" data-color="#2563EB" style="background:#2563EB;" title="Blue"></button>
                                <button type="button" class="swatch-circle" data-color="#16A34A" style="background:#16A34A;" title="Green"></button>
                                <button type="button" class="swatch-circle" data-color="#EAB308" style="background:#EAB308;" title="Yellow"></button>
                                <button type="button" class="swatch-circle" data-color="#9333EA" style="background:#9333EA;" title="Purple"></button>
                                <button type="button" class="swatch-circle" data-color="#0F172A" style="background:#0F172A;" title="Black"></button>
                            </div>
                            <div class="studio-stamps">
                                <span class="studio-label"><i class="fa-solid fa-icons"></i> Quick Stamps:</span>
                                <button type="button" class="stamp-btn" data-stamp="🎈" data-color="#EF4444" title="Red Balloon">🎈 Red Balloon</button>
                                <button type="button" class="stamp-btn" data-stamp="🎈" data-color="#2563EB" title="Blue Balloon">🎈 Blue Balloon</button>
                                <button type="button" class="stamp-btn" data-stamp="⭐" data-color="#EAB308" title="Star">⭐ Star</button>
                                <button type="button" class="stamp-btn" data-stamp="❤️" data-color="#EF4444" title="Heart">❤️ Heart</button>
                            </div>
                        </div>
                        <div class="canvas-box">
                            <canvas class="nv-ws-draw-canvas" data-canvas="${i}" width="850" height="240"></canvas>
                        </div>
                        <div class="studio-bottom-bar">
                            <div class="studio-tools">
                                <button type="button" class="tool-btn active" data-tool="brush"><i class="fa-solid fa-pencil"></i> Brush</button>
                                <button type="button" class="tool-btn" data-tool="eraser"><i class="fa-solid fa-eraser"></i> Eraser</button>
                                <button type="button" class="tool-btn clear" data-clear="${i}"><i class="fa-solid fa-trash-can"></i> Clear All</button>
                            </div>
                            <span class="studio-hint">Pick Red or Blue to draw, or click stamp to place!</span>
                        </div>
                    </div>
                    <textarea class="nv-ws-answer-write" data-answer="${i}" rows="2" placeholder="Write count or explain drawing here...">${esc(val)}</textarea>
                    <div class="field-error-msg" id="err-msg-${i}" hidden>⚠️ Please complete this drawing activity before submitting!</div>
                </article>`;
            }

            return `
            <article class="nv-ws-student-task" id="task-block-${i}" data-task-index="${i}">
                <div class="nv-ws-task-number">ACTIVITY ${i + 1}</div>
                <h2>${esc(q.prompt)}</h2>
                <textarea class="nv-ws-answer-write" data-answer="${i}" rows="2" placeholder="Write your answer here...">${esc(val)}</textarea>
                <div class="field-error-msg" id="err-msg-${i}" hidden>⚠️ Please write the answer for Activity ${i + 1}!</div>
            </article>`;
        }).join('');

        initArtStudio();
    }

    function initArtStudio() {
        document.querySelectorAll('.nv-ws-draw-canvas').forEach(canvas => {
            const ctx = canvas.getContext('2d');
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            const idx = canvas.dataset.canvas;
            if (drawings[idx]) {
                const im = new Image();
                im.onload = () => {
                    ctx.drawImage(im, 0, 0);
                    hasDrawn[idx] = true;
                };
                im.src = drawings[idx];
            }

            let isPainting = false;
            const getPos = e => {
                const r = canvas.getBoundingClientRect();
                return {
                    x: (e.clientX - r.left) * (canvas.width / r.width),
                    y: (e.clientY - r.top) * (canvas.height / r.height)
                };
            };

            canvas.addEventListener('pointerdown', e => {
                const p = getPos(e);
                canvas.setPointerCapture(e.pointerId);
                if (currentTool === 'stamp') {
                    ctx.font = '36px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(currentStamp, p.x, p.y);
                    drawings[idx] = canvas.toDataURL();
                    hasDrawn[idx] = true;
                    return;
                }
                isPainting = true;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.strokeStyle = (currentTool === 'eraser') ? '#FFFFFF' : currentColor;
                ctx.lineWidth = (currentTool === 'eraser') ? 20 : currentSize;
            });

            canvas.addEventListener('pointermove', e => {
                if (!isPainting || currentTool === 'stamp') return;
                const p = getPos(e);
                ctx.lineTo(p.x, p.y);
                ctx.stroke();
                hasDrawn[idx] = true;
            });

            ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => {
                canvas.addEventListener(ev, () => {
                    if (isPainting) {
                        isPainting = false;
                        drawings[idx] = canvas.toDataURL();
                    }
                });
            });
        });

        document.querySelectorAll('.swatch-circle').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.swatch-circle').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentColor = btn.dataset.color;
                currentTool = 'brush';
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                document.querySelector('[data-tool="brush"]')?.classList.add('active');
            });
        });

        document.querySelectorAll('.stamp-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.stamp-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentStamp = btn.dataset.stamp;
                if (btn.dataset.color) currentColor = btn.dataset.color;
                currentTool = 'stamp';
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
            });
        });

        document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.stamp-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentTool = btn.dataset.tool;
            });
        });

        document.querySelectorAll('[data-clear]').forEach(btn => {
            btn.addEventListener('click', () => {
                const c = document.querySelector(`[data-canvas="${btn.dataset.clear}"]`);
                if (c) {
                    c.getContext('2d').clearRect(0, 0, c.width, c.height);
                    delete drawings[btn.dataset.clear];
                    delete hasDrawn[btn.dataset.clear];
                }
            });
        });
    }

    function capture() {
        document.querySelectorAll('[data-answer]').forEach(el => {
            answers[el.dataset.answer] = el.value.trim();
        });
        document.querySelectorAll('.nv-ws-draw-canvas').forEach(c => {
            try {
                if (hasDrawn[c.dataset.canvas]) drawings[c.dataset.canvas] = c.toDataURL();
            } catch (e) {}
        });
    }

    function save() {
        capture();
        localStorage.setItem(key, JSON.stringify({
            student, answers, drawings, savedAt: new Date().toISOString()
        }));
        const saveBtn = $('playerSave');
        if (saveBtn) {
            saveBtn.innerHTML = '<i class="fa-solid fa-check"></i> Saved!';
            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fa-regular fa-floppy-disk"></i> Save My Work';
            }, 2000);
        }
    }

    function exportPlayerPdf(includeAnswers) {
        capture();
        if (!window.jspdf?.jsPDF) { window.print(); return; }
        const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
        let y = 18;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(15);
        doc.text(includeAnswers ? `${w.title} (Teacher Answer Guide)` : w.title, 105, y, { align: 'center' });
        y += 9;
        doc.setFontSize(10);
        doc.text(`Student: ${student.name}   |   Class: ${w.classLevel}   |   Date: ${todayDate}`, 105, y, { align: 'center' });
        y += 8;
        doc.line(15, y, 195, y);
        y += 10;

        w.items.forEach((q, i) => {
            if (y > 258) { doc.addPage(); y = 20; }
            doc.setFont('helvetica', 'bold');
            const lines = doc.splitTextToSize(`${i + 1}. ${q.prompt}`, 180);
            doc.text(lines, 15, y);
            y += lines.length * 6 + 3;
            doc.setFont('helvetica', 'normal');
            const ansLine = includeAnswers
                ? `Answer Key: ${q.answerText || 'Teacher reviewed'}`
                : `Student Answer: ${answers[i] || '_________________________________________'}`;
            doc.text(doc.splitTextToSize(ansLine, 180), 15, y);
            y += 12;
        });

        doc.save(includeAnswers ? `${w.id}-answer-guide.pdf` : `${w.id}.pdf`);
    }

    function validateAndSubmit() {
        capture();
        let emptyActivities = [];
        let firstEmptyElement = null;

        w.items.forEach((q, i) => {
            const taskBlock = $(`task-block-${i}`);
            const errBox = $(`err-msg-${i}`);
            if (taskBlock) taskBlock.classList.remove('task-error-shake');
            if (errBox) errBox.hidden = true;

            const textVal = (answers[i] || '').trim();
            const canvasAttempted = drawings[i] || hasDrawn[i];

            if (q.activityType === 'drawing' || q.activityType === 'label') {
                if (!canvasAttempted && !textVal) {
                    emptyActivities.push(i + 1);
                    if (taskBlock) taskBlock.classList.add('task-error-shake');
                    if (errBox) errBox.hidden = false;
                    if (!firstEmptyElement) firstEmptyElement = taskBlock;
                }
            } else {
                if (!textVal) {
                    emptyActivities.push(i + 1);
                    if (taskBlock) taskBlock.classList.add('task-error-shake');
                    if (errBox) errBox.hidden = false;
                    if (!firstEmptyElement) firstEmptyElement = taskBlock;
                }
            }
        });

        if (emptyActivities.length > 0) {
            alert(`⚠️ SUBMISSION BLOCKED!\n\nYou skipped Activity ${emptyActivities.join(', ')}.\nPlease write or draw the answer before submitting.`);
            if (firstEmptyElement) firstEmptyElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return false;
        }

        gradeAndShowScorecard();
    }

    function gradeAndShowScorecard() {
        save();
        let total = w.items.length;
        let correct = 0;
        let wrong = 0;
        let breakdownList = '';

        w.items.forEach((q, i) => {
            const userAns = (answers[i] || '').trim();
            const expected = (q.answerText || '').trim();

            if (q.activityType === 'drawing' || q.activityType === 'label') {
                correct++;
                breakdownList += `<li class="result-row pass"><strong>Activity ${i + 1} (Drawing):</strong> <span>Completed ✓ (+1 Mark)</span></li>`;
            } else {
                const userLower = userAns.toLowerCase();
                const expectedList = expected.toLowerCase().split(/[,/]/).map(s => s.trim());
                const isCorrect = expectedList.some(ans => userLower === ans || userLower.includes(ans));

                if (isCorrect && userAns) {
                    correct++;
                    breakdownList += `<li class="result-row pass"><strong>Activity ${i + 1}:</strong> <span>Correct! Your Answer: "${esc(userAns)}" (+1 Mark)</span></li>`;
                } else {
                    wrong++;
                    breakdownList += `<li class="result-row fail"><strong>Activity ${i + 1}:</strong> <span>Incorrect! Your Answer: "${esc(userAns) || 'Blank'}" | Expected: "<strong>${esc(expected)}</strong>" (0 Marks)</span></li>`;
                }
            }
        });

        const pct = Math.round((correct / total) * 100);
        applyTeacherScoreStamp(correct, total, pct);

        $('playerCard').hidden = true;
        const resBox = $('playerResult');
        resBox.hidden = false;

        resBox.innerHTML = `
            <div class="result-card-container">
                <div class="stamp-score-circle">${correct}/${total}</div>
                <h2>Score: ${pct}% — ${pct >= 75 ? '🎉 Excellent Job!' : '👍 Good Effort!'}</h2>
                <p>Student: <strong>${esc(student.name)}</strong> | Class: <strong>${w.classLevel}</strong> | Date: <strong>${todayDate}</strong></p>
                <div class="score-pills-row">
                    <span class="pill correct">Correct: ${correct}</span>
                    <span class="pill wrong">Wrong: ${wrong}</span>
                    <span class="pill total">Total Questions: ${total}</span>
                </div>
                <ul class="score-breakdown-list">${breakdownList}</ul>
                <div class="result-actions-btns">
                    <button type="button" onclick="window.print()" class="btn-res print"><i class="fa-solid fa-print"></i> Print Solved Sheet</button>
                    <button type="button" onclick="location.reload()" class="btn-res retry"><i class="fa-solid fa-rotate-right"></i> Try Again</button>
                    <a href="worksheets.html" class="btn-res back">Back to Worksheets</a>
                </div>
            </div>
        `;
        resBox.scrollIntoView({ behavior: 'smooth' });
    }

    function applyTeacherScoreStamp(correct, total, pct) {
        let stamp = $('teacherStampHeader');
        if (!stamp) {
            stamp = document.createElement('div');
            stamp.id = 'teacherStampHeader';
            const paper = document.querySelector('.nv-ws-student-paper');
            if (paper) paper.prepend(stamp);
        }
        const isGood = pct >= 70;
        stamp.className = `teacher-ink-stamp ${isGood ? 'stamp-green' : 'stamp-red'}`;
        stamp.innerHTML = `
            <div class="stamp-inner">
                <div class="stamp-stars">${'⭐'.repeat(Math.min(5, Math.max(1, Math.ceil(pct / 20))))}</div>
                <div class="stamp-marks">${correct}/${total}</div>
                <div class="stamp-date">${todayDate}</div>
                <div class="stamp-status">${isGood ? 'PASSED' : 'RETRY'}</div>
            </div>
        `;
    }

    if ($('playerSubmit')) $('playerSubmit').addEventListener('click', validateAndSubmit);
    if ($('playerSave')) $('playerSave').addEventListener('click', save);
    if ($('playerPrint')) $('playerPrint').addEventListener('click', () => { capture(); save(); window.print(); });
    if ($('playerPdf')) $('playerPdf').addEventListener('click', () => exportPlayerPdf(false));
    if ($('playerAnswerPdf')) $('playerAnswerPdf').addEventListener('click', () => exportPlayerPdf(true));

    render();
})();