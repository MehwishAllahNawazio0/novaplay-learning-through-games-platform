/* Syncs navbar Log in button with real PHP session (shows Name + Logout when signed in) */
(function () {
  'use strict';

  function updateLoginUI(user) {
    var desktopBtns = document.querySelectorAll('.login-button, .drawer-login');
    if (!desktopBtns.length) return;

    desktopBtns.forEach(function (btn) {
      if (!user) {
        btn.setAttribute('href', 'login.php');
        return;
      }

      // Logged in => User badge + Logout link
      var wrap = document.createElement('div');
      wrap.style.cssText = 'display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;';

      var badge = document.createElement('span');
      badge.style.cssText = 'padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.18);color:#fff;font-weight:700;font-size:0.85rem;';
      badge.textContent = user.name + ' (' + user.role + ')';

      var out = document.createElement('a');
      out.href = 'logout.php';
      out.className = btn.className;
      out.innerHTML = '<i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i><span>Logout</span>';
      out.addEventListener('click', function () {
        try { localStorage.removeItem('novaplay-student'); } catch (e) {}
      });

      wrap.appendChild(badge);
      wrap.appendChild(out);
      btn.parentNode.replaceChild(wrap, btn);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (window.location.protocol === 'file:') {
      updateLoginUI(null);
      return;
    }
    fetch('auth_api.php?action=me', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        updateLoginUI(d && d.logged_in ? d.user : null);
      })
      .catch(function () {
        updateLoginUI(null);
      });
  });
})();