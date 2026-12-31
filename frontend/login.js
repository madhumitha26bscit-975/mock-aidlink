const views = {
  login: document.getElementById('loginView'),
  register: document.getElementById('registerView'),
  forgot: document.getElementById('forgotView'),
  reset: document.getElementById('resetView')
};

function showView(name) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle('hidden', key !== name);
  });
}

async function postJson(url, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Show/Hide password toggles
document.querySelectorAll('.toggle-pw').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    btn.textContent = isPassword ? 'Hide' : 'Show';
  });
});

// View navigation
document.getElementById('showRegisterLink').addEventListener('click', e => {
  e.preventDefault();
  showView('register');
});

document.getElementById('showForgotLink').addEventListener('click', e => {
  e.preventDefault();
  showView('forgot');
});

document.querySelectorAll('.show-login-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    showView('login');
  });
});

// Sign In
document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('loginFeedback');
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  try {
    const user = await postJson('/api/auth/login', { email, password });
    localStorage.setItem('aidlink_user', JSON.stringify(user));
    feedback.className = 'feedback success';
    feedback.textContent = `Welcome back, ${user.name}! Redirecting...`;
    setTimeout(() => { window.location.href = 'index.html'; }, 700);
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

// Register
document.getElementById('registerForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('registerFeedback');
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  try {
    const user = await postJson('/api/auth/register', { name, email, password });
    localStorage.setItem('aidlink_user', JSON.stringify(user));
    feedback.className = 'feedback success';
    feedback.textContent = 'Account created! Redirecting to Aidlink...';
    setTimeout(() => { window.location.href = 'index.html'; }, 700);
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

// Forgot Password
document.getElementById('forgotForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('forgotFeedback');
  const email = document.getElementById('forgotEmail').value.trim();
  try {
    const data = await postJson('/api/auth/forgot-password', { email });
    document.getElementById('resetEmail').value = email;
    const demoBox = document.getElementById('demoCodeBox');
    demoBox.textContent = `Demo Reset Code: ${data.demo_reset_code} (valid for 15 minutes)`;
    demoBox.classList.remove('hidden');
    feedback.className = 'feedback success';
    feedback.textContent = data.message;
    showView('reset');
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

// Reset Password
document.getElementById('resetForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('resetFeedback');
  const email = document.getElementById('resetEmail').value.trim();
  const token = document.getElementById('resetToken').value.trim();
  const new_password = document.getElementById('newPassword').value;
  try {
    const data = await postJson('/api/auth/reset-password', { email, token, new_password });
    feedback.className = 'feedback success';
    feedback.textContent = data.message;
    setTimeout(() => showView('login'), 1000);
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});
