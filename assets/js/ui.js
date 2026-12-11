/* Lumina Dental — shared UI behaviour */
(function () {
  'use strict';
  var SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">'
    + '<symbol id="i-tooth" viewBox="0 0 24 24"><path d="M16.2 3.2c-2.1 0-3.3 1-4.2 1s-2.1-1-4.2-1C4.5 3.2 2.8 5.4 2.8 8.7c0 3 1.2 5.4 2.1 8.1.7 2.1 1 4.4 1.7 6.2.4 1.1 1.9 1.2 2.3.1.7-1.7 1.2-3.8 1.8-5.7.3-1.2 1.4-2.1 2.8-2.1s2.5.9 2.8 2.1c.6 1.9 1.1 4 1.8 5.7.4 1.1 1.9 1 2.3-.1.7-1.8 1-4.1 1.7-6.2.9-2.7 2.1-5.1 2.1-8.1 0-3.3-1.7-5.5-4.9-5.5z"/></symbol>'
    + '<symbol id="i-braces" viewBox="0 0 24 24"><rect x="2.6" y="8.4" width="4.4" height="4.2" rx="1.2"/><rect x="9.8" y="8.4" width="4.4" height="4.2" rx="1.2"/><rect x="17" y="8.4" width="4.4" height="4.2" rx="1.2"/><path d="M2 15.4c3.2 2.6 16.8 2.6 20 0"/><path d="M2 7.6h20"/></symbol>'
    + '<symbol id="i-implant" viewBox="0 0 24 24"><path d="M8.2 3.2h7.6l-1.4 4H9.6z"/><path d="M12 7.2v13.6"/><path d="M9.4 11.2h5.2M9.4 14.6h5.2M10.2 18h3.6"/></symbol>'
    + '<symbol id="i-sparkle" viewBox="0 0 24 24"><path d="M12 2.5l1.9 5.1 5.1 1.9-5.1 1.9L12 16.5l-1.9-5.1L5 9.5l5.1-1.9z"/><path d="M18.5 15.5l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/></symbol>'
    + '<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 21.5s7.5-3.8 7.5-9.4V5.3L12 2.5 4.5 5.3v6.8c0 5.6 7.5 9.4 7.5 9.4z"/><path d="M9 11.8l2.1 2.2 4-4.2"/></symbol>'
    + '<symbol id="i-smile" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2"/><path d="M8 14.2s1.5 2.1 4 2.1 4-2.1 4-2.1"/><path d="M9 9.4h.01M15 9.4h.01"/></symbol>'
    + '<symbol id="i-scalpel" viewBox="0 0 24 24"><path d="M14.5 3.5l6 6-8.2 8.2-4.1.6.6-4.1z"/><path d="M9.5 14.5L4 20"/></symbol>'
    + '<symbol id="i-award" viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="5.8"/><path d="M8.4 13.6L7 22l5-2.6L17 22l-1.4-8.4"/></symbol>'
    + '<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2"/><path d="M12 6.8V12l3.4 2"/></symbol>'
    + '<symbol id="i-phone" viewBox="0 0 24 24"><path d="M21.5 16.9v2.9a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6A19.6 19.6 0 0 1 1.8 4.2 2 2 0 0 1 3.8 2h2.9a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L7.7 9.8a15.8 15.8 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2.1z"/></symbol>'
    + '<symbol id="i-pin" viewBox="0 0 24 24"><path d="M20.5 10.2c0 6.6-8.5 12.3-8.5 12.3s-8.5-5.7-8.5-12.3a8.5 8.5 0 0 1 17 0z"/><circle cx="12" cy="10" r="2.9"/></symbol>'
    + '<symbol id="i-cal" viewBox="0 0 24 24"><rect x="3.2" y="4.6" width="17.6" height="17" rx="2.4"/><path d="M16 2.6v4M8 2.6v4M3.2 10.2h17.6"/></symbol>'
    + '<symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6.5L9.2 17.3 4 12.1"/></symbol>'
    + '<symbol id="i-check-c" viewBox="0 0 24 24"><path d="M21.5 11.1V12a9.5 9.5 0 1 1-5.6-8.7"/><path d="M21.5 4.5l-9.6 9.6-2.9-2.9"/></symbol>'
    + '<symbol id="i-chev" viewBox="0 0 24 24"><path d="M6 9.2l6 6 6-6"/></symbol>'
    + '<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></symbol>'
    + '<symbol id="i-users" viewBox="0 0 24 24"><path d="M16.5 21v-1.9a4 4 0 0 0-4-4H6.2a4 4 0 0 0-4 4V21"/><circle cx="9.4" cy="7.1" r="3.9"/><path d="M21.8 21v-1.9a4 4 0 0 0-3-3.8"/><path d="M15.8 3.3a4 4 0 0 1 0 7.6"/></symbol>'
    + '<symbol id="i-heart" viewBox="0 0 24 24"><path d="M20.6 4.9a5.4 5.4 0 0 0-7.6 0L12 6l-1-1.1a5.4 5.4 0 0 0-7.6 7.6L12 21.2l8.6-8.7a5.4 5.4 0 0 0 0-7.6z"/></symbol>'
    + '<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></symbol>'
    + '<symbol id="i-arrow-l" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></symbol>'
    + '<symbol id="i-wa" viewBox="0 0 24 24"><path d="M12 2.2A9.8 9.8 0 0 0 3.5 17L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2z"/><path d="M8.6 7.6c.3-.1.7 0 .9.3l.8 1.3c.1.3.1.5-.1.8l-.5.5c-.1.2-.2.4 0 .7.5.9 1.3 1.6 2.2 2.1.3.1.5.1.7-.1l.5-.5c.2-.2.5-.3.7-.2l1.4.7c.3.1.4.5.3.8-.3.9-1.3 1.5-2.2 1.4-2.6-.3-4.9-2.6-5.2-5.2-.1-.9.5-1.9 1.4-2.2z"/></symbol>'
    + '<symbol id="i-fb" viewBox="0 0 24 24"><path d="M17.5 2.5h-2.8a4.7 4.7 0 0 0-4.7 4.7v2.9H7v3.8h3v8.6h3.9v-8.6h3l.6-3.8h-3.6V7.4c0-.6.5-1.1 1.1-1.1h2.5z"/></symbol>'
    + '<symbol id="i-ig" viewBox="0 0 24 24"><rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4"/><circle cx="12" cy="12" r="4.3"/><path d="M17.6 6.4h.01"/></symbol>'
    + '<symbol id="i-menu" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></symbol>'
    + '<symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></symbol>'
    + '<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7.6"/><path d="M21 21l-4.4-4.4"/></symbol>'
    + '<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>'
    + '<symbol id="i-bell" viewBox="0 0 24 24"><path d="M18 8.4a6 6 0 0 0-12 0c0 6.8-3 8.6-3 8.6h18s-3-1.8-3-8.6"/><path d="M13.7 21a2.1 2.1 0 0 1-3.4 0"/></symbol>'
    + '<symbol id="i-out" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></symbol>'
    + '<symbol id="i-grid" viewBox="0 0 24 24"><rect x="3" y="3" width="7.4" height="7.4" rx="1.8"/><rect x="13.6" y="3" width="7.4" height="7.4" rx="1.8"/><rect x="3" y="13.6" width="7.4" height="7.4" rx="1.8"/><rect x="13.6" y="13.6" width="7.4" height="7.4" rx="1.8"/></symbol>'
    + '<symbol id="i-list" viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></symbol>'
    + '<symbol id="i-user" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7.5" r="4"/></symbol>'
    + '<symbol id="i-chart" viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></symbol>'
    + '<symbol id="i-cog" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></symbol>'
    + '<symbol id="i-print" viewBox="0 0 24 24"><path d="M7 9V3.6h10V9"/><rect x="3.4" y="9" width="17.2" height="7.4" rx="2.2"/><path d="M7 14.6h10v5.8H7z"/></symbol>'
    + '<symbol id="i-wallet" viewBox="0 0 24 24"><path d="M21 12V7.5A2.5 2.5 0 0 0 18.5 5H5a2 2 0 0 0 0 4h16v6.5A2.5 2.5 0 0 1 18.5 18H5a2 2 0 0 1-2-2V7"/><path d="M16.5 13.2h.01"/></symbol>'
    + '<symbol id="i-edit" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/></symbol>'
    + '<symbol id="i-trash" viewBox="0 0 24 24"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></symbol>'
    + '<symbol id="i-msg" viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.8-.9L3 21l1.9-5.2A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/></symbol>'
    + '<symbol id="i-filter" viewBox="0 0 24 24"><path d="M22 3H2l8 9.5V19l4 2v-8.5z"/></symbol>'
    + '<symbol id="i-lock" viewBox="0 0 24 24"><rect x="3.5" y="10.5" width="17" height="11" rx="2.4"/><path d="M7.5 10.5V7a4.5 4.5 0 0 1 9 0v3.5"/></symbol>'
    + '<symbol id="i-mail" viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="15" rx="2.4"/><path d="M3 6.5l9 6.4 9-6.4"/></symbol>'
    + '<symbol id="i-refresh" viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3.5V9h-5.5"/></symbol>'
    + '</svg>';

  if (!document.getElementById('lumina-sprite')) {
    var holder = document.createElement('div');
    holder.id = 'lumina-sprite';
    holder.innerHTML = SPRITE;
    document.body.insertBefore(holder, document.body.firstChild);
  }

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    // sticky header shadow
    var header = document.querySelector('.site-header');
    if (header) {
      var onScroll = function () { header.classList.toggle('is-stuck', window.scrollY > 8); };
      onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    }

    // mobile drawer
    var toggle = document.querySelector('.nav__toggle');
    if (toggle) {
      var drawer = document.createElement('div');
      drawer.className = 'nav__drawer';
      var links = document.querySelectorAll('.nav__links a');
      var inner = '<div class="nav__drawer__bg" data-close></div><div class="nav__drawer__panel">'
        + '<button class="nav__drawer__close" data-close aria-label="إغلاق">&times;</button>';
      for (var i = 0; i < links.length; i++) {
        inner += '<a href="' + links[i].getAttribute('href') + '">' + links[i].textContent + '</a>';
      }
      inner += '<a href="booking.html" class="btn btn--block" style="margin-top:14px">احجز موعدك</a></div>';
      drawer.innerHTML = inner;
      document.body.appendChild(drawer);
      toggle.addEventListener('click', function () { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; });
      drawer.addEventListener('click', function (e) {
        if (e.target.hasAttribute('data-close')) { drawer.classList.remove('open'); document.body.style.overflow = ''; }
      });
    }

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // reveal on scroll
    var items = document.querySelectorAll('.reveal');
    if (reduce) { items.forEach(function (el) { el.classList.add('in'); }); }
    else if ('IntersectionObserver' in window && items.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add('in'); });
    }

    // counters
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      var started = false;
      if (reduce) { el.textContent = target.toLocaleString('en-US') + suffix; return; }
      var run = function () {
        if (started) return; started = true;
        var t0 = performance.now(), dur = 1100;
        var step = function (now) {
          var p = Math.min(1, (now - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      if ('IntersectionObserver' in window) {
        var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(); o.unobserve(el); } }); }, { threshold: .4 });
        o.observe(el);
      } else { run(); }
    });

    // faq
    document.querySelectorAll('.faq__item').forEach(function (item) {
      var q = item.querySelector('.faq__q'), a = item.querySelector('.faq__a');
      if (!q || !a) return;
      q.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');
        document.querySelectorAll('.faq__item.open').forEach(function (o) {
          o.classList.remove('open'); o.querySelector('.faq__a').style.maxHeight = '0px';
        });
        if (!isOpen) { item.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
      });
    });

    // year
    document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  });

  window.UI = {
    toast: function (msg, kind) {
      var t = document.createElement('div');
      t.textContent = msg;
      t.style.cssText = 'position:fixed;z-index:999;inset-block-end:26px;inset-inline-start:50%;transform:translateX(50%) translateY(20px);'
        + 'background:' + (kind === 'err' ? '#C0432F' : '#0A1F1C') + ';color:#fff;padding:14px 22px;border-radius:14px;font-family:inherit;'
        + 'font-size:15px;box-shadow:0 20px 40px -20px rgba(0,0,0,.6);opacity:0;transition:.3s;max-width:88vw';
      document.body.appendChild(t);
      requestAnimationFrame(function () { t.style.opacity = '1'; t.style.transform = 'translateX(50%) translateY(0)'; });
      setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 350); }, 2800);
    }
  };
})();
