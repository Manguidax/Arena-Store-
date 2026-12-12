/* =========================================================
   ARENA STORE - COMPLETE APPLICATION LOGIC (PART 1 OF 5)
   Initialization, Theme Toggle & Real Device/GPU Detector
   ========================================================= */

let detectedGpuFamily = 'Unknown';
let detectedGpuFull = 'Standard GPU';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  detectDeviceHardware();
  initLanguageSystem();

  // Initialize Home Page if on index.html
  if (document.getElementById('heroTrack')) {
    initHeroCarousel();
    renderAllPlatformSections();
    initCategoryTabs();
    initSearchBar();
  }

  // Initialize Download Page if on download.html
  if (document.getElementById('downloadPageRoot')) {
    initDownloadPage();
  }
});

/* ---------------------------------------------------------
   1. THEME TOGGLE (LIGHT DEFAULT / DARK MODE)
   --------------------------------------------------------- */
function initTheme() {
  const savedTheme = localStorage.getItem('arena_theme') || 'light';
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    document.body.classList.remove('light-theme');
  }

  const toggleBtn = document.getElementById('themeToggleBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const isDark = document.body.classList.toggle('dark-theme');
      document.body.classList.toggle('light-theme', !isDark);
      localStorage.setItem('arena_theme', isDark ? 'dark' : 'light');
    });
  }
}

/* ---------------------------------------------------------
   2. REAL DEVICE HARDWARE, GPU & RESOLUTION DETECTOR
   --------------------------------------------------------- */
function detectDeviceHardware() {
  const ua = navigator.userAgent;
  let deviceText = 'Android Device';

  const androidMatch = ua.match(/Android\s([0-9.]+)/i);
  const modelMatch = ua.match(/;\s([^;)]+)\sBuild\//i);

  if (androidMatch) {
    const modelName = modelMatch ? modelMatch[1].trim() : 'Mobile';
    deviceText = `Android ${androidMatch[1]} (${modelName})`;
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    deviceText = 'iOS / iPadOS';
  } else if (/Windows/i.test(ua)) {
    deviceText = 'Windows PC';
  } else if (/Linux/i.test(ua)) {
    deviceText = 'Linux System';
  }

  // Detect Exact GPU via WebGL Renderer
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const rawRenderer = debugInfo
        ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER);

      let cleanGpu = rawRenderer
        .replace(/ANGLE\s*\(/i, '')
        .replace(/OpenGL\s*ES.*/i, '')
        .replace(/Direct3D.*/i, '')
        .replace(/\(TM\)|\(R\)/gi, '')
        .replace(/\)/g, '')
        .trim();

      const parts = cleanGpu.split(',').map((p) => p.trim()).filter(Boolean);
      detectedGpuFull = parts.length > 1 ? parts[1] : (parts[0] || rawRenderer);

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

  // Detect System RAM
  let ramText = 'Protected by Browser';
  if ('deviceMemory' in navigator && navigator.deviceMemory) {
    ramText = navigator.deviceMemory >= 8
      ? '8 GB+ RAM'
      : `${navigator.deviceMemory} GB RAM`;
  }

  const elDevice = document.getElementById('hwDevice');
  const elGpu = document.getElementById('hwGpu');
  const elRam = document.getElementById('hwRam');
  const elArch = document.getElementById('hwStorage');
  const elGpuBadge = document.getElementById('detectedGpuBadge');

  if (elDevice) elDevice.textContent = deviceText;
  if (elGpu) elGpu.textContent = detectedGpuFull;
  if (elRam) elRam.textContent = ramText;
  if (elGpuBadge) {
    elGpuBadge.textContent = detectedGpuFamily !== 'Universal'
      ? `${detectedGpuFamily} GPU Ready`
      : 'Universal GPU';
  }

  // Detect Real System Bitness (64-bit vs 32-bit)
  detectSystemBitness(ua).then((archText) => {
    if (elArch) elArch.textContent = archText;
  });
}

