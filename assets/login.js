(() => {
  const form = document.getElementById('np-form'), msg = document.getElementById('np-msg'), btn = document.getElementById('np-submit');
  async function send(data) {
    msg.textContent = ''; btn.disabled = true;
    try {
      const res = await fetch('api.php', { method: 'POST', body: data });
      const json = await res.json();
      if (res.ok) return location.assign(json.redirect);
      msg.textContent = json.message;
    } catch { msg.textContent = 'Network problem. Please try again.'; }
    btn.disabled = false;
  }
  const extra = (action, more = {}) => {
    const data = new FormData();
    Object.entries({ csrf: form.elements.csrf.value, action, ...more }).forEach(([k, v]) => data.append(k, v));
    return data;
  };
  form.addEventListener('submit', (ev) => { ev.preventDefault(); send(new FormData(form)); });
  document.querySelectorAll('[data-tab]').forEach((tab) => tab.addEventListener('click', () => {
    document.querySelectorAll('[data-tab]').forEach((t) => t.classList.toggle('on', t === tab));
    form.elements.action.value = tab.dataset.tab;
    btn.textContent = tab.dataset.tab === 'login' ? 'Sign In' : 'Create Account';
    msg.textContent = '';
  }));
  document.getElementById('np-guest').addEventListener('click', () => send(extra('guest')));
  document.getElementById('np-nogoogle')?.addEventListener('click', () => { msg.textContent = 'Google sign-in is not set up yet.'; });
  const slot = document.getElementById('np-google');
  if (slot) {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => {
      google.accounts.id.initialize({ client_id: slot.dataset.client, callback: (r) => send(extra('google', { credential: r.credential })) });
      google.accounts.id.renderButton(slot, { theme: 'outline', size: 'large', width: slot.offsetWidth });
    };
    document.head.append(script);
  }
})();
