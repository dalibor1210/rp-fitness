// Oporavak: san, puls i HRV s Fitbita i Oure, uspoređeni s vlastitim prosjekom. Radi i bez interneta.
(function () {
  const T = {
    hr: {
      title: 'Oporavak', none: 'Još nema podataka o snu', noneSub: 'Na mobitelu otvori aplikaciju Hypertrophy Sync. Ona iz Health Connecta donosi san, puls i HRV s Fitbita i Oure.',
      good: 'Kao i inače', mild: 'Malo slabiji', low: 'Slabiji', learn: 'Upoznajem tvoj prosjek', old: 'Nema podataka od zadnje noći',
      goodT: 'Nema potvrđenog odstupanja od tvog prosjeka. Treniraj po planu.',
      mildT: 'Jedna vrijednost odstupa od tvog prosjeka. Treniraj po planu i pazi kako se osjećaš u prvim serijama.',
      lowT: 'Više vrijednosti odstupa od tvog prosjeka. Ako ti serije idu teško, ostavi ponavljanje ili dva više u rezervi.',
      learnT: n => `Za ocjenu treba barem 7 ranijih noći. Zasad ih je ${n}.`, oldT: 'Otvori Hypertrophy Sync da stignu novi podaci.',
      why: { sleep: 'kraći san', hr: 'viši puls u snu', hrv: 'niži HRV' }, split: (d, w) => `Samo ${d} pokazuje: ${w}. Drugi uređaj to ne potvrđuje.`,
      note: 'Usporedba je samo s tvojim prosjekom, a nije medicinska procjena.',
      night: 'Usporedba noći', score: 'Ocjena sna', scoreS: 'Ocjena', scoreT: 'Ocjena sna je približna. Prati način na koji ocjenjuju Fitbit i Oura, pa svaki uređaj ima svoju formulu. Prava ocjena u njihovim aplikacijama može biti koji bod drukčija.', bed: 'Od – do', sleep: 'San', deep: 'Duboki', rem: 'REM', light: 'Lagani', awake: 'Budan', hr: 'Puls u snu', hrv: 'HRV', nap: 'Dnevni san',
      avg: 'Male brojke: razlika prema prosjeku prethodnih 28 noći na istom uređaju.', prev: 'Prethodna noć', next: 'Sljedeća noć', noData: 'nema',
      trend: 'Fitbit i Oura kroz vrijeme', p: ['Tjedan', 'Mjesec', '3 mj.', 'Sve'], few: 'U ovom razdoblju nema podataka.', touch: 'Dodirni graf za pojedinu noć.',
      diff: (n, d, up) => `U ${n} zajedničkih noći Oura mjeri u prosjeku ${d} ${up ? 'više' : 'manje'} od Fitbita.`, same: n => `U ${n} zajedničkih noći oba uređaja u prosjeku mjere jednako.`,
      day: 'Koraci po danima', daySub: 'Prosjek razdoblja. U dužim razdobljima stupac je prosjek tjedna.', dayAvg: 'Fitbit, prosjek zadnjih 7 dana s podacima', moreSteps: (v, a) => `Jučer si hodao puno više nego inače: ${v} koraka, a prosjek ti je ${a}. Na ocjenu to ne utječe.`, steps: 'Koraci', kcal: 'Potrošnja', rest: 'Puls u mirovanju',
      link: 'San i snaga', linkSub: 'Ovisi li snaga na treningu o snu, pulsu i HRV-u noć prije te o koracima dan prije?',
      wait: (n, k) => `Skupljam podatke: ${n} od ${k} treninga s noći prije.`, yes: 'Snaga veća', opp: 'Snaga manja', no: 'Nema jasne veze', h: { sleep: 'Više sna', hr: 'Niži puls', hrv: 'Viši HRV', steps: 'Više koraka dan prije' },
      linkNote: 'Uspoređuje se procijenjeni maksimum vježbi s tvoja zadnja tri treninga iste vježbe. Veza ne znači uzrok.', kg: '/min', table: 'Prikaži brojke', date: 'Noć'
    },
    de: {
      title: 'Erholung', none: 'Noch keine Schlafdaten', noneSub: 'Öffne auf dem Handy die App Hypertrophy Sync. Sie holt Schlaf, Puls und HRV von Fitbit und Oura aus Health Connect.',
      good: 'Wie gewohnt', mild: 'Etwas schwächer', low: 'Schwächer', learn: 'Dein Schnitt wird ermittelt', old: 'Keine Daten der letzten Nacht',
      goodT: 'Keine bestätigte Abweichung von deinem Schnitt. Trainiere nach Plan.',
      mildT: 'Ein Wert weicht von deinem Schnitt ab. Trainiere nach Plan und achte in den ersten Sätzen darauf, wie es dir geht.',
      lowT: 'Mehrere Werte weichen von deinem Schnitt ab. Wenn die Sätze schwerfallen, lass ein bis zwei Wiederholungen mehr in Reserve.',
      learnT: n => `Für eine Einschätzung braucht es mindestens 7 frühere Nächte. Bisher sind es ${n}.`, oldT: 'Öffne Hypertrophy Sync, um neue Daten zu holen.',
      why: { sleep: 'kürzerer Schlaf', hr: 'höherer Puls im Schlaf', hrv: 'niedrigere HRV' }, split: (d, w) => `Nur ${d} zeigt: ${w}. Das andere Gerät bestätigt das nicht.`,
      note: 'Der Vergleich gilt nur für deinen eigenen Schnitt und ist keine medizinische Beurteilung.',
      night: 'Nächte im Vergleich', score: 'Schlafwert', scoreS: 'Wert', scoreT: 'Der Schlafwert ist eine Annäherung. Er folgt der Bewertung von Fitbit und Oura, daher hat jedes Gerät seine eigene Formel. Der echte Wert in deren Apps kann um einige Punkte abweichen.', bed: 'Von – bis', sleep: 'Schlaf', deep: 'Tief', rem: 'REM', light: 'Leicht', awake: 'Wach', hr: 'Puls im Schlaf', hrv: 'HRV', nap: 'Mittagsschlaf',
      avg: 'Kleine Zahlen: Abweichung vom Schnitt der 28 Nächte davor am selben Gerät.', prev: 'Vorherige Nacht', next: 'Nächste Nacht', noData: 'fehlt',
      trend: 'Fitbit und Oura im Verlauf', p: ['Woche', 'Monat', '3 Mon.', 'Alles'], few: 'In diesem Zeitraum gibt es keine Daten.', touch: 'Tippe für eine einzelne Nacht auf das Diagramm.',
      diff: (n, d, up) => `In ${n} gemeinsamen Nächten misst Oura im Schnitt ${d} ${up ? 'mehr' : 'weniger'} als Fitbit.`, same: n => `In ${n} gemeinsamen Nächten messen beide Geräte im Schnitt gleich.`,
      day: 'Schritte pro Tag', daySub: 'Schnitt im Zeitraum. Bei längeren Zeiträumen ist ein Balken der Wochenschnitt.', dayAvg: 'Fitbit, Schnitt der letzten 7 Tage mit Daten', moreSteps: (v, a) => `Gestern bist du viel mehr gegangen als sonst: ${v} Schritte, dein Schnitt ist ${a}. Die Einschätzung ändert das nicht.`, steps: 'Schritte', kcal: 'Verbrauch', rest: 'Ruhepuls',
      link: 'Schlaf und Kraft', linkSub: 'Hängt deine Kraft im Training von Schlaf, Puls und HRV der Nacht davor und den Schritten am Vortag ab?',
      wait: (n, k) => `Daten werden gesammelt: ${n} von ${k} Trainings mit der Nacht davor.`, yes: 'Mehr Kraft', opp: 'Weniger Kraft', no: 'Kein klarer Zusammenhang', h: { sleep: 'Mehr Schlaf', hr: 'Niedriger Puls', hrv: 'Höhere HRV', steps: 'Mehr Schritte am Vortag' },
      linkNote: 'Verglichen wird das geschätzte Maximum der Übungen mit deinen letzten drei Trainings derselben Übung. Ein Zusammenhang ist keine Ursache.', kg: '/min', table: 'Zahlen anzeigen', date: 'Nacht'
    },
    en: {
      title: 'Recovery', none: 'No sleep data yet', noneSub: 'Open the Hypertrophy Sync app on your phone. It brings sleep, heart rate and HRV from Fitbit and Oura out of Health Connect.',
      good: 'As usual', mild: 'Slightly lower', low: 'Lower', learn: 'Learning your average', old: 'No data from last night',
      goodT: 'No confirmed change from your average. Train as planned.',
      mildT: 'One value is away from your average. Train as planned and check how you feel in the first sets.',
      lowT: 'Several values are away from your average. If the sets feel hard, leave one or two more reps in reserve.',
      learnT: n => `A rating needs at least 7 earlier nights. So far there are ${n}.`, oldT: 'Open Hypertrophy Sync to bring in new data.',
      why: { sleep: 'shorter sleep', hr: 'higher sleeping heart rate', hrv: 'lower HRV' }, split: (d, w) => `Only ${d} shows: ${w}. The other device does not confirm it.`,
      note: 'This only compares you with your own average and is not a medical assessment.',
      night: 'Night comparison', score: 'Sleep score', scoreS: 'Score', scoreT: 'The sleep score is an approximation. It follows how Fitbit and Oura rate sleep, so each device has its own formula. The real score in their apps can differ by a few points.', bed: 'From – to', sleep: 'Sleep', deep: 'Deep', rem: 'REM', light: 'Light', awake: 'Awake', hr: 'Sleeping HR', hrv: 'HRV', nap: 'Nap',
      avg: 'Small numbers: difference from the average of the 28 nights before on the same device.', prev: 'Previous night', next: 'Next night', noData: 'none',
      trend: 'Fitbit and Oura over time', p: ['Week', 'Month', '3 mo.', 'All'], few: 'No data in this period.', touch: 'Tap the chart for a single night.',
      diff: (n, d, up) => `Over ${n} shared nights Oura measures ${d} ${up ? 'more' : 'less'} than Fitbit on average.`, same: n => `Over ${n} shared nights both devices measure the same on average.`,
      day: 'Steps per day', daySub: 'Average of the period. In longer periods a bar is the weekly average.', dayAvg: 'Fitbit, average of the last 7 days with data', moreSteps: (v, a) => `You walked much more than usual yesterday: ${v} steps, your average is ${a}. This does not change the rating.`, steps: 'Steps', kcal: 'Energy used', rest: 'Resting HR',
      link: 'Sleep and strength', linkSub: 'Does your strength depend on sleep, heart rate and HRV the night before and on steps the day before?',
      wait: (n, k) => `Collecting data: ${n} of ${k} workouts with the night before.`, yes: 'More strength', opp: 'Less strength', no: 'No clear link', h: { sleep: 'More sleep', hr: 'Lower heart rate', hrv: 'Higher HRV', steps: 'More steps the day before' },
      linkNote: 'Compares the estimated max of your exercises with your last three workouts of the same exercise. A link is not a cause.', kg: '/min', table: 'Show numbers', date: 'Night'
    }
  };
  const lang = (window.I18N && I18N.lang) || 'hr', L = T[lang] || T.hr, LOC = (window.I18N && I18N.locale) || 'hr-HR';
  const SRC = { f: { n: 'Fitbit', c: '#3987e5' }, o: { n: 'Oura', c: '#d95926' } };
  const METRICS = ['score', 'sleep', 'deep', 'rem', 'hr', 'hrv'], NEED = 20, P = [7, 30, 91, 0];
  const st = { night: null, m: 'sleep', p: 1, sp: 1 }, SK = { f: 'steps', o: 'osteps' };
  const DAY = 86400000, ms = d => Date.parse(d + 'T12:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10);
  const mean = v => v.reduce((a, b) => a + b, 0) / v.length;
  const num = (v, d = 0) => v.toLocaleString(LOC, { minimumFractionDigits: d, maximumFractionDigits: d });
  const isTime = m => ['sleep', 'deep', 'rem', 'light', 'awake'].includes(m);
  const dur = m => { m = Math.round(m); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
  const unit = m => m === 'score' ? '' : m === 'hr' ? L.kg : ' ms';
  const fmt = (m, v) => v === null || v === undefined ? '—' : isTime(m) ? dur(v) : num(v) + unit(m);
  const day = (d, o) => new Date(d + 'T12:00').toLocaleDateString(LOC, o || { weekday: 'short', day: 'numeric', month: 'numeric' });
  const clock = m => new Date(m * 60000).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
  const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

  // Redak iz aplikacije: [izvor, datum buđenja, početak, kraj, san, duboki, REM, lagani, budan, HRV, puls]
  function merge(rec, s, d) {
    rec = rec && Array.isArray(rec.sleeps) ? rec : { sleeps: [], days: [] };
    const opt = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi ? v : null;
    const add = (Array.isArray(s) ? s : []).filter(r => Array.isArray(r) && SRC[r[0]] && /^\d{4}-\d\d-\d\d$/.test(r[1]) &&
      Number.isFinite(r[2]) && r[3] > r[2] && r[3] - r[2] < 1440 && r[4] > 0 && r[4] <= r[3] - r[2] + 1).map(r => ({
      src: r[0], date: r[1], start: r[2], end: r[3], sleep: r[4],
      deep: opt(r[5], 0, 1440), rem: opt(r[6], 0, 1440), light: opt(r[7], 0, 1440), awake: opt(r[8], 0, 1440), hrv: opt(r[9], 1, 400), hr: opt(r[10], 25, 220)
    })).map(x => x.deep || x.rem || x.light ? x : { ...x, deep: null, rem: null, light: null });
    // Uređaj zna naknadno ispraviti san, zato novi zapis zamjenjuje stari istog uređaja u isto vrijeme
    const fresh = add.filter(x => !rec.sleeps.some(y => y.src === x.src && y.start < x.end && x.start < y.end)).length;
    const sleeps = rec.sleeps.filter(y => !add.some(x => y.src === x.src && y.start < x.end && x.start < y.end)).concat(add).sort((a, b) => a.start - b.start);
    const days = new Map(rec.days.map(x => [x.date, x]));
    (Array.isArray(d) ? d : []).forEach(r => {
      if (!Array.isArray(r) || !/^\d{4}-\d\d-\d\d$/.test(r[0])) return;
      const o = { ...(days.get(r[0]) || { date: r[0] }) };
      [['steps', 1, 200000], ['kcal', 300, 20000], ['rest', 25, 150], ['osteps', 1, 200000]].forEach(([k, lo, hi], i) => { const v = opt(r[i + 1], lo, hi); if (v !== null) o[k] = v; });
      days.set(r[0], o);
    });
    st.night = null;
    return { rec: { sleeps, days: [...days.values()].sort((a, b) => a.date.localeCompare(b.date)) }, fresh };
  }
  // Spajanje sa sigurnosnom kopijom: ono što je već u aplikaciji ima prednost
  function restore(cur, old) {
    if (!old || !Array.isArray(old.sleeps)) return cur;
    const row = x => [x.src, x.date, x.start, x.end, x.sleep, x.deep, x.rem, x.light, x.awake, x.hrv, x.hr];
    const dr = x => [x.date, x.steps, x.kcal, x.rest, x.osteps];
    const base = merge(null, old.sleeps.map(row), (old.days || []).map(dr)).rec;
    return cur && cur.sleeps ? merge(base, cur.sleeps.map(row), cur.days.map(dr)).rec : base;
  }

  // Noć = najdulji san od barem 3 sata koji je završio taj dan, ostalo je dnevni san
  // Ocjena sna oponaša ocjene u aplikacijama. Točne formule nisu objavljene, a krivulje su namještene
  // prema noćima 17., 30. i 31. 12. 2026. te 1. 1. 2027. (Fitbit 61, 82, 77, 80; Oura 55, 80, oko 86, 90). Oura: težine 35/15/10, vrijeme lijeganja je prosjek, a latencija se procjenjuje iz budnosti.
  const curve = (v, p) => {
    if (v <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (v <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (v - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
    return p[p.length - 1][1];
  };
  const SCORE = {
    f: x => .6 * curve(x.sleep, [[120, 0], [240, 26], [300, 47], [350, 64], [420, 80], [470, 90], [540, 91], [600, 92]]) +
      .25 * curve((x.deep + x.rem) / x.sleep, [[.05, 0], [.15, 30], [.25, 45], [.31, 53], [.37, 68], [.45, 82], [.55, 100]]) +
      .15 * curve(x.awake || 0, [[0, 100], [14, 75], [30, 55], [60, 25], [100, 0]]),
    o: x => {
      const wake = (x.awake || 0) / (x.sleep + (x.awake || 0));
      // Točke su očitane s traka u aplikaciji Oura. Mirnoća ovisi o pokretima i ne može se izračunati iz faza, pa je prosjek.
      return .35 * curve(x.sleep, [[120, 0], [240, 30], [314, 53.5], [430, 83.6], [462, 90.6], [480, 95.5], [540, 100]]) + .15 * 66 +
        .1 * curve(1 - wake, [[.5, 20], [.65, 50], [.78, 78.5], [.89, 89.6], [.95, 97]]) +
        .1 * curve(x.rem, [[0, 1], [30, 25], [57, 53.5], [100, 94.6], [125, 97.6], [150, 100]]) +
        .1 * curve(x.deep, [[0, 1], [30, 38], [47, 62.5], [62, 83.6], [66, 88.5], [83, 96.6], [120, 100]]) +
        .1 * 82 + .1 * curve(x.awake || 0, [[0, 75], [20, 90], [50, 85], [60, 72], [87, 9], [120, 1]]);
    }
  };
  const score = x => x.deep === null || x.rem === null ? null : Math.round(SCORE[x.src](x));
  // Uređaj zna noć s duljim buđenjem zapisati u više dijelova. Stanka do 60 min je budnost, a ne novi san.
  function joined(sleeps) {
    const out = [], last = {};
    sleeps.slice().sort((a, b) => a.start - b.start).forEach(y => {
      const p = last[y.src], gap = p ? y.start - p.end : 1e9;
      if (!p || gap > 60 || y.end - p.start >= 1440) { out.push(last[y.src] = { ...y }); return; }
      const sum = k => p[k] === null || y[k] === null ? null : p[k] + y[k];
      const avg = k => p[k] === null ? y[k] : y[k] === null ? p[k] : Math.round((p[k] * p.sleep + y[k] * y.sleep) / (p.sleep + y.sleep));
      Object.assign(p, { hr: avg('hr'), hrv: avg('hrv'), deep: sum('deep'), rem: sum('rem'), light: sum('light'), awake: (p.awake || 0) + (y.awake || 0) + Math.max(0, gap), sleep: p.sleep + y.sleep, end: Math.max(p.end, y.end), date: y.date });
    });
    return out;
  }
  function nights(rec) {
    const out = { f: new Map(), o: new Map() }, naps = { f: new Map(), o: new Map() };
    joined((rec && rec.sleeps) || []).forEach(y => {
      const x = { ...y, score: score(y) }, cur = out[x.src].get(x.date), nap = v => naps[x.src].set(x.date, (naps[x.src].get(x.date) || 0) + v);
      if (x.end - x.start < 180) return nap(x.sleep);
      if (cur && cur.sleep >= x.sleep) return nap(x.sleep);
      if (cur) nap(cur.sleep);
      out[x.src].set(x.date, x);
    });
    return { ...out, naps };
  }
  function base(map, date, m) {
    const to = ms(date), v = [];
    map.forEach((x, d) => { const g = (to - ms(d)) / DAY; if (g > 0 && g <= 28 && x[m] !== null) v.push(x[m]); });
    if (v.length < 7) return null;
    const a = mean(v);
    return { a, sd: Math.sqrt(mean(v.map(x => (x - a) ** 2))), n: v.length };
  }
  // Najmanji odmak sprječava da vrlo ujednačene noći svaku sitnicu proglase odstupanjem
  function off(m, v, b) {
    if (v === null || !b) return null;
    if (m === 'sleep') return v < b.a - Math.max(b.sd, 45);
    if (m === 'hr') return v > b.a + Math.max(b.sd, 3);
    return v < b.a - Math.max(b.sd, b.a * 0.1);
  }
  function status(N) {
    const all = [...N.f.keys(), ...N.o.keys()].sort(), last = all[all.length - 1];
    if (last < localToday()) return { k: 'old', t: L.oldT, last };
    const split = [], bad = []; let judged = 0;
    ['sleep', 'hr', 'hrv'].forEach(m => {
      const both = ['f', 'o'].map(s => N[s].has(last) ? off(m, N[s].get(last)[m], base(N[s], last, m)) : null);
      const r = both.filter(x => x !== null);
      if (!r.length) return;
      judged++;
      if (r.every(Boolean)) bad.push(m); else if (r.some(Boolean)) split.push([SRC[both[0] ? 'f' : 'o'].n, L.why[m]]);
    });
    if (!judged) return { k: 'learn', t: L.learnT(Math.max(N.f.size, N.o.size) - 1), last };
    const k = bad.length > 1 ? 'low' : bad.length ? 'mild' : 'good';
    return { k, t: L[k + 'T'], why: bad.map(m => L.why[m]), split, last };
  }

  // Jučer puno više hodanja nego inače: isti smjer moraju pokazati svi uređaji koji imaju podatke
  function manySteps(days, last) {
    const y = iso(ms(last) - DAY), r = ['f', 'o'].map(s => {
      const k = SK[s], cur = days.find(d => d.date === y && d[k]);
      const v = days.filter(d => d.date < y && d.date >= iso(ms(y) - 28 * DAY) && d[k]).map(d => d[k]);
      if (!cur || v.length < 7) return null;
      const a = mean(v), sd = Math.sqrt(mean(v.map(q => (q - a) ** 2)));
      return { v: cur[k], a, more: cur[k] > a + Math.max(1.5 * sd, 3000) };
    }).filter(Boolean);
    return r.length && r.every(q => q.more) ? r[0] : null;
  }
  function stepChart(days) {
    const D = days.filter(d => d.steps || d.osteps), end = ms(D[D.length - 1].date), n = P[st.sp] || Math.round((end - ms(D[0].date)) / DAY) + 1;
    // Dulja razdoblja: jedan stupac je prosjek tjedna
    const g = n > 45 ? 7 : 1, cols = [];
    for (let i = Math.ceil(n / g) - 1; i >= 0; i--) {
      const to = iso(end - i * g * DAY), from = iso(end - ((i + 1) * g - 1) * DAY), q = D.filter(d => d.date >= from && d.date <= to);
      const a = k => { const v = q.filter(d => d[k]).map(d => d[k]); return v.length ? mean(v) : null; };
      cols.push({ from, to, f: a('steps'), o: a('osteps') });
    }
    const src = ['f', 'o'].filter(s => cols.some(c => c[s])), W = 340, H = 160, l = 34, r = 4, t = 10, b = 22;
    const mx = Math.max(...cols.flatMap(c => [c.f || 0, c.o || 0])), step = [1000, 2000, 5000, 10000, 20000, 50000].find(s => mx / s <= 4) || 100000, hi = Math.ceil(mx / step) * step;
    const cw = (W - l - r) / cols.length, gap = src.length > 1 ? Math.min(2, cw * .1) : 0, bw = Math.min(16, (cw * .78 - gap) / src.length), y = v => t + (1 - v / hi) * (H - t - b), cx = i => l + cw * (i + .5);
    let s = '';
    for (let v = 0; v <= hi; v += step) s += `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--border)"/><text x="${l - 6}" y="${y(v) + 3.5}" text-anchor="end">${v ? v / 1000 + 'k' : 0}</text>`;
    cols.forEach((c, i) => src.forEach((q, k) => {
      if (!c[q]) return;
      const h = H - b - y(c[q]), rr = Math.min(3, bw / 2, h), x0 = cx(i) - (src.length * bw + (src.length - 1) * gap) / 2 + k * (bw + gap);
      s += `<path d="M${x0.toFixed(2)} ${H - b}v${(rr - h).toFixed(2)}q0 ${-rr} ${rr} ${-rr}h${(bw - 2 * rr).toFixed(2)}q${rr} 0 ${rr} ${rr}v${(h - rr).toFixed(2)}z" fill="${SRC[q].c}"/>`;
    }));
    const lb = [...new Set([0, Math.round((cols.length - 1) / 2), cols.length - 1])];
    lb.forEach((i, k) => { s += `<text x="${lb.length === 1 ? cx(i) : k === 0 ? l : k === lb.length - 1 ? W - r : cx(i)}" y="${H - 6}" text-anchor="${lb.length === 1 ? 'middle' : k === 0 ? 'start' : k === lb.length - 1 ? 'end' : 'middle'}">${day(cols[i].to, { day: 'numeric', month: 'numeric' })}</text>`; });
    const from = iso(end - (n - 1) * DAY), av = q => { const v = D.filter(d => d.date >= from && d[SK[q]]).map(d => d[SK[q]]); return v.length ? mean(v) : null; };
    const read = i => ['f', 'o'].map(q => { const v = i === undefined ? av(q) : cols[i][q]; return `<span><i style="background:${SRC[q].c}"></i>${SRC[q].n} <b>${v ? num(v) : '—'}</b></span>`; }).join('') +
      `<em>${i === undefined ? 'Ø' : g > 1 ? 'Ø ' + day(cols[i].from, { day: 'numeric', month: 'numeric' }) + ' – ' + day(cols[i].to, { day: 'numeric', month: 'numeric' }) : day(cols[i].to)}</em>`;
    return { html: `<svg id="step-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${L.steps}">${s}</svg>`, read, at: px => Math.max(0, Math.min(cols.length - 1, Math.floor((px - l) / cw))), W };
  }

  function chart(N) {
    const m = st.m, keys = [...new Set([...N.f.keys(), ...N.o.keys()])].sort(), end = ms(keys[keys.length - 1]);
    const from = P[st.p] ? end - (P[st.p] - 1) * DAY : ms(keys[0]);
    const S = ['f', 'o'].map(s => ({ s, pts: [...N[s].values()].filter(x => ms(x.date) >= from && x[m] !== null).map(x => ({ t: ms(x.date), d: x.date, v: x[m] })).sort((a, b) => a.t - b.t) })).filter(x => x.pts.length);
    if (!S.length) return { html: `<p class="card-sub" style="margin:14px 0;">${L.few}</p>`, S };
    const W = 340, H = 170, l = 34, r = 8, t = 10, b = 22, vs = S.flatMap(x => x.pts.map(p => p.v)), k = isTime(m) ? 60 : 1;
    let lo = Math.min(...vs) / k, hi = Math.max(...vs) / k; if (hi - lo < (k === 60 ? 1 : 4)) { lo -= k === 60 ? .5 : 2; hi += k === 60 ? .5 : 2; }
    const step = [.25, .5, 1, 2, 5, 10, 20, 50, 100].find(s => (hi - lo) / s <= 4) || 200;
    lo = Math.max(0, Math.floor(lo / step) * step); hi = Math.ceil(hi / step) * step;
    if (m === 'score') hi = Math.min(100, hi);
    const span = Math.max(DAY, end - from), x = q => l + (q - from) / span * (W - l - r), y = v => t + (hi - v / k) / (hi - lo) * (H - t - b);
    let g = '';
    for (let v = lo; v <= hi + 1e-9; v += step) g += `<line x1="${l}" x2="${W - r}" y1="${y(v * k)}" y2="${y(v * k)}" stroke="var(--border)" stroke-width="1"/><text x="${l - 6}" y="${y(v * k) + 3.5}" text-anchor="end">${num(v, step % 1 ? (step === .25 ? 2 : 1) : 0)}</text>`;
    const nx = Math.min(4, Math.round(span / DAY) + 1);
    for (let i = 0; i < nx; i++) { const q = from + Math.round(span / DAY * i / Math.max(1, nx - 1)) * DAY; g += `<text x="${x(q)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === nx - 1 ? 'end' : 'middle'}">${day(iso(q), { day: 'numeric', month: 'numeric' })}</text>`; }
    S.forEach(({ s, pts }) => {
      let d = ''; pts.forEach((p, i) => { d += (i && p.t - pts[i - 1].t <= 3 * DAY ? 'L' : 'M') + x(p.t).toFixed(1) + ' ' + y(p.v).toFixed(1); });
      g += `<path d="${d}" fill="none" stroke="${SRC[s].c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (pts.length <= 31) pts.forEach(p => { g += `<circle cx="${x(p.t)}" cy="${y(p.v)}" r="3" fill="${SRC[s].c}" stroke="var(--bg-card)" stroke-width="1.5"/>`; });
    });
    return { html: `<svg id="rec-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${L[m]}">${g}<line id="rec-x" y1="${t}" y2="${H - b}" stroke="var(--text-muted)" stroke-width="1" visibility="hidden"/></svg>`, S, x, W };
  }
  const readout = (S, d) => ['f', 'o'].map(s => {
    const o = S.find(q => q.s === s), p = o && (d ? o.pts.find(q => q.d === d) : null), v = d ? (p ? p.v : null) : o ? mean(o.pts.map(q => q.v)) : null;
    return `<span><i style="background:${SRC[s].c}"></i>${SRC[s].n} <b>${fmt(st.m, v)}</b></span>`;
  }).join('') + `<em>${d ? day(d) : 'Ø'}</em>`;

  // Forma treninga: najbolji e1RM svake vježbe prema prosjeku prethodna tri treninga iste vježbe
  function forms(workouts) {
    const hist = {}, out = [];
    workouts.forEach(w => {
      const r = [];
      (w.exercises || []).forEach(e => {
        const best = Math.max(0, ...(e.sets || []).filter(s => s.w > 0 && s.r > 0 && s.r <= 20).map(s => s.w * (1 + s.r / 30)));
        if (!best) return;
        const h = hist[e.exerciseId] = hist[e.exerciseId] || [], p = h.slice(-3);
        if (p.length === 3 && ms(w.date) - p[0].t < 60 * DAY && !w.isDeload) r.push(best / mean(p.map(q => q.v)) - 1);
        if (!w.isDeload) h.push({ t: ms(w.date), v: best });
      });
      if (r.length >= 2) out.push({ date: w.date, v: mean(r) });
    });
    return out;
  }
  function link(N, F, days) {
    const rows = [], ST = { f: new Map(), o: new Map() };
    days.forEach(d => ['f', 'o'].forEach(s => { if (d[SK[s]]) ST[s].set(d.date, d[SK[s]]); }));
    let n = 0;
    ['f', 'o'].forEach(s => ['sleep', 'hr', 'hrv', 'steps'].forEach(m => {
      const q = m === 'steps' ? F.map(w => [ST[s].get(iso(ms(w.date) - DAY)), w.v]).filter(z => z[0]) : F.filter(w => N[s].has(w.date) && N[s].get(w.date)[m] !== null).map(w => [N[s].get(w.date)[m] * (m === 'hr' ? -1 : 1), w.v]);
      n = Math.max(n, q.length);
      if (q.length < NEED) return;
      const a = mean(q.map(p => p[0])), b = mean(q.map(p => p[1]));
      const c = mean(q.map(p => (p[0] - a) * (p[1] - b))) / Math.sqrt(mean(q.map(p => (p[0] - a) ** 2)) * mean(q.map(p => (p[1] - b) ** 2)));
      // Osam usporedbi odjednom: prag je stroži da se slučajnost ne proglasi vezom
      const k = !Number.isFinite(c) || Math.abs(c) < 2.7 / Math.sqrt(q.length) ? 'no' : c > 0 ? 'yes' : 'opp';
      rows.push({ s, m, k, n: q.length });
    }));
    return { rows, n };
  }

  const CSS = `.rec i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}
  .rec table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
  .rec th,.rec td{padding:9px 4px;border-top:1px solid var(--border-soft);text-align:right;font-weight:600;vertical-align:top}
  .rec th:first-child,.rec td:first-child{text-align:left;color:var(--text-muted);font-weight:500}
  .rec thead th{border-top:0;font-size:13px}.rec td small{display:block;font-size:11.5px;font-weight:500;color:var(--text-muted);margin-top:1px}
  .rec-nav{display:flex;align-items:center;justify-content:space-between;margin:2px -8px;font-weight:700;font-size:14px}
  .rec-nav button{width:44px;height:44px;font-size:22px}.rec-nav button:disabled{opacity:.25}
  .rec-seg{display:grid;grid-auto-flow:column;grid-auto-columns:auto;gap:2px;padding:3px;border-radius:11px;background:var(--bg-sub);margin-top:8px}
  .rec-seg button{min-height:38px;padding:0 3px;border-radius:9px;font-size:12.5px;font-weight:600;color:var(--text-muted)}
  .rec-seg button[aria-pressed=true]{background:var(--bg-input);color:var(--text)}
  .rec-read{display:flex;gap:14px;align-items:baseline;font-size:12.5px;color:var(--text-muted);margin-top:12px;min-height:22px}
  .rec-read b{color:var(--text);font-size:15px;white-space:nowrap}.rec-read em{margin-left:auto;font-style:normal;white-space:nowrap}
  .rec svg{display:block;width:100%;margin-top:6px;touch-action:pan-y;user-select:none;-webkit-user-select:none}.rec svg text{font-size:10.5px;fill:var(--text-muted)}
  .rec-st{font-size:23px;font-weight:800;letter-spacing:-.01em;margin:4px 0 6px;display:flex;align-items:center;gap:9px}
  .rec p{font-size:13.5px;line-height:1.5;margin:0 0 8px}.rec .q{font-size:12px;color:var(--text-muted);line-height:1.45;margin:10px 0 0}
  .rec details{margin-top:10px}.rec summary{font-size:12.5px;color:var(--text-muted);min-height:32px;cursor:pointer}
  .rec-sc{display:flex;gap:22px;align-items:flex-end;margin:10px 0 12px;font-size:12.5px;color:var(--text-muted)}.rec-sc b{display:block;font-size:28px;line-height:1.15;color:var(--text);font-variant-numeric:tabular-nums}.rec-sc em{font-style:normal;margin-left:auto;padding-bottom:5px}
  .rec-scroll{max-height:320px;overflow-y:auto;margin-top:8px}.rec-scroll thead th{position:sticky;top:0;background:var(--bg-card)}
  .rec tr[data-d]{cursor:pointer}.rec tr.rec-cur td{color:var(--text)}
  .rec-day{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;font-size:12px;color:var(--text-muted)}.rec-day b{display:block;font-size:17px;color:var(--text);margin-top:3px;font-variant-numeric:tabular-nums}`;

  function render(el, rec, workouts) {
    if (!document.getElementById('rec-css')) { const c = document.createElement('style'); c.id = 'rec-css'; c.textContent = CSS; document.head.appendChild(c); }
    const N = nights(rec), keys = [...new Set([...N.f.keys(), ...N.o.keys()])].sort();
    el.className = 'rec'; el.setAttribute('data-notr', '');
    if (!keys.length) { el.innerHTML = `<div class="card" style="text-align:center;padding:24px;"><div class="card-title">${L.none}</div><p class="card-sub" style="margin:6px 0 0;">${L.noneSub}</p></div>`; return; }
    if (!keys.includes(st.night)) st.night = keys[keys.length - 1];
    const s = status(N), sc = ['f', 'o'].map(q => N[q].has(s.last) ? N[q].get(s.last).score : null), icon = { good: ['✓', '#6ee7b7'], mild: ['!', '#fde68a'], low: ['↓', '#fca5a5'], learn: ['…', 'var(--text-muted)'], old: ['…', 'var(--text-muted)'] }[s.k];
    const i = keys.indexOf(st.night), A = ['f', 'o'].map(q => N[q].get(st.night)), B = ['f', 'o'];
    const cell = (m, k) => {
      const x = A[k]; if (!x || x[m] === null) return `<td>—</td>`;
      const b = base(N[B[k]], st.night, m); let d = '';
      if (b) { const v = Math.round(x[m] - b.a); d = `<small>${v > 0 ? '+' : v < 0 ? '−' : '±'}${isTime(m) ? dur(Math.abs(v)) : num(Math.abs(v))}</small>`; }
      return `<td>${fmt(m, x[m])}${d}</td>`;
    };
    const rows = ['score', 'sleep', 'deep', 'rem', 'light', 'awake', 'hr', 'hrv'].filter(m => A.some(x => x && x[m] !== null)).map(m => `<tr><td>${L[m]}</td>${cell(m, 0)}${cell(m, 1)}</tr>`).join('');
    const nap = ['f', 'o'].map(q => N.naps[q].get(st.night)), anyNap = nap.some(Boolean);
    const C = chart(N), both = keys.filter(d => N.f.has(d) && N.o.has(d) && N.f.get(d)[st.m] !== null && N.o.get(d)[st.m] !== null && (!P[st.p] || ms(d) > ms(keys[keys.length - 1]) - P[st.p] * DAY));
    const df = both.length ? Math.round(mean(both.map(d => N.o.get(d)[st.m] - N.f.get(d)[st.m]))) : 0;
    const days = (rec.days || []), avg = k => { const v = days.filter(d => d[k]).slice(-7).map(d => d[k]); return v.length ? mean(v) : null; };
    const dv = [avg('steps'), avg('kcal'), avg('rest')], K = link(N, forms(workouts || []), days), more = s.k === 'old' ? null : manySteps(days, s.last), SC = days.some(d => d.steps || d.osteps) ? stepChart(days) : null;
    const tbl = keys.slice().reverse().filter(d => !P[st.p] || ms(d) > ms(keys[keys.length - 1]) - P[st.p] * DAY).map(d => `<tr><td>${day(d)}</td>${['f', 'o'].map(q => `<td>${N[q].has(d) ? fmt(st.m, N[q].get(d)[st.m]) : '—'}</td>`).join('')}</tr>`).join('');
    const scoreTbl = keys.slice().reverse().map(d => `<tr data-d="${d}" class="${d === st.night ? 'rec-cur' : ''}"><td>${day(d)}</td>${['f', 'o'].map(q => `<td>${N[q].has(d) && N[q].get(d).score !== null ? N[q].get(d).score : '—'}</td>`).join('')}</tr>`).join('');
    const head = f => `<thead><tr><th>${f}</th>${['f', 'o'].map(q => `<th><i style="background:${SRC[q].c}"></i>${SRC[q].n}</th>`).join('')}</tr></thead>`;
    el.innerHTML = `
      <div class="card"><div class="card-sub" style="margin:0;">${L.title} • ${day(s.last)}</div>
        <div class="rec-st"><span style="color:${icon[1]}" aria-hidden="true">${icon[0]}</span>${L[s.k]}</div>${sc.some(v => v !== null) ? `<div class="rec-sc">${['f', 'o'].map((q, k) => `<div><span><i style="background:${SRC[q].c}"></i>${SRC[q].n}</span><b>${sc[k] === null ? '—' : sc[k]}</b></div>`).join('')}<em>${L.score}</em></div>` : ''}<p>${s.t}</p>
        ${s.why && s.why.length ? `<p style="color:var(--text-muted);">${s.why.join(', ').replace(/^./, c => c.toUpperCase())}</p>` : ''}${(s.split || []).map(q => `<p style="color:var(--text-muted);">${L.split(...q)}</p>`).join('')}
        ${more ? `<p style="color:var(--text-muted);">${L.moreSteps(num(more.v), num(more.a))}</p>` : ''}<p class="q">${L.note}</p></div>
      <div class="card"><div class="card-title">${L.night}</div>
        <div class="rec-nav"><button data-n="-1" aria-label="${L.prev}" ${i ? '' : 'disabled'}>‹</button><span>${day(st.night, { weekday: 'long', day: 'numeric', month: 'numeric' })}</span><button data-n="1" aria-label="${L.next}" ${i < keys.length - 1 ? '' : 'disabled'}>›</button></div>
        <table>${head('')}<tbody><tr><td>${L.bed}</td>${A.map(x => `<td>${x ? clock(x.start) + ' – ' + clock(x.end) : '—'}</td>`).join('')}</tr>${rows}
        ${anyNap ? `<tr><td>${L.nap}</td>${nap.map(v => `<td>${v ? dur(v) : '—'}</td>`).join('')}</tr>` : ''}</tbody></table>
        <p class="q">${L.avg}</p><p class="q">${L.scoreT}</p></div>
      <div class="card"><div class="card-title">${L.score}</div><div class="rec-scroll">
        <table>${head(L.date)}<tbody>${scoreTbl}</tbody></table></div></div>
      <div class="card"><div class="card-title">${L.trend}</div>
        <div class="rec-seg">${METRICS.map(m => `<button data-m="${m}" aria-pressed="${m === st.m}">${m === 'score' ? L.scoreS : m === 'hr' ? L.hr.split(' ')[0] === 'Sleeping' ? 'HR' : 'Puls' : L[m]}</button>`).join('')}</div>
        <div class="rec-seg">${L.p.map((p, k) => `<button data-p="${k}" aria-pressed="${k === st.p}">${p}</button>`).join('')}</div>
        <div class="rec-read">${readout(C.S)}</div>${C.html}
        <p class="q">${both.length ? (df ? L.diff(both.length, isTime(st.m) ? dur(Math.abs(df)) : num(Math.abs(df)) + unit(st.m), df > 0) + ' ' : L.same(both.length) + ' ') : ''}${L.touch}</p>
        <details><summary>${L.table}</summary><table>${head(L.date)}<tbody>${tbl}</tbody></table></details></div>
      ${SC || dv.some(v => v) ? `<div class="card"><div class="card-title">${L.day}</div>${SC ? `<div class="card-sub">${L.daySub}</div>
        <div class="rec-seg">${L.p.map((p, k) => `<button data-sp="${k}" aria-pressed="${k === st.sp}">${p}</button>`).join('')}</div><div class="rec-read" id="step-read">${SC.read()}</div>${SC.html}` : ''}
        <p class="q">${L.dayAvg}</p><div class="rec-day">
        <div>${L.steps}<b>${dv[0] ? num(dv[0]) : '—'}</b></div><div>${L.kcal}<b>${dv[1] ? num(dv[1]) + ' kcal' : '—'}</b></div><div>${L.rest}<b>${dv[2] ? num(dv[2]) + L.kg : '—'}</b></div></div></div>` : ''}
      <div class="card"><div class="card-title">${L.link}</div><div class="card-sub">${L.linkSub}</div>
        ${K.rows.length ? `<table>${head('')}<tbody>${['sleep', 'hr', 'hrv', 'steps'].map(m => `<tr><td>${L.h[m]}</td>${['f', 'o'].map(q => { const r = K.rows.find(z => z.s === q && z.m === m); return `<td style="font-size:13px;">${r ? L[r.k] : '—'}</td>`; }).join('')}</tr>`).join('')}</tbody></table>` : `<p style="margin-top:10px;">${L.wait(K.n, NEED)}</p>`}
        <p class="q">${L.linkNote}</p></div>`;
    const again = () => render(el, rec, workouts);
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { st.night = keys[i + +b.dataset.n]; again(); });
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.m = b.dataset.m; again(); });
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { st.p = +b.dataset.p; again(); });
    el.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { st.sp = +b.dataset.sp; again(); });
    el.querySelectorAll('tr[data-d]').forEach(r => r.onclick = () => { st.night = r.dataset.d; again(); el.querySelector('.rec-nav') && el.querySelector('.rec-nav').scrollIntoView({ block: 'start' }); });
    const sv = el.querySelector('#step-svg');
    if (sv) {
      const rd = el.querySelector('#step-read'), mv = e => { const bx = sv.getBoundingClientRect(); rd.innerHTML = SC.read(SC.at((e.clientX - bx.left) / bx.width * SC.W)); };
      sv.addEventListener('pointerdown', mv); sv.addEventListener('pointermove', mv);
      sv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') rd.innerHTML = SC.read(); });
    }
    const svg = el.querySelector('#rec-svg');
    if (svg) {
      const ds = [...new Set(C.S.flatMap(q => q.pts.map(p => p.d)))], rd = el.querySelector('.rec-read'), xl = el.querySelector('#rec-x');
      const move = e => {
        const bx = svg.getBoundingClientRect(), px = (e.clientX - bx.left) / bx.width * C.W;
        const d = ds.reduce((a, b) => Math.abs(C.x(ms(b)) - px) < Math.abs(C.x(ms(a)) - px) ? b : a);
        rd.innerHTML = readout(C.S, d); xl.setAttribute('x1', C.x(ms(d))); xl.setAttribute('x2', C.x(ms(d))); xl.setAttribute('visibility', 'visible');
      };
      svg.addEventListener('pointerdown', move); svg.addEventListener('pointermove', move);
      svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { rd.innerHTML = readout(C.S); xl.setAttribute('visibility', 'hidden'); } });
    }
  }
  window.Recovery = { _score: score, merge, restore, render, _forms: forms, _nights: nights };
})();
