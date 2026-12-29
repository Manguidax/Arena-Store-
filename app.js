/* Arena Store application logic */
let detectedGpuFamily = 'Unknown';
let detectedGpuFull = 'Standard GPU';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  detectDeviceHardware();
  if (document.getElementById('row-Ports') || document.getElementById('homeDefaultView')) {
    if (document.getElementById('heroTrack')) initHeroCarousel();
    renderAllPlatformSections();
    initCategoryTabs();
    initSearchBar();
  }
  if (document.getElementById('downloadPageRoot')) {
    initDownloadPage();
  }
});

function initTheme() {
  if (document.documentElement.dataset.arenaThemeReady === 'true') return;
  const savedTheme = localStorage.getItem('arena_theme_v2') || 'dark';
  const isDark = savedTheme === 'dark';
  document.body.classList.toggle('dark-theme', isDark);
  document.body.classList.toggle('light-theme', !isDark);
}

function detectDeviceHardware() {
  const ua = navigator.userAgent;
  let deviceText = 'Android Device';
  const androidMatch = ua.match(/Android\s([0-9.]+)/i);
  const modelMatch = ua.match(/;\s([^;)]+)\sBuild\//i);
  if (androidMatch) deviceText = `Android ${androidMatch[1]} (${modelMatch ? modelMatch[1].trim() : 'Mobile'})`;
  else if (/iPhone|iPad|iPod/i.test(ua)) deviceText = 'iOS / iPadOS';
  else if (/Windows/i.test(ua)) deviceText = 'Windows PC';
  else if (/Linux/i.test(ua)) deviceText = 'Linux System';

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const rawRenderer = debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      const cleanGpu = String(rawRenderer || '').replace(/ANGLE\s*\(|OpenGL\s*ES.*|Direct3D.*|\(TM\)|\(R\)|\)/gi, '').trim();
      const parts = cleanGpu.split(',').map((p) => p.trim()).filter(Boolean);
      detectedGpuFull = parts.length > 1 ? parts[1] : (parts[0] || rawRenderer || 'Standard GPU');
      if (/adreno/i.test(rawRenderer)) detectedGpuFamily = 'Adreno';
      else if (/mali/i.test(rawRenderer)) detectedGpuFamily = 'Mali';
      else if (/powervr/i.test(rawRenderer)) detectedGpuFamily = 'PowerVR';
      else if (/tegra|nvidia/i.test(rawRenderer)) detectedGpuFamily = 'Tegra';
      else detectedGpuFamily = 'Universal';
    }
  } catch (e) {
    detectedGpuFull = 'WebGL Restricted';
    detectedGpuFamily = 'Universal';
  }

  const ramText = ('deviceMemory' in navigator && navigator.deviceMemory)
    ? (navigator.deviceMemory >= 8 ? '8 GB+ RAM' : `${navigator.deviceMemory} GB RAM`)
    : 'Protected by Browser';

  const elDevice = document.getElementById('hwDevice');
  const elGpu = document.getElementById('hwGpu');
  const elRam = document.getElementById('hwRam');
  const elArch = document.getElementById('hwStorage');
  const elGpuBadge = document.getElementById('detectedGpuBadge');

  if (elDevice) elDevice.textContent = deviceText;
  if (elGpu) elGpu.textContent = detectedGpuFull;
  if (elRam) elRam.textContent = ramText;
  if (elGpuBadge) elGpuBadge.textContent = detectedGpuFamily !== 'Universal' ? `${detectedGpuFamily} GPU Ready` : 'Universal GPU';

  detectSystemBitness(ua).then((archText) => { if (elArch) elArch.textContent = archText; });
}

async function detectSystemBitness(ua) {
  if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
    try {
      const hints = await navigator.userAgentData.getHighEntropyValues(['bitness', 'architecture']);
      if (hints.bitness === '64') return hints.architecture === 'arm' ? '64-bit (arm64-v8a)' : '64-bit (x86_64)';
      if (hints.bitness === '32') return hints.architecture === 'arm' ? '32-bit (armeabi-v7a)' : '32-bit (x86)';
    } catch (e) {}
  }
  const combined = `${ua} ${navigator.platform || ''}`;
  if (/aarch64|arm64|armv8|x86_64|x64|win64|wow64/i.test(combined)) return /arm|aarch/i.test(combined) ? '64-bit (arm64-v8a)' : '64-bit (x86_64)';
  return '32-bit / Standard';
}

