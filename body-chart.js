// Graf za težinu, mast i mišiće: tjedan, mjesec, 3 i 6 mjeseci, godina, sve. Radi i bez interneta.
(function () {
  const DAY = 86400000;
  const T = {
    hr: { p: ['Tjedan', 'Mjesec', '3 mj.', '6 mj.', 'Godina', 'Sve'], avg: 'Prosjek', min: 'Najniže', max: 'Najviše', chg: 'Promjena', prev: 'Prosjek prema prethodnom razdoblju', none: 'Nema mjerenja u ovom razdoblju', day: 'Dnevna mjerenja (točke) i 7-dnevni prosjek (linija)', week: 'Prosjek po tjednu', month: 'Prosjek po mjesecu', back: 'Ranije razdoblje', fwd: 'Kasnije razdoblje', scale: 'Nova vaga: starija mjerenja su isprekidana i ne ulaze u brojke.', wk: 'Tjedan od', one: 'Nije usporedivo (nova vaga)' },
    de: { p: ['Woche', 'Monat', '3 Mon.', '6 Mon.', 'Jahr', 'Alles'], avg: 'Schnitt', min: 'Tiefster', max: 'Höchster', chg: 'Änderung', prev: 'Schnitt gegenüber dem Zeitraum davor', none: 'Keine Messungen in diesem Zeitraum', day: 'Tägliche Messungen (Punkte) und 7-Tage-Schnitt (Linie)', week: 'Schnitt pro Woche', month: 'Schnitt pro Monat', back: 'Früherer Zeitraum', fwd: 'Späterer Zeitraum', scale: 'Neue Waage: ältere Messungen sind gestrichelt und zählen nicht mit.', wk: 'Woche ab', one: 'Nicht vergleichbar (neue Waage)' },
    en: { p: ['Week', 'Month', '3 mo.', '6 mo.', 'Year', 'All'], avg: 'Average', min: 'Lowest', max: 'Highest', chg: 'Change', prev: 'Average vs. the period before', none: 'No entries in this period', day: 'Daily entries (dots) and 7-day average (line)', week: 'Average per week', month: 'Average per month', back: 'Earlier period', fwd: 'Later period', scale: 'New scale: older entries are dashed and not counted.', wk: 'Week of', one: 'Not comparable (new scale)' }
  };
  const PERIODS = [7, 30, 91, 182, 365, 0];
  const LOC = { hr: 'hr-HR', de: 'de-AT', en: 'en-GB' };
  const CSS = `
  .bc{--c:var(--bc-accent,var(--accent));color:var(--bc-text,var(--text))}
  .bc button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
  .bc-seg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:2px;padding:3px;border-radius:11px;background:var(--bc-sub,var(--bg-sub))}
  .bc-seg button{min-height:38px;padding:0 2px;border-radius:9px;font-size:12.5px;font-weight:600;color:var(--bc-muted,var(--text-muted));white-space:nowrap}
  .bc-seg button[aria-pressed=true]{background:var(--c);color:var(--bc-on,#fff)}
  .bc-seg.m{margin-bottom:8px}
  .bc-seg.m button[aria-pressed=true]{background:var(--bc-card,var(--bg-input));color:inherit;box-shadow:0 1px 3px rgba(0,0,0,.16)}
  .bc-nav{display:flex;align-items:center;justify-content:space-between;margin:10px -6px 0;font-size:13px;font-weight:600}
  .bc-nav button{width:44px;height:44px;font-size:22px;line-height:1}.bc-nav button:disabled{opacity:.25}
  .bc-read{display:flex;align-items:baseline;justify-content:space-between;gap:10px;min-height:38px}
  .bc-read b{font-size:29px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap}
  .bc-read b small{font-size:14px;font-weight:600;letter-spacing:0;margin-left:3px}
  .bc-read span,.bc-note{font-size:12px;color:var(--bc-muted,var(--text-muted));line-height:1.45}
  .bc-read span{text-align:right}
  .bc svg{display:block;width:100%;touch-action:pan-y;margin:4px 0;user-select:none;-webkit-user-select:none}
  .bc svg text{font-size:10.5px;fill:var(--bc-muted,var(--text-muted));font-family:inherit;font-variant-numeric:tabular-nums}
  .bc-stats{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--bc-line,var(--border));margin-top:8px;padding-top:10px}
  .bc-stats div{font-size:11.5px;color:var(--bc-muted,var(--text-muted))}
  .bc-stats strong{display:block;font-size:15px;color:var(--bc-text,var(--text));margin-top:2px;font-variant-numeric:tabular-nums}
  .bc-prev{display:flex;justify-content:space-between;gap:12px;padding-top:9px;font-size:12px;color:var(--bc-muted,var(--text-muted))}
  .bc-prev strong{color:var(--bc-text,var(--text));white-space:nowrap}
  .bc-empty{display:grid;place-items:center;height:200px;font-size:13px;color:var(--bc-muted,var(--text-muted))}`;
  const ts = d => Date.parse(d + 'T12:00:00Z');
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

  // opts: { metrics:[{key,label,unit,dec,points:[{d,v}],breakAt}], lang, state:{period,offset,metric}, onChange }
  window.BodyChart = function (el, opts) {
    if (!el) return;
    if (!document.getElementById('bc-css')) {
      const s = document.createElement('style'); s.id = 'bc-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    const t = T[opts.lang] || T.hr, loc = LOC[opts.lang] || LOC.hr, st = opts.state;
    const metrics = opts.metrics.filter(m => m.points.length);
    if (!metrics.length) { el.innerHTML = ''; return; }
    const fmtD = (x, o) => new Date(x).toLocaleDateString(loc, { timeZone: 'UTC', ...o });
    const draw = () => {
      const m = metrics.find(x => x.key === st.metric) || metrics[0];
      const num = (v, d = m.dec) => v.toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d });
      const sign = v => { const r = Math.abs(v) < 0.5 / 10 ** m.dec ? 0 : v; return (r > 0 ? '+' : '') + num(r) + ' ' + m.unit; };
      const all = m.points.map(p => ({ x: ts(p.d), v: p.v }));
      const br = m.breakAt ? ts(m.breakAt) : null, isOld = x => br !== null && x < br;
      const len = PERIODS[st.period], now = new Date();
      const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12), last = all[all.length - 1].x, first = all[0].x;
      // Ako dugo nema mjerenja, razdoblje završava zadnjim mjerenjem
      const anchor = len && today - last < len * DAY ? Math.max(today, last) : last;
      const maxOff = len ? Math.floor((anchor - first) / (len * DAY)) : 0;
      st.offset = Math.min(Math.max(st.offset || 0, 0), maxOff);
      const end = anchor - (len ? st.offset * len * DAY : 0);
      const start = len ? end - (len - 1) * DAY : first;
      const span = Math.max(end - start, DAY);
      const inWin = (a, b) => all.filter(p => p.x >= a && p.x <= b);
      const win = inWin(start, end);
      const mode = len && len <= 91 || span <= 91 * DAY ? 'day' : span <= 400 * DAY ? 'week' : 'month';
      const bucket = x => {
        const d = new Date(x);
        return mode === 'week' ? x - ((d.getUTCDay() + 6) % 7) * DAY : Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1, 12);
      };
      // Linija: 7-dnevni prosjek, odnosno prosjek tjedna ili mjeseca. Stara i nova vaga nikad se ne miješaju.
      let line;
      if (mode === 'day') line = win.map(p => ({ x: p.x, old: isOld(p.x), v: m.raw ? p.v : mean(all.filter(q => q.x <= p.x && q.x > p.x - 7 * DAY && isOld(q.x) === isOld(p.x)).map(q => q.v)) }));
      else {
        const g = new Map();
        win.forEach(p => { const k = bucket(p.x) + (isOld(p.x) ? 'o' : 'n'); if (!g.has(k)) g.set(k, { b: bucket(p.x), old: isOld(p.x), xs: [], vs: [] }); g.get(k).xs.push(p.x); g.get(k).vs.push(p.v); });
        line = [...g.values()].map(q => ({ x: mean(q.xs), v: mean(q.vs), old: q.old, b: q.b }));
      }
      const fresh = win.filter(p => !isOld(p.x)), cnt = fresh.length ? fresh : win, cl = line.filter(p => p.old === isOld(cnt.length ? cnt[0].x : 0));
      const rangeTxt = fmtD(start, { day: 'numeric', month: 'short', ...(new Date(start).getUTCFullYear() !== new Date(end).getUTCFullYear() ? { year: 'numeric' } : {}) }) + ' – ' + fmtD(end, { day: 'numeric', month: 'short', year: 'numeric' });

      let html = metrics.length > 1 ? `<div class="bc-seg m">${metrics.map(x => `<button data-m="${x.key}" aria-pressed="${x === m}">${x.label}</button>`).join('')}</div>` : '';
      html += `<div class="bc-seg">${t.p.map((x, i) => `<button data-p="${i}" aria-pressed="${i === st.period}">${x}</button>`).join('')}</div>
        <div class="bc-nav"><button data-o="1" aria-label="${t.back}" ${st.offset >= maxOff ? 'disabled' : ''}>‹</button><span>${rangeTxt}</span><button data-o="-1" aria-label="${t.fwd}" ${st.offset <= 0 ? 'disabled' : ''}>›</button></div>`;
      if (!win.length) html += `<div class="bc-empty">${t.none}</div>`;
      else {
        const W = Math.max(280, Math.round(el.clientWidth || 330)), H = 220, L = 38, R = 8, TP = 10, B = 24;
        const vals = line.map(p => p.v).concat(mode === 'day' ? win.map(p => p.v) : []);
        let lo = Math.min(...vals), hi = Math.max(...vals);
        const pad = Math.max((hi - lo) * 0.1, 0.4); lo -= pad; hi += pad;
        const raw = (hi - lo) / 5, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map(k => k * mag).find(k => k >= raw);
        const X = x => L + (span === DAY && start === end ? 0.5 : (x - start) / span) * (W - L - R), Y = v => TP + (hi - v) / (hi - lo) * (H - TP - B);
        let g = '';
        for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--bc-line,var(--border))"/><text x="${L - 6}" y="${Y(v) + 3.5}" text-anchor="end">${num(v, step < 1 ? 1 : 0)}</text>`;
        const ticks = [], n = len === 7 ? 7 : 5;
        if (len === 7) for (let i = 0; i < 7; i++) ticks.push([start + i * DAY, fmtD(start + i * DAY, { weekday: 'short' }).replace('.', '')]);
        else if (span <= 45 * DAY) for (let i = 0; i < n; i++) { const x = start + Math.round(i * span / DAY / (n - 1)) * DAY; ticks.push([x, fmtD(x, { day: 'numeric', month: 'numeric' }).replace(/\s/g, '')]); }
        else {
          const ms = []; const d = new Date(start); let q = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 12);
          while (q <= end) { ms.push(q); const e = new Date(q); q = Date.UTC(e.getUTCFullYear(), e.getUTCMonth() + 1, 1, 12); }
          const k = Math.ceil(ms.length / 6);
          ms.filter((_, i) => i % k === 0).forEach(x => ticks.push([x, span > 400 * DAY ? (new Date(x).getUTCMonth() + 1) + '/' + String(new Date(x).getUTCFullYear()).slice(2) : fmtD(x, { month: 'short' }).replace('.', '')]));
        }
        ticks.forEach(([x, s], i) => { const px = X(x); g += `<text x="${px}" y="${H - 6}" text-anchor="${px > W - R - 14 ? 'end' : px < L + 8 ? 'start' : 'middle'}">${s}</text>`; });
        if (br !== null && br > start && br <= end) g += `<line x1="${X(br)}" x2="${X(br)}" y1="${TP}" y2="${H - B}" stroke="var(--bc-muted,var(--text-muted))" stroke-dasharray="2 4"/>`;
        if (mode === 'day') g += win.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${len === 7 ? 3.4 : 2.2}" fill="var(--bc-muted,var(--text-muted))" opacity="${isOld(p.x) ? 0.35 : 0.65}"/>`).join('');
        [true, false].forEach(o => {
          const s = line.filter(p => p.old === o); if (!s.length) return;
          g += `<polyline points="${s.map(p => X(p.x).toFixed(1) + ',' + Y(p.v).toFixed(1)).join(' ')}" fill="none" stroke="var(--c)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" ${o ? 'opacity=".5" stroke-dasharray="4 5"' : ''}/>`;
          if (mode !== 'day' && s.length <= 60 || s.length === 1) g += s.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${s.length > 30 ? 1.8 : 2.8}" fill="var(--c)" ${o ? 'opacity=".5"' : ''}/>`).join('');
        });
        g += `<g class="bc-cur" visibility="hidden"><line y1="${TP}" y2="${H - B}" stroke="currentColor" opacity=".45"/><circle r="5" fill="var(--c)" stroke="var(--bc-card,var(--bg-card))" stroke-width="2"/></g>`;
        const avg = mean(cnt.map(p => p.v)), chg = cl.length > 1 ? cl[cl.length - 1].v - cl[0].v : null;
        const read = `<b>${num(avg)}<small>${m.unit}</small></b><span>${t.avg}</span>`;
        html += `<div class="bc-read" aria-live="polite">${read}</div>
          <svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${m.label}, ${rangeTxt}. ${t.avg} ${num(avg)} ${m.unit}">${g}</svg>
          ${m.raw ? '' : `<div class="bc-note">${t[mode]}</div>`}
          <div class="bc-stats"><div>${t.min}<strong>${num(Math.min(...cnt.map(p => p.v)))}</strong></div><div>${t.max}<strong>${num(Math.max(...cnt.map(p => p.v)))}</strong></div><div>${t.chg}<strong>${chg === null ? '–' : sign(chg)}</strong></div></div>`;
        if (len) {
          const prev = inWin(start - len * DAY, start - DAY);
          if (prev.length) html += `<div class="bc-prev"><span>${t.prev}</span><strong>${br !== null && br > start - len * DAY && prev.some(p => isOld(p.x)) && fresh.length ? t.one : sign(avg - mean(prev.map(p => p.v)))}</strong></div>`;
        }
        if (br !== null && win.some(p => isOld(p.x)) && fresh.length) html += `<div class="bc-note" style="padding-top:8px">${t.scale}</div>`;
        el.innerHTML = `<div class="bc" data-notr>${html}</div>`;
        const svg = el.querySelector('svg'), cur = el.querySelector('.bc-cur'), box = el.querySelector('.bc-read');
        const pts = mode === 'day' ? win : line;
        const move = e => {
          const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
          const p = pts.reduce((a, b) => Math.abs(X(b.x) - px) < Math.abs(X(a.x) - px) ? b : a);
          cur.setAttribute('visibility', 'visible');
          cur.querySelector('line').setAttribute('x1', X(p.x)); cur.querySelector('line').setAttribute('x2', X(p.x));
          cur.querySelector('circle').setAttribute('cx', X(p.x)); cur.querySelector('circle').setAttribute('cy', Y(p.v));
          const lab = mode === 'day' ? fmtD(p.x, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : mode === 'week' ? t.wk + ' ' + fmtD(p.b, { day: 'numeric', month: 'short', year: 'numeric' }) : fmtD(p.b, { month: 'long', year: 'numeric' });
          box.innerHTML = `<b>${num(p.v)}<small>${m.unit}</small></b><span>${lab}</span>`;
        };
        const off = () => { cur.setAttribute('visibility', 'hidden'); box.innerHTML = read; };
        svg.addEventListener('pointerdown', move); svg.addEventListener('pointermove', move);
        svg.addEventListener('pointerleave', off);
      }
      if (!win.length) el.innerHTML = `<div class="bc" data-notr>${html}</div>`;
      el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
        const d = b.dataset;
        if (d.m) st.metric = d.m;
        if (d.p) { st.period = Number(d.p); st.offset = 0; }
        if (d.o) st.offset += Number(d.o);
        draw();
        if (opts.onChange) opts.onChange(st);
      }));
    };
    draw();
  };
})();
