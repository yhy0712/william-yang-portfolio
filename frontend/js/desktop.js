/* ============================================================
   desktop.js — window manager, draggable folders, dock
   ============================================================ */

(function () {
  'use strict';

  // ---------- window definitions ----------
  const WIN_DEFS = {
    projects:     { title: '🔬  Projects',                    w: 820, h: 540 },
    competitions: { title: '🏆  Competitions',                w: 740, h: 520 },
    resume:       { title: '📄  Resume — Huayu (William) Yang', w: 740, h: 620, onOpen: () => Widgets.openResume() },
    hobby:        { title: '⚽  Hobbies',                      w: 580, h: 420 },
    travelmap:    { title: '✈️  Travel Map',                    w: 920, h: 560, onOpen: () => Widgets.initTravelMap() },
    pets:         { title: '🐾  Pets — Chestnut & Milos',      w: 600, h: 480, onOpen: () => Widgets.loadPetPhotos() },
    qa:           { title: '🤖  Ask About William',           w: 380, h: 520, onOpen: () => Widgets.initQA() },
    message:      { title: '✉️  Drop a Line',                   w: 420, h: 540, onOpen: () => Widgets.initContactForm() },
  };

  const openWins = {};
  let topZ = 100;
  let cascade = 0;

  function openWin(id) {
    if (openWins[id]) {
      const w = openWins[id];
      w.classList.remove('win-minimized');
      bringFront(w);
      return;
    }
    const def = WIN_DEFS[id];
    if (!def) return;
    const off = (cascade % 6) * 26;
    cascade++;
    const x = Math.min(Math.max(40 + off, 0), window.innerWidth - def.w - 20);
    const y = Math.min(Math.max(40 + off, 0), window.innerHeight - def.h - 70);
    const win = document.createElement('div');
    win.className = 'dwin';
    win.id = 'win-' + id;
    win.style.cssText = `left:${x}px;top:${y}px;width:${def.w}px;height:${def.h}px;z-index:${++topZ};`;
    win.innerHTML = `
      <div class="wbar">
        <div class="wbtns">
          <button class="wb wb-c" data-action="close"></button>
          <button class="wb wb-m" data-action="min"></button>
          <button class="wb wb-x" data-action="max"></button>
        </div>
        <div class="wtitle">${def.title}</div>
      </div>
      <div class="wcnt"></div>
      <div class="wrsz"></div>`;

    const tpl = document.getElementById('tpl-' + id);
    if (tpl) win.querySelector('.wcnt').appendChild(tpl.content.cloneNode(true));

    document.body.appendChild(win);
    openWins[id] = win;

    // wbtn handlers
    win.querySelector('[data-action="close"]').addEventListener('click', () => closeWin(id));
    win.querySelector('[data-action="min"]').addEventListener('click', () => minWin(id));
    win.querySelector('[data-action="max"]').addEventListener('click', () => maxWin(id));

    makeDraggable(win);
    makeResizable(win);
    win.addEventListener('mousedown', () => bringFront(win));

    const dk = document.querySelector(`.dk-item[data-win="${id}"]`);
    if (dk) dk.classList.add('open');

    if (def.onOpen) def.onOpen(id);
  }

  function bringFront(w) { w.style.zIndex = ++topZ; }

  function closeWin(id) {
    const w = openWins[id];
    if (!w) return;
    w.remove();
    delete openWins[id];
    const dk = document.querySelector(`.dk-item[data-win="${id}"]`);
    if (dk) dk.classList.remove('open');
    if (id === 'travelmap') Widgets.resetTravelMap();
  }

  function minWin(id) {
    const w = openWins[id];
    if (w) w.classList.add('win-minimized');
    const dk = document.querySelector(`.dk-item[data-win="${id}"]`);
    if (dk) dk.classList.remove('open');
  }

  const maxPrev = {};
  function maxWin(id) {
    const w = openWins[id];
    if (!w) return;
    if (w.dataset.maxed === '1') {
      const p = maxPrev[id] || {};
      w.style.left = p.l; w.style.top = p.t; w.style.width = p.w; w.style.height = p.h;
      w.style.borderRadius = '12px';
      w.dataset.maxed = '0';
    } else {
      maxPrev[id] = { l: w.style.left, t: w.style.top, w: w.style.width, h: w.style.height };
      w.style.left = '0'; w.style.top = '0';
      w.style.width = '100vw'; w.style.height = '100vh';
      w.style.borderRadius = '0';
      w.dataset.maxed = '1';
    }
    bringFront(w);
  }

  // ---------- drag/resize for windows ----------
  function makeDraggable(win) {
    const bar = win.querySelector('.wbar');
    let d = false, ox = 0, oy = 0;
    bar.addEventListener('mousedown', e => {
      if (e.target.closest('.wbtns')) return;
      d = true;
      const r = win.getBoundingClientRect();
      ox = e.clientX - r.left;
      oy = e.clientY - r.top;
      bringFront(win);
      e.preventDefault();
    });
    document.addEventListener('mousemove', e => {
      if (!d) return;
      let x = e.clientX - ox, y = e.clientY - oy;
      x = Math.max(0, Math.min(window.innerWidth - win.offsetWidth, x));
      y = Math.max(0, Math.min(window.innerHeight - 36, y));
      win.style.left = x + 'px';
      win.style.top  = y + 'px';
    });
    document.addEventListener('mouseup', () => d = false);
  }

  function makeResizable(win) {
    const g = win.querySelector('.wrsz');
    let r = false, ox = 0, oy = 0, ow = 0, oh = 0;
    g.addEventListener('mousedown', e => {
      r = true; ox = e.clientX; oy = e.clientY;
      ow = win.offsetWidth; oh = win.offsetHeight;
      e.preventDefault();
      e.stopPropagation();
    });
    document.addEventListener('mousemove', e => {
      if (!r) return;
      win.style.width  = Math.max(320, ow + (e.clientX - ox)) + 'px';
      win.style.height = Math.max(220, oh + (e.clientY - oy)) + 'px';
    });
    document.addEventListener('mouseup', () => r = false);
  }

  // ---------- desktop folders ----------
  function initDesktopIcons() {
    const icons = document.querySelectorAll('.desk-icon');
    const iconW = 92, iconH = 88, gapX = 20, gapY = 14, cols = 4;
    const rows = Math.ceil(icons.length / cols);
    const gridW = cols * (iconW + gapX) - gapX;
    const gridH = rows * (iconH + gapY) - gapY;
    const startX = (window.innerWidth - gridW) / 2;

    const titleEl = document.getElementById('wp-name');
    const titleBot = titleEl ? titleEl.getBoundingClientRect().bottom : 160;
    const dockTop = window.innerHeight - 72;
    const minY = titleBot + 30;
    const centerY = (titleBot + dockTop) / 2 - gridH / 2;
    const startY = Math.max(minY, centerY);

    icons.forEach((icon, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      icon.style.left = (startX + col * (iconW + gapX)) + 'px';
      icon.style.top  = (startY + row * (iconH + gapY)) + 'px';

      let dragging = false, moved = false, ox = 0, oy = 0, sx = 0, sy = 0;
      icon.addEventListener('mousedown', e => {
        dragging = true; moved = false;
        const r = icon.getBoundingClientRect();
        ox = e.clientX - r.left;
        oy = e.clientY - r.top;
        sx = e.clientX; sy = e.clientY;
        icon.style.zIndex = '20';
        icon.classList.add('dragging');
        e.stopPropagation();
        e.preventDefault();
      });
      const onMove = e => {
        if (!dragging) return;
        if (Math.abs(e.clientX - sx) > 4 || Math.abs(e.clientY - sy) > 4) moved = true;
        icon.style.left = (e.clientX - ox) + 'px';
        icon.style.top  = (e.clientY - oy) + 'px';
      };
      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        icon.classList.remove('dragging');
        icon.style.zIndex = '';
        if (!moved) {
          const id = icon.dataset.win;
          if (id) openWin(id);
        }
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup',  onUp);
    });
  }

  // ---------- dock wiring ----------
  function initDock() {
    document.querySelectorAll('.dk-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = item.dataset.win;
        if (id) openWin(id);
      });
    });
  }

  // expose
  window.Desktop = {
    openWin, closeWin, initDesktopIcons, initDock,
  };
})();
