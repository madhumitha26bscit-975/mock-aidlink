function setupUserGreeting() {
  const raw = localStorage.getItem('aidlink_user');
  const btn = document.getElementById('dashAuthBtn');
  if (!raw) return;

  try {
    const user = JSON.parse(raw);
    document.getElementById('welcomeHeading').textContent = `Welcome back, ${user.name}`;
    btn.textContent = 'Sign Out';
    btn.href = '#';
    btn.addEventListener('click', e => {
      e.preventDefault();
      localStorage.removeItem('aidlink_user');
      window.location.href = 'login.html';
    });
  } catch {
    localStorage.removeItem('aidlink_user');
  }
}

async function loadDashboard() {
  const res = await fetch('/api/dashboard');
  if (!res.ok) throw new Error('Failed to load dashboard data');
  const data = await res.json();

  document.getElementById('dCategories').textContent = data.stats.categories;
  document.getElementById('dResources').textContent = data.stats.resources;
  document.getElementById('dLawyers').textContent = data.stats.lawyers;
  document.getElementById('dRequests').textContent = data.stats.requests;

  const awarenessEl = document.getElementById('awarenessHighlights');
  awarenessEl.innerHTML = data.awareness.map(item => `
    <article class="card">
      <span class="card-tag">${item.category_icon} ${item.category_name}</span>
      <h3>${item.title}</h3>
      <p>${item.summary}</p>
      <div class="card-footer">
        <span>${item.read_time}</span>
        <a href="index.html#awareness" class="btn btn-outline btn-sm">Read More</a>
      </div>
    </article>
  `).join('');

  const updatesEl = document.getElementById('updatesFeed');
  updatesEl.innerHTML = data.updates.map(u => `
    <div class="update-item">
      <div class="update-meta">
        <span class="status-pill priority-${u.priority}">${u.category}</span>
        <span>${u.published_date}</span>
      </div>
      <h4>${u.title}</h4>
      <p>${u.summary}</p>
    </div>
  `).join('');

  const reqEl = document.getElementById('recentRequestsFeed');
  reqEl.innerHTML = data.recentRequests.map(r => `
    <div class="update-item">
      <div class="update-meta">
        <span class="status-pill status-${r.status.replace(/\s+/g, '-')}">${r.status}</span>
        <span>#${r.id} • ${r.urgency}</span>
      </div>
      <h4>${r.category}</h4>
      <p>Applicant: ${r.full_name}</p>
    </div>
  `).join('');
}

setupUserGreeting();
loadDashboard().catch(err => console.error('Dashboard error:', err));
