const rawUser = localStorage.getItem('aidlink_user');
let user = null;

if (rawUser) {
  try { user = JSON.parse(rawUser); } catch { user = null; }
}

if (!user) {
  document.getElementById('profileContent').classList.add('hidden');
  document.getElementById('notSignedInBox').classList.remove('hidden');
  document.getElementById('signOutBtn').classList.add('hidden');
} else {
  document.getElementById('profName').value = user.name || '';
  document.getElementById('profEmail').value = user.email || '';
  document.getElementById('profMobile').value = user.mobile || '';
  document.getElementById('profLocation').value = user.location || '';
}

document.getElementById('signOutBtn').addEventListener('click', () => {
  localStorage.removeItem('aidlink_user');
  window.location.href = 'login.html';
});

document.getElementById('profileForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!user) return;
  const feedback = document.getElementById('profileFeedback');
  try {
    const res = await fetch(`/api/users/${user.id}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: document.getElementById('profName').value.trim(),
        mobile: document.getElementById('profMobile').value.trim(),
        location: document.getElementById('profLocation').value.trim()
      })
    });
    const updated = await res.json();
    if (!res.ok) throw new Error(updated.error || 'Update failed');
    user = updated;
    localStorage.setItem('aidlink_user', JSON.stringify(user));
    feedback.className = 'feedback success';
    feedback.textContent = 'Profile updated successfully!';
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

document.getElementById('passwordForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!user) return;
  const feedback = document.getElementById('passwordFeedback');
  const current_password = document.getElementById('currPassword').value;
  const new_password = document.getElementById('newPassword').value;
  const confirm = document.getElementById('confirmPassword').value;

  if (new_password !== confirm) {
    feedback.className = 'feedback error';
    feedback.textContent = 'New passwords do not match.';
    return;
  }

  try {
    const res = await fetch(`/api/users/${user.id}/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_password, new_password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Password update failed');
    feedback.className = 'feedback success';
    feedback.textContent = data.message;
    e.target.reset();
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

document.getElementById('deleteAccountBtn').addEventListener('click', async () => {
  if (!user) return;
  if (!confirm('Are you sure you want to permanently delete your Aidlink account?')) return;
  const res = await fetch(`/api/users/${user.id}`, { method: 'DELETE' });
  if (res.ok) {
    localStorage.removeItem('aidlink_user');
    window.location.href = 'index.html';
  }
});