async function detectSystemBitness(ua) {
  if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
    try {
      const hints = await navigator.userAgentData.getHighEntropyValues(['bitness', 'architecture']);
      if (hints.bitness === '64') {
        return hints.architecture === 'arm' ? '64-bit (arm64-v8a)' : '64-bit (x86_64)';
      }
      if (hints.bitness === '32') {
        return hints.architecture === 'arm' ? '32-bit (armeabi-v7a)' : '32-bit (x86)';
      }
    } catch (e) {
      // Fallback below
    }
  }

  const platform = (navigator.platform || '').toLowerCase();
  const combined = `${ua} ${platform}`;

  if (/aarch64|arm64|armv8|x86_64|x64|win64|wow64/i.test(combined)) {
    return /arm|aarch/i.test(combined) ? '64-bit (arm64-v8a)' : '64-bit (x86_64)';
  }
  if (/armv7|armhf|armeabi|i686|i386|win32/i.test(combined)) {
    return /arm/i.test(combined) ? '32-bit (armeabi-v7a)' : '32-bit (x86)';
  }

  const androidVer = ua.match(/Android\s([0-9]+)/i);
  if (androidVer && parseInt(androidVer[1], 10) >= 10) {
    return '64-bit (arm64-v8a)';
  }

  return '32-bit / Standard';
}

/* =========================================================
   ARENA STORE - COMPLETE APPLICATION LOGIC (PART 2 OF 5)
   2-Second Auto Language Popup, Google Translate & Data Loader
   ========================================================= */

function initLanguageSystem() {
  const modal = document.getElementById('languageModal');
  const openBtn = document.getElementById('openLangModalBtn');
  const closeBtn = document.getElementById('closeLangModalBtn');
  const langLabel = document.getElementById('currentLangLabel');

  const savedLang = sessionStorage.getItem('arena_lang');
  if (savedLang && langLabel) {
    langLabel.textContent = savedLang.toUpperCase();
  }

  // Auto-open popup after 2 seconds if not yet prompted in this session
  if (modal && !sessionStorage.getItem('arena_lang_prompted')) {
    setTimeout(() => {
      modal.classList.remove('hidden');
      sessionStorage.setItem('arena_lang_prompted', 'true');
    }, 2000);
  }

  if (openBtn && modal) {
    openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
  }
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
  }

  document.querySelectorAll('.lang-option-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const langCode = btn.getAttribute('data-lang');
      sessionStorage.setItem('arena_lang', langCode);
      if (langLabel) langLabel.textContent = langCode.toUpperCase();
      if (modal) modal.classList.add('hidden');
      triggerGoogleTranslate(langCode);
    });
  });
}

function triggerGoogleTranslate(langCode) {
  const selectField = document.querySelector('select.goog-te-combo');
  if (selectField) {
    selectField.value = langCode;
    selectField.dispatchEvent(new Event('change'));
  } else {
    document.cookie = `googtrans=/en/${langCode}; path=/`;
    if (langCode !== 'en') {
      location.reload();
    }
  }
}

function getAllGames() {
  const baseGames = Array.isArray(window.ARENA_GAMES) ? window.ARENA_GAMES : [];
  try {
    const customRaw = localStorage.getItem('arena_custom_games');
    const customGames = customRaw ? JSON.parse(customRaw) : [];
    return [...customGames, ...baseGames];
  } catch (e) {
    return baseGames;
  }
}

/* =========================================================
   ARENA STORE - COMPLETE APPLICATION LOGIC (PART 3 OF 5)
   6-Game Hero Carousel (4s), Platform Sections, Tabs & Search
   ========================================================= */

let heroCurrentIndex = 0;
let heroInterval = null;

function initHeroCarousel() {
  const track = document.getElementById('heroTrack');
  const dotsContainer = document.getElementById('heroDots');
  if (!track || !dotsContainer) return;

  const allGames = getAllGames();
  let featured = allGames.filter((g) => g.featured);
  if (featured.length < 6) {
    const others = allGames.filter((g) => !g.featured);
    featured = [...featured, ...others].slice(0, 6);
  } else {
    featured = featured.slice(0, 6);
  }

  if (featured.length === 0) return;

  track.innerHTML = featured
    .map(
      (game, index) => `
      <a href="download.html?id=${encodeURIComponent(game.id)}" class="hero-slide ${index === 0 ? 'active-slide' : ''}">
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
    `
    )
    .join('');

  dotsContainer.innerHTML = featured
    .map(
      (_, index) =>
        `<button class="hero-dot ${index === 0 ? 'active' : ''}" data-slide="${index}" aria-label="Slide ${index + 1}"></button>`
    )
    .join('');

  dotsContainer.querySelectorAll('.hero-dot').forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      const targetIdx = Number(dot.getAttribute('data-slide'));
      goToHeroSlide(targetIdx, featured.length);
      restartHeroTimer(featured.length);
    });
  });

  restartHeroTimer(featured.length);
}

