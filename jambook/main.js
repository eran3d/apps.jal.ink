(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EN = document.documentElement.lang === 'en';
  const t = (nl, en) => (EN ? en : nl);

  /* ---------- Muziek: akkoorden lezen, transponeren, noteren ---------- */
  const KRUIS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const MOL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const IDX = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, F: 5, 'E#': 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11 };
  const MOLTOONSOORT = new Set(['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']);
  const mod = (n) => ((n % 12) + 12) % 12;

  const splits = (ak) => {
    const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(ak);
    return m && { root: m[1], rest: m[2], bas: m[3] };
  };
  const toonsoort = (n) => {
    const mol = MOL[mod(9 + n)] + 'm';
    return MOLTOONSOORT.has(mol) ? mol : KRUIS[mod(9 + n)] + 'm';
  };
  const duits = (s) => (s === 'B' ? 'H' : s === 'Bb' ? 'B' : s);
  /** Het akkoord zoals het getoond wordt: n halve tonen verschoven, met mollen in mol-toonsoorten. */
  function toon(ak, st) {
    const d = splits(ak);
    if (!d || (st.n === 0 && !st.h)) return ak;
    const mol = MOLTOONSOORT.has(toonsoort(st.n));
    const naam = (r) => {
      const s = (mol ? MOL : KRUIS)[mod(IDX[r] + st.n)];
      return st.h ? duits(s) : s;
    };
    return naam(d.root) + d.rest + (d.bas ? '/' + naam(d.bas) : '');
  }
  const toonsoortNaam = (st) => {
    const k = toonsoort(st.n);
    return st.h ? duits(k.slice(0, -1)) + 'm' : k;
  };

  /* ---------- Het nummer van de ontwerpborden ---------- */
  const NUMMER = {
    titel: 'Harbour Lights', artiest: 'The Tidewalkers', tempo: 92,
    secties: [
      { label: 'Verse 1', regels: ['[Am]Low tide pulls the [F]morning in', '[C]Boats lean over, [G|walk up]waiting on the wind'] },
      { label: t('Refrein', 'Chorus'), notitie: 'Bass: stop on 4, back in on the pickup', slag: 'D-du-udu', regels: ['[F]Hold on, [C]harbour lights', '[G]Carry me [Am]home tonight'] },
      { label: 'Verse 2', regels: ['[Am]Salt on the rope and [F]rust on the chain', "[C]Somebody's whistling [G]through the rain"] },
      { label: t('Instrumentaal', 'Instrumental'), tab: { naam: 'Riff · play twice', noten: [[4, 0, 1], [3, 2, 3], [2, 2, 5], [1, 1, 7], [2, 2, 9], [3, 2, 11], [4, 0, 13]] } },
      { label: 'Bridge', regels: ['[Dm7]Every lamp along the [Cmaj7]quay is a [N.C.]promise that somebody kept for me, and the [E7]tide comes round a[Am]gain'] },
    ],
  };

  /* ---------- Regels: [Am] in de tekst wordt een akkoord boven de lettergreep ---------- */
  function leesRegel(t) {
    const delen = [];
    const re = /\[([^\]|]*)(?:\|([^\]]*))?\]/g;
    let i = 0, m, nu = { ak: null, cue: null, tekst: '' };
    while ((m = re.exec(t))) {
      nu.tekst += t.slice(i, m.index);
      if (nu.ak || nu.tekst) delen.push(nu);
      nu = { ak: m[1].trim() || null, cue: (m[2] || '').trim() || null, tekst: '' };
      i = re.lastIndex;
    }
    nu.tekst += t.slice(i);
    if (nu.ak || nu.tekst) delen.push(nu);
    return delen;
  }
  function regelHTML(t, st) {
    const delen = leesRegel(t);
    const met = delen.some((d) => d.ak);
    const woorden = [];
    for (const d of delen) {
      const stukken = d.tekst.match(/\S+\s*|\s+/g) || [''];
      stukken.forEach((w, k) => woorden.push({ w, ak: k === 0 ? d.ak : null, cue: k === 0 ? d.cue : null }));
    }
    let h = '<p class="rg">';
    let groep = '', aantal = 0;
    woorden.forEach((x, k) => {
      let ak = '';
      let stijl = '';
      if (x.ak) {
        const naam = x.ak === 'N.C.' ? x.ak : toon(x.ak, st);
        ak = `<b class="ak${x.ak === 'N.C.' ? ' nc' : ''}">${esc(naam)}${x.cue ? `<i>${esc(x.cue)}</i>` : ''}</b>`;
        const volgende = woorden[k + 1];
        if (volgende && volgende.ak) stijl = ` style="min-width:${(naam.length * 0.62 + 1.1).toFixed(2)}em"`;
      }
      groep += `<span class="wd"${stijl}>${met ? `<span class="ar">${ak}</span>` : ''}<span class="tx">${esc(x.w) || '&nbsp;'}</span></span>`;
      aantal++;
      if (/\s$/.test(x.w) || k === woorden.length - 1) {
        h += aantal > 1 ? `<span class="nw">${groep}</span>` : groep;
        groep = ''; aantal = 0;
      }
    });
    return h + '</p>';
  }
  const slagHTML = (p) => esc(p.replace(/[Dd]/g, '↓').replace(/[Uu]/g, '↑').replace(/-/g, ' · '));
  function tabTekst(noten, kol = 16) {
    return ['e', 'B', 'G', 'D', 'A', 'E'].map((naam, s) => {
      let r = '';
      for (let c = 0; c < kol; c++) {
        const n = noten.find((x) => x[0] === s && x[2] === c);
        r += n ? String(n[1]) : '-';
      }
      return `${naam}|${r}|`;
    }).join('\n');
  }
  const uniekeAkkoorden = () => {
    const uit = [];
    for (const s of NUMMER.secties) for (const r of s.regels || []) for (const d of leesRegel(r)) if (d.ak && d.ak !== 'N.C.' && !uit.includes(d.ak)) uit.push(d.ak);
    return uit;
  };

  /* ---------- Akkoorddiagrammen: open vormen, anders een barré in E- of A-vorm ---------- */
  const OPEN = { C: 'x32010', D: 'xx0232', E: '022100', G: '320003', A: 'x02220', Am: 'x02210', Dm: 'xx0231', Em: '022000', E7: '020100', A7: 'x02020', D7: 'xx0212', G7: '320001', C7: 'x32310', B7: 'x21202', Dm7: 'xx0211', Am7: 'x02010', Em7: '020000', Cmaj7: 'x32000', Fmaj7: 'xx3210', Gmaj7: '320002', Amaj7: 'x02120', Dmaj7: 'xx0222' };
  const EVORM = { '': [0, 2, 2, 1, 0, 0], m: [0, 2, 2, 0, 0, 0], 7: [0, 2, 0, 1, 0, 0], m7: [0, 2, 0, 0, 0, 0], maj7: [0, -1, 1, 1, 0, -1] };
  const AVORM = { '': [-1, 0, 2, 2, 2, 0], m: [-1, 0, 2, 2, 1, 0], 7: [-1, 0, 2, 0, 2, 0], m7: [-1, 0, 2, 0, 1, 0], maj7: [-1, 0, 2, 1, 2, 0] };
  function vorm(ak) {
    const d = splits(ak);
    if (!d || !(d.rest in EVORM)) return null;
    const i = IDX[d.root];
    const open = OPEN[KRUIS[i] + d.rest];
    if (open) return { fr: [...open].map((c) => (c === 'x' ? -1 : +c)), barre: 0 };
    const e = mod(i - 4), a = mod(i - 9);
    const [v, n] = e <= a ? [EVORM[d.rest], e] : [AVORM[d.rest], a];
    return { fr: v.map((f) => (f < 0 ? -1 : f + n)), barre: n };
  }
  function diagramSVG(v) {
    const gedrukt = v.fr.filter((f) => f > 0);
    const hoog = Math.max(...gedrukt, 0);
    const basis = hoog > 4 ? Math.min(...gedrukt) : 1;
    const x = (s) => 8 + s * 8, y = (f) => 15 + (f - basis + 0.5) * 10;
    let s = `<svg viewBox="-5 0 61 60" aria-hidden="true"><g stroke="currentColor" fill="none" stroke-width="1">`;
    for (let k = 0; k < 6; k++) s += `<path d="M${x(k)} 15V55"/>`;
    for (let k = 0; k <= 4; k++) s += `<path d="M8 ${15 + k * 10}H48"${k === 0 && basis === 1 ? ' stroke-width="2.6"' : ''}/>`;
    s += '</g><g fill="currentColor">';
    if (v.barre > 0) {
      const eerste = v.fr.findIndex((f) => f === v.barre);
      s += `<rect x="${x(eerste) - 3.2}" y="${y(v.barre) - 3.2}" width="${x(5) - x(eerste) + 6.4}" height="6.4" rx="3.2"/>`;
    }
    v.fr.forEach((f, k) => {
      if (f > 0 && f !== v.barre) s += `<circle cx="${x(k)}" cy="${y(f)}" r="3.3"/>`;
      else if (f === 0) s += `<circle cx="${x(k)}" cy="9" r="2.3" fill="none" stroke="currentColor"/>`;
      else if (f < 0) s += `<path d="M${x(k) - 2.2} 6.8l4.4 4.4m0-4.4l-4.4 4.4" stroke="currentColor" fill="none"/>`;
    });
    if (basis > 1) s += `<text x="-4" y="${y(basis) + 2.6}" font-size="7.5" font-family="inherit">${basis}</text>`;
    return s + '</g></svg>';
  }

  /* ---------- Drie standen van hetzelfde nummer ---------- */
  function sectiesHTML(st, stijl) {
    return NUMMER.secties.map((s) => {
      let h = `<div class="vel-sectie" data-sectie="${esc(s.label)}">`;
      if (stijl === 'schrijf') {
        h += `<p class="s-label">${esc(s.label)}${s.notitie ? `<em>${esc(s.notitie)}</em>` : ''}</p>`;
      } else {
        h += `<p class="${stijl === 'sheet' ? 'vel-label' : 's-label'}">${esc(s.label)}${s.slag ? `<span>${slagHTML(s.slag)}</span>` : ''}</p>`;
        if (s.notitie) h += `<p class="vel-notitie">${esc(s.notitie)}</p>`;
      }
      for (const r of s.regels || []) h += regelHTML(r, st);
      if (s.tab) h += `<p class="tabnaam">${esc(s.tab.naam)}</p><pre class="tabtekst">${tabTekst(s.tab.noten)}</pre>`;
      return h + '</div>';
    }).join('');
  }
  const stapKnoppen = (soort, lager, hoger) =>
    `<button type="button" data-${soort}="-1" aria-label="${lager}">−</button><button type="button" data-${soort}="1" aria-label="${hoger}">+</button>`;

  function tekenSchrijf(el, st) {
    el.innerHTML = `<p class="s-titel">${NUMMER.titel}</p><p class="s-artiest">${NUMMER.artiest}</p>
      <div class="chips">
        <span class="chip chip-knop"><span>${t('Toonsoort', 'Key')}</span><b>${toonsoortNaam(st)}</b>${stapKnoppen('toon', t('Halve toon lager', 'Half step down'), t('Halve toon hoger', 'Half step up'))}</span>
        <span class="chip chip-knop"><span>Capo</span><b>${st.capo}</b>${stapKnoppen('capo', t('Capo lager', 'Capo down'), t('Capo hoger', 'Capo up'))}</span>
        <span class="chip"><span>Tempo</span><b>${NUMMER.tempo}</b></span>
        <span class="chip">${t('Gitaar', 'Guitar')}</span>
      </div>${sectiesHTML(st, 'schrijf')}`;
  }
  function tekenSheet(el, st, opt = {}) {
    const klassen = ['vel', `t-${opt.thema || 'inkt'}`, opt.kol === 2 ? 'kol-2' : '', opt.diagram === false ? 'geen-diagram' : '', opt.notitie === false ? 'geen-notitie' : '', opt.pagina === false ? 'geen-pagina' : '', opt.koppen === false ? 'geen-koppen' : '', opt.papier === 'letter' ? 'letter' : '', opt.regel ? `regel-${opt.regel}` : ''];
    const diagrammen = uniekeAkkoorden().map((ak) => {
      const v = vorm(toon(ak, { n: st.n, h: false }));
      return v ? `<div class="dg"><b>${esc(toon(ak, st))}</b>${diagramSVG(v)}</div>` : '';
    }).join('');
    el.innerHTML = `<div class="${klassen.join(' ')}" style="--pt:${opt.pt || 15}">
      <p class="vel-titel">${NUMMER.titel}</p><p class="vel-artiest">${NUMMER.artiest}</p>
      <p class="vel-meta">Key <b>${toonsoortNaam(st)}</b> &nbsp;·&nbsp; ${NUMMER.tempo} bpm${st.capo ? ` &nbsp;·&nbsp; Capo ${st.capo}` : ''}</p>
      <div class="vel-diagrammen">${diagrammen}</div><div class="vel-lijn"></div>
      <div class="vel-secties">${sectiesHTML(st, 'sheet')}</div>
      <p class="vel-voet">${NUMMER.titel} · 1</p></div>`;
  }
  function tekenPodium(el, st) { el.innerHTML = sectiesHTML(st, 'podium'); }

  /* ---------- Keuzegroepen (segmenten) ---------- */
  function keuze(groep, bij) {
    const knoppen = $$('[role="radio"]', groep);
    const kies = (k, focus) => {
      knoppen.forEach((b) => { b.setAttribute('aria-checked', b === k); b.tabIndex = b === k ? 0 : -1; });
      if (focus) k.focus();
      bij(k);
    };
    knoppen.forEach((b, i) => {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', () => kies(b));
      b.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        kies(knoppen[(i + d + knoppen.length) % knoppen.length], true);
      });
    });
  }

  /* ---------- Hero: het werkblad ---------- */
  const html = document.documentElement;
  const thema = $('meta[name="theme-color"]');
  const beelden = { schrijf: $('#beeld-schrijf'), sheet: $('#beeld-sheet'), podium: $('#beeld-podium') };
  const hero = { n: 0, capo: 2, h: false };
  const autoKnop = $('#auto');
  const rail = document.createElement('div');
  rail.className = 'rail';
  rail.hidden = true;
  $('.werk-beeld').append(rail);

  function tekenHero() {
    tekenSchrijf(beelden.schrijf, hero);
    beelden.sheet.innerHTML = '<div class="vel-houder"></div>';
    tekenSheet(beelden.sheet.firstChild, hero);
    tekenPodium(beelden.podium, hero);
    bouwRail();
  }
  function bouwRail() {
    const secties = $$('.vel-sectie', beelden.podium);
    rail.innerHTML = secties.map((s) => `<button type="button" aria-label="${t('Spring naar', 'Jump to')} ${esc(s.dataset.sectie)}"></button>`).join('');
    $$('button', rail).forEach((b, i) => {
      b.style.setProperty('--deel', Math.max(1, secties[i].offsetHeight || 1));
      b.addEventListener('click', () => { beelden.podium.scrollTop = pos = secties[i].offsetTop - 8; });
    });
    wijsAan();
  }
  function wijsAan() {
    const secties = $$('.vel-sectie', beelden.podium);
    const y = beelden.podium.scrollTop + 60;
    let nu = 0;
    secties.forEach((s, i) => { if (s.offsetTop <= y) nu = i; });
    $$('button', rail).forEach((b, i) => b.setAttribute('aria-current', i === nu));
  }
  beelden.podium.addEventListener('scroll', wijsAan, { passive: true });

  beelden.schrijf.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.toon) hero.n = mod(hero.n + +b.dataset.toon + 6) - 6;
    if (b.dataset.capo) hero.capo = Math.min(9, Math.max(0, hero.capo + +b.dataset.capo));
    const sel = b.dataset.toon ? `[data-toon="${b.dataset.toon}"]` : `[data-capo="${b.dataset.capo}"]`;
    const y = beelden.schrijf.scrollTop;
    tekenHero();
    beelden.schrijf.scrollTop = y;
    $(sel, beelden.schrijf)?.focus({ preventScroll: true });
  });

  let loopt = false, pos = 0, vorige = 0, startTimer;
  function stap(t) {
    if (!loopt) return;
    const dt = Math.min(64, t - vorige);
    vorige = t;
    const el = beelden.podium;
    const eind = el.scrollHeight - el.clientHeight;
    pos += dt * 0.026;
    if (pos >= eind) pos = 0;
    el.scrollTop = pos;
    requestAnimationFrame(stap);
  }
  function zetAuto(aan) {
    loopt = aan;
    autoKnop.setAttribute('aria-pressed', aan);
    autoKnop.setAttribute('aria-label', aan ? t('Automatisch scrollen stoppen', 'Stop auto-scroll') : t('Automatisch scrollen starten', 'Start auto-scroll'));
    if (aan) { pos = beelden.podium.scrollTop; vorige = performance.now(); requestAnimationFrame(stap); }
  }
  autoKnop.addEventListener('click', () => zetAuto(!loopt));
  beelden.podium.addEventListener('wheel', () => zetAuto(false), { passive: true });
  beelden.podium.addEventListener('touchstart', () => zetAuto(false), { passive: true });

  function zetStand(stand) {
    html.dataset.stand = stand;
    for (const [naam, el] of Object.entries(beelden)) el.hidden = naam !== stand;
    rail.hidden = stand !== 'podium';
    if (thema) thema.content = stand === 'podium' ? '#0E0D14' : getComputedStyle(html).getPropertyValue('--grond').trim();
    clearTimeout(startTimer);
    zetAuto(false);
    if (stand === 'podium') {
      bouwRail();
      if (!rustig) startTimer = setTimeout(() => zetAuto(true), 1100);
    }
  }
  keuze($('.standen'), (k) => zetStand(k.dataset.stand));
  tekenHero();

  /* ---------- Zo schrijf je een nummer ---------- */
  const AKRE = /^(N\.C\.|[A-H][#b]?(?:maj|min|m|M|dim|aug|sus|add)?\d*(?:sus[24]?|add\d+|b5|#5|b9|#9)*(?:\/[A-H][#b]?)?)$/;
  const KOPRE = /^\s*\[?\s*((?:verse|chorus|bridge|intro|outro|solo|couplet|refrein|pre-chorus|instrumental|instrumentaal|interlude)\b[^\]:]*?)\s*\]?:?\s*$/i;
  const isAkkoordRegel = (r) => {
    const t = r.trim().split(/\s+/).filter(Boolean);
    return t.length > 0 && t.filter((x) => AKRE.test(x)).length / t.length >= 0.8;
  };
  function voegSamen(ak, tx) {
    const inspring = tx.match(/^\s*/)[0].length;
    let t = tx.slice(inspring);
    const plek = [];
    const re = /\S+/g;
    let m;
    while ((m = re.exec(ak))) plek.push([Math.max(0, m.index - inspring), m[0]]);
    const ver = Math.max(...plek.map((p) => p[0]));
    if (t.length < ver) t = t.padEnd(ver, ' ');
    for (let k = plek.length - 1; k >= 0; k--) {
      const c = Math.min(plek[k][0], t.length);
      t = `${t.slice(0, c)}[${plek[k][1]}]${t.slice(c)}`;
    }
    return t.replace(/\s+$/, '');
  }
  function leesPlak(tekst) {
    const regels = tekst.replace(/\t/g, '    ').split(/\r?\n/);
    const secties = [];
    let nu = null;
    const begin = (label) => { nu = { label, regels: [] }; secties.push(nu); };
    for (let i = 0; i < regels.length; i++) {
      const r = regels[i];
      if (!r.trim()) continue;
      const kop = !isAkkoordRegel(r) && KOPRE.exec(r);
      if (kop) { begin(kop[1]); continue; }
      if (!nu) begin(t('Couplet', 'Verse'));
      if (isAkkoordRegel(r)) {
        const v = regels[i + 1];
        if (v !== undefined && v.trim() && !isAkkoordRegel(v) && !KOPRE.test(v)) { nu.regels.push(voegSamen(r, v)); i++; }
        else nu.regels.push(r.trim().split(/\s+/).map((a) => `[${a}]`).join(' '));
      } else nu.regels.push(r.trim());
    }
    return secties.filter((s) => s.regels.length);
  }
  const plak = $('#plak'), concept = $('#concept'), telling = $('#concept-telling');
  const geenTransponering = { n: 0, h: false };
  const telTekst = telling.textContent;
  function tekenConcept() {
    const secties = leesPlak(plak.value);
    const akkoorden = secties.flatMap((s) => s.regels.flatMap((r) => leesRegel(r).filter((d) => d.ak)));
    if (!akkoorden.length) {
      concept.innerHTML = `<p class="concept-leeg">${t('Hier zijn geen akkoorden in gevonden. Plak een schema met de akkoorden boven de tekst, of met [Am] in de regel.', 'No chords found here. Paste a chart with the chords above the lyrics, or with [Am] inside the line.')}</p>`;
      telling.textContent = telTekst;
      return;
    }
    concept.innerHTML = secties.map((s) => `<p class="s-label">${esc(s.label)}</p>${s.regels.map((r) => regelHTML(r, geenTransponering)).join('')}`).join('');
    const regels = secties.reduce((n, s) => n + s.regels.length, 0);
    const tel = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;
    telling.textContent = EN
      ? `Recognised: ${tel(secties.length, 'section', 'sections')}, ${tel(regels, 'line', 'lines')} and ${tel(akkoorden.length, 'chord', 'chords')}. You review the draft before it goes into your library.`
      : `Herkend: ${tel(secties.length, 'sectie', 'secties')}, ${tel(regels, 'regel', 'regels')} en ${tel(akkoorden.length, 'akkoord', 'akkoorden')}. Je kijkt het concept na voordat het in je bibliotheek komt.`;
  }
  plak.addEventListener('input', tekenConcept);
  tekenConcept();

  const regel = $('#regel'), regelUit = $('#regel-uit');
  const tekenRegel = () => {
    regelUit.innerHTML = regel.value.trim()
      ? `<p class="s-label">Verse 1</p>${regelHTML(regel.value, geenTransponering)}`
      : `<p class="concept-leeg">${t('Typ een regel tekst. Met [ begin je een akkoord.', 'Type a line of lyrics. [ starts a chord.')}</p>`;
  };
  regel.addEventListener('input', tekenRegel);
  tekenRegel();

  /* ---------- Tab: raster, fretpad, akkoordherkenning en afspelen ---------- */
  const KOL = 16;
  const OPENSNAAR = [64, 59, 55, 50, 45, 40];
  const raster = $('#tab-raster'), tabAkkoord = $('#tab-akkoord'), tabSpeel = $('#tab-speel');
  const noten = new Map();
  NUMMER.secties[3].tab.noten.forEach(([s, f, c]) => noten.set(`${s}:${c}`, f));
  [[4, 0], [3, 2], [2, 2], [1, 1], [0, 0]].forEach(([s, f]) => noten.set(`${s}:15`, f));
  let gekozen = { s: 2, c: 15 };

  raster.style.setProperty('--kol', KOL);
  raster.innerHTML = ['e', 'B', 'G', 'D', 'A', 'E'].map((naam, s) =>
    `<span class="tab-snaar" aria-hidden="true">${naam}</span>` + Array.from({ length: KOL }, (_, c) =>
      `<button type="button" class="tab-cel" role="gridcell" data-s="${s}" data-c="${c}" tabindex="-1"></button>`).join('')).join('') + '<i class="tab-kop-lijn"></i>';
  const cel = (s, c) => $(`.tab-cel[data-s="${s}"][data-c="${c}"]`, raster);
  const SNAARNAAM = [t('hoge e', 'high e'), 'B', 'G', 'D', 'A', t('lage E', 'low E')];

  const FORMULES = [['', [0, 4, 7]], ['m', [0, 3, 7]], ['7', [0, 4, 7, 10]], ['m7', [0, 3, 7, 10]], ['maj7', [0, 4, 7, 11]], ['sus4', [0, 5, 7]], ['sus2', [0, 2, 7]], ['dim', [0, 3, 6]], ['5', [0, 7]]];
  function herken(c) {
    const tonen = [];
    for (let s = 0; s < 6; s++) if (noten.has(`${s}:${c}`)) tonen.push(OPENSNAAR[s] + noten.get(`${s}:${c}`));
    if (tonen.length < 3) return '';
    const bas = Math.min(...tonen) % 12;
    const klassen = [...new Set(tonen.map((t) => t % 12))];
    for (const root of [bas, ...klassen.filter((k) => k !== bas)]) {
      const afstanden = klassen.map((k) => mod(k - root)).sort((a, b) => a - b).join();
      const f = FORMULES.find(([, v]) => v.join() === afstanden);
      if (f) return KRUIS[root] + f[0] + (root !== bas ? '/' + KRUIS[bas] : '');
    }
    return '';
  }
  function tekenTab() {
    $$('.tab-cel', raster).forEach((b) => {
      const s = +b.dataset.s, c = +b.dataset.c;
      const f = noten.get(`${s}:${c}`);
      b.innerHTML = f === undefined ? '' : `<span>${f}</span>`;
      const hier = s === gekozen.s && c === gekozen.c;
      b.setAttribute('aria-selected', hier);
      b.tabIndex = hier ? 0 : -1;
      b.setAttribute('aria-label', `${SNAARNAAM[s]}, ${t('positie', 'position')} ${c + 1}${f === undefined ? '' : `, fret ${f}`}`);
    });
    let naam = herken(gekozen.c);
    for (let c = KOL - 1; c >= 0 && !naam; c--) naam = herken(c);
    tabAkkoord.textContent = naam;
  }
  function kiesCel(s, c, focus) {
    gekozen = { s: Math.min(5, Math.max(0, s)), c: Math.min(KOL - 1, Math.max(0, c)) };
    tekenTab();
    if (focus) cel(gekozen.s, gekozen.c).focus();
  }
  function zetFret(f) {
    const sleutel = `${gekozen.s}:${gekozen.c}`;
    if (f === null) noten.delete(sleutel); else noten.set(sleutel, f);
    tekenTab();
    if (f !== null) pluk(OPENSNAAR[gekozen.s] + f, 0);
  }
  raster.addEventListener('click', (e) => {
    const b = e.target.closest('.tab-cel');
    if (b) kiesCel(+b.dataset.s, +b.dataset.c, true);
  });
  raster.addEventListener('keydown', (e) => {
    const zet = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (zet) { e.preventDefault(); kiesCel(gekozen.s + zet[0], gekozen.c + zet[1], true); }
    else if (/^[0-9]$/.test(e.key)) { e.preventDefault(); zetFret(+e.key); }
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); zetFret(null); }
  });
  $('#fretpad').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) zetFret(b.dataset.fret === 'wis' ? null : +b.dataset.fret);
  });

  let geluid;
  function pluk(midi, wacht) {
    try {
      geluid = geluid || new (window.AudioContext || window.webkitAudioContext)();
      if (geluid.state === 'suspended') geluid.resume();
      const sr = geluid.sampleRate, freq = 440 * 2 ** ((midi - 69) / 12);
      const n = Math.round(sr / freq);
      const buf = geluid.createBuffer(1, Math.floor(sr * 1.5), sr);
      const d = buf.getChannelData(0);
      const ring = new Float32Array(n);
      for (let i = 0; i < n; i++) ring[i] = Math.random() * 2 - 1;
      let p = 0;
      for (let i = 0; i < d.length; i++) {
        const q = (p + 1) % n;
        d[i] = ring[p];
        ring[p] = (ring[p] + ring[q]) * 0.498;
        p = q;
      }
      const bron = geluid.createBufferSource(), sterkte = geluid.createGain();
      bron.buffer = buf;
      sterkte.gain.value = 0.2;
      bron.connect(sterkte).connect(geluid.destination);
      bron.start(geluid.currentTime + wacht);
    } catch { /* geen geluid beschikbaar: de tab blijft werken */ }
  }
  let speelTimers = [];
  function stopTab() {
    speelTimers.forEach(clearTimeout);
    speelTimers = [];
    raster.classList.remove('speelt');
    $$('.klinkt', raster).forEach((b) => b.classList.remove('klinkt'));
    tabSpeel.setAttribute('aria-pressed', 'false');
    tabSpeel.setAttribute('aria-label', t('Tab afspelen', 'Play tab'));
  }
  function speelTab() {
    const tel = 60 / NUMMER.tempo / 2;
    const lijn = $('.tab-kop-lijn', raster);
    raster.classList.add('speelt');
    tabSpeel.setAttribute('aria-pressed', 'true');
    tabSpeel.setAttribute('aria-label', t('Stop afspelen', 'Stop playing'));
    for (let c = 0; c < KOL; c++) {
      speelTimers.push(setTimeout(() => {
        const eerste = cel(0, c);
        lijn.style.transform = `translateX(${eerste.offsetLeft - 26 + eerste.offsetWidth / 2}px)`;
        $$('.klinkt', raster).forEach((b) => b.classList.remove('klinkt'));
        let k = 0;
        for (let s = 5; s >= 0; s--) {
          if (!noten.has(`${s}:${c}`)) continue;
          pluk(OPENSNAAR[s] + noten.get(`${s}:${c}`), k++ * 0.022);
          cel(s, c).classList.add('klinkt');
        }
      }, c * tel * 1000));
    }
    speelTimers.push(setTimeout(stopTab, KOL * tel * 1000 + 900));
  }
  tabSpeel.addEventListener('click', () => (tabSpeel.getAttribute('aria-pressed') === 'true' ? stopTab() : speelTab()));
  tekenTab();

  /* ---------- Sheet-demo met Bladopties ---------- */
  const demoVel = $('#demo-vel');
  const demo = { n: 0, capo: 2, h: false, thema: 'inkt', pt: 15, kol: 1, regel: 'normaal', papier: 'a4', diagram: true, notitie: true, koppen: true, pagina: true };
  demoVel.classList.add('vel-houder');
  const tekenDemo = () => {
    tekenSheet(demoVel, demo, demo);
    $('#opt-pt').textContent = `${demo.pt} pt`;
    $('#opt-toon').textContent = toonsoortNaam(demo);
  };
  keuze($('#opt-thema'), (k) => { demo.thema = k.dataset.thema; tekenDemo(); });
  keuze($('#opt-kol'), (k) => { demo.kol = +k.dataset.kol; tekenDemo(); });
  keuze($('#opt-regel'), (k) => { demo.regel = k.dataset.regel; tekenDemo(); });
  keuze($('#opt-papier'), (k) => { demo.papier = k.dataset.papier; tekenDemo(); });
  $$('#demo [data-stap]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.stap === 'pt') demo.pt = Math.min(19, Math.max(11, demo.pt + +b.dataset.d));
    else demo.n = mod(demo.n + +b.dataset.d + 6) - 6;
    tekenDemo();
  }));
  [['#opt-diagram', 'diagram'], ['#opt-notitie', 'notitie'], ['#opt-koppen', 'koppen'], ['#opt-pagina', 'pagina'], ['#opt-h', 'h']].forEach(([sel, sleutel]) =>
    $(sel).addEventListener('change', (e) => { demo[sleutel] = e.target.checked; tekenDemo(); }));
  tekenDemo();

  /* ---------- Podium: de knoppen komen en stappen opzij ---------- */
  const wissel = $('#wissel');
  let wisselTimer;
  const wisselRonde = () => {
    wissel.classList.toggle('knoppen');
    wisselTimer = setTimeout(wisselRonde, wissel.classList.contains('knoppen') ? 3200 : 4600);
  };
  if (!rustig) {
    new IntersectionObserver(([i]) => {
      clearTimeout(wisselTimer);
      if (i.isIntersecting && !document.hidden) wisselTimer = setTimeout(wisselRonde, 2400);
      else wissel.classList.remove('knoppen');
    }, { threshold: 0.3 }).observe(wissel);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(wisselTimer); });

    const telefoon = $('.podium-telefoon'), beeldvak = $('.podium-beeld');
    let bezig = false;
    const schuif = () => {
      bezig = false;
      const r = beeldvak.getBoundingClientRect();
      const deel = Math.min(1, Math.max(0, 1 - (r.top + r.height * 0.5) / innerHeight));
      telefoon.style.transform = `translateY(${(0.5 - deel) * 90}px)`;
    };
    addEventListener('scroll', () => { if (!bezig) { bezig = true; requestAnimationFrame(schuif); } }, { passive: true });
    schuif();
  }

  /* ---------- Banden: de schakelaars gaan om terwijl je langs scrolt ---------- */
  if (!rustig && 'IntersectionObserver' in window) {
    const bandKijker = new IntersectionObserver((items) => {
      items.forEach((item) => {
        if (!item.isIntersecting) return;
        bandKijker.unobserve(item.target);
        const sw = $('.sw', item.target);
        setTimeout(() => { if (!sw.dataset.zelf) sw.checked = true; }, 380);
      });
    }, { threshold: 0.7 });
    $$('.band').forEach((band) => {
      const sw = $('.sw', band);
      sw.checked = false;
      sw.addEventListener('change', () => { sw.dataset.zelf = '1'; });
      bandKijker.observe(band);
    });
  }

  /* ---------- Setlists ---------- */
  const vanavond = (x) => t(`${x} vanavond`, `${x} tonight`);
  const SETS = {
    musicon: [['3:30', 'Harbour Lights', 'The Tidewalkers', 'Am', vanavond('→ Bm')], ['3:40', 'Paper Boats', 'June Avery', 'G'], ['3:55', 'Slow Train Home', 'Marlow & Finch', 'E', vanavond('Capo 2')], ['pauze'], ['3:15', 'Windowsill', 'June Avery', 'C'], ['3:45', 'Copper Morning', 'The Tidewalkers', 'Dm', vanavond('→ Em')]],
    repetitie: [['3:30', 'Harbour Lights', 'The Tidewalkers', 'Am'], ['3:55', 'Slow Train Home', 'Marlow & Finch', 'E'], ['3:40', 'Paper Boats', 'June Avery', 'G', t('Geen capo vanavond', 'No capo tonight')]],
    kampvuur: [['3:15', 'Windowsill', 'June Avery', 'C'], ['3:40', 'Paper Boats', 'June Avery', 'G', vanavond('→ A')], ['3:45', 'Copper Morning', 'The Tidewalkers', 'Dm'], ['3:30', 'Harbour Lights', 'The Tidewalkers', 'Am', vanavond('Capo 2')]],
  };
  const setPaneel = $('#set-paneel');
  const tekenSet = (naam) => {
    setPaneel.innerHTML = SETS[naam].map((r, i) => r[0] === 'pauze'
      ? `<li class="pauze" style="--i:${i}"><span></span><span>${t('Pauze', 'Break')}</span></li>`
      : `<li style="--i:${i}"><span class="avond-tijd">${r[0]}</span><span class="avond-titel"><b>${esc(r[1])}</b><span>${esc(r[2])}</span></span><span class="avond-toon"><b>${r[3]}</b>${r[4] ? `<span>${r[4]}</span>` : ''}</span></li>`).join('');
  };
  const setTabs = $$('.avond-tabs [role="tab"]');
  setTabs.forEach((t, i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    const kies = (focus) => {
      setTabs.forEach((x) => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; });
      if (focus) t.focus();
      tekenSet(t.dataset.set);
    };
    t.addEventListener('click', () => kies(false));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      setTabs[(i + d + setTabs.length) % setTabs.length].click();
      setTabs[(i + d + setTabs.length) % setTabs.length].focus();
    });
  });
  tekenSet('musicon');

  /* ---------- Slot: de titel gaat mee de mail in ---------- */
  const nieuwTitel = $('#nieuw-titel'), nieuwKnop = $('#nieuw-knop');
  let instrument = t('Gitaar', 'Guitar');
  const zetMail = () => {
    const titel = nieuwTitel.value.trim() || t('nog geen titel', 'no title yet');
    const tekst = EN
      ? `Hi Eran,\n\nI'd like to try JamBook. My first song will be: ${titel} (${instrument.toLowerCase()}).\n`
      : `Hoi Eran,\n\nik wil JamBook graag proberen. Mijn eerste nummer wordt: ${titel} (${instrument.toLowerCase()}).\n`;
    nieuwKnop.href = `mailto:jambook@jal.ink?subject=${encodeURIComponent(t('JamBook bèta', 'JamBook beta'))}&body=${encodeURIComponent(tekst)}`;
  };
  keuze($('#nieuw-instr'), (k) => { instrument = k.textContent; zetMail(); });
  nieuwTitel.addEventListener('input', zetMail);
  $('#nieuw').addEventListener('submit', (e) => { e.preventDefault(); nieuwKnop.click(); });
  zetMail();

  /* ---------- Beweging: delen van een sectie komen in leesvolgorde binnen ---------- */
  $$('main > section').forEach((sectie) => $$('.toon', sectie).forEach((el, i) => el.style.setProperty('--v', Math.min(i, 5))));
  $$('.tegels details').forEach((el, i) => el.style.setProperty('--v', Math.min(i, 6)));
  $$('.staven div').forEach((el, i) => el.firstElementChild.style.setProperty('--k', i));
  const kijker = new IntersectionObserver((items) => {
    items.forEach((item) => {
      if (!item.isIntersecting) return;
      item.target.classList.add('in');
      kijker.unobserve(item.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.toon').forEach((el) => kijker.observe(el));
})();
