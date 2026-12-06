/* SUPER-ALE · tracciamento della landing (27 nov 2026)
   Un solo file per tutte le pagine: Google Analytics 4, Microsoft Clarity, Meta Pixel.
   Banner cookie con consenso (GDPR): finché la persona non accetta, niente cookie
   (Google Consent Mode v2 in "denied", Pixel revocato, Clarity senza cookie).
   Gli ID si scrivono qui sotto. Se un ID è vuoto, quello strumento non parte. */
(function () {
  var ID = {
    GA4: 'G-3R393VVMMD',
    CLARITY: 'zkcql33fuo',
    PIXEL: '1870162637764348'
  };
  var PREZZI = { 'Scheda palestra': 39, 'Solo corsa': 39, 'Palestra + Corsa': 69, 'Percorso completo': 119 };
  var CHIAVE = 'superale_consenso';
  var DENTRO = window.top !== window.self;   // quiz aperto dentro la landing

  // ---------- UTM: da dove arriva la persona (resta salvato 30 giorni) ----------
  try {
    var q = new URLSearchParams(location.search), utm = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach(function (k) { if (q.get(k)) utm[k] = q.get(k); });
    if (Object.keys(utm).length) { utm.quando = Date.now(); localStorage.setItem('superale_utm', JSON.stringify(utm)); }
  } catch (_) {}
  window.superaleUtm = function () {
    try { var u = JSON.parse(localStorage.getItem('superale_utm') || 'null'); return u && Date.now() - u.quando < 2592e6 ? u : null; } catch (_) { return null; }
  };

  // ---------- Google Analytics 4 (con Consent Mode v2) ----------
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
  if (ID.GA4) {
    var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID.GA4; document.head.appendChild(g);
    gtag('js', new Date()); gtag('config', ID.GA4);
  }

  // ---------- Microsoft Clarity ----------
  if (ID.CLARITY) {
    (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, 'clarity', 'script', ID.CLARITY);
    clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
  }

  // ---------- Meta Pixel: si carica solo dopo "Accetta" ----------
  var pixelPronto = false;
  function caricaPixel() {
    if (!ID.PIXEL || pixelPronto) return; pixelPronto = true;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', ID.PIXEL);
    fbq('track', 'PageView');
  }

  function concedi() {
    gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
    if (window.clarity) clarity('consentv2', { ad_Storage: 'granted', analytics_Storage: 'granted' });
    caricaPixel();
  }

  // ---------- banner cookie ----------
  var scelta = null;
  try { scelta = localStorage.getItem(CHIAVE); } catch (_) {}
  if (scelta === 'si') concedi();
  if (!scelta && !DENTRO) document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div');
    b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookie');
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;color:#1a1a2e;border:1px solid #e6e4dd;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.18);padding:16px 18px;font:14px/1.5 system-ui,-apple-system,sans-serif';
    b.innerHTML = '<p style="margin:0 0 12px;color:#1a1a2e;font:14px/1.5 system-ui,-apple-system,sans-serif;text-align:left">We use technical cookies and, only if you accept, analytics and marketing cookies (Google Analytics, Microsoft Clarity, Meta) to improve this page and show you useful content. <a href="https://app.super-ale.com/#/termini" target="_blank" rel="noopener" style="color:#00225a;text-decoration:underline">Privacy policy</a></p>'
      + '<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" data-c="no" style="font:inherit;padding:9px 16px;border-radius:999px;border:1px solid #d8d6cf;background:#fff;color:#1a1a2e;cursor:pointer">Decline</button>'
      + '<button type="button" data-c="si" style="font:inherit;font-weight:700;padding:9px 18px;border-radius:999px;border:0;background:#00225a;color:#fff;cursor:pointer">Accept</button></div>';
    b.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-c'); if (!v) return;
      try { localStorage.setItem(CHIAVE, v); } catch (_) {}
      if (v === 'si') concedi();
      b.remove();
    });
    document.body.appendChild(b);
  });

  // ---------- eventi ----------
  // nome interno → evento GA4 e evento Meta
  var MAPPA = {
    vede_piani:        ['view_item_list', 'ViewContent'],
    scelta_piano:      ['add_to_cart', 'AddToCart'],
    quiz_aperto:       ['quiz_aperto', null],
    quiz_domanda:      ['quiz_domanda', null],
    lead:              ['generate_lead', 'Lead'],
    quiz_risultato:    ['quiz_risultato', 'CompleteRegistration'],
    inizio_pagamento:  ['begin_checkout', 'InitiateCheckout'],
    acquisto:          ['purchase', 'Purchase'],
    contatto_whatsapp: ['contatto_whatsapp', 'Contact'],
    call_prenotata:    ['call_prenotata', 'Schedule']
  };
  window.traccia = function (nome, dati) {
    dati = dati || {};
    var m = MAPPA[nome] || [nome, null], valore = dati.piano && PREZZI[dati.piano];
    var p = {};
    for (var k in dati) p[k] = dati[k];
    if (valore) { p.value = valore; p.currency = 'EUR'; }
    try { gtag('event', m[0], p); } catch (_) {}
    try { if (window.fbq) { m[1] ? fbq('track', m[1], p, dati.eventID ? { eventID: dati.eventID } : undefined) : fbq('trackCustom', nome, p); } } catch (_) {}
    try { if (window.clarity) { clarity('event', nome); if (dati.piano) clarity('set', 'piano', dati.piano); } } catch (_) {}
  };

  // automatici: WhatsApp e arrivo alla sezione piani
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (a) traccia('contatto_whatsapp', { pagina: location.pathname });
  }, true);
  document.addEventListener('DOMContentLoaded', function () {
    var s = document.getElementById('piani');
    if (s && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { traccia('vede_piani'); io.disconnect(); } }, { threshold: 0.25 });
      io.observe(s);
    }
  });
})();
