/* MR MARVEL — showcase: floating garment, wardrobe, collection, cart, product page */
(function () {
  'use strict';

  const ALL = window.PRODUCTS || [];
  const CATS = window.PRODUCT_CATS || [];
  const HERO = (window.HERO_IDS || []).map(id => ALL.find(p => p.id === id)).filter(Boolean);
  const byId = {};
  ALL.forEach(p => { byId[p.id] = p; });

  const q = new URLSearchParams(location.search);
  const STATIC = q.has('static');
  const $ = (s, r) => (r || document).querySelector(s);
  const root = document.documentElement;

  const SIZE_SCALE = { S: 0.9, M: 0.95, L: 1, XL: 1.055, '2XL': 1.11, '30': 0.94, '32': 1, '34': 1.05, '36': 1.1 };
  const scaleOf = s => SIZE_SCALE[s] || 1;

  let currentId = (q.get('p') && byId[q.get('p')]) ? q.get('p') : (HERO[0] || ALL[0]).id;
  const sizeOf = {};
  ALL.forEach(p => { sizeOf[p.id] = p.defaultSize; });
  if (q.get('size') && byId[currentId] && byId[currentId].sizes.indexOf(q.get('size')) > -1) sizeOf[currentId] = q.get('size');

  const el = {
    stage: $('#stage'), float: $('#stageFloat'), sizer: $('#stageSizer'), img: $('#stageImg'),
    glow: $('#stageGlow'), shadow: $('#stageShadow'),
    swatches: $('#swatches'), sizeChips: $('#sizeChips'),
    priceNow: $('#priceNow'), priceOld: $('#priceOld'), pname: $('#pname'), pcode: $('#pcode'),
    idxNow: $('#idxNow'), idxTotal: $('#idxTotal'),
    prev: $('#prev'), next: $('#next'), nextThumb: $('#nextThumb'), nextCard: $('#nextCard'), nextName: $('#nextName'),
    grid: $('#grid'), filters: $('#filters'),
    cabinet: $('#wrCabinet'), wrToggle: $('#wrToggle'), wrToggleLabel: $('#wrToggleLabel'),
    wrTabs: $('#wrTabs'), hangers: $('#hangers'), railNote: $('#railNote'),
    wrImg: $('#wrImg'), wrSizer: $('#wrSizer'), wrCode: $('#wrCode'), wrName: $('#wrName'),
    wrWas: $('#wrWas'), wrPrice: $('#wrPrice'), wrSwatches: $('#wrSwatches'),
    wrSizes: $('#wrSizes'), wrAdd: $('#wrAdd'), wrFit: $('#wrFit'),
    cart: $('#cart'), cartItems: $('#cartItems'), cartTotal: $('#cartTotal'),
    cartCount: $('#cartCount'), bagCount: $('#bagCount'), bagBtn: $('#bagBtn'), scrim: $('#scrim'),
    pdp: $('#pdp'), pdpImg: $('#pdpImg'), pdpCode: $('#pdpCode'), pdpName: $('#pdpName'),
    pdpWas: $('#pdpWas'), pdpPrice: $('#pdpPrice'), pdpBlurb: $('#pdpBlurb'),
    pdpSwatches: $('#pdpSwatches'), pdpSizes: $('#pdpSizes'), pdpAdd: $('#pdpAdd'),
    toast: $('#toast'),
    pdpSizer: $('#pdpSizer'), pdpFit: $('#pdpFit'),
    loader: $('#loader'), cursor: $('#cursor'), ring: $('#cursorRing'),
    stagePar: $('#stagePar'), heroBg: $('#heroBg'), hero: $('#hero'), title: $('.title')
  };

  // A stale cache can pair this script with an older index.html. Never let a
  // missing node throw and blank the page: give every missing node a detached stub.
  Object.keys(el).forEach(function (k) { if (!el[k]) el[k] = document.createElement('div'); });

  const egp = n => 'EGP ' + n.toLocaleString('en-US');
  const imgSrc = p => 'assets/' + (p.mode === 'photo' ? 'orig/' : 'p/') + p.id + '.webp';
  const markMode = (img, p) => { if (img) img.classList.toggle('is-photo', p.mode === 'photo'); };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- theme ---------------- */
  const themeVars = ['bg', 'ink', 'muted', 'line', 'plate'];
  function lum(hex) {
    const h = hex.replace('#', '');
    const n = h.length === 3 ? h.split('').map(x => x + x).join('') : h;
    const r = parseInt(n.slice(0, 2), 16) / 255, g = parseInt(n.slice(2, 4), 16) / 255, b = parseInt(n.slice(4, 6), 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function applyTheme(t) {
    themeVars.forEach(k => root.style.setProperty('--' + k, t[k]));
    const dark = lum(t.bg) < 0.42;
    el.shadow.style.opacity = dark ? '.5' : '1';
    el.glow.style.opacity = dark ? '1' : '.42';
  }

  /* ---------------- hero ---------------- */
  el.idxTotal.textContent = String(HERO.length).padStart(2, '0');

  function byColour(list) {
    return list.slice().sort((a, b) => lum(b.theme.bg) - lum(a.theme.bg));
  }

  function heroIndex() {
    const i = HERO.findIndex(p => p.id === currentId);
    return i < 0 ? 0 : i;
  }

  function buildSwatches(container, items, cls, onPick) {
    container.innerHTML = '';
    items.forEach(p => {
      const b = document.createElement('button');
      b.className = cls + (p.id === currentId ? ' is-on' : '');
      b.style.background = p.theme.swatch;
      b.setAttribute('aria-label', p.name);
      b.title = p.name;
      b.dataset.id = p.id;
      b.addEventListener('click', () => onPick(p.id));
      container.appendChild(b);
    });
  }

  function syncSwatches() {
    document.querySelectorAll('[data-id]').forEach(b => b.classList.toggle('is-on', b.dataset.id === currentId));
  }

  function renderSizes(container, item, cls, onPick) {
    container.innerHTML = '';
    item.sizes.forEach(s => {
      const b = document.createElement('button');
      b.className = cls + (s === sizeOf[item.id] ? ' is-on' : '');
      b.textContent = s;
      b.addEventListener('click', () => {
        sizeOf[item.id] = s;
        renderSizes(container, item, cls, onPick);
        applySizeScale(item.id);
        if (onPick) onPick(s);
      });
      container.appendChild(b);
    });
  }

  function applySizeScale(id) {
    const k = scaleOf(sizeOf[id]);
    const s = k.toFixed(3);
    if (el.sizer) el.sizer.style.transform = 'scale(' + s + ')';
    if (el.wrSizer) el.wrSizer.style.transform = 'scale(' + s + ')';
    if (el.pdpSizer) el.pdpSizer.style.transform = 'scale(' + s + ')';
    if (el.wrFit) el.wrFit.textContent = 'Size ' + sizeOf[id] + ' · shown at ' + Math.round(k * 100) + '%';
    if (el.pdpFit) el.pdpFit.textContent = 'Size ' + sizeOf[id] + ' · shown at ' + Math.round(k * 100) + '%';
  }

  function paintHero() {
    const p = byId[currentId];
    markMode(el.img, p);
    el.priceNow.textContent = egp(p.price);
    el.priceOld.textContent = egp(p.was);
    el.pname.textContent = p.name;
    el.pcode.textContent = 'CODE ' + p.code;
    el.idxNow.textContent = String(heroIndex() + 1).padStart(2, '0');
    renderSizes(el.sizeChips, p, 'size');
    const nxt = HERO[(heroIndex() + 1) % HERO.length];
    el.nextThumb.src = imgSrc(nxt);
    el.nextThumb.alt = nxt.name;
    if (el.nextName) el.nextName.textContent = nxt.name;
    el.nextCard.setAttribute('aria-label', 'Next piece: ' + nxt.name);
  }

  function placeShadow() {
    if (!el.img.naturalWidth) return;
    const top = el.img.offsetTop + el.img.offsetHeight - 12;
    el.shadow.style.top = top + 'px';
    el.shadow.style.width = Math.round(el.img.offsetWidth * 0.82) + 'px';
  }

  function loadHeroImage(id) {
    return new Promise(res => {
      const im = new Image();
      im.onload = () => { el.img.onload = placeShadow; el.img.src = im.src; el.img.alt = byId[id].name; placeShadow(); res(); };
      im.onerror = () => res();
      im.src = imgSrc(byId[id]);
    });
  }

  /* ---------------- floating motion ---------------- */
  let floatTl = null;
  function startFloat() {
    if (floatTl) floatTl.kill();
    if (reduced) return;
    floatTl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } });
    floatTl.to(el.float, { y: -15, duration: 3.6 }, 0);
    floatTl.to(el.float, { rotate: 1.1, duration: 5.4 }, 0);
    floatTl.to(el.float, { scale: 1.012, duration: 6.4 }, 0);
    floatTl.to(el.img, { rotate: -0.8, duration: 4.6 }, 0);
    floatTl.to(el.shadow, { scaleX: 0.94, opacity: 0.78, duration: 3.6 }, 0);
  }

  function intro() {
    if (STATIC) { startFloat(); return; }
    gsap.fromTo(el.float, { y: 70, opacity: 0, rotate: -3.2, scale: 0.95 },
      { y: 0, opacity: 1, rotate: 0, scale: 1, duration: 1.5, ease: 'expo.out', onComplete: startFloat });
    gsap.fromTo(el.shadow, { opacity: 0, scaleX: 0.7 }, { opacity: 1, scaleX: 1, duration: 1.4, delay: 0.25, ease: 'expo.out' });
    gsap.fromTo('.copy .eyebrow, .title .line>span, .lede, .cta, .socials',
      { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.07, ease: 'power3.out' }, 0.25);
    gsap.fromTo('.buy > *, .nav', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.06, ease: 'power3.out' }, 0.5);
  }

  /* ---------------- selection ---------------- */
  let busy = false;
  let heroTurn = 0;
  async function setCurrent(id, opts) {
    opts = opts || {};
    if (!byId[id]) return;
    const prevId = currentId;
    currentId = id;
    const p = byId[id];
    applyTheme(p.theme);
    paintHero();
    paintWard();
    syncSwatches();
    applySizeScale(id);
    if (el.pdp.classList.contains('is-on')) paintPdp();

    const already = el.img.getAttribute('src') === imgSrc(p);
    if (opts.fromHero || (prevId === id && already)) return;
    if (opts.animateHero === false) { await loadHeroImage(id); return; }

    const dir = opts.dir || 1;
    await flyHero(id, dir);
  }

  /* the old piece leaves through the top, the new one flies out of the corner card */
  async function flyHero(id, dir) {
    if (reduced) { await loadHeroImage(id); return; }
    const turn = ++heroTurn;
    document.querySelectorAll('.hero-ghost').forEach(g => g.remove());
    gsap.killTweensOf([el.img, el.shadow]);
    gsap.set(el.img, { clearProps: 'transform' });
    gsap.set(el.img, { opacity: 1 });
    const r = el.img.getBoundingClientRect();
    const ghost = el.img.cloneNode();
    ghost.removeAttribute('id');
    ghost.classList.add('hero-ghost');
    ghost.style.cssText += ';position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;margin:0;max-width:none;max-height:none;object-fit:contain;transform:none;z-index:40;pointer-events:none';
    document.body.appendChild(ghost);
    gsap.set(el.img, { opacity: 0 });
    await loadHeroImage(id);
    if (turn !== heroTurn) return;
    const k = scaleOf(sizeOf[id]) || 1;
    gsap.set(el.img, { x: 0, y: 0, scale: 1, rotate: 0 });
    const to = el.img.getBoundingClientRect();
    const c = el.nextThumb.getBoundingClientRect();
    const corner = c.width > 0;
    const dx = corner ? (c.left + c.width / 2 - to.left - to.width / 2) / k : 220;
    const dy = corner ? (c.top + c.height / 2 - to.top - to.height / 2) / k : 180;
    const from = dir > 0 ? { x: dx, y: dy, scale: 0.2, rotate: 14 } : { x: 0, y: -window.innerHeight, scale: 1.1, rotate: -8 };
    const out = dir > 0 ? { y: -window.innerHeight, rotate: -8, scale: 1.1 } : { x: dx * k, y: dy * k, scale: 0.2, rotate: 14, opacity: 0 };
    gsap.to(ghost, Object.assign({ duration: 0.5, ease: 'power2.in', onComplete: () => ghost.remove() }, out));
    gsap.fromTo('.copy > *, .buy .price', { opacity: 0.15, y: 14 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.05, delay: 0.3 });
    gsap.fromTo(el.shadow, { opacity: 0, scaleX: 0.4 }, { opacity: 1, scaleX: 1, duration: 0.7, delay: 0.45 });
    await new Promise(res => gsap.fromTo(el.img, Object.assign({ opacity: 1 }, from), { x: 0, y: 0, scale: 1, rotate: 0, duration: 0.6, ease: 'power3.out', onComplete: res }));
  }

  function stepHero(d) {
    const i = (heroIndex() + d + HERO.length) % HERO.length;
    setCurrent(HERO[i].id, { dir: d });
  }

  el.prev.addEventListener('click', () => stepHero(-1));
  el.next.addEventListener('click', () => stepHero(1));
  el.nextCard.addEventListener('click', e => { e.preventDefault(); stepHero(1); });
  window.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' && !el.pdp.classList.contains('is-on')) stepHero(1);
    if (e.key === 'ArrowLeft' && !el.pdp.classList.contains('is-on')) stepHero(-1);
    if (e.key === 'Escape') { closePdp(); closeCart(); }
  });

  /* ---------------- wardrobe ---------------- */
  const TAB_ORDER = ['All'].concat(CATS);
  let activeTab = q.get('tab') || 'All';
  if (TAB_ORDER.indexOf(activeTab) < 0) activeTab = 'All';

  const itemsForTab = t => (t === 'All' ? ALL : ALL.filter(p => p.cat === t));

  function buildTabs() {
    el.wrTabs.innerHTML = '';
    TAB_ORDER.forEach(t => {
      const list = byColour(itemsForTab(t));
      if (t !== 'All' && !list.length) return;
      const b = document.createElement('button');
      b.className = 'wr-tab' + (t === activeTab ? ' is-on' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', t === activeTab ? 'true' : 'false');
      b.dataset.tab = t;
      b.innerHTML = t + ' <b>' + list.length + '</b>';
      b.addEventListener('click', () => setTab(t));
      el.wrTabs.appendChild(b);
    });
  }

  let hangerTweens = [];
  function buildHangers(animate) {
    hangerTweens.forEach(t => t.kill());
    hangerTweens = [];
    el.hangers.innerHTML = '';
    const all = itemsForTab(activeTab);
    const RAIL = ['T-Shirts', 'Hoodies', 'Jackets'];
    const list = all.filter(p => p.mode !== 'photo' && RAIL.indexOf(p.cat) > -1);
    if (el.railNote) {
      const n = all.length - list.length;
      el.railNote.textContent = list.length
        ? list.length + ' on the rail' + (n ? ' · ' + n + (n === 1 ? ' photo card' : ' photo cards') + ' in the collection' : '')
        : 'All ' + all.length + ' pieces are shown as photo cards in the collection';
    }
    const hintEl = document.querySelector('.wr-hint');
    if (hintEl) hintEl.style.display = list.length ? '' : 'none';
    const railBar = document.querySelector('.rail-bar');
    if (railBar) railBar.style.display = list.length ? '' : 'none';
    el.hangers.style.display = list.length ? '' : 'none';
    list.forEach(p => {
      const b = document.createElement('button');
      b.className = 'hanger' + (p.id === currentId ? ' is-on' : '');
      b.dataset.id = p.id;
      b.dataset.cat = p.cat;
      b.dataset.mode = (p.mode === 'photo') ? 'photo' : 'cut';
      b.setAttribute('aria-label', p.name + ' — ' + p.cat);
      b.innerHTML = '<span class="h-float"><img src="assets/p/' + p.id + '.webp" alt=""></span>';
      b.addEventListener('click', () => { setCurrent(p.id, { dir: 1 }); centerHanger(b); });
      el.hangers.appendChild(b);
    });
    floatHangers();
    markRail();
    el.hangers.addEventListener('scroll', markRail, { passive: true });
    if (animate && !reduced) {
      /* pieces never move on the rail: they just fade in with the wardrobe */
      gsap.fromTo(el.hangers.children, { opacity: 0 },
        { opacity: 1, duration: 0.5, stagger: 0.03, ease: 'none' });
    }
    const on = el.hangers.querySelector('.hanger.is-on');
    if (on) {
      const box = el.hangers;
      const offscreen = on.offsetLeft < box.scrollLeft || on.offsetLeft + on.offsetWidth > box.scrollLeft + box.clientWidth;
      if (offscreen) centerHanger(on, true);
    }
  }

  function fitRail() {
    // make the visible window an exact multiple of the piece pitch so no piece
    // is ever half-cut at the edge
    const rail = el.hangers.parentElement;
    const first = el.hangers.children[0];
    if (!first) return;
    const gap = parseFloat(getComputedStyle(el.hangers).columnGap) || 0;
    const pitch = first.getBoundingClientRect().width + gap;
    const pad = 16;
    const avail = rail.clientWidth - pad;
    if (!pitch || avail <= 0) return;
    const count = el.hangers.children.length;
    const contentW = count * pitch - gap;
    if (contentW <= avail) { el.hangers.style.width = '100%'; return; }
    const n = Math.max(1, Math.floor(avail / pitch));
    el.hangers.style.width = Math.round(n * pitch - gap + pad) + 'px';
  }

  function markRail() {
    fitRail();
    const rail = el.hangers.parentElement;
    rail.classList.toggle('is-scroll', el.hangers.scrollWidth - el.hangers.clientWidth > 8);
  }

  function centerHanger(node, instant) {
    const box = el.hangers;
    if (!node || box.scrollWidth <= box.clientWidth) return;
    const target = node.offsetLeft - (box.clientWidth - node.offsetWidth) / 2;
    box.scrollTo({ left: Math.max(0, target), behavior: instant ? 'auto' : 'smooth' });
  }

  function floatHangers() {
    /* rail pieces are still until the pointer is on them — no idle motion */
    return;
  }

  function setTab(t) {
    activeTab = t;
    [...el.wrTabs.children].forEach(b => {
      const on = b.dataset.tab === t;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const list = byColour(itemsForTab(t));
    if (list.length && !list.some(p => p.id === currentId)) setCurrent(list[0].id, { animateHero: false });
    buildHangers(true);
    paintWard();
  }

  function paintWard() {
    const p = byId[currentId];
    el.wrImg.src = imgSrc(p);
    markMode(el.wrImg, p);
    el.wrImg.alt = p.name;
    el.wrCode.textContent = 'CODE ' + p.code;
    el.wrName.textContent = p.name;
    el.wrWas.textContent = egp(p.was);
    el.wrPrice.textContent = egp(p.price);
    buildSwatches(el.wrSwatches, ALL.filter(x => x.cat === p.cat).slice(0, 8), 'wr-sw', id => setCurrent(id));
    renderSizes(el.wrSizes, p, 'wr-size');
    applySizeScale(p.id);
    [...el.hangers.children].forEach(h => h.classList.toggle('is-on', h.dataset.id === currentId));
    if (el.wrFit) el.wrFit.textContent = 'Size ' + sizeOf[p.id] + ' · shown at ' + Math.round(scaleOf(sizeOf[p.id]) * 100) + '%';
  }

  let wrOpen = false;
  function setWardrobe(open) {
    if (wrOpen === open) return;
    wrOpen = open;
    el.cabinet.classList.toggle('is-open', open);
    el.wrToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    el.wrToggleLabel.textContent = open ? 'Close the wardrobe' : 'Open the wardrobe';
    if (reduced) return;
    const railKids = Array.from(el.hangers.children);
    if (STATIC) { gsap.set([el.wrSizer, '.wr-info'].concat(Array.from(el.wrTabs.children), railKids), { clearProps: 'all' }); return; }
    if (open) {
      const tl = gsap.timeline({ delay: 0.5 });
      tl.fromTo(el.wrTabs.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power2.out' })
        .fromTo(railKids.length ? railKids : [], { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.03, ease: 'none', clearProps: 'opacity' }, 0.05)
        .fromTo(el.wrSizer, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: scaleOf(sizeOf[currentId]), duration: 0.9, ease: 'expo.out' }, 0.28)
        .fromTo('.wr-info > *', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'power2.out' }, 0.36);
    } else {
      gsap.to([el.wrSizer, '.wr-info'], { opacity: 0.2, duration: 0.4, ease: 'power2.in' });
      gsap.set([el.wrSizer, '.wr-info'], { clearProps: 'opacity' });
      gsap.set(el.wrSizer, { opacity: 1 });
    }
  }
  el.wrToggle.addEventListener('click', () => setWardrobe(!wrOpen));

  /* ---------------- collection ---------------- */
  const cats = ['All'].concat(CATS);
  let activeCat = (q.get('cat') && cats.indexOf(q.get('cat')) > -1) ? q.get('cat') : 'All';
  cats.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'filter' + (c === activeCat ? ' is-on' : '');
    b.textContent = c;
    b.addEventListener('click', () => {
      activeCat = c;
      [...el.filters.children].forEach(x => x.classList.toggle('is-on', x.textContent === c));
      paintGrid();
    });
    el.filters.appendChild(b);
  });

  function paintGrid() {
    el.grid.innerHTML = '';
    ALL.filter(c => activeCat === 'All' || c.cat === activeCat).forEach(c => {
      const a = document.createElement('a');
      a.className = 'card';
      a.href = '#';
      a.style.setProperty('--card-bg', c.theme.bg);
      a.style.setProperty('--card-ink', c.theme.ink);
      a.style.setProperty('--card-line', c.theme.line);
      a.innerHTML =
        '<div class="card-media">' +
          '<img class="' + (c.mode === 'photo' ? 'is-photo' : '') + '" src="' + imgSrc(c) + '" alt="' + c.name + '" loading="lazy">' +
          '<span class="card-add" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span>' +
        '</div>' +
        '<div class="card-foot"><span class="card-name">' + c.name + '</span>' +
        '<span class="tag"><span class="tag-code">' + c.code + '</span>' +
        '<span class="tag-price">' + egp(c.price) + '</span></span></div>';
      a.addEventListener('click', e => { e.preventDefault(); openPdp(c.id); });
      if (!reduced) {
        a.addEventListener('pointermove', e => {
          const r = a.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
          a.classList.add('is-tilt');
          a.style.transform = 'rotateX(' + (-py * 6).toFixed(2) + 'deg) rotateY(' + (px * 8).toFixed(2) + 'deg) translateY(-4px)';
        });
        a.addEventListener('pointerleave', () => { a.classList.remove('is-tilt'); a.style.transform = ''; });
      }
      el.grid.appendChild(a);
    });
  }

  /* ---------------- product page ---------------- */
  function paintPdp() {
    const p = byId[currentId];
    el.pdpImg.src = imgSrc(p);
    markMode(el.pdpImg, p);
    el.pdpImg.alt = p.name;
    el.pdpCode.textContent = 'CODE ' + p.code;
    el.pdpName.textContent = p.name;
    el.pdpWas.textContent = egp(p.was);
    el.pdpPrice.textContent = egp(p.price);
    el.pdpBlurb.textContent = p.blurb;
    buildSwatches(el.pdpSwatches, ALL.filter(x => x.cat === p.cat), 'wr-sw', id => setCurrent(id, { animateHero: false }));
    renderSizes(el.pdpSizes, p, 'wr-size');
    applySizeScale(p.id);
  }
  function openPdp(id) {
    setCurrent(id, { animateHero: false });
    paintPdp();
    el.pdp.classList.add('is-on');
    el.pdp.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closePdp() {
    el.pdp.classList.remove('is-on');
    el.pdp.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    applyTheme(byId[currentId].theme);
  }
  $('#pdpClose').addEventListener('click', closePdp);
  el.pdpAdd.addEventListener('click', () => { addToCart(currentId, sizeOf[currentId]); closePdp(); openCart(); });

  /* ---------------- cart ---------------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('mm_cart') || '[]') || []; } catch (e) { cart = []; }

  function saveCart() { try { localStorage.setItem('mm_cart', JSON.stringify(cart)); } catch (e) {} }

  function addToCart(id, size) {
    const line = cart.find(l => l.id === id && l.size === size);
    if (line) line.qty += 1; else cart.push({ id: id, size: size, qty: 1 });
    saveCart();
    paintCart();
    toast(byId[id].name + ' · ' + size + ' added');
  }

  function paintCart() {
    const count = cart.reduce((n, l) => n + l.qty, 0);
    el.bagCount.textContent = count;
    el.cartCount.textContent = count;
    el.cartItems.innerHTML = '';
    if (!cart.length) {
      el.cartItems.innerHTML = '<p class="cart-empty">Your bag is empty. Pick a piece from the wardrobe.</p>';
    }
    let total = 0;
    cart.forEach((l, i) => {
      const p = byId[l.id];
      if (!p) return;
      total += p.price * l.qty;
      const d = document.createElement('div');
      d.className = 'cart-line';
      d.innerHTML =
        '<img src="' + imgSrc(p) + '" alt="">' +
        '<div><h5>' + p.name + '</h5><p>Size ' + l.size + ' · ' + egp(p.price) + '</p>' +
          '<div class="qty"><button data-act="minus">−</button><span>' + l.qty + '</span><button data-act="plus">+</button></div></div>' +
        '<strong>' + egp(p.price * l.qty) + '</strong>';
      d.querySelector('[data-act="minus"]').addEventListener('click', () => {
        l.qty -= 1; if (l.qty <= 0) cart.splice(i, 1); saveCart(); paintCart();
      });
      d.querySelector('[data-act="plus"]').addEventListener('click', () => { l.qty += 1; saveCart(); paintCart(); });
      el.cartItems.appendChild(d);
    });
    el.cartTotal.textContent = egp(total);
  }

  function openCart() { el.cart.classList.add('is-on'); el.scrim.classList.add('is-on'); el.cart.setAttribute('aria-hidden', 'false'); }
  function closeCart() { el.cart.classList.remove('is-on'); el.scrim.classList.remove('is-on'); el.cart.setAttribute('aria-hidden', 'true'); }
  el.bagBtn.addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  el.scrim.addEventListener('click', closeCart);
  $('#checkout').addEventListener('click', () => toast('Demo store — no payment is taken'));

  el.wrAdd.addEventListener('click', () => { addToCart(currentId, sizeOf[currentId]); });

  /* ---------------- toast ---------------- */
  let toastT;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.toast.classList.remove('is-on'), 2200);
  }


  /* ---------------- loading screen ---------------- */
  function hideLoader() {
    if (!el.loader || el.loader.classList.contains('is-done')) return;
    el.loader.classList.add('is-done');
    setTimeout(function () { if (el.loader && el.loader.parentNode) el.loader.parentNode.removeChild(el.loader); }, 1500);
  }
  function initLoader() {
    if (!el.loader) return;
    if (STATIC) { if (el.loader.parentNode) el.loader.parentNode.removeChild(el.loader); return; }
    if (document.readyState === 'complete') setTimeout(hideLoader, 700);
    else window.addEventListener('load', function () { setTimeout(hideLoader, 520); });
    setTimeout(hideLoader, 4200);
  }

  /* ---------------- custom cursor ---------------- */
  function initCursor() {
    if (!el.cursor || !el.ring) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.body.classList.add('has-cursor');
    var x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = null;
    function loop() {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      el.ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px) translate(-50%,-50%)';
      raf = (Math.abs(x - rx) > 0.3 || Math.abs(y - ry) > 0.3) ? requestAnimationFrame(loop) : null;
    }
    document.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      el.cursor.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)';
      if (!raf) raf = requestAnimationFrame(loop);
    });
    var GROW = '.hanger,.card,.stage-img,.swatch,.size,.wr-size,.wr-sw,.cta,.wr-add,.wr-tab,.filter,.nextcard,.arrow,.ed-img,.pdp-media img';
    document.addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest(GROW);
      document.body.classList.toggle('cur-grow', !!t);
    });
    document.addEventListener('mouseleave', function () { document.body.classList.remove('has-cursor'); });
    document.addEventListener('mouseenter', function () { document.body.classList.add('has-cursor'); });
  }

  /* ---------------- parallax: hero layers + editorial images ---------------- */
  function initParallax() {
    if (reduced) return;
    var hero = el.hero;
    var eds = [].slice.call(document.querySelectorAll('[data-ed]'));
    var sy = 0, mx = 0, my = 0, tx = 0, ty = 0, raf = null;
    function frame() {
      raf = null;
      tx += (mx - tx) * 0.1; ty += (my - ty) * 0.1;
      if (el.stagePar) el.stagePar.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + (ty - sy * 0.05).toFixed(2) + 'px,0)';
      if (el.title) el.title.style.transform = 'translate3d(' + (tx * -0.22).toFixed(2) + 'px,' + (sy * 0.055).toFixed(2) + 'px,0)';
      if (el.heroBg) el.heroBg.style.transform = 'translate3d(0,' + (sy * 0.22).toFixed(2) + 'px,0) scale(1.03)';
      var vh = innerHeight;
      eds.forEach(function (ed) {
        var r = ed.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        var img = ed.querySelector('.ed-img') || ed.querySelector('.ed-pair');
        if (img) img.style.transform = 'translate3d(0,' + (p * -46).toFixed(1) + 'px,0)';
      });
      if (Math.abs(mx - tx) > 0.4 || Math.abs(my - ty) > 0.4) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    window.addEventListener('scroll', function () { sy = Math.min(window.scrollY, innerHeight * 1.4); kick(); }, { passive: true });
    if (hero) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * 30;
        my = ((e.clientY - r.top) / r.height - 0.5) * 20;
        kick();
      });
      hero.addEventListener('pointerleave', function () { mx = 0; my = 0; kick(); });
    }
    kick();
  }

  /* ---------------- reveal on scroll + wardrobe opens itself ---------------- */
  function initReveals() {
    var eds = [].slice.call(document.querySelectorAll('[data-ed]'));
    if (!('IntersectionObserver' in window)) { eds.forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.25 });
    eds.forEach(function (e) { io.observe(e); });

    var wr = document.getElementById('wardrobe');
    if (wr && !STATIC) {
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { setWardrobe(true); io2.disconnect(); } });
      }, { threshold: 0.42 });
      io2.observe(wr);
    }
  }

  /* ---------------- boot ---------------- */
  buildTabs();
  if (activeTab !== 'All') {
    const l = itemsForTab(activeTab);
    if (l.length && !l.some(p => p.id === currentId)) currentId = l[0].id;
  }
  buildHangers(false);
  paintGrid();
  buildSwatches(el.swatches, HERO, 'swatch', id => setCurrent(id));
  setCurrent(currentId, { animateHero: false });
  loadHeroImage(currentId);
  paintCart();
  el.img.onload = placeShadow;
  window.addEventListener('resize', placeShadow);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeShadow);

  if (STATIC) document.body.classList.add('no-anim');
  const view = q.get('view');
  if (view) document.body.classList.add('view-' + view);
  if (q.get('wr') === 'open') setWardrobe(true);
  if (q.get('pdp')) openPdp(currentId);
  if (q.get('cart') === 'open' && cart.length) openCart();
  if (q.get('hover')) {
    const h = el.hangers.querySelector('.hanger[data-id="' + q.get('hover') + '"]');
    if (h) { h.classList.add('is-hover'); centerHanger(h, true); }
  }

  intro();
  initLoader();
  initCursor();
  initParallax();
  initReveals();

  if (q.has('dbg')) {
    setTimeout(function () {
      const r = n => { const b = n.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height), Math.round(b.top)]; };
      const img = el.hangers.querySelector('img');
      document.title = JSON.stringify({
        rail: r(el.hangers.parentElement), hangers: r(el.hangers),
        hanger: r(el.hangers.children[0] || document.body), img: img ? r(img) : null,
        nat: img ? [img.naturalWidth, img.naturalHeight] : null,
        interior: r($('.wr-interior')), sw: el.hangers.scrollWidth, cw: el.hangers.clientWidth
      });
    }, 1500);
  }
})();
