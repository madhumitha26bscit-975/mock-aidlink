const state = {
  categories: [],
  activeCategory: 'all',
  isRegisterMode: false,
  user: null
};

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

async function loadStats() {
  const stats = await fetchJson('/api/stats');
  document.getElementById('statCategories').textContent = stats.categories;
  document.getElementById('statResources').textContent = stats.resources;
  document.getElementById('statLawyers').textContent = stats.lawyers;
  document.getElementById('statRequests').textContent = stats.requests;
}

async function loadCategories() {
  state.categories = await fetchJson('/api/categories');
  const grid = document.getElementById('categoryGrid');
  const catSelect = document.getElementById('categorySelect');
  const specFilter = document.getElementById('specializationFilter');

  grid.innerHTML = '';
  catSelect.innerHTML = '<option value="">Select a category...</option>';
  specFilter.innerHTML = '<option value="all">All Specializations</option>';

  for (const cat of state.categories) {
    const card = document.createElement('div');
    card.className = 'category-card' + (state.activeCategory === cat.slug ? ' active' : '');
    card.innerHTML = `
      <div class="category-icon">${cat.icon}</div>
      <h3>${cat.name}</h3>
    `;
    card.addEventListener('click', () => {
      state.activeCategory = state.activeCategory === cat.slug ? 'all' : cat.slug;
      loadCategories();
      loadResources();
    });
    grid.appendChild(card);

    const opt = document.createElement('option');
    opt.value = cat.name;
    opt.textContent = cat.name;
    catSelect.appendChild(opt);

    const specOpt = document.createElement('option');
    specOpt.value = cat.name;
    specOpt.textContent = cat.name;
    specFilter.appendChild(specOpt);
  }
}

