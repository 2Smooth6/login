document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('loginForm');
  const email = document.getElementById('email');
  const password = document.getElementById('password');
  const remember = document.getElementById('remember');
  const submitBtn = document.getElementById('submitBtn');
  const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE'; // <-- PASTE YOUR SCRIPT URL HERE
  const formStatus = document.getElementById('formStatus');
  const togglePasswordBtn = document.getElementById('togglePassword');

  const eyeOpen = `\
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\
  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/>\
  <circle cx="12" cy="12" r="3"/>\
</svg>`;
  const eyeClosed = `\
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">\
  <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.4 20.4 0 0 1 5.06-6.28"/>\
  <path d="M1 1l22 22"/>\
  <path d="M9.88 9.88A3 3 0 0 0 12 15a3 3 0 0 0 2.12-.88"/>\
</svg>`;

  // Prefill email if remembered
  const savedEmail = localStorage.getItem('login.email');
  if (savedEmail) {
    email.value = savedEmail;
    remember.checked = true;
    password.focus();
  }

  // Toggle password visibility
  togglePasswordBtn.addEventListener('click', () => {
    const isText = password.type === 'text';
    password.type = isText ? 'password' : 'text';
    togglePasswordBtn.setAttribute('aria-pressed', String(!isText));
    togglePasswordBtn.setAttribute('aria-label', isText ? 'แสดงรหัสผ่าน' : 'ซ่อนรหัสผ่าน');
    togglePasswordBtn.innerHTML = isText ? eyeOpen : eyeClosed;
    password.focus({ preventScroll: true });
  });

  // Live validation clearing
  email.addEventListener('input', () => clearError(email, 'emailError'));
  password.addEventListener('input', () => clearError(password, 'passwordError'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formStatus.textContent = '';
    formStatus.className = 'form-status';

    let valid = true;
    const emailVal = email.value.trim();
    const passwordVal = password.value;

    if (!/^([^\s@]+)@([^\s@]+)\.[^\s@]+$/.test(emailVal)) {
      setError(email, 'emailError', 'กรุณากรอกอีเมลให้ถูกต้อง');
      if (valid) email.focus();
      valid = false;
    }

    if (passwordVal.length < 6) {
      setError(password, 'passwordError', 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      if (valid) password.focus();
      valid = false;
    }

    if (!valid) return;

    setLoading(true);

    if (remember.checked) {
      localStorage.setItem('login.email', emailVal);
    } else {
      localStorage.removeItem('login.email');
    }

    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        redirect: 'follow',
        body: JSON.stringify({ email: emailVal, password: passwordVal })
      });

      const result = await response.json();

      if (result.status === 'success') {
        formStatus.textContent = result.message || 'เข้าสู่ระบบสำเร็จ!';
        formStatus.classList.add('form-status--success');
        // You can redirect the user upon success
        // setTimeout(() => window.location.href = '/success.html', 800);
      } else {
        throw new Error(result.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      }
    } catch (err) {
      formStatus.textContent = err?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง';
      formStatus.classList.add('form-status--error');
    } finally {
      setLoading(false);
    }
  });

  function setLoading(isLoading){
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle('loading', isLoading);
  }

  function setError(inputEl, errorId, message){
    inputEl.classList.add('is-invalid');
    inputEl.setAttribute('aria-invalid', 'true');
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = message;
  }
  function clearError(inputEl, errorId){
    inputEl.classList.remove('is-invalid');
    inputEl.removeAttribute('aria-invalid');
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = '';
  }
});
