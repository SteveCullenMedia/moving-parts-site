/* This page's own small script: clips that play only while they can be seen, the shared stack (stack.js), the email form and Share. */
(function () {
  'use strict';
  var S = window.SITE || {}, K = window.DemoStack, each = function (q, f) { [].forEach.call(document.querySelectorAll(q), f); };
  /* a clip loads when it is near, plays while it is on screen, and never under reduced motion (its picture stays) */
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)'), clips = [].slice.call(document.querySelectorAll('video'));
  function go(v) { if (still && still.matches || document.hidden) { v.pause(); return; } if (v._on) { if (v.preload !== 'auto') v.preload = 'auto'; var p = v.play(); if (p && p.catch) p.catch(function () { /* a phone saving power: the picture stays */ }); } else v.pause(); }
  if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._on = e.isIntersecting; go(e.target); }); }, { threshold: .25 }); clips.forEach(function (v) { io.observe(v); });
    var all = function () { clips.forEach(go); }; document.addEventListener('visibilitychange', all); if (still && still.addEventListener) still.addEventListener('change', all); }
  /* a tagged link (utm_...) keeps its tags on the way to the game */
  var q = (location.search.match(/[?&]utm_(source|medium|campaign)=[^&#]*/g) || []).map(function (x) { return x.slice(1); }).join('&');
  if (q) each('a[href="play/"]', function (a) { a.setAttribute('href', 'play/?' + q); });
  if (!K) return;
  K.config(S).start({ visits: false });
  each('[data-go]', function (a) { a.addEventListener('click', function () { K.track('play_demo_clicked', { from: a.getAttribute('data-go') }); }); });
  each('[data-share]', function (b) { b.addEventListener('click', function () { var n = document.getElementById('shared');
    K.share(b.getAttribute('data-share'), { title: 'Moving Parts', text: 'Moving Parts: outthink the elements. 11 puzzles, free in your browser.' }, function (how, url) { if (n) n.textContent = how === 'copy' ? 'Link copied.' : 'Copy this link: ' + url; }); }); });
  var f = document.getElementById('notify'); if (!f || !K.kitOn()) return; f.hidden = false;
  f.email.addEventListener('focus', function () { if (!f.seen) { f.seen = 1; K.track('notify_me_clicked', { from: 'landing' }); } });
  f.addEventListener('submit', function (e) { e.preventDefault(); var m = document.getElementById('nmsg'), v = f.email.value.trim();
    if (!K.validEmail(v)) { m.textContent = 'That address does not look right. Check it and try again.'; f.email.focus(); return; }
    if (f.website.value) { m.textContent = 'Thanks.'; return; }
    m.textContent = 'Sending…';
    K.kitSubmit(v).then(function () { m.textContent = 'Thank you. Check your email: there may be a link to confirm.'; f.email.value = ''; }, function () { m.textContent = 'That did not go through. Try again in a moment.'; }); });
})();
