let activeType = 'all';

async function loadDirectory() {
  const q = document.getElementById('dirSearch').value.trim();
  const params = new URLSearchParams();
  if (activeType !== 'all') params.set('type', activeType);
  if (q) params.set('q', q);

  const res = await fetch(`/api/directory?${params.toString()}`);
  const items = await res.json();
  const grid = document.getElementById('directoryGrid');

  if (items.length === 0) {
    grid.innerHTML = '<div class="card"><p>No organisations matched your search.</p></div>';
    return;
  }

  grid.innerHTML = items.map(item => `
    <article class="card">
      <span class="card-tag">${item.org_type}</span>
      <h3>${item.name}</h3>
      <p>${item.focus_area}</p>
      <div class="dir-meta">
        <p><strong>Location:</strong> ${item.location}</p>
        <p><strong>Phone:</strong> ${item.phone}</p>
        <p><strong>Email:</strong> ${item.email}</p>
      </div>
      <div class="card-footer">
        <span>Verified Resource</span>
        <a href="${item.website}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Visit Website</a>
      </div>
    </article>
  `).join('');
}

document.querySelectorAll('.filter-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeType = btn.dataset.type;
    loadDirectory();
  });
});

document.getElementById('dirSearch').addEventListener('input', loadDirectory);
loadDirectory().catch(err => console.error('Failed to load directory:', err));
