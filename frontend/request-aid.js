function prefillUser() {
  const raw = localStorage.getItem('aidlink_user');
  if (!raw) return;
  try {
    const user = JSON.parse(raw);
    document.getElementById('reqName').value = user.name || '';
    document.getElementById('reqEmail').value = user.email || '';
    document.getElementById('reqPhone').value = user.mobile || '';
  } catch {
    // ignore malformed storage
  }
}

async function loadCategories() {
  const res = await fetch('/api/categories');
  const categories = await res.json();
  const select = document.getElementById('reqCategory');
  select.innerHTML = '<option value="">Select a legal category...</option>' +
    categories.map(c => `<option value="${c.name}">${c.icon} ${c.name}</option>`).join('');
}

document.getElementById('dedicatedAidForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('reqFeedback');
  const payload = {
    full_name: document.getElementById('reqName').value.trim(),
    email: document.getElementById('reqEmail').value.trim(),
    phone: document.getElementById('reqPhone').value.trim(),
    category: document.getElementById('reqCategory').value,
    urgency: document.getElementById('reqUrgency').value,
    description: document.getElementById('reqDescription').value.trim()
  };

  try {
    const res = await fetch('/api/aid-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const created = await res.json();
    if (!res.ok) throw new Error(created.error || 'Could not submit request');

    feedback.className = 'feedback success';
    feedback.textContent = 'Request submitted!';
    document.getElementById('receiptId').textContent = `#${created.id}`;
    document.getElementById('receiptBox').classList.remove('hidden');
    e.target.reset();
    prefillUser();
    document.getElementById('receiptBox').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

prefillUser();
loadCategories().catch(err => console.error('Failed to load categories:', err));