function getAllGames() {
  const baseGames = Array.isArray(window.ARENA_GAMES) ? window.ARENA_GAMES : [];
  try {
    const customGames = JSON.parse(localStorage.getItem('arena_custom_games') || '[]');
    return Array.isArray(customGames) ? [...customGames, ...baseGames] : baseGames;
  } catch (e) {
    return baseGames;
  }
}

let heroCurrentIndex = 0;
let heroInterval = null;

function initHeroCarousel() {
  const track = document.getElementById('heroTrack');
  const dotsContainer = document.getElementById('heroDots');
  if (!track || !dotsContainer) return;
  const allGames = getAllGames();
  let featured = allGames.filter((g) => g.featured);
  if (featured.length < 6) featured = [...featured, ...allGames.filter((g) => !g.featured)].slice(0, 6);
  else featured = featured.slice(0, 6);
  if (!featured.length) return;

  track.innerHTML = featured.map((game) => `
    <a href="download.html?id=${encodeURIComponent(game.id)}" class="hero-slide">
      <img src="${game.banner || game.icon}" alt="${game.title}" class="hero-slide-bg" loading="lazy" />
      <div class="hero-slide-content">
        <div class="hero-slide-info">
          <span class="hero-tag">${game.category} • FEATURED</span>
          <h2 class="hero-title">${game.title}</h2>
          <p class="hero-desc">${game.description}</p>
        </div>
        <span class="hero-get-btn">Get</span>
      </div>
    </a>
  `).join('');

  dotsContainer.innerHTML = featured.map((_, i) => `<button class="hero-dot ${i === 0 ? 'active' : ''}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`).join('');
  dotsContainer.querySelectorAll('.hero-dot').forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      goToHeroSlide(Number(dot.dataset.slide), featured.length);
      restartHeroTimer(featured.length);
    });
  });
  restartHeroTimer(featured.length);
}

function goToHeroSlide(index, total) {
  const track = document.getElementById('heroTrack');
  const dots = document.querySelectorAll('.hero-dot');
  if (!track) return;
  heroCurrentIndex = (index + total) % total;
  track.style.transform = `translateX(-${heroCurrentIndex * 100}%)`;
  dots.forEach((dot, idx) => dot.classList.toggle('active', idx === heroCurrentIndex));
}

function restartHeroTimer(total) {
  if (heroInterval) clearInterval(heroInterval);
  if (total > 1) heroInterval = setInterval(() => goToHeroSlide(heroCurrentIndex + 1, total), 4000);
}

function createGameCardHTML(game) {
  return `
    <a href="download.html?id=${encodeURIComponent(game.id)}" class="game-card">
      <div class="game-icon-wrap">
        <img src="${game.icon}" alt="${game.title}" loading="lazy" />
        <span class="platform-mini-tag">${game.category}</span>
      </div>
      <div class="game-card-title">${game.title}</div>
      <div class="game-card-meta"><span>★ ${game.rating || '4.8'}</span><span>•</span><span>${game.size}</span></div>
      <span class="card-get-btn">Get</span>
    </a>
  `;
}

function renderAllPlatformSections() {
  const categories = ['Ports', 'Android', 'Winlator', 'PS2', 'PSP', 'Wii', 'GameCube', 'Others'];
  const allGames = getAllGames();
  categories.forEach((cat) => {
    const rowEl = document.getElementById(`row-${cat}`);
    const sectionEl = document.querySelector(`[data-section="${cat}"]`);
    if (!rowEl || !sectionEl) return;
    const matching = allGames.filter((g) => g.category.toLowerCase() === cat.toLowerCase());
    sectionEl.classList.toggle('hidden', matching.length === 0);
    if (matching.length) rowEl.innerHTML = matching.map(createGameCardHTML).join('');
  });
}

function initCategoryTabs() {
  document.querySelectorAll('.tab-btn').forEach((btn) => btn.addEventListener('click', () => selectCategoryTab(btn.dataset.category)));
}