function goToHeroSlide(index, total) {
  const track = document.getElementById('heroTrack');
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');
  if (!track || slides.length === 0) return;

  heroCurrentIndex = (index + total) % total;
  track.style.transform = `translateX(-${heroCurrentIndex * 100}%)`;

  slides.forEach((slide, idx) => {
    slide.classList.remove('active-slide');
    if (idx === heroCurrentIndex) {
      void slide.offsetWidth;
      slide.classList.add('active-slide');
    }
  });

  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === heroCurrentIndex);
  });
}

function restartHeroTimer(total) {
  if (heroInterval) clearInterval(heroInterval);
  if (total <= 1) return;
  heroInterval = setInterval(() => {
    goToHeroSlide(heroCurrentIndex + 1, total);
  }, 4000);
}

function createGameCardHTML(game) {
  return `
    <a href="download.html?id=${encodeURIComponent(game.id)}" class="game-card">
      <div class="game-icon-wrap">
        <img src="${game.icon}" alt="${game.title}" loading="lazy" />
        <span class="platform-mini-tag">${game.category}</span>
      </div>
      <div class="game-card-title">${game.title}</div>
      <div class="game-card-meta">
        <span>★ ${game.rating || '4.8'}</span>
        <span>•</span>
        <span>${game.size}</span>
      </div>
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
    if (matching.length === 0) {
      sectionEl.classList.add('hidden');
    } else {
      sectionEl.classList.remove('hidden');
      rowEl.innerHTML = matching.map(createGameCardHTML).join('');
    }
  });
}

function initCategoryTabs() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectCategoryTab(btn.getAttribute('data-category'));
    });
  });
}

window.selectCategoryTab = function (categoryName) {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-category') === categoryName);
  });

  const homeView = document.getElementById('homeDefaultView');
  const filteredSection = document.getElementById('categoryFilteredSection');
  const filteredTitle = document.getElementById('selectedCategoryTitle');
  const filteredGrid = document.getElementById('categoryFilteredGrid');
  const searchSection = document.getElementById('searchResultsSection');

  if (searchSection) searchSection.classList.add('hidden');

  if (categoryName === 'all') {
    if (homeView) homeView.classList.remove('hidden');
    if (filteredSection) filteredSection.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const matching = getAllGames().filter((g) => g.category.toLowerCase() === categoryName.toLowerCase());

  if (homeView) homeView.classList.add('hidden');
  if (filteredSection) filteredSection.classList.remove('hidden');
  if (filteredTitle) filteredTitle.textContent = categoryName;
  if (filteredGrid) {
    filteredGrid.innerHTML = matching.length
      ? matching.map(createGameCardHTML).join('')
      : '<p class="section-subtitle">No games added in this category yet.</p>';
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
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
    clearBtn.classList.toggle('hidden', query.length === 0);

    if (query.length === 0) {
      searchSection.classList.add('hidden');
      homeView.classList.remove('hidden');
      return;
    }

    homeView.classList.add('hidden');
    if (filteredSection) filteredSection.classList.add('hidden');
    searchSection.classList.remove('hidden');

    const results = getAllGames().filter(
      (g) =>
        g.title.toLowerCase().includes(query) ||
        g.category.toLowerCase().includes(query) ||
        (g.description && g.description.toLowerCase().includes(query))
    );

    searchCount.textContent = `${results.length} game${results.length === 1 ? '' : 's'} found`;
    searchGrid.innerHTML = results.map(createGameCardHTML).join('');
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      clearBtn.classList.add('hidden');
      searchSection.classList.add('hidden');
      homeView.classList.remove('hidden');
    });
  }
}

/* =========================================================
   ARENA STORE - COMPLETE APPLICATION LOGIC (PART 4 OF 5)
   Download Page Initialization, 1-Link Shortener & 5s Timer
   ========================================================= */

function initDownloadPage() {
  const params = new URLSearchParams(window.location.search);
  const gameId = params.get('id');
  const isUnlocked = params.get('unlocked') === '1';
  const allGames = getAllGames();
  const game = allGames.find((g) => String(g.id) === String(gameId)) || allGames[0];

  if (!game) return;

  document.title = `${game.title} - Download on Arena Store`;

  const elIcon = document.getElementById('dlGameIcon');
  const elTitle = document.getElementById('dlGameTitle');
  const elCat = document.getElementById('dlGameCategory');
  const elSub = document.getElementById('dlGameSubtitle');
  const elRating = document.getElementById('dlGameRating');
  const elSize = document.getElementById('dlGameSize');
  const elGpuReq = document.getElementById('dlGameGpuReq');
  const elAbout = document.getElementById('dlGameAbout');
  const elScreenshots = document.getElementById('dlScreenshotsRow');

  if (elIcon) elIcon.src = game.icon;
  if (elTitle) elTitle.textContent = game.title;
  if (elCat) elCat.textContent = `${game.category} • Official Build`;
  if (elSub) elSub.textContent = 'Verified Safe • Multi-File Direct Links';
  if (elRating) elRating.textContent = `${game.rating || '4.8'} ★`;
  if (elSize) elSize.textContent = game.size;
  if (elGpuReq) {
    elGpuReq.textContent = (game.gpuPackages || game.gpuLinks)
      ? 'Adreno / Mali / PVR / Tegra'
      : 'All GPUs (Universal)';
  }
  if (elAbout) elAbout.textContent = game.description;

  if (elScreenshots) {
    const shots = Array.isArray(game.screenshots) && game.screenshots.length > 0
      ? game.screenshots
      : [game.banner || game.icon];
    elScreenshots.innerHTML = shots
      .map((src) => `<img src="${src}" alt="${game.title} screenshot" class="screenshot-img" loading="lazy" />`)
      .join('');
  }

  setupDownloadCountdown(game, isUnlocked);
  renderRandomRecommended(allGames, game.id);
}

function setupDownloadCountdown(game, isUnlocked) {
  const dlBtn = document.getElementById('startDownloadBtn');
  const packagesPanel = document.getElementById('downloadPackagesPanel');
  const packageList = document.getElementById('packageList');
  const panelGpuLabel = document.getElementById('panelDetectedGpu');

  if (!dlBtn || !packagesPanel || !packageList) return;

  let countdownStarted = false;

  const startTimer = () => {
    if (countdownStarted) return;
    countdownStarted = true;

    let secondsLeft = 5;
    dlBtn.classList.add('counting');
    dlBtn.disabled = true;
    dlBtn.textContent = `Preparing download (${secondsLeft}s)...`;

    const timer = setInterval(() => {
      secondsLeft -= 1;
      if (secondsLeft > 0) {
        dlBtn.textContent = `Preparing download (${secondsLeft}s)...`;
      } else {
        clearInterval(timer);
        dlBtn.classList.remove('counting');
        dlBtn.textContent = 'Download Links Unlocked';
        revealSmartPackages(game, packagesPanel, packageList, panelGpuLabel);
      }
    }, 1000);
  };

  // Se o usuário acabou de voltar do encurtador (?unlocked=1), inicia os 5s automaticamente
  if (isUnlocked) {
    // Limpa o ?unlocked=1 da barra de endereço para evitar compartilhar link já desbloqueado
    const cleanUrl = `${window.location.pathname}?id=${encodeURIComponent(game.id)}`;
    window.history.replaceState({}, document.title, cleanUrl);
    startTimer();
    return;
  }

  // Ao clicar no botão principal de Download
  dlBtn.addEventListener('click', () => {
    if (game.shortlink && game.shortlink.trim() !== '') {
      dlBtn.classList.add('counting');
      dlBtn.disabled = true;
      dlBtn.textContent = 'Opening verification link...';
      window.location.href = game.shortlink.trim();
    } else {
      startTimer();
    }
  });
}

/* =========================================================
   ARENA STORE - COMPLETE APPLICATION LOGIC (PART 5 OF 5)
   Smart GPU Filtering + Blur, Multi-File Packages & 7 Random
   ========================================================= */

function buildLinkCard(title, url, cardClass, badgeText, badgeClass = '') {
  return `
    <a href="${url}" target="_blank" rel="noreferrer noopener" referrerpolicy="no-referrer" class="package-download-link ${cardClass}">
      <div class="pkg-info">
        <span class="pkg-title">${title}</span>
        <span class="pkg-badge ${badgeClass}">${badgeText}</span>
      </div>
      <span class="pkg-action-icon">Download &#8595;</span>
    </a>
  `;
}

function revealSmartPackages(game, panel, listEl, gpuLabelEl) {
  panel.classList.remove('hidden');

  if (gpuLabelEl) {
    gpuLabelEl.textContent = detectedGpuFamily !== 'Universal'
      ? `Your GPU: ${detectedGpuFamily}`
      : `GPU: ${detectedGpuFull}`;
  }

  const itemsHTML = [];
  const gpuKeys = ['Adreno', 'Mali', 'PowerVR', 'Tegra'];
  const fileTypes = [
    { key: 'apk', label: 'APK Installer' },
    { key: 'obb', label: 'OBB Cache' },
    { key: 'data', label: 'DATA Files' }
  ];

  // 1. MULTI-FILE GPU PACKAGES (APK + OBB + DATA per GPU)
  if (game.gpuPackages && typeof game.gpuPackages === 'object') {
    const hasKnownGpu = gpuKeys.some((k) => k.toLowerCase() === detectedGpuFamily.toLowerCase());

    gpuKeys.forEach((gpuName) => {
      const pkg = game.gpuPackages[gpuName];
      if (!pkg) return;

      const isUserGpu = detectedGpuFamily.toLowerCase() === gpuName.toLowerCase();
      const cardClass = isUserGpu ? 'recommended-pkg' : (hasKnownGpu ? 'blurred-gpu-pkg' : '');
      const badgeClass = isUserGpu ? '' : 'muted-badge';

      fileTypes.forEach((ft) => {
        if (pkg[ft.key]) {
          const badgeText = isUserGpu
            ? `Recommended (${gpuName}) • ${ft.label}`
            : `Other GPU (${gpuName}) • ${ft.label}`;
          itemsHTML.push(buildLinkCard(`${game.title} [${gpuName} - ${ft.label}]`, pkg[ft.key], cardClass, badgeText, badgeClass));
        }
      });
    });
  }
  // Legacy single-link per GPU compatibility
  else if (game.gpuLinks && typeof game.gpuLinks === 'object') {
    const hasKnownGpu = gpuKeys.some((k) => k.toLowerCase() === detectedGpuFamily.toLowerCase());
    gpuKeys.forEach((gpuName) => {
      const url = game.gpuLinks[gpuName];
      if (!url) return;
      const isUserGpu = detectedGpuFamily.toLowerCase() === gpuName.toLowerCase();
      const cardClass = isUserGpu ? 'recommended-pkg' : (hasKnownGpu ? 'blurred-gpu-pkg' : '');
      const badgeClass = isUserGpu ? '' : 'muted-badge';
      const badgeText = isUserGpu ? `Recommended for your ${gpuName} GPU` : `Other GPU (${gpuName})`;
      itemsHTML.push(buildLinkCard(`${game.title} — ${gpuName}`, url, cardClass, badgeText, badgeClass));
    });
  }

  // 2. UNIVERSAL MULTI-FILE PACKAGES (APK + OBB + DATA without GPU split)
  if (game.universalPackages && typeof game.universalPackages === 'object') {
    fileTypes.forEach((ft) => {
      if (game.universalPackages[ft.key]) {
        itemsHTML.push(
          buildLinkCard(
            `${game.title} — ${ft.label}`,
            game.universalPackages[ft.key],
            'recommended-pkg',
            `Compatible • ${ft.label}`
          )
        );
      }
    });
  } else if (game.downloadUrl) {
    itemsHTML.push(
      buildLinkCard(
        `${game.title} (Direct Package)`,
        game.downloadUrl,
        'recommended-pkg',
        `Compatible • ${game.size}`
      )
    );
  }

  // 3. EXTRA FILES: SUBTITLES, MODS, SAVE DATA (Always Unblurred)
  if (Array.isArray(game.extras)) {
    game.extras.forEach((extra) => {
      if (extra && extra.url) {
        itemsHTML.push(
          buildLinkCard(
            extra.label || 'Additional Data / Subtitles',
            extra.url,
            'subtitle-pkg',
            'Add-on / Subtitles • Always Active',
            'sub-badge'
          )
        );
      }
    });
  }

  // Legacy single subtitle compatibility
  if (game.subtitleUrl) {
    itemsHTML.push(
      buildLinkCard(
        game.subtitleLabel || 'Subtitles / Language Pack',
        game.subtitleUrl,
        'subtitle-pkg',
        'Recommended Add-on • Unblurred',
        'sub-badge'
      )
    );
  }

  listEl.innerHTML = itemsHTML.join('');
}

function renderRandomRecommended(allGames, currentId) {
  const row = document.getElementById('recommendedRow');
  if (!row) return;

  const pool = allGames.filter((g) => String(g.id) !== String(currentId));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  row.innerHTML = pool.slice(0, 7).map(createGameCardHTML).join('');
}
