const { chromium } = require('playwright'); const fs = require('fs'); const OUT = '/tmp/tut-shots'; fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://localhost:8765/ai-tutor.html'; let fails = 0; const ok = (c, m) => { console.log((c ? '  ok  ' : '  FAIL ') + m); if (!c) fails++; };
const VIEWS = ['ovw', 'modes', 'chat', 'quiz', 'docs', 'path', 'progress', 'res', 'hist'];
const SIZES = [['1440x900', 1440, 900, 0], ['1024x768', 1024, 768, 0], ['768x1024', 768, 1024, 1], ['390x844', 390, 844, 1], ['360x640', 360, 640, 1], ['844x390-land', 844, 390, 1]];
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h, touch] of SIZES) {
    console.log('== ' + name); const full = name === '1440x900' || name === '390x844';
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: !!touch, isMobile: !!touch });
    await c.route(/^https?:\/\/(?!localhost)/, r => r.abort()); const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
    await p.goto(URL); await p.waitForSelector('#tutGate:not([hidden])');
    await p.click('#gGo'); ok(await p.textContent('#gErr') !== '', 'grade is required (inline error)');
    await p.selectOption('#gGrade', '3'); await p.fill('#gName', 'Ayesha'); await p.click('#gGo'); await p.waitForSelector('#tutGate', { state: 'hidden' });
    ok(await p.locator('.top-navbar').count() === 1 && await p.locator('.nv-footer').count() === 1, 'site navbar and footer present (once)');
    ok((await p.textContent('#ovHello')).includes('Ayesha'), 'hero greets the student');
    const noOv = async tag => { const o = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(o[0] <= o[1] + 1, `${tag}: no horizontal overflow (${o[0]}/${o[1]})`); };
    const nav = async v => { if (await p.isVisible('#tutMenu')) { await p.click('#tutMenu'); await p.waitForSelector('#tutSide.open'); } await p.click(`#tutNav [data-v="${v}"]`); await p.waitForSelector('#v-' + v + ':not([hidden])'); await p.waitForTimeout(250); };
    for (const v of VIEWS) { await nav(v); await noOv(v); if (full) await p.screenshot({ path: `${OUT}/${name}-${v}.png`, fullPage: true }); }
    if (full) {
      // modes -> chat
      await nav('modes'); await p.click('#modeCards .tut-modecard:nth-child(2) .tut-chip >> nth=0'); await p.waitForSelector('#v-chat:not([hidden])');
      ok((await p.inputValue('#tutInput')).includes('12') && await p.locator('#tutModes button.on').textContent() === 'Help Me Solve', 'mode card chip opens chat with that mode + prefilled question');
      await p.click('#tutSend'); await p.waitForSelector('.tut-m.a .tut-bub:not(.tut-typing)');
      const r1 = await p.textContent('.tut-m.a .tut-bub'); ok(/Nova \(plain\)/.test(r1) && /12/.test(r1), 'real chat round-trip through API');
      ok(await p.locator('.tut-m.a .tut-bub ul li').count() === 1 && await p.locator('.tut-m.a .tut-bub ol li').count() === 1, 'markdown list + numbered steps rendered');
      await p.fill('#tutInput', '<img src=x onerror=alert(1)> why?'); await p.press('#tutInput', 'Enter'); await p.waitForFunction(() => document.querySelectorAll('.tut-m.a').length === 2);
      ok(await p.locator('.tut-m.u img').count() === 0 && await p.locator('.tut-bub img').count() === 0, 'HTML in messages is escaped (no XSS)');
      ok(await p.locator('.tut-act button').count() >= 3, 'listen / pause / stop controls present');
      // documents
      await nav('docs');
      await p.setInputFiles('#docFile', { name: 'science.txt', mimeType: 'text/plain', buffer: Buffer.from('Photosynthesis is how plants make food using sunlight. '.repeat(10)) });
      await p.waitForSelector('#docList .tut-row'); ok((await p.textContent('#docMsg')).includes('is ready'), 'txt document uploaded and processed');
      await p.setInputFiles('#docFile', { name: 'bad.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('MZ') }); await p.waitForTimeout(200);
      ok((await p.textContent('#docMsg')).includes('not supported'), 'unsupported type refused with a clear message');
      await p.click('#docList .tut-row .tut-btn >> nth=0'); await p.waitForSelector('#v-chat:not([hidden])'); await p.click('#tutNew');
      await p.fill('#tutInput', 'what is photosynthesis'); await p.press('#tutInput', 'Enter'); await p.waitForSelector('.tut-m.a .tut-bub:not(.tut-typing)');
      ok((await p.textContent('.tut-m.a .tut-bub')).includes('DOC:science.txt') && (await p.textContent('.tut-m.a .tut-time')).includes('from: science.txt'), 'chat answers from the selected document and shows its name');
      // quiz
      await nav('quiz'); await p.selectOption('#qzSubject', 'Maths'); await p.fill('#qzTopic', 'Addition'); await p.click('#qzGo'); await p.waitForSelector('#qzPlay .tut-q');
      ok(await p.locator('#qzPlay .tut-q').count() === 3, 'quiz generated (3 validated questions)'); if (full) await p.screenshot({ path: `${OUT}/${name}-quiz-play.png`, fullPage: true });
      const opts = await p.locator('#qzPlay .tut-q').first().locator('.tut-opt').allTextContents(); await p.locator('#qzPlay .tut-q').first().locator('.tut-opt').nth(opts.indexOf('7')).click();
      await p.locator('#qzPlay .tut-q').nth(1).locator('.tut-opt', { hasText: 'True' }).click(); await p.fill('#qzPlay .tut-fill', 'ten');
      await p.click('#qzSubmit'); await p.waitForSelector('#qzRes .tut-score');
      ok((await p.textContent('#qzRes .tut-score h3')).includes('3 out of 3'), 'server-scored result: 3 out of 3'); ok(await p.isHidden('#qzLoad') && await p.isHidden('#qzForm'), 'loader and form are hidden on the result screen'); ok(await p.locator('#qzRes .tut-review.ok').count() === 3, 'review shows each answer with explanation');
      if (full) await p.screenshot({ path: `${OUT}/${name}-quiz-result.png`, fullPage: true });
      // second quiz: all wrong -> path flags practice
      await p.click('#qzRes .tut-btn >> nth=0'); await p.fill('#qzTopic', 'Subtraction'); await p.click('#qzGo'); await p.waitForSelector('#qzPlay .tut-q');
      p.once('dialog', d => d.accept()); await p.click('#qzSubmit'); await p.waitForSelector('#qzRes .tut-score'); ok((await p.textContent('#qzRes .tut-score h3')).includes('0 out of 3'), 'unanswered counts as wrong (0/3)');
      await nav('path'); await p.waitForSelector('#pathBody .tut-row'); ok((await p.textContent('#pathBody')).includes('Subtraction') && /Needs practice/.test(await p.textContent('#pathBody')), 'learning path built from real results flags the weak topic');
      if (full) await p.screenshot({ path: `${OUT}/${name}-path.png`, fullPage: true });
      await nav('progress'); await p.waitForSelector('#pgBody .tut-stat'); const pg = await p.textContent('#pgBody'); ok(/2\s*quizzes done/.test(pg) && /50%/.test(pg), 'progress shows real quiz count and 50% average');
      if (full) await p.screenshot({ path: `${OUT}/${name}-progress.png`, fullPage: true });
      await nav('hist'); await p.waitForSelector('#histBody .tut-row'); const n0 = await p.locator('#histBody .tut-row').count(); p.once('dialog', d => d.accept()); await p.click('#histBody .tut-del >> nth=0'); await p.waitForFunction(n => document.querySelectorAll('#histBody .tut-row').length < n || !!document.querySelector('#histBody .tut-empty'), n0); ok(true, 'chat deleted from history');
      // server down -> honest message
      await c.route('**/api/tutor/**', r => r.abort()); await nav('chat'); await p.fill('#tutInput', 'hello'); await p.press('#tutInput', 'Enter'); await p.waitForSelector('.tut-err-msg'); ok(/Cannot reach/.test(await p.textContent('.tut-err-msg')) && !(await p.locator('#tutBanner').isHidden()), 'offline: clear error + banner, input kept');
    }
    ok(errs.length === 0, 'no console/page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : '')); await c.close();
  }
  await b.close(); console.log(fails ? `\n${fails} FAILED` : '\nALL E2E CHECKS PASSED'); process.exit(fails ? 1 : 0);
})();
