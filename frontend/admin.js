async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

document.querySelectorAll('.admin-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.dataset.tab;
    ['requests', 'resources', 'aidinfo', 'users', 'activities'].forEach(t => {
      document.getElementById(`tab-${t}`).classList.toggle('hidden', t !== target);
    });
  });
});

async function loadRequests() {
  const rows = await api('/api/aid-requests');
  const tbody = document.getElementById('adminRequestsBody');
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>#${r.id}</td>
      <td>${r.full_name}</td>
      <td>${r.category}</td>
      <td>${r.urgency}</td>
      <td>
        <select class="status-select" data-id="${r.id}" style="padding:6px;border-radius:6px;border:1px solid var(--slate-200);">
          ${['Pending', 'In Review', 'Assigned', 'Resolved'].map(s =>
            `<option value="${s}" ${r.status === s ? 'selected' : ''}>${s}</option>`
          ).join('')}
        </select>
      </td>
      <td><button class="btn btn-sm btn-danger del-req" data-id="${r.id}">Delete</button></td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.status-select').forEach(sel => {
    sel.addEventListener('change', async () => {
      await api(`/api/aid-requests/${sel.dataset.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: sel.value })
      });
    });
  });
  tbody.querySelectorAll('.del-req').forEach(btn => {
    btn.addEventListener('click', async () => {
      await api(`/api/aid-requests/${btn.dataset.id}`, { method: 'DELETE' });
      loadRequests();
    });
  });
}

async function loadCategories() {
  const cats = await api('/api/categories');
  document.getElementById('resCategory').innerHTML = cats
    .map(c => `<option value="${c.id}">${c.name}</option>`)
    .join('');
}

async function loadResources() {
  const rows = await api('/api/resources');
  const tbody = document.getElementById('adminResourcesBody');
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>#${r.id}</td>
      <td>${r.title}</td>
      <td>${r.category_name}</td>
      <td>${r.read_time}</td>
      <td><button class="btn btn-sm btn-danger del-res" data-id="${r.id}">Delete</button></td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.del-res').forEach(btn => {
    btn.addEventListener('click', async () => {
      await api(`/api/resources/${btn.dataset.id}`, { method: 'DELETE' });
      loadResources();
    });
  });
}

async function loadUsers() {
  const rows = await api('/api/users');
  const tbody = document.getElementById('adminUsersBody');
  if (rows.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6">No registered users yet.</td></tr>';
    return;
  }
  tbody.innerHTML = rows.map(u => `
    <tr>
      <td>#${u.id}</td>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td>${u.location || '-'}</td>
      <td>
        <select class="role-select" data-id="${u.id}" style="padding:6px;border-radius:6px;border:1px solid var(--slate-200);">
          ${['citizen', 'lawyer', 'admin'].map(role =>
            `<option value="${role}" ${u.role === role ? 'selected' : ''}>${role}</option>`
          ).join('')}
        </select>
      </td>
      <td><button class="btn btn-sm btn-danger del-user" data-id="${u.id}">Delete</button></td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.role-select').forEach(sel => {
    sel.addEventListener('change', async () => {
      await api(`/api/users/${sel.dataset.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: sel.value })
      });
    });
  });
  tbody.querySelectorAll('.del-user').forEach(btn => {
    btn.addEventListener('click', async () => {
      await api(`/api/users/${btn.dataset.id}`, { method: 'DELETE' });
      loadUsers();
    });
  });
}

document.getElementById('addResourceForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('resFeedback');
  try {
    await api('/api/resources', {
      method: 'POST',
      body: JSON.stringify({
        category_id: Number(document.getElementById('resCategory').value),
        title: document.getElementById('resTitle').value.trim(),
        summary: document.getElementById('resSummary').value.trim(),
        content: document.getElementById('resContent').value.trim()
      })
    });
    feedback.className = 'feedback success';
    feedback.textContent = 'Resource added!';
    e.target.reset();
    loadResources();
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

async function loadOverview() {
  const data = await api('/api/admin/overview');
  document.getElementById('admUsers').textContent = data.stats.users;
  document.getElementById('admResources').textContent = data.stats.resources;
  document.getElementById('admRequests').textContent = data.stats.requests;
  document.getElementById('admOrgs').textContent = data.stats.organisations;

  const tbody = document.getElementById('adminActivitiesBody');
  if (data.activities.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5">No activities recorded yet.</td></tr>';
    return;
  }
  tbody.innerHTML = data.activities.map(a => `
    <tr>
      <td>#${a.id}</td>
      <td><span class="status-pill status-Pending">${a.action}</span></td>
      <td>${a.details}</td>
      <td>${a.actor}</td>
      <td>${a.created_at ? new Date(a.created_at + 'Z').toLocaleString() : 'Just now'}</td>
    </tr>
  `).join('');
}

async function loadAidInfo() {
  const rows = await api('/api/directory');
  const tbody = document.getElementById('adminAidInfoBody');
  tbody.innerHTML = rows.map(o => `
    <tr>
      <td>#${o.id}</td>
      <td>${o.name}</td>
      <td>${o.org_type}</td>
      <td>${o.location}</td>
      <td>${o.phone}</td>
      <td style="display:flex;gap:6px;">
        <button class="btn btn-sm btn-outline edit-org" data-id="${o.id}">Edit</button>
        <button class="btn btn-sm btn-danger del-org" data-id="${o.id}">Delete</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.edit-org').forEach(btn => {
    btn.addEventListener('click', async () => {
      const org = await api(`/api/directory/${btn.dataset.id}`);
      document.getElementById('aidInfoId').value = org.id;
      document.getElementById('orgName').value = org.name;
      document.getElementById('orgType').value = org.org_type;
      document.getElementById('orgLocation').value = org.location;
      document.getElementById('orgPhone').value = org.phone;
      document.getElementById('orgEmail').value = org.email;
      document.getElementById('orgWebsite').value = org.website || '';
      document.getElementById('orgAddress').value = org.address || '';
      document.getElementById('orgFocus').value = org.focus_area;
      document.getElementById('orgServices').value = org.services || '';
      document.getElementById('aidInfoFormTitle').textContent = `Edit Organisation #${org.id}`;
      document.getElementById('aidInfoSubmitBtn').textContent = 'Update Organisation';
      document.getElementById('aidInfoCancelBtn').classList.remove('hidden');
      document.getElementById('aidInfoForm').scrollIntoView({ behavior: 'smooth' });
    });
  });

  tbody.querySelectorAll('.del-org').forEach(btn => {
    btn.addEventListener('click', async () => {
      await api(`/api/directory/${btn.dataset.id}`, { method: 'DELETE' });
      loadAidInfo();
      loadOverview();
    });
  });
}

function resetAidInfoForm() {
  document.getElementById('aidInfoForm').reset();
  document.getElementById('aidInfoId').value = '';
  document.getElementById('aidInfoFormTitle').textContent = 'Add Legal Aid Organisation';
  document.getElementById('aidInfoSubmitBtn').textContent = 'Add Organisation';
  document.getElementById('aidInfoCancelBtn').classList.add('hidden');
}

document.getElementById('aidInfoCancelBtn').addEventListener('click', resetAidInfoForm);

document.getElementById('aidInfoForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('aidInfoFeedback');
  const id = document.getElementById('aidInfoId').value;
  const payload = {
    name: document.getElementById('orgName').value.trim(),
    org_type: document.getElementById('orgType').value,
    location: document.getElementById('orgLocation').value.trim(),
    phone: document.getElementById('orgPhone').value.trim(),
    email: document.getElementById('orgEmail').value.trim(),
    website: document.getElementById('orgWebsite').value.trim(),
    address: document.getElementById('orgAddress').value.trim(),
    focus_area: document.getElementById('orgFocus').value.trim(),
    services: document.getElementById('orgServices').value.trim()
  };

  try {
    if (id) {
      await api(`/api/directory/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      feedback.textContent = 'Organisation updated!';
    } else {
      await api('/api/directory', { method: 'POST', body: JSON.stringify(payload) });
      feedback.textContent = 'Organisation added!';
    }
    feedback.className = 'feedback success';
    resetAidInfoForm();
    loadAidInfo();
    loadOverview();
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

Promise.all([loadOverview(), loadCategories(), loadRequests(), loadResources(), loadAidInfo(), loadUsers()]).catch(err =>
  console.error('Admin console error:', err)
);
