/* Rutas: buscador (rutas.html) y planificador de 3 a 10 días (rutas/*.html) */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const main = $('main[data-e]'); if (!main) return;
  const lee = id => JSON.parse(($('#' + id) || { textContent: '{}' }).textContent), X = lee('ruta-tx');
  const lang = document.documentElement.lang || 'es', num = n => new Intl.NumberFormat(lang === 'es' ? 'de' : lang).format(n);
  const pon = (t, o) => t.replace(/\{(\w)\}/g, (m, k) => o[k]);
  const plano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, hoyE = 'iipppvvvoooi'[new Date().getMonth()], EST = 'pvoi', U = new URLSearchParams(location.search);
  const marca = (l, f) => l.forEach(b => b.setAttribute('aria-pressed', f(b)));
  if (main.classList.contains('rutas-i')) buscador(); else planificador();

  function buscador() {
    const f = { d: +U.get('d') || 0, e: EST.includes(U.get('e') || '-') ? U.get('e') : '', z: U.get('z') || '', t: new Set((U.get('t') || '').split(',').filter(Boolean)), q: U.get('q') || '' };
    const cards = $$('.rc').map(el => ({ el, min: +el.dataset.min, rec: +el.dataset.rec, km: JSON.parse(el.dataset.km), z: el.dataset.zona, t: el.dataset.temas.split(' '), ...Object.fromEntries(el.dataset.ests.split(' ').map((n, k) => [EST[k], +n])), tx: plano(el.textContent) }));
    const caja = $('.ri-cards'), mapa = $('.iber'), lineas = new Map($$('.ib-r').map(a => [a.dataset.id, a])), q = $('#ri-q'), pista = $('.ri-pista');
    q.value = f.q;
    function pinta() {
      main.dataset.e = f.e || hoyE; const pal = plano(f.q).split(/\s+/).filter(Boolean); let n = 0;
      const ord = [...cards]; if (f.e) ord.sort((a, b) => b[f.e] - a[f.e]); ord.forEach(c => caja.append(c.el));
      cards.forEach(c => {
        const ok = (!f.d || c.min <= f.d) && (!f.e || c[f.e] > 1 || f.t.has('nieve')) && (!f.z || c.z === f.z) && [...f.t].every(t => c.t.includes(t)) && pal.every(p => c.tx.includes(p));
        c.el.hidden = !ok; if (ok) n++; lineas.get(c.el.id)?.classList.toggle('no', !ok);
        const N = f.d ? Math.max(f.d, c.min) : c.rec; let pri = true; $$('.rc-par li', c.el).forEach(li => { li.hidden = +(f.e && li.dataset.de ? li.dataset.de.split(' ')[EST.indexOf(f.e)] : li.dataset.d) > N; li.classList.toggle('pri', !li.hidden && pri); if (!li.hidden) pri = false; });
        $('.rc-km', c.el).textContent = pon(X.dias, { n: N }) + ' · ' + pon(X.km, { k: num((c.km[f.e] || c.km)[N]) });
        const p = new URLSearchParams(); if (f.d) p.set('d', f.d); if (f.e) p.set('e', f.e); $$('a', c.el).concat(lineas.get(c.el.id) || []).forEach(a => { const h = (a.getAttribute('href') || '').split('?')[0]; a.setAttribute('href', h + (p.size ? '?' + p : '')); });
      });
      $('.ri-cuenta b').textContent = [n === 1 ? X.uno : pon(X.varias, { n }), f.d && pon(X.para, { n: f.d }), f.e && X[f.e]].filter(Boolean).join(' ');
      $('.ri-nada').hidden = n > 0; $('#ri-lim').hidden = !(f.d || f.e || f.z || f.t.size || f.q);
      marca($$('[data-dias]'), b => +b.dataset.dias === f.d); marca($$('[data-est]'), b => b.dataset.est === f.e); marca($$('.chip[data-zona]'), b => b.dataset.zona === f.z); marca($$('[data-tema]'), b => f.t.has(b.dataset.tema));
      const u = new URLSearchParams(); if (f.d) u.set('d', f.d); if (f.e) u.set('e', f.e); if (f.z) u.set('z', f.z); if (f.t.size) u.set('t', [...f.t]); if (f.q) u.set('q', f.q);
      history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '') + location.hash);
    }
    main.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return; const s = b.dataset;
      if (s.dias) f.d = f.d === +s.dias ? 0 : +s.dias; else if (s.est) f.e = f.e === s.est ? '' : s.est; else if (s.zona) f.z = f.z === s.zona ? '' : s.zona; else if (s.tema) f.t.delete(s.tema) || f.t.add(s.tema);
      else if (b.id === 'ri-lim') { f.d = 0; f.e = f.z = f.q = q.value = ''; f.t.clear(); } else return; pinta();
    });
    q.addEventListener('input', () => { f.q = q.value.trim(); pinta(); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter') $('.ri-lista').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); });
    const luz = id => { lineas.forEach((a, k) => a.classList.toggle('si', k === id)); mapa.classList.toggle('hay', !!id); if (id) mapa.append(lineas.get(id), $('.ib-casa')); pista.textContent = id ? $('#' + id + ' h3').textContent : ''; };
    let ult = ''; mapa.addEventListener('pointermove', e => { const a = e.target.closest('.ib-r'), id = a ? a.dataset.id : ''; if (id !== ult) luz(ult = id); }); mapa.addEventListener('pointerleave', () => luz(ult = ''));
    cards.forEach(c => { c.el.addEventListener('pointerenter', () => luz(c.el.id)); c.el.addEventListener('pointerleave', () => luz('')); });
    pinta(); if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  function planificador() {
    const D = lee('ruta-datos'), LI = new Map($$('.jor[data-i]').map(l => [+l.dataset.i, l])), jors = $('#jors'), pool = $('#pool'), fin = $('.jor-fin'), H = m => m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : m + ' min';
    const orden = n => { const d = D.de[est] || D.d; return d.map((x, i) => i + 1).filter(i => d[i - 1] <= n).map(i => [i, 1]); };
    let sel, est = EST.includes(U.get('e') || '-') ? U.get('e') : hoyE, corto = 0, libre = false, map, capa, tm;
    const p = U.get('p'); if (p) { const v = new Set(); sel = p.split('-').map(x => x.split('x').map(Number)).filter(([i, n]) => LI.has(i) && !v.has(i) && v.add(i) && (n === undefined || n > 0)).map(([i, n]) => [i, Math.min(n || 1, 8)]); libre = sel.length > 0; }
    const dias = () => sel.reduce((a, s) => a + s[1], 1); if (libre && dias() > 10) libre = false; if (!libre) { const d = +U.get('d') || D.rec; corto = d < D.min ? Math.max(3, d) : 0; sel = orden(Math.min(10, Math.max(D.min, d))); }
    main.dataset.lista = ''; const aviso = t => { const a = $('.ru-aviso'); a.textContent = t; a.hidden = false; clearTimeout(tm); tm = setTimeout(() => { a.hidden = true; }, 5000); };
    function pinta() {
      const N = dias(); let d = 1, prev = 0, km = 0; const q = [0, ...sel.map(s => s[0]), 0]; main.dataset.e = est; let foco = document.activeElement;
      sel.forEach(([i, n], k) => {
        const li = LI.get(i), g = D.km[prev][i], b = $('.jor-dia', li); km += g; jors.insertBefore(li, fin);
        $('b', b).textContent = n > 1 ? d + '–' + (d + n - 1) : d; b.classList.toggle('dos', n > 1); etapa(li, g, D.mi[prev][i]); $('[data-ac="sube"]', li).disabled = !k; $('[data-ac="baja"]', li).disabled = k === sel.length - 1;
        $('[data-ac="noche"] span', li).textContent = X.noche + (n > 1 ? ' (' + n + ')' : ''); d += n; prev = i;
      });
      LI.forEach((li, i) => { if (!sel.some(s => s[0] === i)) pool.append(li); }); $('.ru-pool').hidden = sel.length === LI.size;
      const g = D.km[prev][0]; km += g; $('.jor-dia b', fin).textContent = N; etapa(fin, g, D.mi[prev][0]);
      $('[data-r="dias"]').textContent = pon(X.dias, { n: N }); $('[data-r="km"]').textContent = pon(X.km, { k: num(km) });
      const bc = $('.ru-corto'); bc.hidden = !corto; if (corto) { $('[data-r="corto"]').textContent = pon(X.corto, { n: corto, m: D.min }); $$('[data-min]', bc).forEach(l => { l.hidden = +l.dataset.min > corto; }); }
      marca($$('[data-dias]'), b => +b.dataset.dias === (corto || N)); marca($$('[data-est]'), b => b.dataset.est === est);
      const u = new URLSearchParams(); if (libre) u.set('p', sel.map(([i, n]) => n > 1 ? i + 'x' + n : i).join('-')); else u.set('d', corto || N); u.set('e', est); history.replaceState(null, '', location.pathname + '?' + u);
      const nom = sel.map(([i, n]) => D.n[i - 1] + (n > 1 ? ' (' + n + ')' : '')), url = location.origin + location.pathname + '?' + u;
      $('#ru-wa').href = 'https://wa.me/34605975518?text=' + encodeURIComponent(X.wa + ' (' + pon(X.dias, { n: N }) + '): ' + $('h1').textContent + '. ' + nom.join(' → ') + '. ' + url);
      const c = i => D.P[i].join(','); $('#ru-gm').href = 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=Mijas+Costa&destination=Mijas+Costa&waypoints=' + encodeURIComponent(sel.map(s => c(s[0])).join('|'));
      if (foco && foco !== document.activeElement && document.contains(foco)) foco.focus({ preventScroll: true }); dibuja(q);
    }
    const etapa = (li, g, m) => { $('.jor-km span', li).innerHTML = g ? pon(X.km, { k: num(g) }) + ' · ' + H(m) + (g > 450 ? ' <em>' + X.larga + '</em>' : '') : X.quedas; };
    function dibuja(q) {
      if (!map) return; capa.clearLayers(); const todo = [];
      for (let k = 1; k < q.length; k++) { const a = q[k - 1], b = q[k], g = D.g[a + '-' + b] || (D.g[b + '-' + a] && [...D.g[b + '-' + a]].reverse()), l = g || [D.P[a], D.P[b]]; todo.push(...l); L.polyline(l, { color: '#fff', weight: 8, opacity: .85 }).addTo(capa); L.polyline(l, { color: D.col, weight: 4, dashArray: g ? null : '6 8' }).addTo(capa); }
      q.slice(1, -1).forEach((i, k) => L.marker(D.P[i], { icon: L.divIcon({ className: '', html: '<span class="num" style="background:' + D.col + '">' + (k + 1) + '</span>', iconSize: [28, 28] }), title: D.n[i - 1] }).addTo(capa).bindTooltip(D.n[i - 1], { direction: 'top', offset: [0, -12] }).on('click', () => LI.get(i).scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' })));
      L.marker(D.P[0], { icon: L.divIcon({ className: '', html: '<span class="num" style="background:#ffc23d;color:#14181f">★</span>', iconSize: [28, 28] }), title: 'Mijas' }).addTo(capa).bindTooltip('Mijas'); map.fitBounds(L.latLngBounds(todo), { padding: [26, 26] });
    }
    main.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return; const s = b.dataset;
      if (s.dias) { const n = +s.dias; corto = n < D.min ? n : 0; libre = false; sel = orden(Math.max(n, D.min)); if (corto) requestAnimationFrame(() => $('.ru-corto').scrollIntoView({ block: 'center', behavior: quieto ? 'auto' : 'smooth' })); }
      else if (s.est) { est = s.est; if (!libre) sel = orden(dias()); if ('sube' in s) $('.ru-mando').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); }
      else if (s.ac) {
        const i = +b.closest('.jor').dataset.i, k = sel.findIndex(x => x[0] === i);
        if ((s.ac === 'noche' || s.ac === 'pon') && dias() >= 10) return aviso(X.max);
        corto = 0; libre = true; if (s.ac === 'sube') sel.splice(k - 1, 0, sel.splice(k, 1)[0]); else if (s.ac === 'baja') sel.splice(k + 1, 0, sel.splice(k, 1)[0]); else if (s.ac === 'noche') sel[k][1]++;
        else if (s.ac === 'quita') { if (sel.length < 2) return; if (sel[k][1] > 1) sel[k][1]--; else sel.splice(k, 1); }
        else { let m = Infinity, w = 0; for (let j = 0; j <= sel.length; j++) { const a = j ? sel[j - 1][0] : 0, c = j < sel.length ? sel[j][0] : 0, x = D.km[a][i] + D.km[i][c] - D.km[a][c]; if (x < m) { m = x; w = j; } } sel.splice(w, 0, [i, 1]); }
      } else return; pinta();
    });
    $('#ru-cp').addEventListener('click', () => navigator.clipboard?.writeText(location.href).then(() => aviso(X.copiado), () => {})); $('#ru-pr').addEventListener('click', () => print());
    pinta();
    const carga = () => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.append(c); const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      s.onload = () => { map = L.map('mapa', { scrollWheelZoom: false }); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map); capa = L.layerGroup().addTo(map); dibuja([0, ...sel.map(x => x[0]), 0]); }; document.head.append(s); };
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); carga(); } }, { rootMargin: '400px' }).observe($('#mapa'));
  }
})();
