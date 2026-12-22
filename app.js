// Page viewer. #<page> opens a page, #<page>/<n> also selects item n. All content comes from pages.js.
(() => {
  const SITE = window.SITE, PAGES = SITE.pages, TABBAR = SITE.tabbar;
  const NS = 'http://www.w3.org/2000/svg', SHOT_W = 1440, SHOT_H = 2825, R = 42;   // callout radius at 1440px, as on the sheets
  const $ = id => document.getElementById(id);
  const svg = $('svg'), panel = $('panel'), drawer = $('drawer'), backdrop = $('backdrop'), menuBtn = $('menu-btn'), search = $('search'), list = $('list');
  const greyBtn = $('grey-btn'), ver = $('ver'), overlay = $('overlay'), game = $('game');
  const params = new URLSearchParams(location.search);
  if (params.has('slide')) document.body.classList.add('slide');
  if (params.has('outline')) svg.classList.add('outline');
  let id = null, page = null, selected = null;

  // ---------- helpers ----------
  function el(tag, attrs = {}, html) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function s(tag, attrs = {}) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  }
  function shape(sh, cls) {
    if (sh.c) return s('circle', { cx: sh.c[0], cy: sh.c[1], r: sh.c[2], class: cls });
    if (sh.e) { const [x0, y0, x1, y1] = sh.e; return s('ellipse', { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2, class: cls }); }
    if (sh.r) { const [x0, y0, x1, y1, rad = 0] = sh.r; return s('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: rad, class: cls }); }
    return s('polygon', { points: sh.p.map(p => p.join(',')).join(' '), class: cls });
  }
  function badge(t) { return el('span', { class: 'badge' }, t); }
  function opens(it) { return !!(it.to || it.overlay); }   // opens a page or an info box: its number is cyan
  function dest(it) { return it.back ? page.parent : it.to; }   // the page an item opens, if any
  function trail(pid) { const t = []; for (let p = pid; p; p = PAGES[p].parent) t.unshift(p); return t; }
  function plain(html) { const d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent; }
  function parseHash() {
    const [p, n] = decodeURIComponent(location.hash.slice(1)).split('/');
    return { pid: PAGES[p] ? p : SITE.start, n: n ? Number(n) : null };
  }

  // ---------- sizing: the screenshot always fits the window ----------
  function view() { return page.view || [0, 0, SHOT_W, SHOT_H]; }
  function size() {
    const [x0, y0, x1, y1] = view(), w = x1 - x0, h = y1 - y0;
    const hdr = document.querySelector('header').offsetHeight, phone = innerWidth <= 760;
    const availH = innerHeight - hdr - (phone ? 16 : 28);
    const availW = phone ? innerWidth : innerWidth - 32 - (isList() ? 0 : 20 + 300);   // a list page has no explanations beside it
    const box = $('shot'), popup = !!page.view;
    box.classList.toggle('popup', popup);
    if (popup) {
      // a popup (cropped page) sits at its in-game spot on top of its parent's full screenshot, which is dimmed behind it
      const k = Math.min(availH / SHOT_H, availW / SHOT_W), bw = Math.floor(SHOT_W * k), bh = Math.floor(SHOT_H * k);
      Object.assign(box.style, { width: bw + 'px', height: bh + 'px' });   // the backdrop (see renderShot) fills the box
      Object.assign(svg.style, { left: Math.round(x0 * k) + 'px', top: Math.round(y0 * k) + 'px' });
      svg.setAttribute('width', Math.round(w * k)); svg.setAttribute('height', Math.round(h * k));
    } else if (isWide()) {
      // the screenshot shows only the game's header, at the top left; the list goes below it
      const W = game.offsetWidth, H = game.querySelector('.g-list').offsetTop + game.querySelector('.g-list').offsetHeight - STRIP[0];
      const k = Math.min(availH / H, availW / W);
      Object.assign(box.style, { width: Math.floor(W * k) + 'px', height: Math.floor(H * k) + 'px' });
      svg.style.left = svg.style.top = '';
      svg.setAttribute('viewBox', `0 ${STRIP[0]} ${SHOT_W} ${STRIP[1] - STRIP[0]}`);
      svg.setAttribute('width', SHOT_W * k); svg.setAttribute('height', (STRIP[1] - STRIP[0]) * k);
      game.style.transform = `translateY(${-STRIP[0] * k}px) scale(${k})`;
    } else {
      svg.setAttribute('viewBox', `${x0} ${y0} ${w} ${h}`);
      box.style.width = box.style.height = '';
      svg.style.left = svg.style.top = '';
      const k = Math.min(availH / h, availW / w);
      svg.setAttribute('width', Math.floor(w * k)); svg.setAttribute('height', Math.floor(h * k));
      if (!(page.list && document.body.classList.contains('slide'))) game.style.transform = `scale(${k})`;
    }
  }

  // a list marked wide goes wide when the window is wide enough
  const STRIP = [120, 713];   // the screenshot rows that hold the game's header (status bar to tabs)
  function isWide() { return !!(page.list && page.list.wide) && !document.body.classList.contains('slide') && innerWidth > 1000 && innerWidth > innerHeight * 1.2; }
  addEventListener('resize', () => { if (!page) return; if (isWide() !== game.classList.contains('wide')) renderGame(); size(); });

  // ---------- screenshot ----------
  function renderShot() {
    svg.replaceChildren();
    const [x0, y0, x1, y1] = view();
    svg.setAttribute('viewBox', `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
    svg.setAttribute('aria-label', page.title + ' screenshot');
    // m-lit: everything dark except the lit shapes. m-spot: everything but the spotlighted item's, to darken them while one is spotlighted
    const defs = s('defs'), all = s('mask', { id: 'm-lit' }), spot = s('mask', { id: 'm-spot' });
    all.append(s('rect', { x: 0, y: 0, width: SHOT_W, height: SHOT_H, fill: '#fff' }));
    // fully lit unless "Show only interactable elements" is on (svg.grey); a spotlighted item always darkens everything else
    spot.append(s('rect', { x: 0, y: 0, width: SHOT_W, height: SHOT_H, fill: '#fff', class: 'spot-all' }));   // off while grey, so the background isn't darkened twice
    const fill = (sh, c) => { const k = shape(sh, ''); k.setAttribute('fill', c); return k; };
    const bar = [{ r: [0, TABBAR.top, SHOT_W, SHOT_H, 0] }, ...TABBAR.badges, ...((page.view ? PAGES[page.parent] : page).tabbadges || [])];   // the tab bar is always lit
    for (const sh of [...(page.lit || []), ...bar]) { all.append(fill(sh, '#000')); spot.append(fill(sh, '#fff')); }   // a spotlighted item dims these too
    for (const t of page.taps || []) { all.append(fill(t.shape, '#000')); spot.append(fill(t.shape, '#fff')); }   // unnumbered buttons are lit too
    for (const it of page.items) for (const sh of it.lit) { all.append(fill(sh, '#000')); spot.append(fill(sh, '#fff')); }
    for (const it of page.items) for (const sh of it.lit) {   // drawn last, so a spotlighted item is never covered by a neighbor
      const k = fill(sh, '#000'); k.setAttribute('data-n', it.n); k.style.display = 'none'; spot.append(k);
    }
    defs.append(all, spot); svg.append(defs);
    svg.append(s('image', { href: page.shot, x: 0, y: 0, width: SHOT_W, height: SHOT_H }));
    svg.append(s('rect', { x: 0, y: 0, width: SHOT_W, height: SHOT_H, class: 'dim grey-out', mask: 'url(#m-lit)' }));
    const sp = s('rect', { x: 0, y: 0, width: SHOT_W, height: SHOT_H, class: 'dim spot', mask: 'url(#m-spot)', id: 'spot' });
    sp.style.opacity = 0; svg.append(sp);

    // tap areas: every explained element (opens its page, or selects its explanation), then close/back buttons
    // largest first, so a small element sitting on a big one (Shortcut on Quest) stays tappable
    const area = sh => sh.c ? Math.PI * sh.c[2] ** 2 : sh.e ? (sh.e[2] - sh.e[0]) * (sh.e[3] - sh.e[1]) * .785
      : sh.r ? (sh.r[2] - sh.r[0]) * (sh.r[3] - sh.r[1])
      : Math.abs(sh.p.reduce((s, [x, y], i) => { const [u, v] = sh.p[(i + 1) % sh.p.length]; return s + x * v - u * y; }, 0)) / 2;
    // an item's lit area opens its page, or selects it when it has none (or when only its tap area opens the page)
    const taps = [];
    for (const it of page.items) {
      const direct = dest(it) && !it.tap;
      taps.push({ shapes: it.lit, to: direct ? dest(it) : null, it });
      if (it.to && it.tap) taps.push({ shapes: [it.tap], to: it.to, it });
    }
    taps.sort((a, b) => Math.max(...b.shapes.map(area)) - Math.max(...a.shapes.map(area)));
    for (const tp of taps) {
      const a = s('a', { href: tp.to ? '#' + tp.to : `#${id}/${tp.it.n}`, 'aria-label': tp.to ? 'Open ' + PAGES[tp.to].title : tp.it.name });
      for (const sh of tp.shapes) a.append(shape(sh, 'tap' + (tp.to || tp.it.overlay ? ' link' : '')));
      if (!tp.to) a.addEventListener('click', ev => { ev.preventDefault(); select(tp.it.n, true); if (tp.it.overlay) showOverlay(tp.it); });
      svg.append(a);
    }
    const tabs = (into) => { for (const t of TABBAR.tabs) if (t.to !== id) {
      const a = s('a', { href: '#' + t.to, 'aria-label': t.label + ' tab' }); a.append(shape({ r: t.r }, 'tap link')); into.append(a);
    } };
    // a popup sits on its parent's screenshot, dimmed except the tab bar, which stays tappable; any other page gets the tabs on its own
    const back = $('popup-bg'); back.replaceChildren(); back.toggleAttribute('hidden', !page.view);   // an svg has no .hidden property
    if (page.view) {
      const m = s('mask', { id: 'm-back' });
      m.append(s('rect', { x: 0, y: 0, width: SHOT_W, height: SHOT_H, fill: '#fff' }));
      for (const sh of bar) m.append(fill(sh, '#000'));
      const d = s('defs'); d.append(m);
      back.append(d, s('image', { href: PAGES[page.parent].shot, x: 0, y: 0, width: SHOT_W, height: SHOT_H, preserveAspectRatio: 'none' }),
        s('rect', { x: 0, y: 0, width: SHOT_W, height: SHOT_H, fill: '#000', opacity: .6, mask: 'url(#m-back)' }));
      tabs(back);
    } else tabs(svg);
    for (const t of page.taps || []) {
      const to = t.back ? page.parent : t.to;
      const a = s('a', { href: '#' + to, 'aria-label': t.label + ' (' + PAGES[to].title + ')' });
      a.append(shape(t.shape, 'tap link'));
      svg.append(a);
    }
    for (const m of page.marks || []) {
      const g = s('g', { class: 'bmark' });
      g.append(s('rect', { x: m.at[0] - R, y: m.at[1] - R, width: 2 * R, height: 2 * R, rx: 14 }));
      const t = s('text', { x: m.at[0], y: m.at[1], 'font-size': 50 }); t.textContent = m.badge; g.append(t);
      svg.append(g);
    }
    for (const it of page.items) {
      const g = s('g', { class: opens(it) ? 'num opens' : 'num', 'data-n': it.n, role: 'button', 'aria-label': `${it.n}. ${it.name}` });
      g.append(s('circle', { cx: it.at[0], cy: it.at[1], r: R }));
      const t = s('text', { x: it.at[0], y: it.at[1] + 2, 'font-size': String(it.n).length > 1 ? 48 : 56 }); t.textContent = it.n; g.append(t);
      g.addEventListener('click', () => select(it.n, true));
      svg.append(g);
    }
    svg.classList.remove('hint'); void svg.getBoundingClientRect(); svg.classList.add('hint');
  }

  // ---------- list page: the game's scrolling settings list, drawn at 1440px wide over the screenshot and scaled with it ----------
  function renderGame() {
    game.replaceChildren(); game.hidden = !isList(); document.body.classList.toggle('listpage', isList()); document.body.classList.toggle('columns', !!page.list);
    if (!isList()) return;
    const own = page.list ? id : page.parent, L = PAGES[own].list,   // a popup shows its parent's list behind it
      tabs = el('nav', { class: 'g-tabs' }), box = el('div', { class: 'g-list', tabindex: 0, 'aria-label': page.title }), bar = el('div', { class: 'g-bar' });
    for (const [label, to] of L.tabs || []) tabs.append(el(to ? 'a' : 'span', !to ? {} : to === own ? { href: '#' + to, 'aria-current': 'page' } : { href: '#' + to }, label));
    let n = 0;
    const levels = !document.body.classList.contains('slide') && L.levels;   // a slide shows every level
    if (levels) box.append(levelBtns(L));
    for (const sec of L.sections) {
      if (levels && sec.level && sec.level !== levels[L.sel || 0]) { ++n; continue; }
      const S = el('section', { class: 'g-sec' });
      S.append(el('h2', {}, sec.title));
      if (sec.help) S.append(el('a', { class: 'g-help', href: '#' + sec.help, 'aria-label': PAGES[sec.help].title }));
      if (sec.library) S.append(el('span', { class: 'g-library' }, 'To Library'));
      if (sec.html) S.append(el('div', { class: 'g-html', 'data-n': ++n }, sec.html));
      if (sec.areas) {
        ++n;
        if (document.body.classList.contains('slide')) for (const a of sec.areas) S.append(gameArea({ areas: [a] }, n));   // a slide shows every version
        else S.append(gameArea(sec, n));
      }
      for (const r of sec.rows || []) S.append(gameRow(r, ++n));
      box.append(S);
    }
    game.className = [L.tabs ? '' : 'notabs', L.skin || '', isWide() ? 'wide' : ''].join(' ');
    if (L.example) game.append(el('p', { class: 'g-example' }, L.example));
    if (L.extra) game.append(el('div', { class: 'g-extra' }, L.extra));
    game.append(el('h1', {}, L.title), tabs, box, el('div', { class: 'g-fade' }), el('div', { class: 'g-bubble' }), bar);
    if (!L.skin) for (const S of box.children) S.prepend(frame(S.offsetWidth, S.offsetHeight));
    // the scroll bar on the right, which can be dragged
    const move = () => { const t = bar.clientHeight - bar.firstChild.offsetHeight, m = box.scrollHeight - box.clientHeight; bar.firstChild.style.top = t * box.scrollTop / m + 'px'; };
    const thumb = el('div', {}, '<span>▲</span><i></i><span>▼</span>'); bar.append(thumb);
    thumb.style.height = bar.clientHeight * box.clientHeight / box.scrollHeight + 'px';
    box.addEventListener('scroll', () => { L.scroll = box.scrollTop; move(); });
    if (page.popup || L.back) box.scrollTop = L.scroll || 0;   // opening or closing a popup keeps the list where it was
    L.back = !!page.popup;
    thumb.addEventListener('pointerdown', ev => {
      ev.preventDefault(); thumb.setPointerCapture(ev.pointerId);
      const y = ev.clientY, s0 = box.scrollTop, k = game.getBoundingClientRect().width / game.offsetWidth;
      thumb.onpointermove = e => { box.scrollTop = s0 + (e.clientY - y) / k * (box.scrollHeight - box.clientHeight) / (bar.clientHeight - thumb.offsetHeight); };
      thumb.onpointerup = thumb.onpointercancel = () => { thumb.onpointermove = null; };
    });
    move();
    if (page.popup) { [tabs, box, bar].forEach(e => { e.inert = true; }); game.append(el('div', { class: 'g-dim' }), gamePopup(page.popup)); }
  }
  // the buttons that pick which level's sections show
  function levelBtns(L) {
    const nav = el('div', { class: 'g-levels', role: 'group', 'aria-label': 'Level' });
    L.levels.forEach((name, i) => {
      const b = el('button', { type: 'button', 'aria-pressed': String(i === (L.sel || 0)) }, name);
      b.addEventListener('click', () => { L.sel = i; renderGame(); size(); game.querySelectorAll('.g-levels button')[i].focus({ preventScroll: true }); });
      if (i) nav.append(el('span', { 'aria-hidden': 'true' }, '→'));
      nav.append(b);
    });
    return nav;
  }
  const isList = () => !!(page.list || page.popup);
  function toggleBtn(r, R, changed) {
    const b = el('button', { type: 'button', class: 'g-switch' });
    const paint = () => { b.setAttribute('aria-pressed', String(r.on)); b.setAttribute('aria-label', `${plain(r.text)}: ${r.on ? 'ON' : 'OFF'}`); R.classList.toggle('off', !r.on); };
    b.addEventListener('click', () => { r.on = !r.on; paint(); if (changed) changed(); }); paint();
    return b;
  }
  function choiceBtns(r, changed) {
    const box = el('div', { class: 'g-choices' });
    r.choices.forEach((name, i) => {
      const b = el('button', { type: 'button', 'aria-pressed': String(i === r.sel) }, name);
      b.addEventListener('click', () => { r.sel = i; [...box.children].forEach((x, j) => x.setAttribute('aria-pressed', String(i === j))); if (changed) changed(); });
      box.append(b);
    });
    return box;
  }
  // a row's summary of its popup's settings, e.g. Start: ON  Ends: 3 days before
  function summary(p) {
    return p.boxes.map(b => `${b.as}: ${b.on === false ? 'OFF' : b.choices ? b.choices[b.sel] + (b.unit || '') : 'ON'}`).join('\u2003');
  }
  function gamePopup(p) {
    const P = el('div', { class: 'g-popup' + (p.help ? ' help' : ''), role: 'dialog', 'aria-label': p.title }), body = el('div', { class: 'g-body' }), foot = el('div', { class: 'g-foot' });
    P.append(el('h2', {}, p.title), body, foot);
    const close = () => { location.hash = page.parent; };
    if (p.help) {
      body.append(el('h3', {}, p.plate), ...p.help.flatMap(([h, t]) => [el('h4', {}, h), el('p', {}, t)]));
      const ok = el('button', { type: 'button' }, 'OK'); ok.addEventListener('click', close); foot.append(ok);
      return P;
    }
    // work on a copy: Change saves it, Cancel drops it. Change stays dark until something is different, like in the game
    const draft = p.boxes.map(b => ({ ...b })), save = el('button', { type: 'button' }, 'Change'), cancel = el('button', { type: 'button', class: 'cancel' }, 'Cancel');
    const changed = () => { save.disabled = draft.every((b, i) => b.on === p.boxes[i].on && b.sel === p.boxes[i].sel); };
    for (const b of draft) {
      const B = el('div', { class: 'g-box' });
      if (b.text) { const t = el('div', { class: 'g-line' }, `<p>${b.text}</p>`); t.append(toggleBtn(b, t, changed)); B.append(t); }
      if (b.choices) {
        B.classList.add('pick'); if (b.text) B.append(el('hr'));
        B.append(el('p', {}, b.prompt + (b.note ? `<small>${b.note}</small>` : '')));
        if (!b.text) B.append(el('hr'));
        B.append(choiceBtns(b, changed));
      }
      body.append(B);
    }
    save.addEventListener('click', () => { draft.forEach((b, i) => Object.assign(p.boxes[i], { on: b.on, sel: b.sel })); close(); });
    cancel.addEventListener('click', close); changed(); foot.append(save, cancel);
    return P;
  }
  // one part of the screen with a blue button that switches it between versions
  function gameArea(sec, n) {
    const A = el('div', { class: 'g-area', 'data-n': n }), img = el('img', { alt: '' }), h = el('h3'), b = el('button', { type: 'button' });
    const paint = () => { const [name, src] = sec.areas[sec.sel || 0]; img.src = src; h.textContent = name; b.setAttribute('aria-label', 'Switch from ' + name); };
    b.addEventListener('click', () => { sec.sel = ((sec.sel || 0) + 1) % sec.areas.length; paint(); });
    paint(); A.append(img, h, b);
    return A;
  }
  function gameRow(r, n) {
    const R = el('div', { class: 'g-row', 'data-n': n }), notes = r.notes && el('ul', {}, r.notes.map(t => `<li>${t}</li>`).join(''));
    if (r.volume) {
      R.classList.add('volume'); R.append(el('h3', {}, r.text));
      r.volume.forEach((name, i) => {
        r.level = r.level || r.volume.map(() => 100);
        const l = el('label', {}, `<span>${name}</span>`), s = el('input', { type: 'range', min: 0, max: 100, value: r.level[i] });
        const paint = () => s.style.setProperty('--v', s.value + '%');
        s.addEventListener('input', () => { r.level[i] = s.value; paint(); }); paint(); l.append(s); R.append(l);
      });
    } else if (r.choices) {
      R.classList.add('choices');
      R.append(choiceBtns(r));
    } else {
      R.append(el('p', {}, r.text + (r.to ? `<small>${summary(PAGES[r.to].popup)}</small>` : '')));
      R.append(r.to ? el('a', { class: 'g-change', href: '#' + r.to, 'aria-label': 'Change ' + plain(r.text) }, 'Change') : toggleBtn(r, R));
    }
    if (notes) R.append(notes);
    return R;
  }
  // a section's panel: cut corners and the slanted title plate
  function frame(w, h) {
    const f = s('svg', { class: 'g-frame', width: w, height: h, viewBox: `0 0 ${w} ${h}`, 'aria-hidden': 'true' }), c = 24, line = { fill: 'none', stroke: '#33527f', 'stroke-width': 5 };
    const P = (pts, a) => f.append(s('polygon', { points: pts, ...a }));
    P(`${c},3 ${w - c},3 ${w - 3},${c} ${w - 3},${h - c} ${w - c},${h - 3} ${c},${h - 3} 3,${h - c} 3,${c}`, { ...line, fill: 'rgba(20,22,40,.74)' });
    for (const d of [`M68 5 L98 50 L290 50`, `M${w - 68} 5 L${w - 98} 50 L${w - 290} 50`]) f.append(s('path', { d, fill: 'none', stroke: '#2b466e', 'stroke-width': 4 }));
    P(`255,3 325,100 ${w - 325},100 ${w - 255},3`, { ...line, fill: '#0a0d24' });
    P(`291,14 309,14 309,40`, { fill: '#0d94b4' }); P(`${w - 291},14 ${w - 309},14 ${w - 309},40`, { fill: '#0d94b4' });
    return f;
  }
  // show row n of a list page
  function showRow(n) {
    const L = PAGES[id].list, sec = L && L.levels && L.sections[n - 1];
    if (sec && sec.level) { L.sel = L.levels.indexOf(sec.level); renderGame(); size(); }
    game.querySelectorAll('[data-n]').forEach(r => r.classList.toggle('found', r.dataset.n === String(n)));
    const r = game.querySelector('[data-n].found'), box = game.querySelector('.g-list');
    if (r) box.scrollTop = r.offsetTop + r.offsetParent.offsetTop - box.clientHeight / 2 + r.offsetHeight / 2;
  }

  // ---------- explanations ----------
  function renderPanel() {
    panel.replaceChildren(); panel.hidden = isList();
    if (page.intro) panel.append(el('p', { class: 'intro' }, page.intro));
    for (const it of page.items) {
      const a = el('article', { class: 'item', id: 'i-' + it.n, tabindex: 0 });
      const h = el('h2', {}, it.name);
      if (it.to) h.append(el('a', { class: 'open', href: '#' + it.to, 'aria-label': 'Open ' + PAGES[it.to].title }, 'Open'));
      if (it.overlay) { const label = it.button || 'Open', b = el('button', { class: 'open', type: 'button', 'aria-label': label + ' ' + it.overlay.title }, label); b.addEventListener('click', () => { select(it.n, false); showOverlay(it); }); h.append(b); }
      a.append(el('span', { class: opens(it) ? 'n opens' : 'n' }, String(it.n)), h);
      if (it.text) a.append(el('p', {}, it.text));
      a.addEventListener('click', ev => { if (!ev.target.closest('a, button')) select(it.n, false); });
      a.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.target.closest('a, button')) select(it.n, false); });
      a.addEventListener('mouseenter', () => spotlight(it.n));
      a.addEventListener('mouseleave', () => spotlight(selected));
      panel.append(a);
    }
    if (page.note) panel.append(el('p', { class: 'note' }, page.note));
    panel.querySelectorAll('.ref').forEach(r => r.classList.toggle('opens', page.items.some(it => String(it.n) === r.textContent && opens(it))));
  }

  // spotlight: darken every explained element except item n (n = null: everything lit)
  function spotlight(n) {
    svg.querySelectorAll('#m-spot [data-n]').forEach(k => { k.style.display = String(n) === k.dataset.n ? '' : 'none'; });
    const sp = $('spot'); if (sp) sp.style.opacity = n ? .82 : 0;
    svg.classList.toggle('spotting', !!n);   // the other numbers dim too
    svg.querySelectorAll('.num').forEach(g => g.classList.toggle('on', String(n) === g.dataset.n));
  }
  function select(n, scrollPanel) {
    selected = page.items.some(it => it.n === n) ? n : null;
    spotlight(selected);
    panel.querySelectorAll('.item').forEach(a => a.classList.toggle('on', a.id === 'i-' + selected));
    history.replaceState(null, '', selected ? `#${id}/${selected}` : '#' + id);
    const it = page.items.find(x => x.n === selected);
    document.title = (it ? `${it.n}. ${it.name} · ` : '') + `${page.title} · ${SITE.title}`;
    if (selected && scrollPanel) $('i-' + selected).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function renderCrumbs() {
    const nav = $('crumbs'); nav.replaceChildren();
    trail(id).forEach((p, i, all) => {
      if (i) nav.append(el('span', { class: 'sep', 'aria-hidden': 'true' }, '›'));
      const here = i === all.length - 1;
      const item = here ? el('span', { class: 'here', 'aria-current': 'page' }) : el('a', { href: '#' + p });
      if (PAGES[p].badge) item.append(badge(PAGES[p].badge));
      item.append(document.createTextNode(PAGES[p].title));
      nav.append(item);
    });
    nav.scrollLeft = nav.scrollWidth;   // on phones, show the current page's end of a long trail
  }

  // region-style switch between versions of one screen (page.toggle)
  function renderToggle() {
    const box = $('toggle'); box.replaceChildren(); box.hidden = !page.toggle;
    for (const [label, to] of page.toggle || []) box.append(el('a', to === id ? { href: '#' + to, 'aria-current': 'page' } : { href: '#' + to }, label));
  }

  function open(pid, n) {
    if (pid !== id) {
      id = pid; page = PAGES[pid]; selected = null;
      ver.textContent = page.ver ? 'Ver. ' + page.ver : '';
      renderCrumbs(); renderToggle(); renderShot(); renderGame(); renderPanel(); size(); renderList();
      if (document.body.classList.contains('slide')) fitSlide();
      scrollTo(0, 0);
    }
    if (isList()) { if (n) showRow(n); document.title = `${page.title} · ${SITE.title}`; } else select(n, true);
  }

  // slide capture: a long panel flows into two columns so the whole page fits one slide
  function fitSlide() {
    if (page.list) {   // the whole list, in columns
      game.style.transform = '';
      const k = Math.min((innerWidth - 40) / game.offsetWidth, (innerHeight - $('shot').getBoundingClientRect().top - 12) / game.offsetHeight);
      game.style.transform = `translateX(${(innerWidth - game.offsetWidth * k) / 2}px) scale(${k})`;
      return;
    }
    panel.classList.remove('cols2');
    if (panel.getBoundingClientRect().bottom > innerHeight - 12) panel.classList.add('cols2');
  }

  // ---------- overlay: an item's info box shown over the page ----------
  function showOverlay(it) {
    $('ov-title').textContent = it.overlay.title; $('ov-body').innerHTML = it.overlay.html;
    overlay.hidden = false; $('ov-box').scrollTop = 0; $('ov-close').focus({ preventScroll: true });
  }
  function hideOverlay() { if (!overlay.hidden) overlay.hidden = true; }
  $('ov-close').addEventListener('click', hideOverlay);
  overlay.addEventListener('click', ev => { if (ev.target === overlay) hideOverlay(); });

  // ---------- drawer ----------
  function pageLink(p) {
    const a = el('a', { href: '#' + p });
    a.style.paddingLeft = (8 + 18 * (trail(p).length - 1)) + 'px';
    if (PAGES[p].badge) a.append(badge(PAGES[p].badge));
    a.append(el('span', {}, PAGES[p].title));
    if (p === id) a.className = 'current';
    return a;
  }
  function itemLink(p, it, hit) {
    const a = el('a', { href: `#${p}/${it.n}`, class: hit ? 'hit' : '' });
    a.append(el('span', { class: opens(it) ? 'n opens' : 'n' }, String(it.n)), el('span', {}, it.name));
    if (hit) a.append(el('span', { class: 'where' }, PAGES[p].title));
    return a;
  }
  const rowsOf = p => (PAGES[p].list ? PAGES[p].list.sections : []).flatMap(sec => sec.areas ? [{ text: sec.title, find: sec.areas.map(a => a[0]).join(' ') }] : sec.html ? [{ text: sec.title, find: plain(sec.html) }] : sec.rows.map(r => ({ ...r, sec: sec.title })));   // a list page's rows, for the search
  function renderList() {
    list.replaceChildren();
    const q = search.value.trim().toLowerCase();
    if (q) {
      let hits = 0;
      for (const p of SITE.menu) {
        if (PAGES[p].title.toLowerCase().includes(q)) { list.append(pageLink(p)); hits++; }
        for (const it of PAGES[p].items) if ((it.name + ' ' + plain(it.text)).toLowerCase().includes(q)) { list.append(itemLink(p, it, true)); hits++; }
        rowsOf(p).forEach((r, i) => { if (((r.text || r.sec) + ' ' + (r.find || '')).toLowerCase().includes(q)) { list.append(itemLink(p, { n: i + 1, name: plain((r.text || r.sec).replace(/<br>/g, ' ')) }, true)); hits++; } });
      }
      if (!hits) list.append(el('p', { class: 'none' }, 'Nothing matches.'));
      return;
    }
    for (const p of SITE.menu) {
      list.append(pageLink(p));
      if (p === id) {
        const box = el('div', { class: 'sub' });
        for (const it of PAGES[p].items) { const a = itemLink(p, it, false); a.style.paddingLeft = (26 + 18 * (trail(p).length - 1)) + 'px'; box.append(a); }
        list.append(box);
      }
    }
  }
  function setDrawer(on) {
    drawer.hidden = !on; backdrop.hidden = !on; menuBtn.setAttribute('aria-expanded', String(on));
    if (on) { renderList(); search.focus(); } else menuBtn.focus({ preventScroll: true });
  }
  menuBtn.addEventListener('click', () => setDrawer(drawer.hidden));
  backdrop.addEventListener('click', () => setDrawer(false));
  addEventListener('keydown', ev => { if (ev.key !== 'Escape') return; if (!overlay.hidden) hideOverlay(); else if (!drawer.hidden) setDrawer(false); });
  search.addEventListener('input', renderList);
  list.addEventListener('click', ev => { if (ev.target.closest('a')) setDrawer(false); });

  // gray out everything that isn't interactable (off at first; remembered in this browser when it can be)
  function setGrey(on) {
    svg.classList.toggle('grey', on);
    greyBtn.setAttribute('aria-pressed', String(on));
    greyBtn.textContent = on ? 'Show everything' : 'Show only interactable elements';
    try { localStorage.setItem('grey', on ? '1' : ''); } catch (e) {}
  }
  let greyOn = false; try { greyOn = localStorage.getItem('grey') === '1'; } catch (e) {}
  setGrey(greyOn && !document.body.classList.contains('slide'));
  greyBtn.addEventListener('click', () => setGrey(greyBtn.getAttribute('aria-pressed') !== 'true'));

  // tapping anywhere that isn't an element, a number or an explanation clears the selection
  document.addEventListener('click', ev => {
    if (selected && !ev.target.closest('a, .num, .item, header, #drawer, #overlay')) select(null, false);
  });

  // ---------- routing ----------
  function route() { hideOverlay(); const { pid, n } = parseHash(); open(pid, n); }
  addEventListener('hashchange', route);
  route();
})();
