let allRequests = [];

function normalizeStatus(raw) {
  if (raw === 'In Review' || raw === 'Assigned' || raw === 'In Progress') return 'In Progress';
  if (raw === 'Resolved' || raw === 'Completed') return 'Completed';
  return 'Pending';
}

function renderList() {
  const q = document.getElementById('trackSearch').value.trim().toLowerCase();
  const statusFilter = document.getElementById('trackStatusFilter').value;

  const filtered = allRequests.filter(r => {
    const norm = normalizeStatus(r.status);
    if (statusFilter !== 'all' && norm !== statusFilter) return false;
    if (!q) return true;
    return (
      String(r.id).includes(q) ||
      (r.full_name || '').toLowerCase().includes(q) ||
      (r.email || '').toLowerCase().includes(q) ||
      (r.category || '').toLowerCase().includes(q)
    );
  });

  const container = document.getElementById('trackList');
  if (filtered.length === 0) {
    container.innerHTML = '<div class="card"><p>No matching legal aid requests found.</p></div>';
    return;
  }

  container.innerHTML = filtered.map(r => {
    const status = normalizeStatus(r.status);
    const pillClass = `status-${status.replace(/\s+/g, '-')}`;
    const step1 = status === 'Pending' ? 'current' : 'done';
    const step2 = status === 'In Progress' ? 'current' : status === 'Completed' ? 'done' : '';
    const step3 = status === 'Completed' ? 'done' : '';
    return `
      <article class="card track-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span class="card-tag">Request #${r.id} • ${r.category}</span>
          <span class="status-pill ${pillClass}">${status}</span>
        </div>
        <h3>${r.full_name}</h3>
        <p>${r.description}</p>
        <div class="progress-steps">
          <div class="step ${step1}">1. Pending</div>
          <div class="step ${step2}">2. In Progress</div>
          <div class="step ${step3}">3. Completed</div>
        </div>
      </article>
    `;
  }).join('');
}

async function init() {
  const res = await fetch('/api/aid-requests');
  allRequests = await res.json();
  renderList();
}

document.getElementById('trackSearch').addEventListener('input', renderList);
document.getElementById('trackStatusFilter').addEventListener('change', renderList);
init().catch(err => console.error('Track load error:', err));