window.selectCategoryTab = function (categoryName) {
  document.querySelectorAll('.tab-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.category === categoryName));
  const homeView = document.getElementById('homeDefaultView');
  const filteredSection = document.getElementById('categoryFilteredSection');
  const filteredTitle = document.getElementById('selectedCategoryTitle');
  const filteredGrid = document.getElementById('categoryFilteredGrid');
  const searchSection = document.getElementById('searchResultsSection');
  if (searchSection) searchSection.classList.add('hidden');
  if (categoryName === 'all') {
    if (homeView) homeView.classList.remove('hidden');
    if (filteredSection) filteredSection.classList.add('hidden');
    return;
  }
  const matching = getAllGames().filter((g) => g.category.toLowerCase() === categoryName.toLowerCase());
  if (homeView) homeView.classList.add('hidden');
  if (filteredSection) filteredSection.classList.remove('hidden');
  if (filteredTitle) filteredTitle.textContent = categoryName;
  if (filteredGrid) filteredGrid.innerHTML = matching.length ? matching.map(createGameCardHTML).join('') : '<p class="section-subtitle">No games added in this category yet.</p>';
};

function initSearchBar() {
  const input = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearSearchBtn');
  const searchSection = document.getElementById('searchResultsSection');
  const searchGrid = document.getElementById('searchResultsGrid');
  const searchCount = document.getElementById('searchCountText');
  const homeView = document.getElementById('homeDefaultView');
  const filteredSection = document.getElementById('categoryFilteredSection');
  if (!input) return;

  input.addEventListener('input', () => {
    const query = input.value.trim().toLowerCase();
    if (clearBtn) clearBtn.classList.toggle('hidden', query.length === 0);
    if (!query) {
      if (searchSection) searchSection.classList.add('hidden');
      if (homeView) homeView.classList.remove('hidden');
      return;
    }
    if (homeView) homeView.classList.add('hidden');
    if (filteredSection) filteredSection.classList.add('hidden');
    if (searchSection) searchSection.classList.remove('hidden');
    const results = getAllGames().filter((g) => g.title.toLowerCase().includes(query) || g.category.toLowerCase().includes(query) || (g.description && g.description.toLowerCase().includes(query)));
    if (searchCount) searchCount.textContent = `${results.length} game${results.length === 1 ? '' : 's'} found`;
    if (searchGrid) searchGrid.innerHTML = results.map(createGameCardHTML).join('');
  });
}

function initDownloadPage() {
  const params = new URLSearchParams(window.location.search);
  const gameId = params.get('id');
  const allGames = getAllGames();
  const game = allGames.find((g) => String(g.id) === String(gameId)) || allGames[0];
  if (!game) return;
  document.title = `${game.title} - Download on Arena Store`;
  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  const icon = document.getElementById('dlGameIcon');
  if (icon) icon.src = game.icon;
  setText('dlGameTitle', game.title);
  setText('dlGameCategory', `${game.category} • Official Build`);
  setText('dlGameSubtitle', 'Verified Safe • Multi-File Direct Links');
  setText('dlGameRating', `${game.rating || '4.8'} ★`);
  setText('dlGameSize', game.size);
  setText('dlGameGpuReq', (game.gpuPackages || game.gpuLinks) ? 'Adreno / Mali / PVR / Tegra' : 'All GPUs (Universal)');
  setText('dlGameAbout', game.description);

  const shotsEl = document.getElementById('dlScreenshotsRow');
  if (shotsEl) {
    const shots = Array.isArray(game.screenshots) && game.screenshots.length ? game.screenshots : [game.banner || game.icon];
    shotsEl.innerHTML = shots.map((src) => `<img src="${src}" alt="${game.title} screenshot" class="screenshot-img" loading="lazy" />`).join('');
  }

  const dlBtn = document.getElementById('startDownloadBtn');
  if (dlBtn) {
    let started = false;
    dlBtn.addEventListener('click', () => {
      if (started) return;
      started = true;
      let left = 5;
      dlBtn.disabled = true;
      dlBtn.textContent = `Preparing download (${left}s)...`;
      const timer = setInterval(() => {
        left -= 1;
        if (left > 0) dlBtn.textContent = `Preparing download (${left}s)...`;
        else { clearInterval(timer); location.href = 'verification.html?id=' + encodeURIComponent(game.id); }
      }, 1000);
    });
  }

  const row = document.getElementById('recommendedRow');
  if (row) {
    const pool = allGames.filter((g) => String(g.id) !== String(game.id));
    row.innerHTML = pool.slice(0, 7).map(createGameCardHTML).join('');
  }
}
