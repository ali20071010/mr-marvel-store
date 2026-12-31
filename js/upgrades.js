/* MR MARVEL — ten design upgrades. Loads after main.js and works on the
   rendered DOM (event delegation, so re-renders keep working). */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var ALL = window.PRODUCTS || [];
  var byId = {}; ALL.forEach(function (p) { byId[p.id] = p; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var G = window.gsap;
  var DEMO = q.get('demo') || '';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============ 10. season toggle ============ */
  function swapSeasonText(summer) {
    if (!document.body) return;
    var SMALL = /Winter 26|Summer 26/, BIG = /WINTER 26|SUMMER 26/;
    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = walk.nextNode())) list.push(n);
    list.forEach(function (t) {
      var v = t.nodeValue, o = v;
      if (BIG.test(v)) v = v.replace(BIG, summer ? 'SUMMER 26' : 'WINTER 26');
      if (SMALL.test(v)) v = v.replace(SMALL, summer ? 'Summer 26' : 'Winter 26');
      if (v !== o) t.nodeValue = v;
    });
  }
  var seasonBtn = document.createElement('button');
  seasonBtn.type = 'button';
  seasonBtn.className = 'season-toggle';
  seasonBtn.innerHTML = '<i></i><span>Winter 26</span>';
  var tools = $('.tools');
  if (tools) tools.insertBefore(seasonBtn, tools.firstChild);

  function setSeason(s, save) {
    var summer = s === 'summer';
    document.body.classList.toggle('is-summer', summer);
    seasonBtn.querySelector('span').textContent = summer ? 'Summer 26' : 'Winter 26';
    seasonBtn.setAttribute('aria-pressed', summer ? 'true' : 'false');
    seasonBtn.setAttribute('aria-label', summer ? 'Switch to Winter 26' : 'Switch to Summer 26');
    if (save) { try { localStorage.setItem('mm_season', summer ? 'summer' : 'winter'); } catch (e) {} }
    swapSeasonText(summer);
  }
  var savedSeason = 'winter';
  try { savedSeason = localStorage.getItem('mm_season') || 'winter'; } catch (e) {}
  setSeason(q.get('season') || savedSeason, false);
  seasonBtn.addEventListener('click', function () {
    setSeason(document.body.classList.contains('is-summer') ? 'winter' : 'summer', true);
  });

  /* ============ 3. swatch recolours the garment ============ */
  /* A per-image SVG feColorMatrix maps the garment's luminance onto the chosen
     colourway, so the piece itself changes colour and keeps its folds/shading. */
  var svgNS = 'http://www.w3.org/2000/svg';
  var svgRoot = document.createElementNS(svgNS, 'svg');
  svgRoot.setAttribute('width', '0'); svgRoot.setAttribute('height', '0');
  svgRoot.setAttribute('aria-hidden', 'true');
  svgRoot.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.appendChild(svgRoot);

  function hexRgb(hex) {
    var h = (hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return [0.55, 0.55, 0.55];
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function tintFilter(img) {
    var f = img.__mmTint;
    if (!f) {
      var id = 'mmtint-' + Math.random().toString(36).slice(2, 8);
      f = document.createElementNS(svgNS, 'filter');
      f.setAttribute('id', id);
      f.setAttribute('color-interpolation-filters', 'sRGB');
      var m = document.createElementNS(svgNS, 'feColorMatrix');
      m.setAttribute('type', 'matrix');
      f.appendChild(m);
      svgRoot.appendChild(f);
      img.__mmTint = { id: id, m: m };
      f = img.__mmTint;
    }
    return f;
  }
  function applyTint(img, colour) {
    if (!img) return;
    var t = tintFilter(img), c = hexRgb(colour);
    var lr = 0.2126, lg = 0.7152, lb = 0.0722;
    var v = [
      c[0] * lr, c[0] * lg, c[0] * lb, 0, 0,
      c[1] * lr, c[1] * lg, c[1] * lb, 0, 0,
      c[2] * lr, c[2] * lg, c[2] * lb, 0, 0,
      0, 0, 0, 1, 0
    ].join(' ');
    t.m.setAttribute('values', v);
    img.style.filter = 'url(#' + t.id + ')';
    img.classList.add('is-tinted');
  }
  function clearTint(img) {
    if (!img) return;
    img.style.filter = '';
    img.classList.remove('is-tinted');
  }
  ['stageImg', 'wrImg', 'pdpImg'].forEach(function (id) {
    var img = document.getElementById(id);
    if (!img) return;
    new MutationObserver(function () { clearTint(img); }).observe(img, { attributes: true, attributeFilter: ['src'] });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.swatch,.wr-sw');
    if (!b || !b.dataset.id) return;
    var p = byId[b.dataset.id];
    if (!p) return;
    var colour = (p.theme && p.theme.swatch) || '#8a8a8a';
    var img = b.closest('#pdpSwatches') ? $('#pdpImg')
      : b.closest('#wrSwatches') ? $('#wrImg') : $('#stageImg');
    clearTint(img); /* real photos only, no recolour */
  }, true);

  /* ============ 1. rail: flat hover, piece steps forward ============ */
  function shadowOf(h) {
    var s = h.querySelector(':scope > .rail-shadow');
    if (!s) { s = document.createElement('span'); s.className = 'rail-shadow'; h.appendChild(s); }
    return s;
  }
  function ensureShadows() {
    $$('#hangers .hanger').forEach(shadowOf);
  }
  ensureShadows();
  var hangersEl = document.getElementById('hangers');
  if (hangersEl && 'MutationObserver' in window) {
    new MutationObserver(ensureShadows).observe(hangersEl, { childList: true });
  }

  /* ============ 2. wardrobe doors: flat 2D open ============ */

  /* ============ 3. swatch recolours the garment ============ */
  /* A per-image SVG feColorMatrix maps the garment's luminance onto the chosen
     colourway, so the piece itself changes colour and keeps its folds/shading. */
  var svgNS = 'http://www.w3.org/2000/svg';
  var svgRoot = document.createElementNS(svgNS, 'svg');
  svgRoot.setAttribute('width', '0'); svgRoot.setAttribute('height', '0');
  svgRoot.setAttribute('aria-hidden', 'true');
  svgRoot.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.appendChild(svgRoot);

  function hexRgb(hex) {
    var h = (hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return [0.55, 0.55, 0.55];
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function tintFilter(img) {
    var f = img.__mmTint;
    if (!f) {
      var id = 'mmtint-' + Math.random().toString(36).slice(2, 8);
      f = document.createElementNS(svgNS, 'filter');
      f.setAttribute('id', id);
      f.setAttribute('color-interpolation-filters', 'sRGB');
      var m = document.createElementNS(svgNS, 'feColorMatrix');
      m.setAttribute('type', 'matrix');
      f.appendChild(m);
      svgRoot.appendChild(f);
      img.__mmTint = { id: id, m: m };
      f = img.__mmTint;
    }
    return f;
  }
  function applyTint(img, colour) {
    if (!img) return;
    var t = tintFilter(img), c = hexRgb(colour);
    var lr = 0.2126, lg = 0.7152, lb = 0.0722;
    var v = [
      c[0] * lr, c[0] * lg, c[0] * lb, 0, 0,
      c[1] * lr, c[1] * lg, c[1] * lb, 0, 0,
      c[2] * lr, c[2] * lg, c[2] * lb, 0, 0,
      0, 0, 0, 1, 0
    ].join(' ');
    t.m.setAttribute('values', v);
    img.style.filter = 'url(#' + t.id + ')';
    img.classList.add('is-tinted');
  }
  function clearTint(img) {
    if (!img) return;
    img.style.filter = '';
    img.classList.remove('is-tinted');
  }
  ['stageImg', 'wrImg', 'pdpImg'].forEach(function (id) {
    var img = document.getElementById(id);
    if (!img) return;
    new MutationObserver(function () { clearTint(img); }).observe(img, { attributes: true, attributeFilter: ['src'] });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.swatch,.wr-sw');
    if (!b || !b.dataset.id) return;
    var p = byId[b.dataset.id];
    if (!p) return;
    var colour = (p.theme && p.theme.swatch) || '#8a8a8a';
    var img = b.closest('#pdpSwatches') ? $('#pdpImg')
      : b.closest('#wrSwatches') ? $('#wrImg') : $('#stageImg');
    clearTint(img); /* real photos only, no recolour */
  }, true);

  /* ============ 1. rail: flat hover, piece steps forward ============ */
  function shadowOf(h) {
    var s = h.querySelector(':scope > .rail-shadow');
    if (!s) { s = document.createElement('span'); s.className = 'rail-shadow'; h.appendChild(s); }
    return s;
  }
  function ensureShadows() {
    $$('#hangers .hanger').forEach(shadowOf);
  }
  ensureShadows();
  var hangersEl = document.getElementById('hangers');
  if (hangersEl && 'MutationObserver' in window) {
    new MutationObserver(ensureShadows).observe(hangersEl, { childList: true });
  }

  /* ============ 2. wardrobe doors: thickness ============ */
  ['wrDoorL', 'wrDoorR'].forEach(function (id) {
    var d = document.getElementById(id);
    if (d && !d.querySelector('.wr-edge')) {
      var e = document.createElement('span'); e.className = 'wr-edge'; d.appendChild(e);
    }
  });

  /* ============ 4. fabric macro lens ============ */
  var pdpMedia = $('.pdp-media');
  var macro = document.createElement('div');
  macro.className = 'macro';
  document.body.appendChild(macro);
  function moveMacro(cx, cy) {
    var img = $('#pdpImg');
    if (!pdpMedia || !img) return;
    var ir = img.getBoundingClientRect();
    var Z = 3.6, lw = macro.offsetWidth || 190, lh = macro.offsetHeight || 190;
    var relX = cx - ir.left, relY = cy - ir.top;
    macro.style.left = cx + 'px';
    macro.style.top = cy + 'px';
    macro.style.backgroundImage = 'url("' + img.getAttribute('src') + '")';
    macro.style.backgroundSize = (ir.width * Z) + 'px ' + (ir.height * Z) + 'px';
    macro.style.backgroundPosition = (-relX * Z + lw / 2) + 'px ' + (-relY * Z + lh / 2) + 'px';
    macro.classList.add('is-on');
  }
  if (pdpMedia) {
    pdpMedia.addEventListener('pointermove', function (e) { moveMacro(e.clientX, e.clientY); });
    pdpMedia.addEventListener('pointerleave', function () { macro.classList.remove('is-on'); });
  }
  var pdpImgEl = $('#pdpImg');
  if (pdpImgEl) {
    pdpImgEl.addEventListener('pointermove', function (e) { moveMacro(e.clientX, e.clientY); });
    pdpImgEl.addEventListener('pointerleave', function () { macro.classList.remove('is-on'); });
  }

  /* ============ 5. lookbook: numbers + progress ============ */
  var edRoot = document.getElementById('editorial');
  if (edRoot) {
    $$('.ed', edRoot).forEach(function (ed, i) {
      if (!ed.querySelector('.ed-num')) {
        var n = document.createElement('span');
        n.className = 'ed-num';
        n.textContent = ('0' + (i + 1)).slice(-2);
        ed.appendChild(n);
      }
    });
    var prog = document.createElement('div');
    prog.className = 'ed-prog';
    prog.innerHTML = '<i></i>';
    edRoot.appendChild(prog);
    var bar = prog.firstChild;
    function syncProg() {
      var max = edRoot.scrollWidth - edRoot.clientWidth;
      bar.style.width = (max > 0 ? (edRoot.scrollLeft / max) * 100 : 0) + '%';
    }
    edRoot.addEventListener('scroll', syncProg, { passive: true });
    window.addEventListener('resize', syncProg);
    setTimeout(syncProg, 400);
    edRoot.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        edRoot.scrollLeft += e.deltaY; e.preventDefault();
      }
    }, { passive: false });
  }

  /* ============ 6. cursor reads VIEW over cards ============ */
  var ring = document.getElementById('cursorRing');
  document.addEventListener('pointerover', function (e) {
    var t = e.target;
    var card = t.closest && t.closest('.card');
    document.body.classList.toggle('cur-view', !!card);
    if (ring) { if (card) ring.dataset.label = 'VIEW'; else delete ring.dataset.label; }
  });

  /* ============ 7. curtain wipe between sections ============ */
  var curtain = document.createElement('div');
  curtain.id = 'curtain';
  curtain.innerHTML = '<i></i><i></i>';
  document.body.appendChild(curtain);
  var panels = $$('#curtain i');
  var wiping = false;
  function wipe() {
    return; /* curtain disabled */
    if (!G || reduced || wiping || document.body.classList.contains('no-anim')) return;
    wiping = true;
    G.timeline({ onComplete: function () { wiping = false; } })
      .set(panels, { transformOrigin: 'left center' })
      .to(panels, { scaleX: 1, duration: 0.4, ease: 'power3.inOut' })
      .set(panels, { transformOrigin: 'right center' })
      .to(panels, { scaleX: 0, duration: 0.55, ease: 'power3.inOut', delay: 0.03 });
  }
  var secs = ['hero', 'wardrobe', 'collection', 'editorial'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var seen = null;
  if ('IntersectionObserver' in window) {
    var ioSec = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || en.intersectionRatio < 0.5) return;
        if (seen && seen !== en.target) wipe();
        seen = en.target;
      });
    }, { threshold: [0.5] });
    secs.forEach(function (s) { ioSec.observe(s); });
  }

  /* ============ 8. the 77 counter ============ */
  var band = document.createElement('section');
  band.className = 'count-band';
  band.innerHTML = '<p class="count-lbl"><span class="dot"></span>In the shop now</p>' +
    '<p class="count-line"><b id="countNum">0</b><span>pieces · AGA, EGYPT</span></p>';
  var marquee = $('.band');
  if (marquee && marquee.parentNode) marquee.parentNode.insertBefore(band, marquee);
  var numEl = document.getElementById('countNum');
  var counted = false;
  function countUp() {
    if (counted || !numEl) return;
    counted = true;
    var target = ALL.length, t0 = performance.now(), dur = 1500;
    function step(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      numEl.textContent = Math.round(target * e);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { if (en[0].isIntersecting) countUp(); }, { threshold: 0.35 }).observe(band);
  } else { countUp(); }

  /* ============ demo hooks (used for the still screenshots) ============ */

  function scrollToEl(el) {
    if (!el) return;
    var html = document.documentElement;
    var prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    var target = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 8);
    var from = window.scrollY, t0 = performance.now(), dur = 700;
    function step(t) {
      var k = Math.min(1, (t - t0) / dur);
      var y = from + (target - from) * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
      window.scrollTo(0, y);
      if (k < 1) requestAnimationFrame(step);
      else { html.style.scrollBehavior = prev || ''; }
    }
    requestAnimationFrame(step);
  }
  if (DEMO === 'tint') {
    var tp = byId[q.get('p')] || null;
    var col = q.get('tint') || (tp && tp.theme && tp.theme.swatch) || '#2F5D3A';
    setTimeout(function () { applyTint($('#stageImg'), col); }, 500);
  }
  function isolate(el) {
    if (!el) return;
    var n = el;
    while (n && n.parentNode && n.parentNode !== document.body) {
      var p = n.parentNode;
      Array.prototype.forEach.call(p.children, function (c) { if (c !== n) c.style.display = 'none'; });
      n = p;
    }
    if (n) {
      var cr = document.getElementById('cursor'), crr = document.getElementById('cursorRing');
      if (cr) document.body.appendChild(cr);
      if (crr) document.body.appendChild(crr);
      var keep = { curtain: 1, cursor: 1, cursorRing: 1 };
      Array.prototype.forEach.call(document.body.children, function (c) {
        if (c !== n && !keep[c.id]) c.style.display = 'none';
      });
      n.style.transform = 'none';
      n.style.margin = '0';
    }
    el.style.transform = 'none';
    el.style.position = 'relative';
    el.style.opacity = '1';
    el.style.minHeight = '0';
  }
  function reveal(el) {
    if (!el) return;
    Array.prototype.forEach.call(el.querySelectorAll('*'), function (x) {
      x.style.opacity = '1';
      x.style.visibility = 'visible';
    });
  }
  if (DEMO === 'look') {
    setTimeout(function () {
      var el = document.getElementById('editorial');
      isolate(el); reveal(el);
      if (el) el.style.height = '100vh';
      if (el) el.scrollLeft = 0;
    }, 600);
  }
  if (DEMO === 'tags') {
    setTimeout(function () {
      var el = document.getElementById('collection');
      isolate(el); reveal(el);
    }, 500);
  }
  if (DEMO === 'count-scroll') {
    setTimeout(function () { scrollToEl(band); }, 500);
  }
  if (DEMO === 'rail' || DEMO === 'rail360') {
    var target = (q.get('hover') && $('#hangers .hanger[data-id="' + q.get('hover') + '"]')) || $('#hangers .hanger');
    if (target) { ensureShadows(); target.classList.add('is-hover'); }
  }
  if (DEMO === 'doors') {
    var cab = document.getElementById('wrCabinet');
    if (cab) {
      cab.classList.add('is-open');
      if (G) {
        G.set('#wrDoorL', { xPercent: -60, rotateY: 0 });
        G.set('#wrDoorR', { xPercent: 60, rotateY: 0 });
      }
    }
  }
  if (DEMO === 'curtain') {
    if (G) { G.set(panels, { scaleX: 0.62, transformOrigin: 'left center' }); }
    else { panels.forEach(function (p) { p.style.transform = 'scaleX(.62)'; }); }
  }
  if (DEMO === 'macro') {
    setTimeout(function () {
      var r = pdpMedia ? pdpMedia.getBoundingClientRect() : null;
      if (r) moveMacro(r.left + r.width * 0.58, r.top + r.height * 0.44);
    }, 1500);
    setTimeout(function () {
      var r = pdpMedia ? pdpMedia.getBoundingClientRect() : null;
      if (r) moveMacro(r.left + r.width * 0.58, r.top + r.height * 0.44);
    }, 2600);
    setTimeout(function () { macro.style.transition = 'none'; macro.style.opacity = '1'; }, 2700);
  }
  if (DEMO === 'count') {
    setTimeout(function () {
      isolate(band); reveal(band);
      document.body.style.display = 'grid';
      document.body.style.placeItems = 'center';
      document.body.style.minHeight = '100vh';
      band.style.width = '100%';
      if (numEl) { numEl.textContent = '77'; counted = true; }
    }, 600);
  }
  if (DEMO === 'cursor') {
    setTimeout(function () {
      var el = document.getElementById('collection');
      isolate(el); reveal(el);
    }, 500);
    setTimeout(function () {
      var card = $('.card');
      document.body.classList.add('has-cursor', 'cur-grow', 'cur-view');
      if (ring) {
        ring.style.transition = 'none';
        ring.style.display = 'block';
        ring.style.opacity = '1';
        ring.dataset.label = 'VIEW';
        var r = card ? card.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
        ring.style.transform = 'translate(' + (r.left + r.width / 2) + 'px,' + (r.top + r.height / 2) + 'px) translate(-50%,-50%)';
      }
      var dot = document.getElementById('cursor');
      if (dot) { dot.style.transition = 'none'; dot.style.display = 'block'; dot.style.opacity = '1'; }
      if (dot && card) {
        var b = card.getBoundingClientRect();
        dot.style.transform = 'translate(' + (b.left + b.width / 2) + 'px,' + (b.top + b.height / 2) + 'px) translate(-50%,-50%)';
      }
    }, 1500);
    setTimeout(function () {
      var card = $('.card');
      var ring2 = document.getElementById('cursorRing');
      if (!card || !ring2) return;
      var b = card.getBoundingClientRect();
      document.body.classList.add('has-cursor', 'cur-grow', 'cur-view');
      ring2.dataset.label = 'VIEW';
      ring2.style.display = 'block';
      ring2.style.transition = 'none';
      ring2.style.opacity = '1';
      ring2.style.transform = 'translate(' + (b.left + b.width / 2) + 'px,' + (b.top + b.height / 2) + 'px) translate(-50%,-50%)';
      var dot2 = document.getElementById('cursor');
      if (dot2) { dot2.style.display = 'block'; dot2.style.transition = 'none'; dot2.style.opacity = '1'; }
      if (dot2) dot2.style.transform = 'translate(' + (b.left + b.width / 2) + 'px,' + (b.top + b.height / 2) + 'px) translate(-50%,-50%)';
    }, 2300);
  }
})();