async function loadResources() {
  const q = document.getElementById('searchInput').value.trim();
  const params = new URLSearchParams();
  if (state.activeCategory !== 'all') params.set('category', state.activeCategory);
  if (q) params.set('q', q);

  const items = await fetchJson(`/api/resources?${params.toString()}`);
  const grid = document.getElementById('resourcesGrid');

  if (items.length === 0) {
    grid.innerHTML = '<div class="card"><p>No matching legal awareness guides found.</p></div>';
    return;
  }

  grid.innerHTML = items.map(item => `
    <article class="card">
      <span class="card-tag">${item.category_icon} ${item.category_name}</span>
      <h3>${item.title}</h3>
      <p>${item.summary}</p>
      <div class="card-footer">
        <span>${item.read_time}</span>
        <button class="btn btn-outline btn-sm read-btn" data-id="${item.id}">Read Guide</button>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.read-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const resource = items.find(i => i.id === Number(btn.dataset.id));
      if (!resource) return;
      document.getElementById('modalCategory').textContent = `${resource.category_icon} ${resource.category_name}`;
      document.getElementById('modalTitle').textContent = resource.title;
      document.getElementById('modalMeta').textContent = resource.read_time;
      document.getElementById('modalBody').textContent = resource.content;
      document.getElementById('articleModal').classList.remove('hidden');
    });
  });
}

async function loadLawyers() {
  const spec = document.getElementById('specializationFilter').value;
  const params = spec && spec !== 'all' ? `?specialization=${encodeURIComponent(spec)}` : '';
  const lawyers = await fetchJson(`/api/lawyers${params}`);
  const grid = document.getElementById('lawyersGrid');

  if (lawyers.length === 0) {
    grid.innerHTML = '<div class="card"><p>No lawyers found for this specialization.</p></div>';
    return;
  }

  grid.innerHTML = lawyers.map(l => `
    <article class="card">
      <span class="card-tag">${l.specialization}</span>
      <h3>${l.name}</h3>
      <p><strong>Experience:</strong> ${l.experience_years} years</p>
      <p><strong>Location:</strong> ${l.location}</p>
      <p><strong>Languages:</strong> ${l.languages}</p>
      <p><strong>Email:</strong> ${l.email}</p>
      <p><strong>Phone:</strong> ${l.phone}</p>
    </article>
  `).join('');
}

async function loadRequests() {
  const requests = await fetchJson('/api/aid-requests');
  const tbody = document.getElementById('requestsTableBody');
  tbody.innerHTML = requests.map(r => {
    const statusClass = `status-${r.status.replace(/\s+/g, '-')}`;
    const dateStr = r.created_at ? new Date(r.created_at + 'Z').toLocaleDateString() : 'Today';
    return `
      <tr>
        <td>#${r.id}</td>
        <td>${r.full_name}</td>
        <td>${r.category}</td>
        <td>${r.urgency}</td>
        <td><span class="status-pill ${statusClass}">${r.status}</span></td>
        <td>${dateStr}</td>
      </tr>
    `;
  }).join('');
}

document.getElementById('searchInput').addEventListener('input', () => {
  loadResources();
});

document.getElementById('resetFilterBtn').addEventListener('click', () => {
  state.activeCategory = 'all';
  document.getElementById('searchInput').value = '';
  loadCategories();
  loadResources();
});

document.getElementById('specializationFilter').addEventListener('change', () => {
  loadLawyers();
});

document.getElementById('aidRequestForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('formFeedback');
  const form = e.target;
  const payload = {
    full_name: form.full_name.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    category: form.category.value,
    urgency: form.urgency.value,
    description: form.description.value.trim()
  };

  try {
    const created = await fetchJson('/api/aid-requests', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    feedback.className = 'feedback success';
    feedback.textContent = `Request #${created.id} submitted successfully! Our team will contact you soon.`;
    form.reset();
    await loadRequests();
    await loadStats();
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

// Article Modal
document.getElementById('closeArticleModal').addEventListener('click', () => {
  document.getElementById('articleModal').classList.add('hidden');
});

// Auth Modal
const authBtn = document.getElementById('authBtn');
const authModal = document.getElementById('authModal');

authBtn.addEventListener('click', () => {
  if (state.user) {
    state.user = null;
    authBtn.textContent = 'Sign In';
    return;
  }
  authModal.classList.remove('hidden');
});

document.getElementById('closeAuthModal').addEventListener('click', () => {
  authModal.classList.add('hidden');
});

document.getElementById('authToggleLink').addEventListener('click', e => {
  e.preventDefault();
  state.isRegisterMode = !state.isRegisterMode;
  document.getElementById('authTitle').textContent = state.isRegisterMode ? 'Create Aidlink Account' : 'Sign In to Aidlink';
  document.getElementById('authSubmitBtn').textContent = state.isRegisterMode ? 'Register' : 'Sign In';
  document.getElementById('authNameGroup').classList.toggle('hidden', !state.isRegisterMode);
  document.getElementById('authToggleText').textContent = state.isRegisterMode ? 'Already have an account?' : 'New to Aidlink?';
  document.getElementById('authToggleLink').textContent = state.isRegisterMode ? 'Sign in' : 'Create an account';
  document.getElementById('authFeedback').textContent = '';
});

document.getElementById('authForm').addEventListener('submit', async e => {
  e.preventDefault();
  const feedback = document.getElementById('authFeedback');
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  const name = document.getElementById('authName').value.trim();

  try {
    const endpoint = state.isRegisterMode ? '/api/auth/register' : '/api/auth/login';
    const payload = state.isRegisterMode ? { name, email, password } : { email, password };
    const user = await fetchJson(endpoint, { method: 'POST', body: JSON.stringify(payload) });
    state.user = user;
    authBtn.textContent = `${user.name} (Sign Out)`;
    authModal.classList.add('hidden');
    e.target.reset();
  } catch (err) {
    feedback.className = 'feedback error';
    feedback.textContent = err.message;
  }
});

// Close modals on backdrop click
window.addEventListener('click', e => {
  if (e.target.id === 'articleModal') document.getElementById('articleModal').classList.add('hidden');
  if (e.target.id === 'authModal') document.getElementById('authModal').classList.add('hidden');
});

// Easy Navigation: mobile menu, active scroll link, navbar shadow, back-to-top
const navbar = document.querySelector('.navbar');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const backToTop = document.getElementById('backToTop');
const navAnchors = navLinks.querySelectorAll('a');
const sections = document.querySelectorAll('main section[id]');

menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

navAnchors.forEach(anchor => {
  anchor.addEventListener('click', () => {
    navLinks.classList.remove('open');
  });
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  navbar.classList.toggle('scrolled', y > 10);
  backToTop.classList.toggle('visible', y > 350);

  let currentId = 'home';
  sections.forEach(section => {
    if (y >= section.offsetTop - 120) {
      currentId = section.id;
    }
  });
  navAnchors.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`);
  });
});

async function init() {
  await Promise.all([loadStats(), loadCategories(), loadResources(), loadLawyers(), loadRequests()]);
}

init().catch(err => console.error('Aidlink init error:', err));
