/* Lumina Dental — page renderers */
(function () {
  'use strict';
  var L = window.Lumina;
  if (!L) return;
  var nf = function (n) { return n.toLocaleString('en-US'); };

  function serviceCard(s) {
    return '<article class="card svc reveal">'
      + '<span class="svc__ic"><svg><use href="#i-' + s.icon + '"/></svg></span>'
      + '<h3>' + s.name + '</h3>'
      + '<p>' + s.desc + '</p>'
      + '<div class="svc__meta"><span>الكشف <b>' + nf(s.fee) + ' ج</b> · ' + s.dur + ' دقيقة</span>'
      + '<a class="link-arrow" href="booking.html?service=' + s.id + '">احجز <svg><use href="#i-arrow"/></svg></a></div>'
      + '</article>';
  }

  function hoursLine(d) {
    var groups = {}, order = [];
    d.days.forEach(function (i) {
      var h = L.doctorHours(d, i);
      if (!h) return;
      var k = h[0] + '-' + h[1];
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(L.DAYS[i]);
    });
    return order.map(function (k) {
      var p = k.split('-');
      return groups[k].join(' و') + ': ' + L.fmtMin(+p[0]) + ' — ' + L.fmtMin(+p[1]);
    }).join(' · ');
  }

  function doctorCard(d) {
    var days = d.days.map(function (i) { return '<span class="chip chip--on">' + L.DAYS[i] + '</span>'; }).join('');
    return '<article class="doc reveal">'
      + '<div class="doc__ph">' + (d.img ? '<img src="' + d.img + '" alt="' + d.name + '" loading="lazy">' : '<span class="doc__ini">' + d.name.replace('د. ', '').trim().charAt(0) + '</span>')
      + (d.exp ? '<span class="doc__badge">' + d.exp + ' سنة خبرة</span>' : '') + '</div>'
      + '<div class="doc__body"><h3>' + d.name + '</h3>'
      + '<div class="doc__role">' + d.role + '</div>'
      + '<p class="doc__bio">' + d.bio + '</p>'
      + '<div class="doc__days">' + days + '</div>'
      + (hoursLine(d) ? '<div class="doc__hours"><svg><use href="#i-clock"/></svg><span>' + hoursLine(d) + '</span></div>' : '')
      + '<a class="btn btn--ghost btn--sm btn--block" href="booking.html?doctor=' + d.id + '">احجز مع ' + d.name.replace('د. ', 'د. ') + '</a>'
      + '</div></article>';
  }

  function renderServices(el) {
    var limit = +el.getAttribute('data-limit') || L.SERVICES.length;
    el.innerHTML = L.SERVICES.slice(0, limit).map(serviceCard).join('');
  }
  function renderDoctors(el) {
    var limit = +el.getAttribute('data-limit') || L.DOCTORS.length;
    el.innerHTML = L.DOCTORS.slice(0, limit).map(doctorCard).join('');
  }
  function renderPriceTable(el) {
    var rows = L.SERVICES.map(function (s) {
      var docs = L.doctorsFor(s.id).map(function (d) { return d.name.replace('د. ', ''); }).join('، ');
      return '<tr><td><b>' + s.name + '</b><br><small style="color:var(--muted-2)">' + docs + '</small></td>'
        + '<td data-l="سعر الكشف">' + nf(s.fee) + ' ج</td><td data-l="يبدأ من">من ' + nf(s.from) + ' ج</td><td data-l="مدة الجلسة">' + s.dur + ' دقيقة</td>'
        + '<td data-l="">' + '<a class="link-arrow" href="booking.html?service=' + s.id + '">احجز</a></td></tr>';
    }).join('');
    el.innerHTML = '<div style="overflow-x:auto"><table class="price-table price-table--cards"><thead><tr>'
      + '<th>الخدمة</th><th>سعر الكشف</th><th>يبدأ من</th><th>مدة الجلسة</th><th></th>'
      + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function renderDaysTable(el) {
    var order = [6, 0, 1, 2, 3, 4, 5]; /* يبدأ بالسبت */
    var head = '<tr><th>الطبيب</th>' + order.map(function (i) { return '<th>' + L.DAYS[i] + '</th>'; }).join('') + '</tr>';
    var rows = L.DOCTORS.map(function (d) {
      var cells = order.map(function (i) {
        var on = d.days.indexOf(i) > -1;
        var h = on ? L.doctorHours(d, i) : null;
        return '<td data-l="' + L.DAYS[i] + '">' + (h
          ? '<svg style="color:var(--ok);width:18px;height:18px" aria-hidden="true"><use href="#i-check"/></svg>'
            + '<span class="sr-only">متاح من ' + L.fmtMin(h[0]) + ' لـ ' + L.fmtMin(h[1]) + '</span>'
          : '<span style="color:var(--line)" aria-hidden="true">—</span><span class="sr-only">مش متاح</span>')
          + '</td>';
      }).join('');
      return '<tr><td><b>' + d.name + '</b><br><small style="color:var(--muted-2)">' + d.role + '</small></td>' + cells + '</tr>';
    }).join('');
    el.innerHTML = '<div style="overflow-x:auto"><table class="price-table price-table--cards price-table--days">'
      + '<thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>';
  }

  function applyToday() {
    var now = new Date(), iso = L.iso(now), h = L.CLINIC.hours[now.getDay()];
    var title, sub;
    if (L.isClosed(iso) || !h) { title = 'العيادة مقفولة النهاردة'; sub = 'احجز في أقرب يوم متاح'; }
    else {
      var mins = now.getHours() * 60 + now.getMinutes();
      if (mins < h[0]) { title = 'العيادة تفتح النهاردة ' + L.fmtMin(h[0]); sub = 'احجز ميعادك أونلاين'; }
      else if (mins > h[1]) { title = 'العيادة قفلت النهاردة'; sub = 'احجز لبكرة أونلاين'; }
      else { title = 'العيادة مفتوحة الآن'; sub = 'لحد ' + L.fmtMin(h[1]); }
    }
    var t = document.querySelector('[data-live="today"]');
    var st = document.querySelector('[data-live="today-sub"]');
    if (t) t.textContent = title;
    if (st) st.textContent = sub;
  }

  function renderAll() {
    document.querySelectorAll('[data-render="services"]').forEach(renderServices);
    document.querySelectorAll('[data-render="doctors"]').forEach(renderDoctors);
    document.querySelectorAll('[data-render="priceTable"]').forEach(renderPriceTable);
    document.querySelectorAll('[data-render="daysTable"]').forEach(renderDaysTable);
  }

  function replaceText(needle, value) {
    if (!needle || needle === value) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var node, list = [];
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.indexOf(needle) > -1) list.push(node);
    }
    list.forEach(function (n) { n.nodeValue = n.nodeValue.split(needle).join(value); });
  }

  function applyBrand() {
    var c = L.CLINIC, d = L.DEFAULTS;
    replaceText(d.name, c.name);
    replaceText(d.nameEn, c.nameEn);
    replaceText(d.phone, c.phoneDisplay);
    replaceText(d.address, c.address);
    document.title = document.title.split(d.name).join(c.name);
    var md = document.querySelector('meta[name="description"]');
    if (md && md.content) md.content = md.content.split(d.name).join(c.name);
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
      if (c.phoneHref) a.href = c.phoneHref; else a.removeAttribute('href');
    });
    document.querySelectorAll('a[href*="wa.me/"]').forEach(function (a) {
      if (L.DEMO) { a.href = 'contact.html'; return; }
      a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + c.whatsapp);
    });
    if (c.logoUrl) {
      document.querySelectorAll('.brand__mark').forEach(function (m) {
        m.innerHTML = '<img src="' + c.logoUrl + '" alt="' + c.name + '" style="width:100%;height:100%;object-fit:contain;border-radius:inherit">';
      });
    }
  }

  function setupReveal() {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
      document.querySelectorAll('.reveal:not(.in)').forEach(function (el) { io.observe(el); });
    } else {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    }
  }

  L.applyBrand = applyBrand;

  function boot() { applyBrand(); renderAll(); applyToday(); setupReveal(); }

  if (window.Api && window.Api.config) {
    window.Api.config().then(function (cfg) { L.applyConfig(cfg); }).catch(function () {}).then(boot);
  } else {
    boot();
  }


  // contact form -> whatsapp
  var cf = document.getElementById('contactForm');
  if (cf) {
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = cf.querySelector('[name="name"]').value.trim();
      var phone = cf.querySelector('[name="phone"]').value.trim();
      var msg = cf.querySelector('[name="msg"]').value.trim();
      if (name.length < 3) { window.UI.toast('اكتب اسمك بالكامل', 'err'); return; }
      if (!/^01[0-9]{9}$/.test(phone.replace(/\s/g, ''))) { window.UI.toast('رقم الموبايل لازم يبدأ بـ 01 ويكون 11 رقم', 'err'); return; }
      if (L.DEMO || !L.CLINIC.whatsapp) { window.UI.toast('دي نسخة تجريبية — مفيش رسالة بتتبعت', 'err'); return; }
      var text = 'السلام عليكم، أنا ' + name + '\nرقم الموبايل: ' + phone + (msg ? '\n' + msg : '');
      window.open('https://wa.me/' + L.CLINIC.whatsapp + '?text=' + encodeURIComponent(text), '_blank');
      window.UI.toast('فتحنا لك واتساب العيادة برسالتك');
    });
  }

})();
