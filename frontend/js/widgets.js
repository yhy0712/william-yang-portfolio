/* ============================================================
   widgets.js — feature modules used by windows
   ============================================================ */

(function () {
  'use strict';

  const cfg = window.APP_CONFIG;

  // ---------- helper: try to load a file from a list of candidates ----------
  async function findAsset(folder, candidates) {
    for (const name of candidates) {
      const url = `${cfg.ASSETS[folder]}/${name}`;
      try {
        const r = await fetch(url, { method: 'HEAD' });
        if (r.ok) return url;
      } catch {}
    }
    return null;
  }

  // ---------- image loading for journey card ----------
  async function initJourneyImages() {
    const sh = await findAsset('images', cfg.FILES.shanghai);
    const to = await findAsset('images', cfg.FILES.toronto);
    if (sh) {
      const el = document.getElementById('imgSH');
      if (el) { el.src = sh; el.onload = () => el.classList.add('loaded'); }
    }
    if (to) {
      const el = document.getElementById('imgTO');
      if (el) { el.src = to; el.onload = () => el.classList.add('loaded'); }
    }
  }

  // ---------- pet photos ----------
  async function loadPetPhotos() {
    await new Promise(r => setTimeout(r, 50));
    const pairs = [
      { id: 'petimg-chestnut', candidates: cfg.FILES.chestnut },
      { id: 'petimg-milos',    candidates: cfg.FILES.milos    },
    ];
    for (const p of pairs) {
      const url = await findAsset('images', p.candidates);
      if (url) {
        const el = document.getElementById(p.id);
        if (el) {
          el.src = url;
          el.classList.add('loaded');
        }
      }
    }
  }

  // ---------- toast ----------
  function showToast(msg, dur = 2500) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.style.opacity = '1';
    setTimeout(() => t.style.opacity = '0', dur);
  }

  // ---------- typewriter ----------
  function startTW() {
    const phrases = ['ML Engineer', 'RAG Architect', 'AML Analyst', 'Math Graduate', 'NLP Enthusiast'];
    let pi = 0, ci = 0, del = false;
    const el = document.getElementById('tw');
    if (!el) return;
    (function tick() {
      const s = phrases[pi];
      if (!del) {
        el.textContent = s.slice(0, ++ci);
        if (ci === s.length) { del = true; setTimeout(tick, 1900); return; }
      } else {
        el.textContent = s.slice(0, --ci);
        if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; }
      }
      setTimeout(tick, del ? 52 : 95);
    })();
  }

  // ---------- resume PDF ----------
  async function openResume() {
    const cnt = document.querySelector('#win-resume .wcnt');
    if (!cnt) return;

    // Wire the download button (template was just cloned in)
    const dlBtn = cnt.querySelector('[data-action="download-resume"]');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        const t = document.title;
        document.title = 'William_Yang_Resume';
        window.print();
        document.title = t;
      });
    }

    // If a resume.pdf is available in assets, render it on top of the HTML version
    const url = await findAsset('pdfs', cfg.FILES.resume);
    if (!url || typeof pdfjsLib === 'undefined') return;

    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
      const pdf = await pdfjsLib.getDocument(url).promise;
      cnt.innerHTML = '<div style="padding:12px;display:flex;flex-direction:column;gap:8px;" id="res-pages"></div>';
      const pages = document.getElementById('res-pages');
      for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) {
        const page = await pdf.getPage(i);
        const vp = page.getViewport({ scale: 1.4 });
        const canvas = document.createElement('canvas');
        canvas.width = vp.width;
        canvas.height = vp.height;
        canvas.style.cssText = 'width:100%;display:block;border-radius:6px;box-shadow:var(--sh);';
        canvas.addEventListener('contextmenu', e => e.preventDefault());
        await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
        pages.appendChild(canvas);
      }
    } catch (e) {
      console.warn('Resume PDF render failed; HTML fallback shown.', e);
    }
  }

  // ---------- project PDF modal ----------
  const PROJ = {
    steambot: {
      title: 'SteamBot RAG Customer Support',
      candidates: [],
      html: `
        <div class="proj-detail">
          <div class="proj-showcase">
            <div class="ps-hdr">
              <div style="font-size:36px">🤖</div>
              <div>
                <h3>SteamBot RAG Customer Support</h3>
                <p>Jan 2026 – Mar 2026 · Python · ChromaDB · Streamlit</p>
              </div>
            </div>
            <div class="ps-links">
              <a class="ps-lnk gh" href="https://github.com/ringrongree/LLM-team9-proj" target="_blank" rel="noopener">📂 GitHub Repository</a>
              <a class="ps-lnk demo" href="https://llm-team9-proj-gnscwuydnolom85wusrwzr.streamlit.app/" target="_blank" rel="noopener">🚀 Live Demo</a>
            </div>
            <div class="ps-pw">🔑 Demo password: <code>9999</code></div>
            <p class="ps-desc">Production-style RAG chatbot using 326 Steam policy chunks &amp; 761 game records. ChromaDB vector retrieval, LLM intent classification, multi-turn state, prompt injection checks, JSONL logging, SQLite persistence.</p>
          </div>
        </div>`,
    },
    cocoa: {
      title: 'Cocoa Price Time Series Forecasting',
      candidates: cfg.FILES.cocoa,
      html: `
        <div class="proj-detail">
          <h3>📈 Cocoa Price Time Series Forecasting</h3>
          <p><strong>Stack:</strong> R · ARIMAX · SARIMAX · ETS · GARCH · LSTM · MLR | Winter 2025</p>
          <p>Multi-source dataset: ICCO daily prices (1994–2025), Ghana climate, USD/GHS FX. GARCH+ARIMAX best classical (RMSE 2535, MAPE 26.2%). LSTM lowest RMSE overall (1729.54).</p>
        </div>`,
    },
    expedia: {
      title: 'Expedia Hotel Rating Analysis',
      candidates: cfg.FILES.expedia,
      html: `
        <div class="proj-detail">
          <h3>🏨 Expedia Hotel Rating Analysis</h3>
          <p><strong>Stack:</strong> R · Multiple Linear Regression | Winter 2022 · Group 67</p>
          <p>MLR with interaction term outperformed additive model on Expedia search data. Advertisement and free cancellation both significantly affect star rating (p &lt; 0.05).</p>
        </div>`,
    },
  };
  let curProj = '';

  async function openProject(id) {
    curProj = id;
    const p = PROJ[id];
    if (!p) return;
    document.getElementById('pdfTitle').textContent = p.title;
    document.getElementById('pdfModal').classList.add('open');
    const c = document.getElementById('pdfPages');
    c.innerHTML = '<div style="padding:36px;text-align:center;color:var(--muted);font-style:italic">Loading…</div>';

    if (p.candidates.length === 0) {
      c.innerHTML = p.html;
      return;
    }

    const url = await findAsset('pdfs', p.candidates);
    if (!url) {
      c.innerHTML = p.html;
      return;
    }
    try {
      await renderPDFModal(url, c);
    } catch (e) {
      console.warn('PDF render failed; HTML fallback shown.', e);
      c.innerHTML = p.html;
    }
  }

  async function renderPDFModal(url, c) {
    if (typeof pdfjsLib === 'undefined') {
      c.innerHTML = PROJ[curProj].html;
      return;
    }
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
    const pdf = await pdfjsLib.getDocument(url).promise;
    c.innerHTML = '';
    for (let i = 1; i <= Math.min(pdf.numPages, 25); i++) {
      const page = await pdf.getPage(i);
      const vp = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      canvas.width = vp.width;
      canvas.height = vp.height;
      canvas.style.cssText = 'width:100%;display:block;margin-bottom:7px;border-radius:5px;';
      canvas.addEventListener('contextmenu', e => e.preventDefault());
      const ctx = canvas.getContext('2d');
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      // Watermark overlay
      ctx.save();
      ctx.globalAlpha = 0.07;
      const fs = Math.min(vp.width, vp.height) * 0.07;
      ctx.font = `bold ${fs}px sans-serif`;
      ctx.fillStyle = '#3d35c0';
      ctx.textAlign = 'center';
      for (let wy = vp.height * .18; wy < vp.height; wy += vp.height * .28) {
        ctx.save();
        ctx.translate(vp.width / 2, wy);
        ctx.rotate(-.42);
        ctx.fillText('PORTFOLIO ONLY — NOT FOR DISTRIBUTION', 0, 0);
        ctx.restore();
      }
      ctx.restore();
      c.appendChild(canvas);
    }
  }

  function closePDFModal() {
    document.getElementById('pdfModal').classList.remove('open');
  }

  // ---------- travel map ----------
  let mapInited = false;

  async function initTravelMap() {
    if (mapInited) return;
    const cities = [
      { name: 'Shanghai',         lon: 121.5, lat: 31.2 },
      { name: 'Beijing',          lon: 116.4, lat: 39.9 },
      { name: 'Harbin',           lon: 126.5, lat: 45.8 },
      { name: 'Guangdong',        lon: 113.3, lat: 23.1 },
      { name: 'Tokyo',            lon: 139.7, lat: 35.7 },
      { name: 'Hong Kong',        lon: 114.2, lat: 22.3 },
      { name: 'Singapore',        lon: 103.8, lat: 1.3  },
      { name: 'Sydney',           lon: 151.2, lat: -33.9 },
      { name: 'Brisbane',         lon: 153.0, lat: -27.5 },
      { name: 'Toronto',          lon: -79.4, lat: 43.7 },
      { name: 'Montreal',         lon: -73.6, lat: 45.5 },
      { name: 'Ottawa',           lon: -75.7, lat: 45.4 },
      { name: 'New York',         lon: -74.0, lat: 40.7 },
      { name: 'Los Angeles',      lon: -118.2, lat: 34.1 },
      { name: 'Chicago',          lon: -87.6, lat: 41.9 },
      { name: 'Boston',           lon: -71.1, lat: 42.4 },
      { name: 'Washington D.C.',  lon: -77.0, lat: 38.9 },
      { name: 'San Francisco',    lon: -122.4, lat: 37.8 },
      { name: 'Philadelphia',     lon: -75.2, lat: 40.0 },
    ];

    try {
      const world = await d3.json('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');
      const loadEl = document.getElementById('tmap-loading');
      if (loadEl) loadEl.style.display = 'none';
      const outer = document.getElementById('tmap-outer');
      const svg   = document.getElementById('tmap-svg');
      const tip   = document.getElementById('tmap-tip');
      if (!outer || !svg) return;

      mapInited = true;
      const W = outer.clientWidth || 880;
      const H = Math.round(W * .5);
      const proj = d3.geoNaturalEarth1().scale(W / 6.2).translate([W / 2, H / 2 + 6]);
      const path = d3.geoPath().projection(proj);

      const s = d3.select(svg)
        .attr('viewBox', `0 0 ${W} ${H}`)
        .attr('width', '100%')
        .attr('height', H);

      s.append('rect').attr('width', W).attr('height', H).attr('fill', '#d8ccbc');
      s.append('path').datum(d3.geoGraticule().step([30, 30])())
        .attr('d', path).attr('fill', 'none')
        .attr('stroke', '#c8bca8').attr('stroke-width', .22).attr('opacity', .6);
      s.append('g')
        .selectAll('path')
        .data(topojson.feature(world, world.objects.countries).features)
        .join('path')
        .attr('d', path).attr('fill', '#e8ddd0')
        .attr('stroke', '#c4b4a0').attr('stroke-width', .35);
      s.append('path').datum({ type: 'Sphere' })
        .attr('d', path).attr('fill', 'none')
        .attr('stroke', '#b8a890').attr('stroke-width', .4);
      s.append('path').datum({ type: 'LineString', coordinates: [[121.5, 31.2], [-79.4, 43.7]] })
        .attr('d', path).attr('fill', 'none')
        .attr('stroke', '#c4620c').attr('stroke-width', 1.8)
        .attr('stroke-dasharray', '9,5').attr('opacity', .6);

      const MAINS = ['Shanghai', 'Toronto'];
      const cg = s.append('g');
      cities.forEach(c => {
        const pos = proj([c.lon, c.lat]);
        if (!pos) return;
        const [x, y] = pos;
        const isM = MAINS.includes(c.name);
        const r = isM ? 6.5 : 3;
        const col = isM ? '#c4620c' : '#c43010';
        const g = cg.append('g').style('cursor', 'pointer');
        g.append('circle')
          .attr('cx', x).attr('cy', y)
          .attr('r', isM ? 13 : 5.5)
          .attr('fill', isM ? 'rgba(196,98,12,.13)' : 'rgba(196,80,20,.17)');
        const dot = g.append('circle')
          .attr('cx', x).attr('cy', y)
          .attr('r', r)
          .attr('fill', col)
          .attr('stroke', '#faf5eb')
          .attr('stroke-width', isM ? 1.8 : 1.1);
        if (isM) {
          const isSH = c.name === 'Shanghai';
          g.append('text')
            .attr('x', x + (isSH ? 10 : -10))
            .attr('y', y + (isSH ? -8 : 12))
            .attr('text-anchor', isSH ? 'start' : 'end')
            .attr('font-size', '11px')
            .attr('font-family', "'Inter',sans-serif")
            .attr('font-weight', '700')
            .attr('fill', '#c4620c')
            .text(c.name);
        }
        g.on('mouseenter', function (e) {
          dot.attr('r', isM ? 8.5 : 4.5);
          if (!tip || !outer) return;
          const sr = outer.getBoundingClientRect();
          tip.textContent = c.name;
          tip.style.left = (e.clientX - sr.left + 10) + 'px';
          tip.style.top  = (e.clientY - sr.top - 26) + 'px';
          tip.style.opacity = '1';
        }).on('mouseleave', function () {
          dot.attr('r', r);
          if (tip) tip.style.opacity = '0';
        });
      });
    } catch (e) {
      const l = document.getElementById('tmap-loading');
      if (l) l.textContent = 'Map unavailable — check internet connection.';
    }
  }

  function resetTravelMap() { mapInited = false; }

  // ---------- Q&A chat ----------
  let qaInited = false;
  let qaLoading = false;
  let msgN = 0;
  const hist = [];

  function initQA() {
    if (qaInited) return;
    qaInited = true;

    // wire chips + input + send button (after template clone)
    const winQA = document.querySelector('#win-qa');
    if (!winQA) return;

    winQA.querySelectorAll('.qa-chip').forEach(chip => {
      chip.addEventListener('click', () => sendQA(chip.dataset.q));
    });
    const input = winQA.querySelector('#qa-input');
    const snd = winQA.querySelector('#qa-snd');
    if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') sendQA(); });
    if (snd)   snd.addEventListener('click', () => sendQA());
  }

  async function sendQA(preset) {
    const inp = document.getElementById('qa-input');
    const q = (preset || inp?.value || '').trim();
    if (!q || qaLoading) return;
    qaLoading = true;
    if (inp) inp.value = '';
    const snd = document.getElementById('qa-snd');
    if (snd) snd.disabled = true;

    addMsg('user', q);
    hist.push({ role: 'user', content: q });
    const lid = addLoad();

    try {
      const res = await fetch(cfg.CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: hist }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = await res.json();
      removeMsg(lid);
      const reply = d.text || 'No response.';
      addMsg('assistant', reply);
      hist.push({ role: 'assistant', content: reply });
    } catch (e) {
      removeMsg(lid);
      addMsg('assistant', 'Connection error. Make sure the backend is running (see backend/README.md).');
      console.warn(e);
    }
    qaLoading = false;
    if (snd) snd.disabled = false;
  }

  function addMsg(r, t) {
    const id = ++msgN;
    const c = document.getElementById('qa-chat');
    if (!c) return id;
    const d = document.createElement('div');
    d.className = `qa-msg ${r}`;
    d.id = `qm${id}`;
    d.innerHTML = `<div class="qa-av">${r === 'user' ? '👤' : '🤖'}</div><div class="qa-bub">${esc(t)}</div>`;
    c.appendChild(d);
    c.scrollTop = c.scrollHeight;
    return id;
  }

  function addLoad() {
    const id = ++msgN;
    const c = document.getElementById('qa-chat');
    if (!c) return id;
    const d = document.createElement('div');
    d.className = 'qa-msg assistant';
    d.id = `qm${id}`;
    d.innerHTML = `<div class="qa-av">🤖</div><div class="qa-bub"><div class="qa-dots"><span></span><span></span><span></span></div></div>`;
    c.appendChild(d);
    c.scrollTop = c.scrollHeight;
    return id;
  }

  function removeMsg(id) {
    const e = document.getElementById(`qm${id}`);
    if (e) e.remove();
  }

  function esc(t) {
    return t.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\n/g, '<br>');
  }

  // ---------- contact form ----------
  function initContactForm() {
    const winMsg = document.querySelector('#win-message');
    if (!winMsg) return;
    const form = winMsg.querySelector('#mf-form');
    if (!form) return;
    form.addEventListener('submit', submitMsg);
  }

  async function submitMsg(e) {
    e.preventDefault();
    const btn = document.getElementById('mf-submit');
    const form = e.target;
    btn.textContent = 'Sending…';
    btn.disabled = true;
    try {
      const endpoint = `https://formspree.io/f/${cfg.FORMSPREE_ID}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        form.style.display = 'none';
        document.getElementById('mf-success').classList.add('show');
      } else {
        btn.textContent = 'Error — please try again';
        btn.disabled = false;
      }
    } catch {
      btn.textContent = 'Error — please try again';
      btn.disabled = false;
    }
  }

  // expose
  window.Widgets = {
    startTW, initJourneyImages, loadPetPhotos, showToast,
    openResume, openProject, closePDFModal,
    initTravelMap, resetTravelMap,
    initQA, initContactForm,
  };
})();
