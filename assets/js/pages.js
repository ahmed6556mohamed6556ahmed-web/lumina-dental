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

  function doctorCard(d) {
    var days = d.days.map(function (i) { return '<span class="chip chip--on">' + L.DAYS[i] + '</span>'; }).join('');
    return '<article class="doc reveal">'
      + '<div class="doc__ph"><img src="' + d.img + '" alt="' + d.name + '" loading="lazy">'
      + '<span class="doc__badge">' + d.exp + ' سنة خبرة</span></div>'
      + '<div class="doc__body"><h3>' + d.name + '</h3>'
      + '<div class="doc__role">' + d.role + '</div>'
      + '<p class="doc__bio">' + d.bio + '</p>'
      + '<div class="doc__days">' + days + '</div>'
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
        + '<td>' + nf(s.fee) + ' ج</td><td>من ' + nf(s.from) + ' ج</td><td>' + s.dur + ' دقيقة</td>'
        + '<td><a class="link-arrow" href="booking.html?service=' + s.id + '">احجز</a></td></tr>';
    }).join('');
    el.innerHTML = '<div style="overflow-x:auto"><table class="price-table"><thead><tr>'
      + '<th>الخدمة</th><th>سعر الكشف</th><th>يبدأ من</th><th>مدة الجلسة</th><th></th>'
      + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  document.querySelectorAll('[data-render="services"]').forEach(renderServices);
  document.querySelectorAll('[data-render="doctors"]').forEach(renderDoctors);
  document.querySelectorAll('[data-render="priceTable"]').forEach(renderPriceTable);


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
      var text = 'السلام عليكم، أنا ' + name + '\nرقم الموبايل: ' + phone + (msg ? '\n' + msg : '');
      window.open('https://wa.me/' + L.CLINIC.whatsapp + '?text=' + encodeURIComponent(text), '_blank');
      window.UI.toast('فتحنا لك واتساب العيادة برسالتك');
    });
  }

  // re-run reveal observer for injected nodes
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal:not(.in)').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }
})();
