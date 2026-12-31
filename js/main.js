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
    wrTabs: $('#wrTabs'), hangers: $('#hangers'),
    wrImg: $('#wrImg'), wrSizer: $('#wrSizer'), wrCode: $('#wrCode'), wrName: $('#wrName'),
    wrWas: $('#wrWas'), wrPrice: $('#wrPrice'), wrSwatches: $('#wrSwatches'),
    wrSizes: $('#wrSizes'), wrAdd: $('#wrAdd'), wrFit: $('#wrFit'),
    lbTrack: $('#lbTrack'),
    cart: $('#cart'), cartItems: $('#cartItems'), cartTotal: $('#cartTotal'),
    cartCount: $('#cartCount'), bagCount: $('#bagCount'), bagBtn: $('#bagBtn'), scrim: $('#scrim'),
    pdp: $('#pdp'), pdpImg: $('#pdpImg'), pdpCode: $('#pdpCode'), pdpName: $('#pdpName'),
    pdpWas: $('#pdpWas'), pdpPrice: $('#pdpPrice'), pdpBlurb: $('#pdpBlurb'),
    pdpSwatches: $('#pdpSwatches'), pdpSizes: $('#pdpSizes'), pdpAdd: $('#pdpAdd'),
    toast: $('#toast')
  };

  const egp = n => 'EGP ' + n.toLocaleString('en-US');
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
    if (el.wrFit) el.wrFit.textContent = 'Size ' + sizeOf[id] + ' · shown at ' + Math.round(k * 100) + '%';
  }

  function paintHero() {
    const p = byId[currentId];
    el.priceNow.textContent = egp(p.price);
    el.priceOld.textContent = egp(p.was);
    el.pname.textContent = p.name;
    el.pcode.textContent = 'CODE ' + p.code;
    el.idxNow.textContent = String(heroIndex() + 1).padStart(2, '0');
    renderSizes(el.sizeChips, p, 'size');
    const nxt = HERO[(heroIndex() + 1) % HERO.length];
    el.nextThumb.src = 'assets/p/' + nxt.id + '.webp';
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
      im.src = 'assets/p/' + id + '.webp';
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

    const already = el.img.getAttribute('src') === 'assets/p/' + id + '.webp';
    if (opts.fromHero || (prevId === id && already)) return;
    if (opts.animateHero === false) { await loadHeroImage(id); return; }

    if (busy) { loadHeroImage(id); return; }
    busy = true;
    const dir = opts.dir || 1;
    await new Promise(r => gsap.to(el.img, { y: dir * -24, opacity: 0, rotate: dir * 2.2, scale: 0.97, duration: 0.32, ease: 'power2.in', onComplete: r }));
    gsap.to(el.shadow, { opacity: 0, duration: 0.25 });
    await loadHeroImage(id);
    gsap.set(el.img, { y: dir * 30, opacity: 0, rotate: dir * -2, scale: 1.015 });
    gsap.to(el.img, { y: 0, opacity: 1, rotate: 0, scale: 1, duration: 0.8, ease: 'power3.out', onComplete: () => { busy = false; } });
    gsap.to(el.shadow, { opacity: 1, scaleX: 1, duration: 0.6, delay: 0.15, ease: 'power2.out' });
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
      const list = itemsForTab(t);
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
    const list = itemsForTab(activeTab);
    list.forEach(p => {
      const b = document.createElement('button');
      b.className = 'hanger' + (p.id === currentId ? ' is-on' : '');
      b.dataset.id = p.id;
      b.dataset.cat = p.cat;
      b.setAttribute('aria-label', p.name + ' — ' + p.cat);
      b.innerHTML = '<span class="h-float"><img src="assets/p/' + p.id + '.webp" alt=""></span>';
      b.addEventListener('click', () => { setCurrent(p.id, { dir: 1 }); centerHanger(b); });
      el.hangers.appendChild(b);
    });
    floatHangers();
    markRail();
    el.hangers.addEventListener('scroll', markRail, { passive: true });
    if (animate && !reduced) {
      gsap.fromTo(el.hangers.children, { y: 26, opacity: 0, rotate: -4 },
        { y: 0, opacity: 1, rotate: 0, duration: 0.75, stagger: 0.035, ease: 'power3.out', clearProps: 'transform' });
    }
    const on = el.hangers.querySelector('.hanger.is-on');
    if (on) centerHanger(on, true);
  }

  function markRail() {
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
    if (reduced) return;
    el.hangers.querySelectorAll('.h-float').forEach((f, i) => {
      const isTee = f.parentElement.dataset.cat === 'T-Shirts';
      const amp = isTee ? 7 : 4;
      const t = gsap.to(f, {
        y: -amp - Math.random() * 3,
        rotate: (Math.random() > 0.5 ? 1 : -1) * (1 + Math.random() * 1.4),
        duration: 2.6 + Math.random() * 2.2,
        delay: i * 0.06,
        repeat: -1, yoyo: true, ease: 'sine.inOut'
      });
      hangerTweens.push(t);
    });
  }

  function setTab(t) {
    activeTab = t;
    [...el.wrTabs.children].forEach(b => {
      const on = b.dataset.tab === t;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    buildHangers(true);
    paintWard();
  }

  function paintWard() {
    const p = byId[currentId];
    el.wrImg.src = 'assets/p/' + p.id + '.webp';
    el.wrImg.alt = p.name;
    el.wrCode.textContent = 'CODE ' + p.code;
    el.wrName.textContent = p.name;
    el.wrWas.textContent = egp(p.was);
    el.wrPrice.textContent = egp(p.price);
    buildSwatches(el.wrSwatches, ALL.filter(x => x.cat === p.cat), 'wr-sw', id => setCurrent(id));
    renderSizes(el.wrSizes, p, 'wr-size');
    applySizeScale(p.id);
    [...el.hangers.children].forEach(h => h.classList.toggle('is-on', h.dataset.id === currentId));
    if (el.wrFit) el.wrFit.textContent = 'Size ' + sizeOf[p.id] + ' · shown at ' + Math.round(scaleOf(sizeOf[p.id]) * 100) + '%';
  }

  let wrOpen = false;
  function setWardrobe(open) {
    wrOpen = open;
    el.cabinet.classList.toggle('is-open', open);
    el.wrToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    el.wrToggleLabel.textContent = open ? 'Close the wardrobe' : 'Open the wardrobe';
    if (reduced) return;
    if (STATIC) { gsap.set([el.wrSizer, '.wr-info', el.wrTabs.children, el.hangers.children], { clearProps: 'all' }); return; }
    if (open) {
      const tl = gsap.timeline({ delay: 0.5 });
      tl.fromTo(el.wrTabs.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power2.out' })
        .fromTo(el.hangers.children, { y: 30, opacity: 0, rotate: -4 }, { y: 0, opacity: 1, rotate: 0, duration: 0.8, stagger: 0.03, ease: 'power3.out', clearProps: 'transform' }, 0.1)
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
  let activeCat = 'All';
  cats.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'filter' + (i === 0 ? ' is-on' : '');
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
          '<span class="card-code">' + c.code + '</span>' +
          '<img src="assets/p/' + c.id + '.webp" alt="' + c.name + '" loading="lazy">' +
          '<span class="card-add" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span>' +
        '</div>' +
        '<div class="card-foot"><span class="card-name">' + c.name + '</span>' +
        '<span class="card-price">' + egp(c.price) + '</span></div>';
      a.addEventListener('click', e => { e.preventDefault(); openPdp(c.id); });
      el.grid.appendChild(a);
    });
  }

  /* ---------------- lookbook ---------------- */
  function paintLookbook() {
    (window.LOOKBOOK || []).forEach(l => {
      const d = document.createElement('div');
      d.className = 'lb-item';
      d.innerHTML = '<img src="assets/look/' + l.img + '.webp" alt="' + l.caption + '" loading="lazy"><p>' + l.caption + '</p>';
      el.lbTrack.appendChild(d);
    });
  }

  /* ---------------- product page ---------------- */
  function paintPdp() {
    const p = byId[currentId];
    el.pdpImg.src = 'assets/p/' + p.id + '.webp';
    el.pdpImg.alt = p.name;
    el.pdpCode.textContent = 'CODE ' + p.code;
    el.pdpName.textContent = p.name;
    el.pdpWas.textContent = egp(p.was);
    el.pdpPrice.textContent = egp(p.price);
    el.pdpBlurb.textContent = p.blurb;
    buildSwatches(el.pdpSwatches, ALL.filter(x => x.cat === p.cat), 'wr-sw', id => setCurrent(id, { animateHero: false }));
    renderSizes(el.pdpSizes, p, 'wr-size');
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
        '<img src="assets/p/' + p.id + '.webp" alt="">' +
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

  /* ---------------- boot ---------------- */
  buildTabs();
  buildHangers(false);
  paintGrid();
  paintLookbook();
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
  if (q.get('cart') === 'open' && cart.length) openCart();
  if (q.get('hover')) {
    const h = el.hangers.querySelector('.hanger[data-id="' + q.get('hover') + '"]');
    if (h) { h.classList.add('is-hover'); centerHanger(h, true); }
  }

  intro();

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
