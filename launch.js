/*
 * Caddy Clubhouse launch page.
 * Shows the Google Apps Script app full-screen (no Google banner), shows the logo while it loads,
 * and remembers who is using the app on this phone (name, member code, admin reviewer).
 */
(function () {
  var APP_URL = 'https://script.google.com/macros/s/AKfycbwXpJ6i5UwpK-icL11za0_tLy66ymtOxewIwjad4m5Q9guai4Mq0813An258Z57JlSafQ/exec';
  var page = document.body.getAttribute('data-page') || '';
  var KEYS = page === 'admin' ? ['caddyReviewer'] : ['caddyName', 'caddyCode'];

  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }

  var q = [];
  if (page) q.push('page=' + encodeURIComponent(page));
  KEYS.forEach(function (k) { var v = get(k); if (v) q.push(k + '=' + encodeURIComponent(v)); });
  // pass through links like submit.caddygroup.org/?page=paid&s=...
  new URLSearchParams(location.search).forEach(function (v, k) {
    if (/^(page|s)$/.test(k) && !(k === 'page' && page)) q.push(k + '=' + encodeURIComponent(v));
  });

  var frame = document.getElementById('app');
  var splash = document.getElementById('splash');
  var done = false;
  function reveal() {
    if (done) return; done = true;
    splash.classList.add('gone');
    setTimeout(function () { splash.style.display = 'none'; }, 400);
  }
  window.addEventListener('message', function (e) {
    // only the app itself (served from Google's googleusercontent.com sandbox) may talk to this page
    if (!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.googleusercontent\.com$/.test(e.origin)) return;
    var d = e.data || {};
    if (!d.caddy) return;
    if (d.type === 'ready') reveal();
    if (d.type === 'set' && KEYS.indexOf(d.k) >= 0 && typeof d.v === 'string' && d.v.length <= 120) set(d.k, d.v);
  });
  frame.addEventListener('load', function () { setTimeout(reveal, 1500); });
  setTimeout(reveal, 12000);
  frame.src = APP_URL + (q.length ? '?' + q.join('&') : '');
})();
