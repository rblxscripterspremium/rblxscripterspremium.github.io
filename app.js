(function () {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (fine && dot && ring) {
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let ringX = mouseX, ringY = mouseY;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
      dot.classList.remove('hidden'); ring.classList.remove('hidden');
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    const hoverTargets = 'a, button, input, textarea, select, .script-card, .game-chip, .exec-btn, .tutorial-link, .btn-copy-full, .btn-details, .modal-x, .game-tab';
    document.addEventListener('mouseover', (e) => { if (e.target.closest(hoverTargets)) { ring.classList.add('hover'); dot.classList.add('hover'); } });
    document.addEventListener('mouseout', (e) => { if (e.target.closest(hoverTargets)) { ring.classList.remove('hover'); dot.classList.remove('hover'); } });
    document.addEventListener('mousedown', () => { ring.classList.add('click'); dot.classList.add('click'); });
    document.addEventListener('mouseup', () => { ring.classList.remove('click'); dot.classList.remove('click'); });
    document.addEventListener('mouseleave', () => { dot.classList.add('hidden'); ring.classList.add('hidden'); });
    document.addEventListener('mouseenter', () => { dot.classList.remove('hidden'); ring.classList.remove('hidden'); });
  }
})();

let activeScript = null;
let currentGame = 'adoptme';

function getFilteredScripts() {
  const all = window.SCRIPTS || [];
  if (!Array.isArray(all)) {
    return all[currentGame] || [];
  }
  return all.filter(s => (s.game || 'adoptme') === currentGame);
}

function getActiveCode(script) {
  // Supports per-game code or per-script code
  if (window.SCRIPT_CODE && typeof window.SCRIPT_CODE === 'object' && !Array.isArray(window.SCRIPT_CODE)) {
    return window.SCRIPT_CODE[currentGame] || '';
  }
  if (script && script.code) return script.code;
  return window.SCRIPT_CODE || '';
}

function renderCards() {
  const grid = document.getElementById('cardsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  getFilteredScripts().forEach(s => {
    const tagsHtml = (s.tags || []).map(t => `<span class="stag ${t[0]}">${t[1]}</span>`).join('');
    const card = document.createElement('div');
    card.className = 'script-card';
    card.innerHTML = `
      <div class="card-top">
        <div>
          <div class="card-eyebrow">${s.num} &nbsp; ${s.category}</div>
          <div class="card-title">${s.title}</div>
        </div>
      </div>
      <div class="card-desc">${s.desc}</div>
      <div class="script-tags">${tagsHtml}</div>
      <div class="card-actions">
        <button class="btn-copy-full" onclick="copyById(${s.id})">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          Copy script
        </button>
        <button class="btn-details" onclick="openDetails(${s.id})">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          Details
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function copyById() {
  const code = getActiveCode(activeScript);
  copyText(code);
}

function copyModalScript() {
  const code = getActiveCode(activeScript);
  copyText(code);
}

function copyText(text) {
  navigator.clipboard.writeText(text).then(showToast).catch(() => {
    const t = document.createElement('textarea');
    t.value = text;
    document.body.appendChild(t); t.select(); document.execCommand('copy');
    document.body.removeChild(t); showToast();
  });
}

function openDetails(id) {
  const s = getFilteredScripts().find(x => x.id === id);
  if (!s) return;
  activeScript = s;
  document.getElementById('modalTitle').textContent = s.title;
  document.getElementById('modalDesc').textContent = s.fullDesc;
  document.getElementById('modalCodeBody').textContent = getActiveCode(s);
  document.getElementById('overlay').classList.add('on');
  document.body.style.overflow = 'hidden';
}

function showToast() {
  const el = document.getElementById('toast');
  el.classList.add('on');
  setTimeout(() => el.classList.remove('on'), 2600);
}

function closeModal() {
  document.getElementById('overlay').classList.remove('on');
  document.body.style.overflow = '';
  activeScript = null;
}

function closeOut(e) { if (e.target === document.getElementById('overlay')) closeModal(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// Wire up Adopt Me / Murder Mystery 2 tabs
document.querySelectorAll('.game-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.game-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentGame = tab.dataset.game;
    renderCards();
  });
});

renderCards();
