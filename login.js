(() => {
  'use strict';

  const form = document.getElementById('nvLoginForm');
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const authAction = document.getElementById('authAction');
  const loginHeading = document.getElementById('loginHeading');
  const cardLede = document.getElementById('cardLede');
  const roleBtnAdmin = document.getElementById('roleBtnAdmin');
  const gradeWrap = document.getElementById('gradeWrap');
  const regGrade = document.getElementById('regGrade');
  const loginMetaRow = document.getElementById('loginMetaRow');

  const accountTypeInput = document.getElementById('accountType');
  const roleButtons = document.querySelectorAll('.nv-role-btn');
  const nameInput = document.getElementById('loginName');
  const passInput = document.getElementById('loginPass');
  const togglePassBtn = document.getElementById('togglePass');
  const rememberCheck = document.getElementById('rememberMe');
  const csrfInput = document.getElementById('csrfToken');
  const submitBtn = document.getElementById('loginSubmit');

  const errRole = document.getElementById('errRole');
  const errName = document.getElementById('errName');
  const errPass = document.getElementById('errPass');
  const formAlert = document.getElementById('formAlert');

  const forgotBtn = document.getElementById('forgotLink');
  const forgotModal = document.getElementById('forgotModal');
  const forgotOk = document.getElementById('forgotOk');
  const forgotCloseBg = document.getElementById('forgotCloseBg');

  function clearErrors() {
    [errRole, errName, errPass, formAlert].forEach((el) => {
      if (el) { el.hidden = true; el.textContent = ''; }
    });
  }

  function showError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
  }

  function selectRole(role) {
    roleButtons.forEach((b) => {
      const active = b.dataset.role === role;
      b.classList.toggle('is-selected', active);
      b.setAttribute('aria-checked', String(active));
    });
    accountTypeInput.value = role;
    errRole.hidden = true;
    gradeWrap.hidden = !(authAction.value === 'register' && role === 'student');
  }

  function setAuthMode(mode) {
    clearErrors();
    authAction.value = mode;
    const isReg = mode === 'register';
    tabLogin.classList.toggle('is-active', !isReg);
    tabRegister.classList.toggle('is-active', isReg);
    tabLogin.setAttribute('aria-selected', String(!isReg));
    tabRegister.setAttribute('aria-selected', String(isReg));

    loginHeading.textContent = isReg ? 'Create Account' : 'Welcome Back!';
    cardLede.textContent = isReg
      ? 'Sign up as a Student or Other user to start playing.'
      : 'Sign in to continue your learning adventure.';
    submitBtn.querySelector('.btn-label').textContent = isReg ? 'CREATE ACCOUNT' : 'LOGIN';

    // Admin accounts cannot self-register
    roleBtnAdmin.hidden = isReg;
    loginMetaRow.hidden = isReg;
    if (isReg && accountTypeInput.value === 'admin') {
      selectRole('student');
    } else {
      gradeWrap.hidden = !(isReg && accountTypeInput.value === 'student');
    }
  }

  tabLogin.addEventListener('click', () => setAuthMode('login'));
  tabRegister.addEventListener('click', () => setAuthMode('register'));

  roleButtons.forEach((btn) => {
    btn.addEventListener('click', () => selectRole(btn.dataset.role || 'student'));
  });

  togglePassBtn.addEventListener('click', () => {
    const isHidden = passInput.type === 'password';
    passInput.type = isHidden ? 'text' : 'password';
    togglePassBtn.setAttribute('aria-pressed', String(isHidden));
    togglePassBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    const icon = togglePassBtn.querySelector('i');
    if (icon) icon.className = isHidden ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  });

  forgotBtn.addEventListener('click', () => { forgotModal.hidden = false; });
  forgotOk.addEventListener('click', () => { forgotModal.hidden = true; });
  forgotCloseBg.addEventListener('click', () => { forgotModal.hidden = true; });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const action = authAction.value;
    const accountType = accountTypeInput.value;
    const name = nameInput.value.trim();
    const password = passInput.value;

    let valid = true;
    if (!['admin', 'student', 'other'].includes(accountType)) {
      showError(errRole, 'Please choose an account type.');
      valid = false;
    }
    if (!name) {
      showError(errName, 'Please enter your name.');
      valid = false;
    }
    if (!password) {
      showError(errPass, 'Please enter your password.');
      valid = false;
    }
    if (!valid) return;

    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-label').textContent = action === 'register' ? 'CREATING...' : 'SIGNING IN...';

    try {
      const res = await fetch('auth_api.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action,
          csrf_token: csrfInput.value,
          account_type: accountType,
          name,
          password,
          grade: regGrade.value,
          remember: rememberCheck.checked,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data || !data.ok) {
        const msg = (data && data.message) || 'Invalid login details. Please try again.';
        if (data && data.field === 'name') showError(errName, msg);
        else if (data && data.field === 'password') showError(errPass, msg);
        else if (data && data.field === 'account_type') showError(errRole, msg);
        else showError(formAlert, msg);

        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-label').textContent = action === 'register' ? 'CREATE ACCOUNT' : 'LOGIN';
        return;
      }

      if (data.role === 'student' && data.student) {
        try { localStorage.setItem('novaplay-student', JSON.stringify(data.student)); } catch {}
      }

      submitBtn.querySelector('.btn-label').textContent = 'SUCCESS!';
      window.location.href = data.redirect || 'nv_sections.html';
    } catch {
      showError(formAlert, 'Cannot connect to the PHP server. Open via http://localhost/ (XAMPP).');
      submitBtn.disabled = false;
      submitBtn.querySelector('.btn-label').textContent = action === 'register' ? 'CREATE ACCOUNT' : 'LOGIN';
    }
  });
})();