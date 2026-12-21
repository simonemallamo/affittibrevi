// ====== Meta Pixel con consenso (GDPR) ======
// Il Pixel si carica SOLO se il visitatore accetta i cookie di marketing.
(function () {
  var PIXEL_ID = "1187462027550295"; // Pixel "Affitti brevi - Guida 2€" (SM Property Management)
  var KEY = "ck_marketing";          // "si" | "no"
  var PRICE = 2;                     // valore dell'acquisto della guida (EUR)

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadPixel() {
    if (window.fbq) return;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');

    var page = location.pathname.split('/').pop() || 'index.html';
    if (page === 'guida.html') {
      fbq('track', 'ViewContent', { content_name: 'Guida affitti brevi', value: PRICE, currency: 'EUR' });
    }
    // Acquisto: solo quando si arriva da Stripe (session_id nell'indirizzo), una sola volta per sessione
    var sid = new URLSearchParams(location.search).get('session_id');
    if (page === 'grazie.html' && sid && sid.indexOf('{') === -1) {
      var done = false;
      try { done = localStorage.getItem('px_purchase_' + sid) === '1'; } catch (e) {}
      if (!done) {
        fbq('track', 'Purchase', { content_name: 'Guida affitti brevi', value: PRICE, currency: 'EUR' }, { eventID: sid });
        try { localStorage.setItem('px_purchase_' + sid, '1'); } catch (e) {}
      }
    }
    // Clic su "Ottieni la guida" → InitiateCheckout
    document.querySelectorAll('[data-buy]').forEach(function (a) {
      a.addEventListener('click', function () {
        fbq('track', 'InitiateCheckout', { value: PRICE, currency: 'EUR' });
      });
    });
    // Clic su "Fissa una chiamata" → Schedule
    document.querySelectorAll('[data-call]').forEach(function (a) {
      a.addEventListener('click', function () { fbq('track', 'Schedule'); });
    });
  }

  function banner() {
    if (document.getElementById('ckbar')) return;
    var d = document.createElement('div');
    d.id = 'ckbar';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Preferenze cookie');
    d.innerHTML =
      '<p>Usiamo cookie di marketing (Meta Pixel) per misurare i risultati delle nostre pubblicità. ' +
      'Li attiviamo solo se accetti. <a href="privacy.html#cookie">Informativa</a></p>' +
      '<div><button type="button" data-ck="no">Rifiuta</button>' +
      '<button type="button" data-ck="si" class="ok">Accetta</button></div>';
    d.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-ck');
      if (!v) return;
      set(v);
      d.remove();
      if (v === 'si') loadPixel();
    });
    document.body.appendChild(d);
  }

  window.ckReset = function () { set(''); banner(); return false; };

  document.addEventListener('DOMContentLoaded', function () {
    var c = get();
    if (c === 'si') loadPixel();
    else if (c !== 'no') banner();
    document.querySelectorAll('[data-ck-reset]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); window.ckReset(); });
    });
  });
})();
