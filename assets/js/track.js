/* Lumina Dental — booking lookup / reschedule / cancel */
(function () {
  'use strict';
  var L = window.Lumina, Api = window.Api;
  if (!L || !Api) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var current = null;

  var STATUS = {
    new: { cls: 'st-new', label: 'بانتظار التأكيد' },
    confirmed: { cls: 'st-confirmed', label: 'مؤكد' },
    done: { cls: 'st-done', label: 'مكتمل' },
    cancelled: { cls: 'st-cancelled', label: 'ملغي' }
  };

  function pill(status) {
    var s = STATUS[status] || STATUS.new;
    return '<span class="status-pill ' + s.cls + '">' + s.label + '</span>';
  }

  function render(b) {
    current = b;
    var s = L.serviceById(b.serviceId), d = L.doctorById(b.doctorId);
    var steps = [
      { t: 'تم استلام الحجز', s: L.fmtDateShort(b.date) + ' — ' + L.fmtTime(b.time), done: true },
      { t: 'تأكيد العيادة', s: b.status === 'new' ? 'في انتظار تأكيد الاستقبال' : 'تم التأكيد', done: b.status === 'confirmed' || b.status === 'done' },
      { t: 'الجلسة', s: b.status === 'done' ? 'تمت الجلسة' : 'لم تبدأ بعد', done: b.status === 'done' }
    ];
    if (b.status === 'cancelled') steps.push({ t: 'تم إلغاء الحجز', s: 'لو حابب تحجز تاني، اضغط احجز موعد', done: true });

    var html = '<div class="track-card">'
      + '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:16px; flex-wrap:wrap">'
      + '<div><div style="color:var(--muted-2); font-size:13px; margin-bottom:4px">كود الحجز ' + b.code + '</div>'
      + '<h3 style="font-size:22px">' + s.name + '</h3>'
      + '<div style="color:var(--gold); font-size:14px; font-weight:600; margin-top:2px">' + d.name + '</div></div>'
      + '<div style="text-align:end">' + pill(b.status) + '</div></div>'
      + '<div class="summary" style="margin-top:20px">'
      + '<div class="summary__row"><span>اليوم</span><b>' + L.fmtDate(b.date) + '</b></div>'
      + '<div class="summary__row"><span>الميعاد</span><b>' + L.fmtTime(b.time) + '</b></div>'
      + '<div class="summary__row"><span>الاسم</span><b>' + b.name + '</b></div>'
      + '<div class="summary__row"><span>الموبايل</span><b>' + b.phone + '</b></div>'
      + '<div class="summary__row"><span>سعر الكشف</span><b>' + s.fee + ' جنيه</b></div>'
      + '</div>';

    if (b.reply) {
      html += '<div class="note" style="margin-top:16px"><b>رسالة العيادة:</b> ' + b.reply + '</div>';
    }

    html += '<div class="timeline">' + steps.map(function (st) {
      return '<div class="tl' + (st.done ? ' done' : '') + '"><span class="tl__dot"><svg style="width:15px;height:15px"><use href="#i-check"/></svg></span>'
        + '<div><b>' + st.t + '</b><small>' + st.s + '</small></div></div>';
    }).join('') + '</div>';

    if (b.status !== 'cancelled' && b.status !== 'done') {
      html += '<div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:8px">'
        + '<button class="btn btn--ghost btn--sm" id="btnReschedule">إعادة جدولة</button>'
        + '<button class="btn btn--ghost btn--sm" id="btnCancel" style="color:var(--danger); border-color:#F1D6D1">إلغاء الحجز</button>'
        + '</div>';
    } else {
      html += '<div style="margin-top:8px"><a class="btn btn--sm" href="booking.html">احجز موعد جديد</a></div>';
    }
    html += '<div id="reschedArea"></div></div>';

    $('#trackResult').innerHTML = html;

    var rc = $('#btnReschedule'), cc = $('#btnCancel');
    if (rc) rc.addEventListener('click', openReschedule);
    if (cc) cc.addEventListener('click', function () {
      if (!window.confirm('متأكد إنك عايز تلغي الحجز؟')) return;
      cc.disabled = true;
      Api.cancelBooking(b.code, b.phone).then(function (nb) {
        window.UI.toast('تم إلغاء الحجز');
        render(nb || Object.assign({}, b, { status: 'cancelled' }));
      }).catch(function (err) {
        cc.disabled = false;
        window.UI.toast(err && err.message ? err.message : 'تعذر إلغاء الحجز، جرّب تاني', 'err');
      });
    });
  }

  function openReschedule() {
    var b = current;
    var doc = L.doctorById(b.doctorId);
    var days = L.nextDays(14).filter(function (d) { return doc.days.indexOf(L.parseISO(d.iso).getDay()) > -1; });
    var area = $('#reschedArea');
    area.innerHTML = '<div class="card" style="margin-top:22px; padding:20px">'
      + '<h3 style="font-size:17px; margin-bottom:12px">اختار ميعاد جديد</h3>'
      + '<div class="dates" id="rdates">' + days.map(function (d) {
          return '<button type="button" class="date-btn" data-date="' + d.iso + '"><small>' + (d.today ? 'النهاردة' : d.dow) + '</small><b>' + d.day + '</b><small>' + d.month + '</small></button>';
        }).join('') + '</div>'
      + '<div class="slots" id="rslots"></div></div>';
    $$('#rdates .date-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('#rdates .date-btn').forEach(function (x) { x.classList.remove('sel'); });
        btn.classList.add('sel');
        var iso = btn.getAttribute('data-date');
        var list = L.slots(iso, b.doctorId).filter(function (s) { return !s.taken && !s.past; });
        $('#rslots').innerHTML = list.length ? list.map(function (s) {
          return '<button type="button" class="slot" data-time="' + s.time + '">' + s.label + '</button>';
        }).join('') : '<div class="empty" style="grid-column:1/-1">مفيش مواعيد متاحة في اليوم ده.</div>';
        $$('#rslots .slot').forEach(function (sb) {
          sb.addEventListener('click', function () {
            sb.disabled = true;
            Api.reschedule(b.code, b.phone, iso, sb.getAttribute('data-time')).then(function (nb) {
              window.UI.toast('تم تحديث الموعد، في انتظار تأكيد العيادة');
              render(nb || b);
            }).catch(function (err) {
              sb.disabled = false;
              window.UI.toast(err && err.message ? err.message : 'تعذر تعديل الموعد، جرّب تاني', 'err');
            });
          });
        });
      });
    });
  }

  function errorBox(msg) {
    $('#trackResult').innerHTML = '<div class="track-card"><div class="empty">'
      + '<svg style="width:38px;height:38px;color:var(--muted-2);margin-bottom:10px"><use href="#i-search"/></svg><br>' + msg + '</div></div>';
  }

  $('#trackForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var code = $('#tCode').value.trim(), phone = $('#tPhone').value.trim();
    var btn = $('#trackForm').querySelector('button[type="submit"]') || $('#trackForm button');
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'جاري البحث...'; }
    $('#trackResult').innerHTML = '<div class="track-card"><div class="empty">بندور على حجزك…</div></div>';
    Api.getBooking(code, phone).then(function (b) {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'متابعة'; }
      if (!b) {
        errorBox('مفيش حجز بالكود والرقم دول. راجع الكود أو جرّب رقم الموبايل اللي حجزت بيه.');
        return;
      }
      render(b);
    }).catch(function (err) {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'متابعة'; }
      if (err && /PGRST202|does not exist|permission/i.test(err.message || '')) {
        errorBox('مفيش حجز بالكود والرقم دول. راجع الكود أو جرّب رقم الموبايل اللي حجزت بيه.');
      } else {
        errorBox(err && err.message ? err.message : 'تعذر الاتصال بالنظام، جرّب تاني بعد لحظات.');
      }
    });
  });

  // availability for the reschedule picker
  var today = new Date();
  Api.busy(L.iso(today), L.iso(new Date(today.getTime() + 14 * 86400000)))
    .then(function (rows) { L.setBusy(rows); })
    .catch(function () {});
})();
