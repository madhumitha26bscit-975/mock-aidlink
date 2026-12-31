let activeTopic = 'all';
let allTopics = [];

async function loadRights() {
  const q = document.getElementById('rightsSearch').value.trim();
  const params = new URLSearchParams();
  if (activeTopic !== 'all') params.set('topic', activeTopic);
  if (q) params.set('q', q);

  const res = await fetch(`/api/indian-rights?${params.toString()}`);
  const items = await res.json();

  if (allTopics.length === 0 && items.length > 0) {
    allTopics = ['all', ...new Set(items.map(i => i.topic))];
    renderTopics();
  }

  const grid = document.getElementById('rightsGrid');
  if (items.length === 0) {
    grid.innerHTML = '<div class="card"><p>No laws matched your search. Try another keyword.</p></div>';
    return;
  }

  grid.innerHTML = items.map(item => `
    <article class="card right-card">
      <span class="card-tag">${item.topic}</span>
      <span class="law-code">${item.law_name}</span>
      <h3>${item.simple_title}</h3>
      <p>${item.plain_explanation}</p>
      <div class="takeaway-box">
        <strong>Key Takeaway:</strong> ${item.key_takeaway}
      </div>
    </article>
  `).join('');
}

function renderTopics() {
  const container = document.getElementById('topicPills');
  container.innerHTML = allTopics.map(topic => `
    <button class="topic-pill ${activeTopic === topic ? 'active' : ''}" data-topic="${topic}">
      ${topic === 'all' ? 'All Topics' : topic}
    </button>
  `).join('');

  container.querySelectorAll('.topic-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTopic = btn.dataset.topic;
      renderTopics();
      loadRights();
    });
  });
}

document.getElementById('rightsSearch').addEventListener('input', loadRights);
loadRights().catch(err => console.error('Failed to load Indian rights:', err));
