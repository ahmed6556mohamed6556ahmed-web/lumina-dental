/* Lumina Dental — booking wizard */
(function () {
  'use strict';
  var L = window.Lumina, Api = window.Api;
  if (!L || !Api) return;
  var state = { serviceId: null, doctorId: null, date: null, time: null };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function go(n) {
    $$('.wiz-pane').forEach(function (p) { p.classList.remove('on'); });
    var pane = $('.wiz-pane[data-pane="' + n + '"]');
    if (pane) pane.classList.add('on');
    var finished = n === 'done';
    $$('.wiz__step').forEach(function (s) {
      var k = +s.getAttribute('data-wiz');
      s.classList.toggle('active', k === n);
      s.classList.toggle('done', finished || (typeof n === 'number' && k < n));
    });
    $$('.wiz__bar').forEach(function (b, i) { b.classList.toggle('on', finished || (typeof n === 'number' && i + 1 < n)); });
    var panel = $('.book-panel');
    if (panel) {
      var top = panel.getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top || window.scrollY + 400 < top) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  function renderServices() {
    var list = L.SERVICES;
    if (state.doctorId) {
      var d = L.doctorById(state.doctorId);
      if (d) list = list.filter(function (s) { return d.services.indexOf(s.id) > -1; });
    }
    $('#picksSvc').innerHTML = list.map(function (s) {
      return '<button type="button" class="pick' + (state.serviceId === s.id ? ' sel' : '') + '" data-svc="' + s.id + '">'
        + '<span class="pick__ic"><svg><use href="#i-' + s.icon + '"/></svg></span>'
        + '<span><b>' + s.name + '</b><small>الكشف ' + s.fee + ' ج · ' + s.dur + ' دقيقة</small></span></button>';
    }).join('');
    $$('#picksSvc .pick').forEach(function (b) {
      b.addEventListener('click', function () {
        state.serviceId = b.getAttribute('data-svc');
        if (state.doctorId) {
          var doc = L.doctorById(state.doctorId);
          if (doc && doc.services.indexOf(state.serviceId) === -1) state.doctorId = null;
        }
        renderServices();
        $('[data-pane="1"] [data-next]').disabled = false;
      });
    });
  }

  function renderDoctors() {
    var list = L.doctorsFor(state.serviceId);
    if (!list.length) list = L.DOCTORS;
    $('#picksDoc').innerHTML = list.map(function (d) {
      return '<button type="button" class="pick' + (state.doctorId === d.id ? ' sel' : '') + '" data-doc="' + d.id + '">'
        + (d.img ? '<img src="' + d.img + '" alt="' + d.name + '">' : '<span class="pick__ini">' + d.name.replace('د. ', '').trim().charAt(0) + '</span>')
        + '<span><b>' + d.name + '</b><small>' + d.role + '</small></span></button>';
    }).join('');
    $$('#picksDoc .pick').forEach(function (b) {
      b.addEventListener('click', function () {
        state.doctorId = b.getAttribute('data-doc');
        renderDoctors();
        $('[data-pane="2"] [data-next]').disabled = false;
      });
    });
  }

  function renderDates() {
    var doc = L.doctorById(state.doctorId);
    var days = L.nextDays(14);
    $('#docNameInline').textContent = doc ? doc.name : '—';
    $('#dates').innerHTML = days.map(function (d) {
      var dow = L.parseISO(d.iso).getDay();
      var closed = L.isClosed(d.iso);
      var off = (doc && doc.days.indexOf(dow) === -1) || closed;
      return '<button type="button" class="date-btn' + (state.date === d.iso ? ' sel' : '') + '" data-date="' + d.iso + '"' + (off ? ' disabled' : '') + '>'
        + '<small>' + (d.today ? 'النهاردة' : d.dow) + '</small><b>' + d.day + '</b><small>' + (closed ? 'مقفول' : d.month) + '</small></button>';
    }).join('');
    var note = $('#closedNote');
    if (note) {
      var cl = days.filter(function (x) { return L.isClosed(x.iso); });
      note.innerHTML = cl.length
        ? '<svg><use href="#i-lock"/></svg><span>العيادة مقفولة: ' + cl.map(function (x) { return L.fmtDateShort(x.iso); }).join(' · ') + '</span>'
        : '';
      note.style.display = cl.length ? '' : 'none';
    }
    $$('#dates .date-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        state.date = b.getAttribute('data-date');
        state.time = null;
        renderDates(); renderSlots();
        $('[data-pane="3"] [data-next]').disabled = true;
      });
    });
    if (!state.date) {
      var first = days.filter(function (d) {
        var dow = L.parseISO(d.iso).getDay();
        return !(doc && doc.days.indexOf(dow) === -1);
      })[0];
      if (first) { state.date = first.iso; renderDates(); renderSlots(); }
    }
  }

  function nextFreeDay() {
    var days = L.nextDays(14), doc = L.doctorById(state.doctorId);
    for (var i = 0; i < days.length; i++) {
      var iso = days[i].iso;
      if (iso === state.date) continue;
      if (doc && doc.days.indexOf(L.parseISO(iso).getDay()) === -1) continue;
      var free = L.slots(iso, state.doctorId).filter(function (s) { return !s.taken && !s.past; });
      if (free.length) return iso;
    }
    return null;
  }

  function renderSlots() {
    if (L.isClosed(state.date)) {
      $('#slots').innerHTML = '<div class="empty" style="grid-column:1/-1">العيادة مقفولة في اليوم ده (إجازة)، اختار يوم تاني.</div>';
      return;
    }
    var list = L.slots(state.date, state.doctorId);
    if (!list.length) {
      var next = nextFreeDay();
      $('#slots').innerHTML = '<div class="empty" style="grid-column:1/-1">مفيش مواعيد فاضية في اليوم ده.'
        + (next ? '<br><button type="button" class="btn btn--sm" id="jumpDay" style="margin-top:12px">أقرب يوم فيه مواعيد: ' + L.fmtDateShort(next) + '</button>' : '<br>جرّب يوم تاني من فوق.')
        + '</div>';
      var jb = $('#jumpDay');
      if (jb) jb.addEventListener('click', function () {
        state.date = next; state.time = null; renderDates(); renderSlots();
      });
      return;
    }
    $('#slots').innerHTML = list.map(function (s) {
      return '<button type="button" class="slot' + (state.time === s.time ? ' sel' : '') + '" data-time="' + s.time + '"' + (s.taken || s.past ? ' disabled' : '') + '>' + s.label + '</button>';
    }).join('');
    $$('#slots .slot').forEach(function (b) {
      b.addEventListener('click', function () {
        state.time = b.getAttribute('data-time');
        renderSlots();
        $('[data-pane="3"] [data-next]').disabled = false;
        renderSummary();
      });
    });
  }

  function renderSummary() {
    var s = L.serviceById(state.serviceId), d = L.doctorById(state.doctorId);
    if (!s || !d || !state.date || !state.time) return;
    $('#summary').innerHTML =
      '<div class="summary__row"><span>الخدمة</span><b>' + s.name + '</b></div>'
      + '<div class="summary__row"><span>الطبيب</span><b>' + d.name + '</b></div>'
      + '<div class="summary__row"><span>اليوم</span><b>' + L.fmtDate(state.date) + '</b></div>'
      + '<div class="summary__row"><span>الميعاد</span><b>' + L.fmtTime(state.time) + '</b></div>'
      + '<div class="summary__row"><span>سعر الكشف</span><b>' + s.fee + ' جنيه</b></div>';
  }

  // copy the booking code from the confirmation screen
  var copyBtn = $('#copyCode');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var el = $('#doneCode');
      var code = el ? el.textContent.trim() : '';
      if (!code) return;
      var done = function () { window.UI.toast('تم نسخ الكود ' + code); };
      var manual = function () {
        try {
          var ta = document.createElement('textarea');
          ta.value = code;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          done();
        } catch (e) {
          window.UI.toast('الكود: ' + code + ' — انسخه يدوي', 'err');
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(manual);
      } else {
        manual();
      }
    });
  }

  // nav buttons
  $$('[data-next]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = +b.getAttribute('data-next');
      if (n === 2) renderDoctors();
      if (n === 3) { state.date = null; state.time = null; renderDates(); }
      if (n === 4) renderSummary();
      go(n);
    });
  });
  $$('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () { go(+b.getAttribute('data-back')); });
  });

  $('#confirmBtn').addEventListener('click', function () {
    var name = $('#fName').value.trim(), phone = $('#fPhone').value.trim().replace(/\s/g, '');
    if (name.length < 3) { window.UI.toast('اكتب الاسم بالكامل', 'err'); $('#fName').focus(); return; }
    if (!/^01[0-9]{9}$/.test(phone)) { window.UI.toast('رقم الموبايل لازم يبدأ بـ 01 ويكون 11 رقم', 'err'); $('#fPhone').focus(); return; }
    if (!state.serviceId || !state.doctorId || !state.date || !state.time) { window.UI.toast('اختار الخدمة والطبيب والميعاد الأول', 'err'); return; }
    if (L.DEMO) {
      var blk = $('#demoBlock');
      if (blk) {
        blk.hidden = false;
        try { blk.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      }
      window.UI.toast('دي نسخة تجريبية — الحجز الأونلاين متوقف', 'err');
      return;
    }
    var btn = this; btn.disabled = true; btn.textContent = 'جاري التأكيد...';
    Api.createBooking({
      name: name, phone: phone, age: $('#fAge').value.trim(), notes: $('#fNotes').value.trim(),
      serviceId: state.serviceId, doctorId: state.doctorId, date: state.date, time: state.time
    }).then(function (b) {
      if (!b) throw new Error('تعذر إنشاء الحجز، جرّب تاني');
      L.markBusy(b.doctorId, b.date, b.time);
      var s = L.serviceById(b.serviceId), d = L.doctorById(b.doctorId);
      $('#doneCode').textContent = b.code;
      $('#doneDetails').innerHTML = s.name + ' — ' + d.name + '<br>' + L.fmtDate(b.date) + ' — ' + L.fmtTime(b.time);
      go('done');
      btn.disabled = false; btn.textContent = 'تأكيد الحجز';
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    }).catch(function (err) {
      btn.disabled = false; btn.textContent = 'تأكيد الحجز';
      window.UI.toast(err && err.message ? err.message : 'حصل خطأ، جرّب تاني', 'err');
      renderSlots();
    });
  });

  function boot() {
    var params = new URLSearchParams(location.search);
    var qs = params.get('service'), qd = params.get('doctor');
    if (qd && L.doctorById(qd)) state.doctorId = qd;
    if (qs && L.serviceById(qs)) state.serviceId = qs;
    renderServices();
    if (state.serviceId) {
      $('[data-pane="1"] [data-next]').disabled = false;
      if (!qd) { renderDoctors(); go(2); }
    }
  }

  // load the real availability for the next 14 days first
  var today = new Date();
  Promise.all([
    Api.config().then(function (cfg) { L.applyConfig(cfg); }).catch(function () {}),
    Api.busy(L.iso(today), L.iso(new Date(today.getTime() + 14 * 86400000)))
      .then(function (rows) { L.setBusy(rows); })
      .catch(function () { window.UI.toast('تعذر تحديث المواعيد المتاحة، جرّب تحديث الصفحة', 'err'); })
  ]).then(boot);
})();
