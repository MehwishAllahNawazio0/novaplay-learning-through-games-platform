NovaGames['math-rocket'] = {
  start(root, { grade, level }, ctx) {
    const max = Math.min(10 * grade, 100), total = 10;
    let n = 0, score = 0;
    const rnd = m => Math.floor(Math.random() * m) + 1;
    const make = () => {
      const ops = level.id === 'easy' ? ['+'] : level.id === 'medium' ? ['-'] : (grade >= 3 ? ['+', '-', '×'] : ['+', '-']);
      const op = ops[rnd(ops.length) - 1];
      let a = rnd(max), b = rnd(op === '×' ? 10 : max);
      if (op === '-' && b > a) [a, b] = [b, a];
      const ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
      const opts = new Set([ans]);
      while (opts.size < 4) opts.add(Math.max(0, ans + rnd(10) * (Math.random() < .5 ? -1 : 1)));
      return { text: `${a} ${op} ${b} = ?`, ans, opts: [...opts].sort(() => Math.random() - .5) };
    };
    const next = () => {
      if (n === total) return ctx.result(score >= 9 ? 3 : score >= 6 ? 2 : 1, `You scored ${score} out of ${total}.`);
      const q = make();
      root.innerHTML = `<div class="ng-hud"><span>Question ${n + 1}/${total}</span><span>Score: ${score}</span></div><div class="ng-track"><span class="ng-rocket" style="left:${n * 8.5}%">🚀</span><span class="ng-rocket" style="right:10px;left:auto">🏁</span></div><div class="ng-q">${q.text}</div><div class="ng-choices">${q.opts.map(o => `<button class="ng-pill" data-v="${o}">${o}</button>`).join('')}</div>`;
      root.querySelector('.ng-choices').onclick = e => {
        const b = e.target.closest('.ng-pill'); if (!b) return;
        const ok = +b.dataset.v === q.ans;
        if (ok) score++;
        b.style.background = ok ? '#8ec91a' : '#ff5d8f';
        root.querySelectorAll('.ng-pill').forEach(x => x.disabled = true);
        n++; root.querySelector('.ng-rocket').style.left = n * 8.5 + '%';
        setTimeout(next, 700);
      };
    };
    next();
  }
};