// Visita 3D: no se descarga nada hasta que alguien la abre
(() => {
  const raiz = document.getElementById('v3'); if (!raiz) return;
  const b = raiz.querySelector('.v3-abre'), aviso = raiz.querySelector('.v3-aviso');
  const base = new URL('../3d/', document.currentScript.src).href;
  let visor = null;
  const abre = () => visor ||= (async () => {
    raiz.classList.add('v3-carga'); b.disabled = true;
    try {
      const c = document.createElement('canvas'); if (!c.getContext('webgl2')) throw new Error('sin webgl');
      const m = await import(base + 'visor.js?v=24'); const v = await m.abrir(raiz, base); window.visita3d = v; raiz.querySelector('canvas').focus({ preventScroll: true }); return v;
    } catch (e) { console.warn('visita 3D', e); raiz.classList.remove('v3-carga', 'v3-on'); raiz.classList.add('v3-sin'); aviso.hidden = false; return null; }
  })();
  aviso.querySelector('.v3-x').addEventListener('click', () => { aviso.hidden = true; });
  b.addEventListener('click', abre);
  raiz.querySelectorAll('.v3-zonas button').forEach(z => z.addEventListener('click', async () => { if (raiz.classList.contains('v3-listo')) return; const v = await abre(); if (v) v.entra(z.closest('li').dataset.z); }));
})();
