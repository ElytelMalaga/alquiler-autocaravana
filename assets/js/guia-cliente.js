/* Página del cliente: vídeos protegidos. La clave viaja en el enlace, detrás de la almohadilla */
(function () {
  'use strict';
  const BASE = window.GUIA.videos, box = document.getElementById('video');
  const temas = [...document.querySelectorAll('.g-temas button')];
  const abiertos = [];
  let largo = null, clave = null;
  try {
    const b = atob(location.hash.slice(1).replace(/-/g, '+').replace(/_/g, '/'));
    if (b.length === 16) clave = Uint8Array.from(b, c => c.charCodeAt(0));
  } catch (e) { /* enlace incompleto */ }
  // Si se abre el enlace completo con la página ya abierta, hay que volver a cargarla
  addEventListener('hashchange', () => location.reload());
  const claveUrl = clave && URL.createObjectURL(new Blob([clave]));
  const conHls = !!(window.Hls && Hls.isSupported());

  function aviso(caja, texto) {
    let p = caja.querySelector('.fallo');
    if (!p) { p = document.createElement('p'); p.className = 'fallo'; p.setAttribute('role', 'status'); caja.append(p); }
    p.textContent = texto;
    if (!texto.startsWith('Cargando')) p.scrollIntoView({ block: 'center' });
  }
  const fallo = caja => aviso(caja, 'El vídeo no ha cargado. Comprueba la conexión y que has abierto el enlace completo. Las instrucciones por escrito están más abajo.');

  function nuevo(caja) {
    const v = document.createElement('video');
    v.controls = true; v.playsInline = true; v.preload = 'auto'; v.poster = caja.querySelector('img').src;
    v.disableRemotePlayback = true;
    v.addEventListener('play', () => abiertos.forEach(o => { if (o !== v) o.pause(); }));
    abiertos.push(v);
    caja.replaceChildren(v);
    return v;
  }
  function conectar(v, caja, ruta, t) {
    // Empieza en la calidad máxima y solo baja si la conexión no da
    const h = new Hls({
      startPosition: t || 0, startLevel: 1, abrEwmaDefaultEstimate: 9e6, maxBufferLength: 40,
      xhrSetup: (x, url) => { if (url.endsWith('/clave')) x.open('GET', claveUrl, true); }
    });
    let red = 0;
    h.on(Hls.Events.ERROR, (e, d) => {
      if (!d.fatal) return;
      if (d.type === Hls.ErrorTypes.MEDIA_ERROR && red++ < 4) h.recoverMediaError();
      else if (d.type === Hls.ErrorTypes.NETWORK_ERROR && red++ < 4) setTimeout(() => h.startLoad(), 1500);
      else fallo(caja);
    });
    h.loadSource(BASE + ruta); h.attachMedia(v);
  }
  // Móviles antiguos sin ese sistema: se descarga la parte entera (720p), se abre y se reproduce
  const partes = {};
  function parte(n) {
    return partes[n] = partes[n] || (async () => {
      const dir = BASE + 'p' + String(n).padStart(2, '0') + '/';
      const trae = async f => { const r = await fetch(dir + f); if (!r.ok) throw new Error(f); return r; };
      const txt = await (await trae('720.m3u8')).text();
      const k = await crypto.subtle.importKey('raw', clave, 'AES-CBC', false, ['decrypt']);
      const trozos = [(await trae(/MAP:URI="([^"]+)"/.exec(txt)[1])).arrayBuffer()];
      for (const m of txt.matchAll(/IV=0x([0-9a-f]{32})\n#EXTINF[^\n]*\n([^\n]+)/g)) {
        const iv = Uint8Array.from(m[1].match(/../g), h => parseInt(h, 16));
        trozos.push(trae(m[2]).then(r => r.arrayBuffer()).then(d => crypto.subtle.decrypt({ name: 'AES-CBC', iv }, k, d)));
      }
      return URL.createObjectURL(new Blob(await Promise.all(trozos), { type: 'video/mp4' }));
    })().catch(e => { delete partes[n]; throw e; });
  }
  function conParte(v, caja, n, seguir) {
    v.dataset.parte = n;
    aviso(caja, 'Cargando el vídeo…');
    return parte(n).then(u => {
      if (+v.dataset.parte !== n) return;
      caja.querySelector('.fallo')?.remove();
      v.src = u; v.play().catch(() => {});
      if (seguir && n < 14) parte(n + 1).catch(() => {});
    }).catch(() => fallo(caja));
  }
  function marca(t) {
    let act = null;
    temas.forEach(b => { if (+b.dataset.t <= t + .3) act = b; });
    temas.forEach(b => { if (b !== act) b.removeAttribute('aria-current'); });
    if (act) act.setAttribute('aria-current', 'true');
  }
  const incompleto = caja => aviso(caja, 'A este enlace le falta el final. Ábrelo desde el mensaje que te enviamos o escríbenos por WhatsApp.');

  function ver(t) {
    if (!clave) return incompleto(box);
    const n = temas.filter(b => +b.dataset.t <= t + .3).length;
    if (!largo) {
      largo = nuevo(box);
      if (conHls) {
        conectar(largo, box, 'largo.m3u8', t);
        largo.addEventListener('timeupdate', () => { if (!largo.seeking && largo.currentTime) marca(largo.currentTime); });
        largo.play().catch(() => {});
      } else largo.addEventListener('ended', () => {
        const s = +largo.dataset.parte + 1;
        if (s < 15) { conParte(largo, box, s, true); marca(+temas[s - 1].dataset.t); }
      });
    } else if (conHls) { largo.currentTime = t; largo.play().catch(() => {}); }
    if (!conHls) conParte(largo, box, n, true);
    marca(t);
  }
  box.querySelector('.poster').addEventListener('click', () => ver(0));
  temas.forEach(b => b.addEventListener('click', () => {
    ver(+b.dataset.t + .05);
    box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));
  document.querySelectorAll('.clip').forEach(c => c.querySelector('.poster').addEventListener('click', () => {
    if (!clave) return incompleto(c);
    const v = nuevo(c);
    if (conHls) { conectar(v, c, c.dataset.clip, 0); v.play().catch(() => {}); }
    else conParte(v, c, parseInt(c.dataset.clip.slice(1), 10), false);
  }));
}());
