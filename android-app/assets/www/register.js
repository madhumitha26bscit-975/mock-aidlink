const pwInput = document.getElementById('regPassword');
const toggleBtn = document.getElementById('togglePwBtn');
const strengthFill = document.getElementById('strengthFill');
const strengthText = document.getElementById('strengthText');

toggleBtn.addEventListener('click', () => {
  const isPassword = pwInput.type === 'password';
  pwInput.type = isPassword ? 'text' : 'password';
  toggleBtn.textContent = isPassword ? 'Hide' : 'Show';
});

pwInput.addEventListener('input', () => {
  const val = pwInput.value;
  let score = 0;
  if (val.length >= 6) score++;
  if (val.length >= 10) score++;
  if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;

  const levels = [
    { width: '0%', color: '#cbd5e1', label: '' },
    { width: '25%', color: '#ef4444', label: 'Weak password' },
    { width: '50%', color: '#f59e0b', label: 'Fair password' },
    { width: '75%', color: '#3b82f6', label: 'Good password' },
    { width: '100%', color: '#1d4ed8', label: 'Strong password' }
  ];
  const level = val.length === 0 ? levels[0] : levels[Math.min(score, 4)];
  strengthFill.style.width = level.width;
  strengthFill.style.background = level.color;
  strengthText.textContent = level.label;
});

document.getElementById('registerForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('registerFeedback');
  const payload = {
    name: document.getElementById('regName').value.trim(),
    email: document.getElementById('regEmail').value.trim(),
    mobile: document.getElementById('regMobile').value.trim(),
    location: document.getElementById('regLocation').value.trim(),
    password: pwInput.value
  };

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');

    localStorage.setItem('aidlink_user', JSON.stringify(data));
    feedback.className = 'feedback success';
    feedback.textContent = `Welcome, ${data.name}! Your account has been created. Redirecting...`;
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 800);
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});
