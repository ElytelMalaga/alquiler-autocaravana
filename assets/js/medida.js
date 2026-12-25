/*
 * ESTADÍSTICAS (Google Analytics 4) — solo se carga si el visitante lo acepta.
 * Cuenta visitas y pasos hacia la reserva. Nunca envía nombres, teléfonos, emails ni las fechas exactas.
 *   frío      → solo mira
 *   templado  → comprueba fechas y ve un precio, abre la visita 3D o lee "Cómo funciona"
 *   caliente  → pulsa WhatsApp, teléfono o email, o envía la solicitud de reserva
 */
(function () {
  'use strict';
  var ID = (window.RUTA340 || {}).ga; if (!ID || window.r340medida) return; window.r340medida = true;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('js', new Date());

  var N = ['frio', 'templado', 'caliente'], nivel = 0;
  try { nivel = +sessionStorage.getItem('ruta340-interes') || 0; } catch (e) { /* sin almacenamiento */ }
  gtag('set', 'user_properties', { interes: N[nivel] });
  gtag('config', ID, {
    allow_google_signals: false, allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname + utm(), cookie_expires: 60 * 60 * 24 * 395
  });
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.appendChild(s);

  // de la dirección solo se conservan las marcas de campaña
  function utm() {
    var q = new URLSearchParams(location.search), o = new URLSearchParams();
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { if (q.get(k)) o.set(k, q.get(k)); });
    return o.toString() ? '?' + o : '';
  }
  function parado() { return window['ga-disable-' + ID]; }
  function mide(nombre, datos, n) {
    if (parado()) return;
    if (n > nivel) {
      nivel = n; try { sessionStorage.setItem('ruta340-interes', n); } catch (e) { /* sin almacenamiento */ }
      gtag('set', 'user_properties', { interes: N[n] }); gtag('event', 'lead_' + N[n], { motivo: nombre });
    }
    gtag('event', nombre, datos || {});
  }
  var hechas = {};
  function unaVez(nombre, datos, n) { var k = nombre + JSON.stringify(datos || {}); if (!hechas[k]) { hechas[k] = 1; mide(nombre, datos, n); } }
  var pagina = location.pathname.split('/').pop().replace('.html', '').replace('index', '') || 'inicio';

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'), b = e.target.closest('#v3 button');
    if (a && /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(a.href)) mide('clic_whatsapp', { pagina: pagina }, 2);
    else if (a && /^tel:/.test(a.href)) mide('clic_llamar', { pagina: pagina }, 2);
    else if (a && /^mailto:/.test(a.href)) mide('clic_email', { pagina: pagina }, 2);
    if (b) unaVez('visita_3d', null, 1);
    if (e.target.closest('[data-tiktok]')) unaVez('ver_video');
  }, true);
  // avisos que manda el calendario de reservas
  document.addEventListener('ruta340:medir', function (e) {
    var d = e.detail || {};
    if (d.que === 'precio') unaVez('ver_precio', { dias: d.dias, mes_viaje: d.mes, temporada: d.temporada, cumple_minimo: d.ok ? 'si' : 'no' }, 1);
    if (d.que === 'ocupado') unaVez('fechas_ocupadas', { mes_viaje: d.mes });
    if (d.que === 'reserva') mide('enviar_reserva', { via: d.via, dias: d.dias, mes_viaje: d.mes }, 2);
  });
  if (pagina === 'como-funciona') unaVez('ver_como_funciona', null, 1);
  if (/\/rutas\/[^/]+$/.test(location.pathname)) unaVez('ver_ruta', { ruta: pagina });
})();
