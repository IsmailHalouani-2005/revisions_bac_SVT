// ===== NAVBAR HORIZONTAL SCROLL =====
document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelector('.nav-links');
  if (navLinks) {
    navLinks.addEventListener('wheel', (e) => {
      e.preventDefault();
      navLinks.scrollLeft += e.deltaY;
    }, { passive: false });
  }
});

// ===== THEME =====
function toggleTheme() {
  const html = document.documentElement;
  const btn = document.getElementById('themeBtn');
  const isLight = html.getAttribute('data-theme') === 'light';
  if (isLight) {
    html.removeAttribute('data-theme');
    if (btn) btn.textContent = '🌙';
    localStorage.setItem('svt_theme', 'dark');
  } else {
    html.setAttribute('data-theme', 'light');
    if (btn) btn.textContent = '☀️';
    localStorage.setItem('svt_theme', 'light');
  }
}
function loadTheme() {
  const saved = localStorage.getItem('svt_theme');
  const btn = document.getElementById('themeBtn');
  if (saved === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    if (btn) btn.textContent = '☀️';
  }
}

// ===== PROGRESS =====
let completed = JSON.parse(localStorage.getItem('svt_completed') || '[]');
function updateProgress() {
  const total = document.querySelectorAll('.chapter-card').length;
  if (!total) return;
  const pct = Math.round((completed.length / total) * 100);
  const s = document.querySelector('.stat-progress');
  if (s) s.textContent = pct + '%';
}
function updateCards() {
  document.querySelectorAll('.chapter-card').forEach(c => {
    c.classList.toggle('done-card', completed.includes(c.dataset.id));
  });
}

// ===== FILTER =====
let activeFilters = { matiere: 'all', hot: false };
let searchQuery = '';
function setFilter(type, value, btn) {
  if (type === 'matiere') {
    activeFilters.matiere = value;
    document.querySelectorAll('.filter-btn.f-all,.filter-btn.f-bio,.filter-btn.f-geo')
      .forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  } else {
    activeFilters.hot = !activeFilters.hot;
    btn.classList.toggle('active', activeFilters.hot);
  }
  applyFilters();
}
function setSearch(val) { searchQuery = val.toLowerCase().trim(); applyFilters(); }
function setSort(val) {
  ['grid-bio','grid-geo'].forEach(id => {
    const g = document.getElementById(id);
    if (!g) return;
    const cards = [...g.querySelectorAll('.chapter-card')];
    cards.sort((a,b) => {
      if (val === 'hot') return (a.querySelector('.tag.hot')?0:1)-(b.querySelector('.tag.hot')?0:1);
      if (val === 'alpha') return a.querySelector('.card-title').textContent.localeCompare(b.querySelector('.card-title').textContent,'fr');
      return 0;
    });
    cards.forEach(c => g.appendChild(c));
  });
}
function applyFilters() {
  let v = 0;
  document.querySelectorAll('.chapter-card').forEach(card => {
    const isBio = card.classList.contains('bio');
    const isGeo = card.classList.contains('geo');
    const isHot = !!card.querySelector('.tag.hot');
    const txt = (card.querySelector('.card-title').textContent + card.querySelector('.card-desc').textContent).toLowerCase();
    let show = true;
    if (activeFilters.matiere === 'bio' && !isBio) show = false;
    if (activeFilters.matiere === 'geo' && !isGeo) show = false;
    if (activeFilters.hot && !isHot) show = false;
    if (searchQuery && !txt.includes(searchQuery)) show = false;
    card.classList.toggle('hidden', !show);
    if (show) v++;
  });
  const bioH = document.getElementById('section-bio');
  const geoH = document.getElementById('section-geo');
  const bioCds = [...document.querySelectorAll('.chapter-card.bio')].filter(c=>!c.classList.contains('hidden'));
  const geoCds = [...document.querySelectorAll('.chapter-card.geo')].filter(c=>!c.classList.contains('hidden'));
  if (bioH) bioH.style.display = bioCds.length ? '' : 'none';
  if (geoH) geoH.style.display = geoCds.length ? '' : 'none';
  const cnt = document.getElementById('filter-count');
  if (cnt) cnt.textContent = v + ' chapitre' + (v>1?'s':'');
}

// ===== TABS =====
function switchTab(chapterId, tabName) {
  const page = document.getElementById('ch-' + chapterId) || document.body;
  page.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  page.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.dataset.panel === tabName));
}

// ===== COMPLETE =====
function toggleComplete(btn, id) {
  if (completed.includes(id)) {
    completed = completed.filter(c => c !== id);
    btn.classList.remove('done'); btn.innerHTML = '☐ Marquer comme appris';
  } else {
    completed.push(id); btn.classList.add('done'); btn.innerHTML = '✅ Appris !';
    confettiPop(btn);
  }
  localStorage.setItem('svt_completed', JSON.stringify(completed));
  updateProgress(); updateCards();
}

// ===== SOLUTION =====
function toggleSolution(btn) {
  const box = btn.nextElementSibling;
  const show = !box.classList.contains('show');
  box.classList.toggle('show', show);
  btn.textContent = show ? '🙈 Masquer' : '💡 Voir la correction';
}

// ===== CONFETTI =====
function confettiPop(el) {
  const colors = ['#22c55e','#f97316','#a3e635','#34d399','#fbbf24'];
  const rect = el.getBoundingClientRect();
  for (let i = 0; i < 22; i++) {
    const d = document.createElement('div');
    d.style.cssText = `position:fixed;pointer-events:none;z-index:9999;width:7px;height:7px;border-radius:50%;background:${colors[Math.floor(Math.random()*5)]};left:${rect.left+rect.width/2}px;top:${rect.top}px`;
    document.body.appendChild(d);
    const angle = Math.random()*Math.PI*2, dist = 60+Math.random()*80;
    d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist-70}px) scale(0)`,opacity:0}],{duration:700+Math.random()*400,easing:'ease-out'}).onfinish=()=>d.remove();
  }
}

// ===== SCROLL PROGRESS =====
window.addEventListener('scroll', () => {
  const bar = document.querySelector('.progress-bar-fill');
  if (!bar) return;
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
  bar.style.width = pct + '%';
});

// ===== INIT =====
window.addEventListener('DOMContentLoaded', () => {
  loadTheme();
  const fb = document.getElementById('filterBar');
  if (fb) fb.style.display = 'flex';
  updateProgress(); updateCards();
  document.querySelectorAll('.check-btn').forEach(btn => {
    const id = btn.dataset.chapter;
    if (completed.includes(id)) { btn.classList.add('done'); btn.innerHTML = '✅ Appris !'; }
  });
});
