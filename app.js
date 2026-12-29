(() => {
  'use strict';

  const STORAGE_KEY = 'cheapfirst_saved_v1';
  const STORE_COLORS = {
    Flipkart: '#2874F0',
    Myntra: '#FF3F6C',
    Ajio: '#D4AF37'
  };

  const SORT_MODES = [
    { id: 'price_asc', label: 'Lowest price' },
    { id: 'days_asc', label: 'Fastest delivery' },
    { id: 'price_desc', label: 'Highest price' },
    { id: 'title_asc', label: 'A–Z' }
  ];

  const PRICE_BUCKETS = [
    { id: 'under_500', label: 'Under ₹500', test: p => p < 500 },
    { id: '500_1500', label: '₹500–₹1,500', test: p => p >= 500 && p < 1500 },
    { id: 'over_1500', label: '₹1,500+', test: p => p >= 1500 }
  ];

  const CAT_LABELS = {
    all: 'All',
    electronics: 'Electronics',
    fashion: 'Fashion',
    home: 'Home'
  };

  const state = {
    products: [],
    filtered: [],
    tab: 'home',
    cat: 'all',
    store: null,
    priceBucket: null,
    fastOnly: false,
    query: '',
    sortIndex: 0,
    saved: new Set(),
    checkedDate: '',
    checkedLabel: '',
    checkedISO: '',
    activeDetailIndex: -1,
    loading: true
  };

  const els = {
    canvas: document.getElementById('rippleCanvas'),
    brandBtn: document.getElementById('brandBtn'),
    searchInput: document.getElementById('searchInput'),
    searchClear: document.getElementById('searchClear'),
    sortBtn: document.getElementById('sortBtn'),
    sortPill: document.getElementById('sortPill'),
    sortLabel: document.getElementById('sortLabel'),
    catRail: document.getElementById('catRail'),
    filterRail: document.getElementById('filterRail'),
    errorBanner: document.getElementById('errorBanner'),
    errorText: document.getElementById('errorText'),
    retryBtn: document.getElementById('retryBtn'),
    heroSection: document.getElementById('heroSection'),
    tickerWrap: document.getElementById('tickerWrap'),
    tickerTrack: document.getElementById('tickerTrack'),
    categoryHub: document.getElementById('categoryHub'),
    resultCount: document.getElementById('resultCount'),
    productGrid: document.getElementById('productGrid'),
    emptyState: document.getElementById('emptyState'),
    emptyTitle: document.getElementById('emptyTitle'),
    emptyDesc: document.getElementById('emptyDesc'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    dock: document.getElementById('dock'),
    dockPill: document.getElementById('dockPill'),
    savedBadge: document.getElementById('savedBadge'),
    sheetBackdrop: document.getElementById('sheetBackdrop'),
    detailSheet: document.getElementById('detailSheet'),
    sheetDragZone: document.getElementById('sheetDragZone'),
    sheetIndex: document.getElementById('sheetIndex'),
    sheetCloseBtn: document.getElementById('sheetCloseBtn'),
    sheetBody: document.getElementById('sheetBody')
  };

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  const inrFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  });

  function formatINR(amount) {
    return inrFormatter.format(amount);
  }

  function formatDays(days) {
    if (days === null || days === undefined || Number.isNaN(Number(days))) {
      return 'Check store';
    }
    const n = Number(days);
    return n === 1 ? '1 day delivery' : `${n} days delivery`;
  }

  function entryPrice(item) {
    return item.price * (item.moq || 1);
  }

  function formatDaysShort(days) {
    if (days === null || days === undefined || Number.isNaN(Number(days))) {
      return 'Varies';
    }
    return `${Number(days)}d delivery`;
  }

  function productKey(item) {
    return `${item.store}|${item.url}|${item.title}`;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          state.saved = new Set(parsed);
        }
      }
    } catch (_) {
      state.saved = new Set();
    }
  }

  function persistSaved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.saved]));
    } catch (_) {}
  }

  /* =========================================================
     Water Ripple Canvas Engine
     - Fixed full-screen canvas, dpr capped at 2
     - 3 staggered concentric rings per pointerdown
     - Cubic ease-out expansion, fading alpha
     - rAF stopped when no rings remain
  ========================================================= */
  const rippleCtx = els.canvas.getContext('2d');
  const rings = [];
  let rippleRaf = 0;

  function resizeRippleCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    els.canvas.width = Math.floor(w * dpr);
    els.canvas.height = Math.floor(h * dpr);
    rippleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnRipple(x, y) {
    if (prefersReducedMotion()) return;
    const now = performance.now();
    const specs = [
      { delay: 0, duration: 680, maxR: 72, color: '0, 245, 160', lineWidth: 1.8 },
      { delay: 95, duration: 820, maxR: 112, color: '0, 217, 245', lineWidth: 1.4 },
      { delay: 190, duration: 960, maxR: 152, color: '161, 196, 253', lineWidth: 1.1 }
    ];
    for (const s of specs) {
      rings.push({
        x,
        y,
        start: now + s.delay,
        duration: s.duration,
        maxR: s.maxR,
        color: s.color,
        lineWidth: s.lineWidth
      });
    }
    if (!rippleRaf) {
      rippleRaf = requestAnimationFrame(renderRipples);
    }
  }

  function renderRipples(now) {
    rippleCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      const elapsed = now - r.start;
      if (elapsed < 0) continue;
      const t = elapsed / r.duration;
      if (t >= 1) {
        rings.splice(i, 1);
        continue;
      }
      const easeOutCubic = 1 - Math.pow(1 - t, 3);
      const radius = 6 + easeOutCubic * r.maxR;
      const alpha = (1 - t) * (1 - t) * 0.42;

      rippleCtx.beginPath();
      rippleCtx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      rippleCtx.strokeStyle = `rgba(${r.color}, ${alpha.toFixed(3)})`;
      rippleCtx.lineWidth = r.lineWidth;
      rippleCtx.stroke();
    }

    if (rings.length > 0) {
      rippleRaf = requestAnimationFrame(renderRipples);
    } else {
      rippleRaf = 0;
    }
  }

  resizeRippleCanvas();
  window.addEventListener('resize', resizeRippleCanvas, { passive: true });
  window.addEventListener('pointerdown', e => {
    if (e.isPrimary) {
      spawnRipple(e.clientX, e.clientY);
    }
  }, { passive: true });

  /* =========================================================
     Data Fetch (strictly from sibling products.json)
  ========================================================= */
  function renderSkeletons() {
    let html = '';
    for (let i = 0; i < 6; i++) {
      html += `
        <div class="skeleton-card" aria-hidden="true">
          <div class="skel-box skel-media"></div>
          <div class="skel-lines">
            <div class="skel-box skel-line" style="width:92%"></div>
            <div class="skel-box skel-line" style="width:64%"></div>
            <div class="skel-box skel-line" style="width:48%;height:18px;margin-top:4px"></div>
          </div>
        </div>`;
    }
    els.productGrid.innerHTML = html;
  }

  async function fetchProducts() {
    state.loading = true;
    els.errorBanner.classList.remove('visible');
    renderSkeletons();

    try {
      const res = await fetch('./products.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Prices were collected on 12 Dec 2026. The file's Last-Modified is only the deploy time,
      // so it must not be shown as the date the prices were checked.
      state.checkedDate = '12 Dec 2026';
      state.checkedISO = '2026-12-12';

      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Invalid products.json format');

      state.products = data
        .filter(item => item && typeof item.title === 'string' && typeof item.price === 'number')
        .map((item, idx) => ({
          id: idx,
          key: productKey(item),
          title: item.title,
          price: item.price,
          img: item.img,
          cat: item.cat,
          days: item.days === null || item.days === undefined ? null : Number(item.days),
          checked: typeof item.checked === 'string' ? item.checked : null,
          url: item.url,
          store: item.store,
          moq: Number(item.moq) >= 2 ? Math.round(Number(item.moq)) : null
        }));

      const _dates = state.products.map(p => p.checked).filter(Boolean).sort();
      if (_dates.length) state.checkedLabel = rangeLabel(_dates[0], _dates[_dates.length - 1]);
      state.loading = false;
      if (els.searchInput) els.searchInput.placeholder = `Search ${state.products.length} Indian store finds...`;
      renderAll();
    } catch (err) {
      state.loading = false;
      state.products = [];
      els.productGrid.innerHTML = '';
      els.heroSection.innerHTML = '';
      els.tickerTrack.innerHTML = '';
      els.errorText.textContent = `Unable to load products.json (${err.message}).`;
      els.errorBanner.classList.add('visible');
      els.resultCount.textContent = '0 products';
    }
  }

  /* =========================================================
     Filtering & Sorting
  ========================================================= */
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function formatChecked(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
  }
  function rangeLabel(minIso, maxIso) {
    if (!minIso || !maxIso) return '';
    if (minIso === maxIso) return formatChecked(minIso);
    const [y1, m1, d1] = minIso.split('-').map(Number);
    const [y2, m2, d2] = maxIso.split('-').map(Number);
    if (y1 === y2 && m1 === m2) return `${d1}-${d2} ${MONTHS[m1 - 1]} ${y1}`;
    if (y1 === y2) return `${d1} ${MONTHS[m1 - 1]} - ${d2} ${MONTHS[m2 - 1]} ${y2}`;
    return `${formatChecked(minIso)} - ${formatChecked(maxIso)}`;
  }

  function isFresh(item) {
    return !item.checked || item.checked >= state.checkedISO;
  }

  const SEARCH_SYN = {
    earbud: ['earbud', 'earbuds', 'bud', 'buds', 'pod', 'pods', 'tws', 'earphone', 'earphones', 'headphone', 'headphones', 'headset'],
    earphone: ['earphone', 'earphones', 'earbud', 'earbuds', 'buds', 'headphone', 'headphones', 'neckband'],
    headphone: ['headphone', 'headphones', 'earbud', 'earbuds', 'buds', 'neckband', 'headset'],
    neckband: ['neckband', 'earphone', 'earphones', 'earbud', 'earbuds'],
    tshirt: ['tshirt', 'tshirts', 'tee', 'tees', 'shirt', 'shirts'],
    tee: ['tee', 'tees', 'tshirt', 'shirt'],
    shoe: ['shoe', 'shoes', 'sneaker', 'sneakers', 'footwear', 'derby', 'derbys'],
    bottle: ['bottle', 'bottles', 'flask', 'sipper', 'tumbler'],
    sipper: ['sipper', 'bottle', 'flask'],
    cable: ['cable', 'cables', 'cord', 'charger', 'charging'],
    speaker: ['speaker', 'speakers', 'soundbar', 'audio'],
    soundbar: ['soundbar', 'speaker', 'speakers', 'audio'],
    earring: ['earring', 'earrings', 'hoop', 'hoops', 'stud', 'studs', 'bali'],
    container: ['container', 'containers', 'storage', 'organizer', 'box'],
    trolley: ['trolley', 'rack', 'organizer', 'stand']
  };

  function searchStem(t) {
    if (t.length > 4 && t.endsWith('es')) return t.slice(0, -2);
    if (t.length > 3 && t.endsWith('s')) return t.slice(0, -1);
    return t;
  }

  function searchVariants(tok) {
    const set = new Set([tok, searchStem(tok)]);
    const base = searchStem(tok);
    for (const k of Object.keys(SEARCH_SYN)) {
      if (k === tok || k === base || SEARCH_SYN[k].includes(tok) || SEARCH_SYN[k].includes(base)) {
        SEARCH_SYN[k].forEach(x => set.add(x));
        set.add(k);
      }
    }
    return [...set].filter(v => v.length > 1);
  }

  function searchWordHit(word, v) {
    if (word === v) return true;
    if (word.startsWith(v)) return true;
    if (v.length >= 4 && word.endsWith(v)) return true;
    return false;
  }

  function computeFiltered() {
    const normSearch = (v) => v.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const qTokens = normSearch(state.query).split(' ').filter(t => t.length > 1);
    const bucketObj = PRICE_BUCKETS.find(b => b.id === state.priceBucket) || null;

    let list = state.products.filter(item => {
      if (state.tab === 'saved' && !state.saved.has(item.key)) return false;
      if (state.cat !== 'all' && item.cat !== state.cat) return false;
      if (state.store && item.store !== state.store) return false;
      if (bucketObj && !bucketObj.test(item.price)) return false;
      if (state.fastOnly && (item.days === null || item.days > 3)) return false;
      if (qTokens.length) {
        const words = normSearch(`${item.title} ${item.store} ${item.cat}`).split(' ').filter(Boolean);
        const ok = qTokens.every(t => {
          const vs = searchVariants(t);
          return words.some(w => vs.some(v => searchWordHit(w, v)));
        });
        if (!ok) return false;
      }
      return true;
    });

    const mode = SORT_MODES[state.sortIndex].id;
    list.sort((a, b) => {
      const fa = isFresh(a) ? 0 : 1;
      const fb = isFresh(b) ? 0 : 1;
      if (fa !== fb) return fa - fb;
      if (mode === 'price_asc') return entryPrice(a) - entryPrice(b) || a.price - b.price || a.title.localeCompare(b.title);
      if (mode === 'price_desc') return b.price - a.price || a.title.localeCompare(b.title);
      if (mode === 'days_asc') {
        const da = a.days === null ? 9999 : a.days;
        const db = b.days === null ? 9999 : b.days;
        return da - db || a.price - b.price;
      }
      return a.title.localeCompare(b.title) || a.price - b.price;
    });

    state.filtered = list;
  }

  function hasActiveFilters() {
    return (
      state.cat !== 'all' ||
      state.store !== null ||
      state.priceBucket !== null ||
      state.fastOnly ||
      state.query.trim().length > 0
    );
  }

  /* =========================================================
     Renderers
  ========================================================= */
  function renderChipRails() {
    const counts = { all: state.products.length, electronics: 0, fashion: 0, home: 0 };
    for (const p of state.products) {
      if (counts[p.cat] !== undefined) counts[p.cat]++;
    }

    els.catRail.innerHTML = ['all', 'electronics', 'fashion', 'home'].map(cat => {
      const pressed = state.cat === cat ? 'true' : 'false';
      return `<button class="chip" type="button" data-cat="${cat}" aria-pressed="${pressed}">
        <span>${CAT_LABELS[cat]}</span>
        <span class="chip-count">${counts[cat]}</span>
      </button>`;
    }).join('');

    const storeChips = ['Flipkart', 'Myntra', 'Ajio'].map(store => {
      const pressed = state.store === store ? 'true' : 'false';
      return `<button class="chip" type="button" data-store="${store}" aria-pressed="${pressed}">
        <span class="chip-dot" style="background:${STORE_COLORS[store]}"></span>
        <span>${store}</span>
      </button>`;
    });

    const priceChips = PRICE_BUCKETS.map(b => {
      const pressed = state.priceBucket === b.id ? 'true' : 'false';
      return `<button class="chip" type="button" data-price="${b.id}" aria-pressed="${pressed}">${b.label}</button>`;
    });

    const fastChip = `<button class="chip" type="button" data-fast="1" aria-pressed="${state.fastOnly ? 'true' : 'false'}">Fast ≤ 3d</button>`;

    els.filterRail.innerHTML = [...storeChips, fastChip, ...priceChips].join('');
  }

  function renderHero() {
    const showHero = (state.tab === 'home' || state.tab === 'categories') && state.products.length > 0 && !state.query.trim();
    if (!showHero) {
      els.heroSection.style.display = 'none';
      els.heroSection.innerHTML = '';
      return;
    }

    const pool = (state.cat === 'all'
      ? state.products
      : state.products.filter(p => p.cat === state.cat)).filter(isFresh);

    if (pool.length === 0) {
      els.heroSection.style.display = 'none';
      return;
    }

    const cheapest = pool.reduce((min, cur) => (entryPrice(cur) < entryPrice(min) ? cur : min), pool[0]);
    const kicker = state.cat === 'all' ? 'Cheapest Right Now' : `Cheapest in ${CAT_LABELS[state.cat]}`;
    const storeColor = STORE_COLORS[cheapest.store] || '#00F5A0';

    els.heroSection.style.display = 'block';
    els.heroSection.innerHTML = `
      <div class="hero-wrap" data-hero-key="${escapeHTML(cheapest.key)}" role="button" tabindex="0" aria-label="View cheapest product: ${escapeHTML(cheapest.title)}">
        <div class="hero-glow" aria-hidden="true"></div>
        <div class="hero-glow-blur" aria-hidden="true"></div>
        <div class="hero-card">
          <div class="hero-img-box">
            <img src="${escapeHTML(cheapest.img)}" alt="${escapeHTML(cheapest.title)}" loading="eager" decoding="async">
          </div>
          <div class="hero-content">
            <span class="hero-kicker">${escapeHTML(kicker)}</span>
            <h1 class="hero-title">${escapeHTML(cheapest.title)}</h1>
            <div class="hero-price">${formatINR(cheapest.price)}</div>
            ${cheapest.moq ? `<div class="hero-moq">min ${cheapest.moq} units · ${formatINR(cheapest.price * cheapest.moq)} for ${cheapest.moq}</div>` : ''}
            <div class="hero-pills">
              <span class="pill"><span class="chip-dot" style="background:${storeColor}"></span>${escapeHTML(cheapest.store)}</span>
              <span class="pill muted">${escapeHTML(formatDaysShort(cheapest.days))}</span>
            </div>
            <div class="hero-actions">
              <a class="buy-btn" href="${escapeHTML(cheapest.url)}" target="_blank" rel="sponsored nofollow noopener">
                <span>Buy on ${escapeHTML(cheapest.store)}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    `;

    const heroImg = els.heroSection.querySelector('img');
    if (heroImg) {
      if (heroImg.complete && heroImg.naturalWidth > 0) {
        heroImg.classList.add('loaded');
      } else {
        heroImg.addEventListener('load', () => heroImg.classList.add('loaded'), { once: true });
      }
    }
  }

  function renderTicker() {
    if (state.products.length === 0) {
      els.tickerWrap.style.display = 'none';
      return;
    }
    els.tickerWrap.style.display = 'block';

    const minPrice = Math.min(...state.products.map(p => entryPrice(p)));
    const validDays = state.products.map(p => p.days).filter(d => d !== null);
    const fastest = validDays.length ? Math.min(...validDays) : null;
    const stores = [...new Set(state.products.map(p => p.store))];

    const facts = [
      `<strong>${state.products.length}</strong> live products indexed`,
      `Lowest price: <strong>${formatINR(minPrice)}</strong>`,
      fastest !== null ? `Fastest delivery: <strong>${fastest} ${fastest === 1 ? 'day' : 'days'}</strong>` : null,
      `Stores: <strong>${stores.join(' · ')}</strong>`,
      `Sorted <strong>cheapest-first</strong> by default`,
      `Checked <strong>${escapeHTML(state.checkedLabel || state.checkedDate)}</strong>`
    ].filter(Boolean);

    const groupHTML = `<div class="ticker-group">${facts.map(f => `<span class="ticker-item"><span class="ticker-sep" aria-hidden="true"></span><span>${f}</span></span>`).join('')}</div>`;
    els.tickerTrack.innerHTML = groupHTML + groupHTML;
  }

  function renderCategoryHub() {
    if (state.tab !== 'categories' || state.products.length === 0) {
      els.categoryHub.classList.remove('visible');
      els.categoryHub.innerHTML = '';
      return;
    }

    const icons = {
      electronics: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
      fashion: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4l4 3 4-3 4 3-2 4h-2v9H8v-9H6L4 7l4-3z"/></svg>',
      home: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>'
    };

    els.categoryHub.classList.add('visible');
    const tiles = ['electronics', 'fashion', 'home'].map(cat => {
      const items = state.products.filter(p => p.cat === cat);
      const min = items.length ? Math.min(...items.map(p => p.price)) : null;
      const active = state.cat === cat ? 'true' : 'false';
      return `<button class="cat-tile" type="button" data-hub-cat="${cat}" aria-pressed="${active}">
        <span class="cat-tile-icon" aria-hidden="true">${icons[cat]}</span>
        <span class="cat-tile-name">${CAT_LABELS[cat]}</span>
        <span class="cat-tile-meta">${items.length} items</span>
        <span class="cat-tile-min">${min !== null ? `From ${formatINR(min)}` : '\u2014'}</span>
      </button>`;
    }).join('');
    const pageLinks = ['electronics', 'fashion', 'home'].map(cat => `
      <a class="cat-tile" href="/cheapfirst/${cat}/" style="text-decoration:none;color:inherit" aria-label="Open the full ${CAT_LABELS[cat]} page, every item cheapest first">
        <span class="cat-tile-icon" aria-hidden="true">${icons[cat]}</span>
        <span class="cat-tile-name">${CAT_LABELS[cat]} page</span>
        <span class="cat-tile-meta">Every item, cheapest first</span>
        <span class="cat-tile-min">Open &rarr;</span>
      </a>`).join('');
    els.categoryHub.innerHTML = tiles + pageLinks;
  }

  function renderGrid() {
    const mode = SORT_MODES[state.sortIndex];
    els.sortLabel.textContent = mode.label;
    els.sortBtn.title = `Sort: ${mode.label}`;
    els.sortBtn.setAttribute('data-active', state.sortIndex !== 0 ? 'true' : 'false');

    const count = state.filtered.length;
    const prefix = state.tab === 'saved' ? 'Saved · ' : state.tab === 'search' ? 'Search · ' : '';
    els.resultCount.textContent = `${prefix}${count} ${count === 1 ? 'product' : 'products'}`;

    if (count === 0) {
      els.productGrid.innerHTML = '';
      els.emptyState.classList.add('visible');
      if (state.tab === 'saved' && state.saved.size === 0) {
        els.emptyTitle.textContent = 'No saved products yet';
        els.emptyDesc.textContent = 'Tap the heart on any product card to bookmark it here.';
        els.clearFiltersBtn.textContent = 'Browse all products';
      } else {
        els.emptyTitle.textContent = 'No matching products';
        els.emptyDesc.textContent = 'No items in the catalog match your active search or filters.';
        els.clearFiltersBtn.textContent = 'Clear all filters';
      }
      return;
    }

    els.emptyState.classList.remove('visible');

    els.productGrid.innerHTML = state.filtered.map((item, idx) => {
      const isSaved = state.saved.has(item.key);
      const storeColor = STORE_COLORS[item.store] || '#00F5A0';
      return `
        <article class="card" data-idx="${idx}" tabindex="0" role="button" aria-label="${escapeHTML(item.title)}, ${formatINR(item.price)}${item.moq ? ` minimum ${item.moq} units` : ''} on ${escapeHTML(item.store)}">
          <div class="card-store-bar" style="background:${storeColor}"></div>
          <div class="card-media" data-ph="${escapeHTML((item.title || '?').trim().charAt(0).toUpperCase())}">
            <img class="card-img" src="${escapeHTML(item.img)}" alt="${escapeHTML(item.title)}" loading="${idx < 4 ? 'eager' : 'lazy'}" fetchpriority="${idx < 2 ? 'high' : 'auto'}" decoding="async" onerror="this.style.display='none';this.parentElement.classList.add('img-failed');">
            <div class="card-blur-veil" aria-hidden="true"></div>
            <button class="fav-btn" type="button" data-fav="${escapeHTML(item.key)}" aria-pressed="${isSaved ? 'true' : 'false'}" aria-label="${isSaved ? 'Remove from favourites' : 'Save to favourites'}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 20.5s-7.5-4.6-9.5-9.2C1.2 8.2 3.1 4.5 6.8 4.5c2.1 0 3.8 1.2 5.2 2.9 1.4-1.7 3.1-2.9 5.2-2.9 3.7 0 5.6 3.7 4.3 6.8-2 4.6-9.5 9.2-9.5 9.2z"/>
              </svg>
            </button>
          </div>
          <div class="card-body">
            <h2 class="card-title">${escapeHTML(item.title)}</h2>
            <div class="card-price">${formatINR(item.price)}</div>
            ${item.moq ? `<div class="card-moq">min ${item.moq} units · ${formatINR(item.price * item.moq)} total</div>` : ''}
            <div class="card-meta">
              <span class="store-tag"><span class="chip-dot" style="background:${storeColor}"></span>${escapeHTML(item.store)}</span>
              <span class="days-tag">${escapeHTML(formatDaysShort(item.days))}</span>
              ${isFresh(item) ? '' : `<span class="days-tag" title="Last price check">Checked ${escapeHTML(item.checked || '')}</span>`}
            </div>
            <a class="card-buy" href="${escapeHTML(item.url)}" target="_blank" rel="sponsored nofollow noopener">
              <span>Buy</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8"/>
              </svg>
            </a>
          </div>
        </article>
      `;
    }).join('');

    // Blur-in reveal on image load
    const imgs = els.productGrid.querySelectorAll('.card-img');
    imgs.forEach(img => {
      const reveal = () => {
        img.classList.add('loaded');
        const media = img.closest('.card-media');
        if (media) media.classList.add('revealed');
      };
      if (img.complete && img.naturalWidth > 0) {
        reveal();
      } else {
        img.addEventListener('load', reveal, { once: true });
        img.addEventListener('error', reveal, { once: true });
      }
    });
  }

  function renderDock() {
    const tabs = ['home', 'categories', 'search', 'saved'];
    const idx = Math.max(0, tabs.indexOf(state.tab));
    els.dockPill.style.transform = `translateX(${idx * 100}%)`;

    els.dock.querySelectorAll('.dock-tab').forEach(btn => {
      btn.setAttribute('aria-selected', btn.dataset.tab === state.tab ? 'true' : 'false');
    });

    const savedCount = state.saved.size;
    els.savedBadge.textContent = savedCount > 99 ? '99+' : String(savedCount);
    els.savedBadge.classList.toggle('visible', savedCount > 0);
  }

  function renderAll() {
    computeFiltered();
    renderChipRails();
    renderHero();
    renderTicker();
    renderCategoryHub();
    renderGrid();
    renderDock();
    els.searchClear.classList.toggle('visible', state.query.length > 0);
  }

  /* =========================================================
     Draggable Product Detail Bottom Sheet
  ========================================================= */
  function openSheet(index) {
    if (index < 0 || index >= state.filtered.length) return;
    state.activeDetailIndex = index;
    renderSheetContent();
    els.sheetBackdrop.classList.add('open');
    els.sheetBackdrop.setAttribute('aria-hidden', 'false');
    els.detailSheet.classList.add('open');
    els.detailSheet.setAttribute('aria-hidden', 'false');
    els.detailSheet.style.transform = '';
    document.body.style.overflow = 'hidden';
  }

  function closeSheet() {
    state.activeDetailIndex = -1;
    els.sheetBackdrop.classList.remove('open');
    els.sheetBackdrop.setAttribute('aria-hidden', 'true');
    els.detailSheet.classList.remove('open', 'dragging');
    els.detailSheet.setAttribute('aria-hidden', 'true');
    els.detailSheet.style.transform = '';
    document.body.style.overflow = '';
  }

  function renderSheetContent() {
    const idx = state.activeDetailIndex;
    const item = state.filtered[idx];
    if (!item) return;

    const total = state.filtered.length;
    const isSaved = state.saved.has(item.key);
    const storeColor = STORE_COLORS[item.store] || '#00F5A0';

    els.sheetIndex.textContent = `${idx + 1} of ${total}`;
    els.sheetBody.innerHTML = `
      <div class="sheet-media">
        <img src="${escapeHTML(item.img)}" alt="${escapeHTML(item.title)}" decoding="async">
      </div>
      <h2 class="sheet-title" id="sheetTitle">${escapeHTML(item.title)}</h2>
      <div class="sheet-price-row">
        <div class="sheet-price">${formatINR(item.price)}</div>
        <span class="pill"><span class="chip-dot" style="background:${storeColor}"></span>${escapeHTML(item.store)}</span>
      </div>
      <div class="sheet-facts">
        <div class="fact-box">
          <span class="fact-label">Store</span>
          <span class="fact-value">${escapeHTML(item.store)}</span>
        </div>
        <div class="fact-box">
          <span class="fact-label">Delivery Estimate</span>
          <span class="fact-value">${escapeHTML(formatDays(item.days))}</span>
        </div>
        <div class="fact-box">
          <span class="fact-label">Category</span>
          <span class="fact-value">${escapeHTML(CAT_LABELS[item.cat] || item.cat)}</span>
        </div>
        <div class="fact-box">
          <span class="fact-label">Price Checked</span>
          <span class="fact-value">${escapeHTML(formatChecked(item.checked) || state.checkedDate)}</span>
        </div>
      </div>
      <div class="sheet-cta-row">
        <a class="buy-btn sheet-buy" href="${escapeHTML(item.url)}" target="_blank" rel="sponsored nofollow noopener">
          <span>Buy on ${escapeHTML(item.store)}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M7 17L17 7M9 7h8v8"/>
          </svg>
        </a>
        <button class="fav-btn sheet-fav" type="button" id="sheetFavBtn" data-fav="${escapeHTML(item.key)}" aria-pressed="${isSaved ? 'true' : 'false'}" aria-label="${isSaved ? 'Remove from favourites' : 'Save to favourites'}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20.5s-7.5-4.6-9.5-9.2C1.2 8.2 3.1 4.5 6.8 4.5c2.1 0 3.8 1.2 5.2 2.9 1.4-1.7 3.1-2.9 5.2-2.9 3.7 0 5.6 3.7 4.3 6.8-2 4.6-9.5 9.2-9.5 9.2z"/>
          </svg>
        </button>
      </div>
      <div class="sheet-nav">
        <button class="nav-step-btn" type="button" id="sheetPrevBtn" ${idx <= 0 ? 'disabled' : ''}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
          <span>Previous</span>
        </button>
        <button class="nav-step-btn" type="button" id="sheetNextBtn" ${idx >= total - 1 ? 'disabled' : ''}>
          <span>Next</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>
    `;
  }

  // Drag-down gesture on bottom sheet
  let dragStartY = 0;
  let dragCurrentY = 0;
  let dragStartTime = 0;
  let isDraggingSheet = false;

  els.sheetDragZone.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    isDraggingSheet = true;
    dragStartY = e.clientY;
    dragCurrentY = 0;
    dragStartTime = performance.now();
    els.detailSheet.classList.add('dragging');
    els.sheetDragZone.setPointerCapture(e.pointerId);
  });

  els.sheetDragZone.addEventListener('pointermove', e => {
    if (!isDraggingSheet) return;
    const dy = Math.max(0, e.clientY - dragStartY);
    dragCurrentY = dy;
    els.detailSheet.style.transform = `translate(-50%, ${dy}px)`;
    const ratio = Math.min(1, dy / 280);
    els.sheetBackdrop.style.opacity = String(1 - ratio * 0.75);
  });

  function finishSheetDrag(e) {
    if (!isDraggingSheet) return;
    isDraggingSheet = false;
    els.detailSheet.classList.remove('dragging');
    els.sheetBackdrop.style.opacity = '';
    if (els.sheetDragZone.hasPointerCapture(e.pointerId)) {
      els.sheetDragZone.releasePointerCapture(e.pointerId);
    }
    const elapsed = Math.max(1, performance.now() - dragStartTime);
    const velocity = dragCurrentY / elapsed;
    if (dragCurrentY > 110 || velocity > 0.55) {
      closeSheet();
    } else {
      els.detailSheet.style.transform = '';
    }
  }

  els.sheetDragZone.addEventListener('pointerup', finishSheetDrag);
  els.sheetDragZone.addEventListener('pointercancel', finishSheetDrag);

  /* =========================================================
     Event Handlers
  ========================================================= */
  function toggleSaved(key) {
    if (state.saved.has(key)) {
      state.saved.delete(key);
    } else {
      state.saved.add(key);
    }
    persistSaved();
    renderAll();
    if (state.activeDetailIndex !== -1) {
      if (state.tab === 'saved' && state.activeDetailIndex >= state.filtered.length) {
        if (state.filtered.length === 0) {
          closeSheet();
        } else {
          state.activeDetailIndex = state.filtered.length - 1;
          renderSheetContent();
        }
      } else {
        renderSheetContent();
      }
    }
  }

  function cycleSort() {
    state.sortIndex = (state.sortIndex + 1) % SORT_MODES.length;
    renderAll();
  }

  function resetFilters() {
    state.cat = 'all';
    state.store = null;
    state.priceBucket = null;
    state.fastOnly = false;
    state.query = '';
    els.searchInput.value = '';
    if (state.tab === 'saved' && state.saved.size === 0) {
      state.tab = 'home';
    }
    renderAll();
  }

  els.brandBtn.addEventListener('click', () => {
    state.tab = 'home';
    state.sortIndex = 0;
    resetFilters();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });

  els.sortBtn.addEventListener('click', cycleSort);
  els.sortPill.addEventListener('click', cycleSort);
  els.retryBtn.addEventListener('click', fetchProducts);
  els.clearFiltersBtn.addEventListener('click', resetFilters);

  els.searchInput.addEventListener('input', e => {
    state.query = e.target.value;
    if (state.query.trim() && state.tab === 'home') {
      state.tab = 'search';
    }
    renderAll();
  });

  els.searchClear.addEventListener('click', () => {
    state.query = '';
    els.searchInput.value = '';
    els.searchInput.focus();
    renderAll();
  });

  els.catRail.addEventListener('click', e => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.cat = btn.dataset.cat;
    renderAll();
  });

  els.filterRail.addEventListener('click', e => {
    const storeBtn = e.target.closest('[data-store]');
    if (storeBtn) {
      state.store = state.store === storeBtn.dataset.store ? null : storeBtn.dataset.store;
      renderAll();
      return;
    }
    const priceBtn = e.target.closest('[data-price]');
    if (priceBtn) {
      state.priceBucket = state.priceBucket === priceBtn.dataset.price ? null : priceBtn.dataset.price;
      renderAll();
      return;
    }
    const fastBtn = e.target.closest('[data-fast]');
    if (fastBtn) {
      state.fastOnly = !state.fastOnly;
      renderAll();

    }
  });

  els.categoryHub.addEventListener('click', e => {
    const tile = e.target.closest('[data-hub-cat]');
    if (!tile) return;
    state.cat = state.cat === tile.dataset.hubCat ? 'all' : tile.dataset.hubCat;
    renderAll();
  });

  els.heroSection.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const wrap = e.target.closest('[data-hero-key]');
    if (!wrap) return;
    const key = wrap.dataset.heroKey;
    let idx = state.filtered.findIndex(p => p.key === key);
    if (idx === -1) {
      resetFilters();
      idx = state.filtered.findIndex(p => p.key === key);
    }
    if (idx !== -1) openSheet(idx);
  });

  els.heroSection.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      const wrap = e.target.closest('[data-hero-key]');
      if (!wrap) return;
      e.preventDefault();
      wrap.click();
    }
  });

  els.productGrid.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      e.stopPropagation();
      toggleSaved(fav.dataset.fav);
      return;
    }
    const card = e.target.closest('.card');
    if (card) {
      openSheet(Number(card.dataset.idx));
    }
  });

  els.productGrid.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.card');
      if (!card || e.target.closest('button, a')) return;
      e.preventDefault();
      openSheet(Number(card.dataset.idx));
    }
  });

  els.dock.addEventListener('click', e => {
    const tabBtn = e.target.closest('.dock-tab');
    if (!tabBtn) return;
    state.tab = tabBtn.dataset.tab;
    renderAll();
    if (state.tab === 'search') {
      els.searchInput.focus();
    } else {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  });

  els.sheetBackdrop.addEventListener('click', closeSheet);
  els.sheetCloseBtn.addEventListener('click', closeSheet);

  els.sheetBody.addEventListener('click', e => {
    if (e.target.closest('#sheetFavBtn')) {
      const btn = e.target.closest('#sheetFavBtn');
      toggleSaved(btn.dataset.fav);
      return;
    }
    if (e.target.closest('#sheetPrevBtn') && state.activeDetailIndex > 0) {
      state.activeDetailIndex--;
      renderSheetContent();
      return;
    }
    if (e.target.closest('#sheetNextBtn') && state.activeDetailIndex < state.filtered.length - 1) {
      state.activeDetailIndex++;
      renderSheetContent();
    }
  });

  window.addEventListener('keydown', e => {
    if (state.activeDetailIndex === -1) return;
    if (e.key === 'Escape') {
      closeSheet();
    } else if (e.key === 'ArrowLeft' && state.activeDetailIndex > 0) {
      state.activeDetailIndex--;
      renderSheetContent();
    } else if (e.key === 'ArrowRight' && state.activeDetailIndex < state.filtered.length - 1) {
      state.activeDetailIndex++;
      renderSheetContent();
    }
  });

  /* Boot */
  loadSaved();
  renderDock();
  fetchProducts();
})();

