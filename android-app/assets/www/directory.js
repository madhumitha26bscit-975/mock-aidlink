let activeType = 'all';

async function loadDirectory() {
  const q = document.getElementById('dirSearch').value.trim();
  const location = document.getElementById('locationFilter').value;
  const category = document.getElementById('categoryFilter').value;
  const params = new URLSearchParams();
  if (location !== 'all') params.set('location', location);
  if (category !== 'all') params.set('category', category);
  if (q) params.set('q', q);

  const res = await fetch(`/api/services/search?${params.toString()}`);
  const data = await res.json();

  let organisations = data.organisations || [];
  if (activeType !== 'all') {
    organisations = organisations.filter(o => o.org_type === activeType);
  }

  const grid = document.getElementById('directoryGrid');
  if (organisations.length === 0) {
    grid.innerHTML = '<div class="card"><p>No organisations matched your selected location and category.</p></div>';
  } else {
    grid.innerHTML = organisations.map(item => `
      <article class="card">
        <span class="card-tag">${item.org_type}</span>
        <h3>${item.name}</h3>
        <p>${item.focus_area}</p>
        <div class="dir-meta">
          <p><strong>Address:</strong> ${item.address || item.location}</p>
          <p><strong>Phone:</strong> ${item.phone}</p>
          <p><strong>Email:</strong> ${item.email}</p>
        </div>
        <div class="card-footer">
          <button class="btn btn-primary btn-sm view-org-btn" data-id="${item.id}">View Details</button>
          <a href="${item.website}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Website</a>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('.view-org-btn').forEach(btn => {
      btn.addEventListener('click', () => openOrgModal(btn.dataset.id));
    });
  }

  const lawyersGrid = document.getElementById('matchingLawyersGrid');
  const lawyers = data.lawyers || [];
  if (lawyers.length === 0) {
    lawyersGrid.innerHTML = '<div class="card"><p>No pro bono lawyers matched your selected location and category.</p></div>';
  } else {
    lawyersGrid.innerHTML = lawyers.map(l => `
      <article class="card">
        <span class="card-tag">${l.specialization}</span>
        <h3>${l.name}</h3>
        <div class="dir-meta">
          <p><strong>Location:</strong> ${l.location}</p>
          <p><strong>Experience:</strong> ${l.experience_years} years</p>
          <p><strong>Languages:</strong> ${l.languages}</p>
          <p><strong>Phone:</strong> ${l.phone}</p>
        </div>
      </article>
    `).join('');
  }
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
document.getElementById('locationFilter').addEventListener('change', loadDirectory);
document.getElementById('categoryFilter').addEventListener('change', loadDirectory);
document.getElementById('clearSearchBtn').addEventListener('click', () => {
  document.getElementById('dirSearch').value = '';
  document.getElementById('locationFilter').value = 'all';
  document.getElementById('categoryFilter').value = 'all';
  activeType = 'all';
  document.querySelectorAll('.filter-pill').forEach(b => {
    b.classList.toggle('active', b.dataset.type === 'all');
  });
  loadDirectory();
});

async function openOrgModal(id) {
  const res = await fetch(`/api/directory/${id}`);
  if (!res.ok) return;
  const org = await res.json();
  document.getElementById('orgModalType').textContent = org.org_type;
  document.getElementById('orgModalName').textContent = org.name;
  document.getElementById('orgModalFocus').textContent = org.focus_area;
  document.getElementById('orgModalAddress').textContent = org.address || org.location;
  document.getElementById('orgModalPhone').textContent = org.phone;
  document.getElementById('orgModalEmail').textContent = org.email;
  document.getElementById('orgModalWebsite').href = org.website;

  const servicesWrap = document.getElementById('orgModalServices');
  const services = (org.services || 'Legal Consultation').split(',').map(s => s.trim()).filter(Boolean);
  servicesWrap.innerHTML = services.map(s => `<span class="card-tag">${s}</span>`).join('');

  document.getElementById('orgModal').classList.remove('hidden');
}

document.getElementById('closeOrgModal').addEventListener('click', () => {
  document.getElementById('orgModal').classList.add('hidden');
});

window.addEventListener('click', e => {
  if (e.target.id === 'orgModal') {
    document.getElementById('orgModal').classList.add('hidden');
  }
});

loadDirectory().catch(err => console.error('Failed to load directory:', err));
