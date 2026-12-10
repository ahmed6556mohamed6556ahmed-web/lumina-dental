/* Lumina Dental — clinic dashboard */
(function () {
  'use strict';
  var L = window.Lumina, Api = window.Api;
  if (!L || !Api) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SESSION = 'lumina.session';
  var CREDS = { email: 'admin@lumina-dental.com', pass: 'lumina2026' };
  var ST = { new: ['جديد', 'st-new'], confirmed: ['مؤكد', 'st-confirmed'], done: ['مكتمل', 'st-done'], cancelled: ['ملغي', 'st-cancelled'] };
  var state = { view: 'overview', filter: 'all', q: '' };

  function pill(s) { var t = ST[s] || ST.new; return '<span class="status-pill ' + t[1] + '">' + t[0] + '</span>'; }
  function ini(n) { return (n || '?').trim().charAt(0); }
  function money(n) { return n.toLocaleString('en-US'); }
  function svcName(id) { var s = L.serviceById(id); return s ? s.name : '—'; }
  function docName(id) { var d = L.doctorById(id); return d ? d.name : '—'; }
  function feeOf(id) { var s = L.serviceById(id); return s ? s.fee : 0; }
  function sorted() {
    return L.all().slice().sort(function (a, b) {
      if (a.date === b.date) return a.time < b.time ? -1 : 1;
      return a.date < b.date ? 1 : -1;
    });
  }
  function todayISO() { return L.iso(new Date()); }

  /* ---------------- views ---------------- */
  function kpi(icon, value, label, delta) {
    return '<div class="kpi"><div class="kpi__top"><span class="kpi__ic"><svg><use href="#i-' + icon + '"/></svg></span>'
      + (delta ? '<span class="kpi__delta">' + delta + '</span>' : '') + '</div>'
      + '<b>' + value + '</b><small>' + label + '</small></div>';
  }

  function rowActions(b) {
    var a = '<div class="tbl__actions">';
    if (b.status === 'new') a += '<button class="mini-btn ok" data-act="confirm" data-id="' + b.id + '">تأكيد</button>';
    if (b.status === 'new' || b.status === 'confirmed') a += '<button class="mini-btn bad" data-act="cancel" data-id="' + b.id + '">إلغاء</button>';
    if (b.status === 'confirmed') a += '<button class="mini-btn ok" data-act="done" data-id="' + b.id + '">تم الحضور</button>';
    a += '</div>';
    return a;
  }

  function tableRows(list, limit) {
    var rows = list.slice(0, limit || list.length).map(function (b) {
      return '<tr data-act="open" data-id="' + b.id + '">'
        + '<td><div class="who"><span class="av">' + ini(b.name) + '</span><div><b>' + b.name + '</b><small>' + b.phone + ' · ' + b.code + '</small><span class="only-mob">' + pill(b.status) + '</span></div></div></td>'
        + '<td>' + svcName(b.serviceId) + '<small class="only-mob">' + docName(b.doctorId) + '</small></td>'
        + '<td class="col-doc" style="color:var(--muted)">' + docName(b.doctorId) + '</td>'
        + '<td style="white-space:nowrap">' + L.fmtDateShort(b.date) + '<br><small style="color:var(--muted-2)">' + L.fmtTime(b.time) + '</small></td>'
        + '<td class="col-status">' + pill(b.status) + '</td>'
        + '<td class="col-actions">' + rowActions(b) + '</td></tr>';
    }).join('');
    return '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>المريض</th><th>الخدمة</th><th>الطبيب</th><th>الموعد</th><th>الحالة</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function overview() {
    var st = L.stats(), days = L.perDay(7), max = Math.max.apply(null, days.map(function (d) { return d.count; }).concat([1]));
    var todayList = sorted().filter(function (b) { return b.date === todayISO(); }).sort(function (a, b) { return a.time < b.time ? -1 : 1; });
    var html = '<div class="kpis">'
      + kpi('cal', st.today, 'حجوزات النهاردة', '')
      + kpi('bell', st.counts.new, 'بانتظار التأكيد')
      + kpi('users', st.patients, 'إجمالي المرضى')
      + kpi('wallet', money(st.revenue) + ' ج', 'إيراد الكشوفات المحصلة')
      + '</div>'
      + '<div class="grid2">'
      + '<div class="panel"><div class="panel__head"><div><h2>الحجوزات آخر 7 أيام</h2><small>عدد الحجوزات المؤكدة والمكتملة</small></div></div>'
      + '<div class="panel__body"><div class="chart">' + days.map(function (d) {
          return '<div class="chart__col"><div class="chart__bar" style="height:' + Math.max(6, Math.round(d.count / max * 100)) + '%"><span>' + d.count + '</span></div><div class="chart__lab">' + d.label + '</div></div>';
        }).join('') + '</div></div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>مواعيد النهاردة</h2><small>' + L.fmtDate(todayISO()) + '</small></div></div>'
      + '<div class="panel__body" style="display:flex; flex-direction:column; gap:12px">'
      + (todayList.length ? todayList.map(function (b) {
          return '<div style="display:flex; align-items:center; gap:12px; padding-bottom:12px; border-bottom:1px solid #EEF2F0">'
            + '<div style="font-family:var(--ff-head); font-size:13px; color:var(--teal); background:var(--mint); border-radius:9px; padding:6px 9px; white-space:nowrap">' + L.fmtTime(b.time) + '</div>'
            + '<div style="flex:1; min-width:0"><b style="font-size:13.5px; display:block">' + b.name + '</b><small style="color:var(--muted-2); font-size:11.5px">' + svcName(b.serviceId) + '</small></div>'
            + pill(b.status) + '</div>';
        }).join('') : '<div class="empty">مفيش مواعيد النهاردة</div>')
      + '</div></div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>أحدث الحجوزات</h2><small>آخر الحجوزات اللي دخلت على النظام</small></div>'
      + '<button class="mini-btn" data-act="go" data-view="bookings">عرض الكل</button></div>' + tableRows(sorted().sort(function (a, b) { return (b.createdAt || '') < (a.createdAt || '') ? -1 : 1; }), 6) + '</div>';
    return html;
  }

  function bookings() {
    var list = sorted();
    if (state.filter !== 'all') list = list.filter(function (b) { return b.status === state.filter; });
    if (state.q) {
      var q = state.q.trim().toLowerCase();
      list = list.filter(function (b) { return b.name.toLowerCase().indexOf(q) > -1 || b.phone.indexOf(q) > -1 || b.code.toLowerCase().indexOf(q) > -1; });
    }
    var tabs = [['all', 'الكل'], ['new', 'جديد'], ['confirmed', 'مؤكد'], ['done', 'مكتمل'], ['cancelled', 'ملغي']];
    return '<div class="panel"><div class="panel__head">'
      + '<div class="filters">' + tabs.map(function (t) {
          return '<button class="filter-btn' + (state.filter === t[0] ? ' active' : '') + '" data-act="filter" data-f="' + t[0] + '">' + t[1] + '</button>';
        }).join('') + '</div>'
      + '<div class="search"><svg><use href="#i-search"/></svg><input id="bSearch" placeholder="ابحث بالاسم أو الموبايل أو الكود" value="' + (state.q || '') + '"></div>'
      + '</div>' + (list.length ? tableRows(list) : '<div class="empty">مفيش حجوزات مطابقة للفلتر ده</div>') + '</div>';
  }

  function patients() {
    var map = {};
    L.all().forEach(function (b) {
      var k = b.phone;
      if (!map[k]) map[k] = { name: b.name, phone: b.phone, visits: 0, last: b.date, service: b.serviceId, status: b.status, spent: 0 };
      map[k].visits++;
      if (b.date > map[k].last) { map[k].last = b.date; map[k].service = b.serviceId; map[k].status = b.status; }
      if (b.status === 'done') map[k].spent += feeOf(b.serviceId);
    });
    var rows = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return a.last < b.last ? 1 : -1; });
    var body = rows.map(function (p) {
      return '<tr><td><div class="who"><span class="av">' + ini(p.name) + '</span><div><b>' + p.name + '</b><small>' + p.phone + '</small></div></div></td>'
        + '<td>' + p.visits + '</td><td>' + svcName(p.service) + '</td>'
        + '<td style="white-space:nowrap">' + L.fmtDateShort(p.last) + '</td>'
        + '<td>' + money(p.spent) + ' ج</td><td>' + pill(p.status) + '</td></tr>';
    }).join('');
    return '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">'
      + kpi('users', rows.length, 'إجمالي المرضى')
      + kpi('refresh', rows.filter(function (p) { return p.visits > 1; }).length, 'مرضى متكررين')
      + kpi('wallet', money(rows.reduce(function (s, p) { return s + p.spent; }, 0)) + ' ج', 'إجمالي المحصل')
      + '</div>'
      + '<div class="panel"><div class="panel__head"><div><h2>ملف المرضى</h2><small>مرتبين حسب آخر زيارة</small></div></div>'
      + '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>المريض</th><th>عدد الزيارات</th><th>آخر خدمة</th><th>آخر زيارة</th><th>المحصّل</th><th>الحالة</th></tr></thead><tbody>' + body + '</tbody></table></div></div>';
  }

  function services() {
    var rows = L.SERVICES.map(function (s) {
      var docs = L.doctorsFor(s.id).map(function (d) { return d.name.replace('د. ', ''); }).join('، ') || '—';
      var count = L.all().filter(function (b) { return b.serviceId === s.id; }).length;
      return '<tr><td><div class="who"><span class="av" style="background:var(--mint); color:var(--teal)"><svg style="width:16px;height:16px"><use href="#i-' + s.icon + '"/></svg></span><div><b>' + s.name + '</b><small>' + count + ' حجز</small></div></div></td>'
        + '<td><b style="font-family:var(--ff-head)">' + feeOf(s.id) + '</b> <span style="font-size:12px; color:var(--muted-2)">ج</span></td>'
        + '<td>' + s.from.toLocaleString('en-US') + ' ج</td><td>' + s.dur + ' دقيقة</td>'
        + '<td style="color:var(--muted); font-size:13px">' + docs + '</td>'
        + '<td><span class="status-pill st-confirmed">مفعّل</span></td></tr>';
    }).join('');
    return '<div class="panel"><div class="panel__head"><div><h2>الخدمات والأسعار</h2><small>أسعار الكشف المعتمدة في العيادة</small></div></div>'
      + '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>الخدمة</th><th>سعر الكشف</th><th>يبدأ من</th><th>مدة الجلسة</th><th>الأطباء</th><th>الحالة</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }

  function reports() {
    var all = L.all();
    var done = all.filter(function (b) { return b.status === 'done'; }).length;
    var cancelled = all.filter(function (b) { return b.status === 'cancelled'; }).length;
    var attendance = done + cancelled ? Math.round(done / (done + cancelled) * 100) : 0;
    var revenue = all.filter(function (b) { return b.status === 'done'; }).reduce(function (s, b) { return s + feeOf(b.serviceId); }, 0);

    function bars(items, total) {
      var max = Math.max.apply(null, items.map(function (i) { return i.n; }).concat([1]));
      return items.map(function (i) {
        return '<div style="margin-bottom:14px"><div style="display:flex; justify-content:space-between; font-size:13.5px; margin-bottom:6px"><span>' + i.label + '</span><b>' + i.n + '</b></div>'
          + '<div style="height:9px; background:#EEF2F0; border-radius:99px; overflow:hidden"><div style="height:100%; width:' + Math.round(i.n / max * 100) + '%; background:linear-gradient(90deg,#1C7A6C,#0E5C52); border-radius:99px"></div></div></div>';
      }).join('');
    }
    var bySvc = L.SERVICES.map(function (s) { return { label: s.name, n: all.filter(function (b) { return b.serviceId === s.id; }).length }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
    var byDoc = L.DOCTORS.map(function (d) { return { label: d.name, n: all.filter(function (b) { return b.doctorId === d.id; }).length }; }).sort(function (a, b) { return b.n - a.n; });

    return '<div class="kpis" style="grid-template-columns:repeat(3,1fr)">'
      + kpi('cal', all.length, 'إجمالي الحجوزات')
      + kpi('check-c', attendance + '%', 'نسبة الحضور')
      + kpi('wallet', money(revenue) + ' ج', 'إيراد الكشوفات')
      + '</div>'
      + '<div class="grid2"><div class="panel"><div class="panel__head"><div><h2>أكثر الخدمات طلباً</h2><small>على مدار آخر 30 يوم</small></div></div><div class="panel__body">' + bars(bySvc) + '</div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>توزيع الحجوزات على الأطباء</h2><small>حسب عدد الحجوزات</small></div></div><div class="panel__body">' + bars(byDoc) + '</div></div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>ملخص الحالات</h2><small>توزيع كل الحجوزات على الحالات</small></div></div>'
      + '<div class="panel__body" style="display:grid; grid-template-columns:repeat(4,1fr); gap:14px">'
      + ['new', 'confirmed', 'done', 'cancelled'].map(function (k) {
          var n = all.filter(function (b) { return b.status === k; }).length;
          return '<div style="text-align:center; padding:14px; border:1px solid var(--line); border-radius:14px"><b style="font-family:var(--ff-head); font-size:24px; display:block">' + n + '</b>' + pill(k) + '</div>';
        }).join('')
      + '</div></div>';
  }

  function settings() {
    var st = L.load();
    var synced = st.syncedAt ? st.syncedAt.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '—';
    return '<div class="grid2"><div class="panel"><div class="panel__head"><div><h2>بيانات العيادة</h2><small>بتظهر في الموقع وصفحة الحجز</small></div></div>'
      + '<div class="panel__body"><div class="field"><label>اسم العيادة</label><input class="input" value="' + L.CLINIC.name + '" readonly></div>'
      + '<div class="field" style="margin-top:14px"><label>رقم الواتساب</label><input class="input" value="' + L.CLINIC.phoneDisplay + '" readonly></div>'
      + '<div class="field" style="margin-top:14px"><label>العنوان</label><input class="input" value="' + L.CLINIC.address + '" readonly></div></div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>النظام وقاعدة البيانات</h2><small>الحجوزات محفوظة على السيرفر ومتزامنة مع كل الأجهزة</small></div></div>'
      + '<div class="panel__body" style="font-size:14px; color:var(--muted); line-height:2.2">'
      + '<div style="display:flex; justify-content:space-between"><span>حالة الاتصال</span><b style="color:var(--teal)">متصل ✓</b></div>'
      + '<div style="display:flex; justify-content:space-between"><span>حجوزات محفوظة</span><b>' + L.all().length + '</b></div>'
      + '<div style="display:flex; justify-content:space-between"><span>آخر مزامنة</span><b>' + synced + '</b></div>'
      + '<button class="btn btn--ghost btn--sm" style="margin-top:14px" data-act="refresh">تحديث البيانات الآن</button></div></div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>مواعيد العمل</h2><small>ثابتة في النموذج التجريبي</small></div></div>'
      + '<div class="panel__body" style="font-size:14px; color:var(--muted); line-height:2.1">السبت – الخميس: 10:00 ص – 9:00 م<br>الجمعة: 2:00 م – 9:00 م<br><span style="color:var(--muted-2); font-size:12.5px">مدة الجلسة 30 دقيقة، وآخر ميعاد قبل الإغلاق بنص ساعة.</span></div></div>';
  }

  var VIEWS = { overview: overview, bookings: bookings, patients: patients, services: services, reports: reports, settings: settings };
  var TITLES = {
    overview: ['نظرة عامة', 'ملخص أداء العيادة النهاردة'],
    bookings: ['الحجوزات', 'كل الحجوزات — أكّد أو ألغِ أو رد على المرضى'],
    patients: ['المرضى', 'ملفات المرضى وعدد الزيارات'],
    services: ['الخدمات والأسعار', 'عدّل أسعار الكشف والخدمات'],
    reports: ['التقارير', 'أداء العيادة والإيرادات'],
    settings: ['الإعدادات', 'بيانات العيادة والتذكيرات']
  };

  function render() {
    $('#view').innerHTML = VIEWS[state.view]();
    var t = TITLES[state.view];
    $('#pageTitle').textContent = t[0];
    $('#pageSub').textContent = t[1];
    $$('.side a.nav-item[data-view]').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-view') === state.view); });
    var nc = L.all().filter(function (b) { return b.status === 'new'; }).length;
    $('#newCount').textContent = nc;
    $('#newCount').style.display = nc ? '' : 'none';
    var bs = $('#bSearch');
    if (bs) bs.addEventListener('input', function () { state.q = bs.value; var v = state.view; $('#view').innerHTML = VIEWS[v](); var n = $('#bSearch'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); });
    window.scrollTo({ top: 0 });
  }

  /* ---------------- drawer ---------------- */
  function openDrawer(id) {
    var b = L.byId(id);
    if (!b) return;
    $('#dwTitle').textContent = b.name;
    $('#dwSub').textContent = 'كود الحجز ' + b.code + ' · ' + L.fmtDate(b.date);
    $('#dwBody').innerHTML =
      '<div style="display:flex; gap:10px; flex-wrap:wrap">' + pill(b.status) + '<span class="chip">' + svcName(b.serviceId) + '</span><span class="chip">' + docName(b.doctorId) + '</span></div>'
      + '<div class="summary" style="margin:0">'
      + '<div class="summary__row"><span>الموعد</span><b>' + L.fmtDate(b.date) + ' — ' + L.fmtTime(b.time) + '</b></div>'
      + '<div class="summary__row"><span>الموبايل</span><b>' + b.phone + '</b></div>'
      + '<div class="summary__row"><span>السن</span><b>' + (b.age || '—') + '</b></div>'
      + '<div class="summary__row"><span>سعر الكشف</span><b>' + feeOf(b.serviceId) + ' جنيه</b></div>'
      + '</div>'
      + '<div class="field"><label>ملاحظات المريض</label><div class="note" style="background:#FAFCFB; border-color:var(--line); color:var(--muted)">' + (b.notes || 'لا يوجد') + '</div></div>'
      + '<div class="field"><label>رسالة للعيادة (بتظهر للمريض في متابعة الحجز)</label><textarea class="textarea" id="dwReply" placeholder="مثال: تم تأكيد الموعد، برجاء الحضور قبل الميعاد 10 دقايق">' + (b.reply || '') + '</textarea></div>'
      + '<div class="field"><label>تغيير الموعد</label><div class="row2"><input class="input" type="date" id="dwDate" value="' + b.date + '"><input class="input" type="time" id="dwTime" value="' + b.time + '"></div></div>';
    var foot = '<button class="btn btn--block" data-act="saveReply" data-id="' + b.id + '">حفظ الرد والموعد</button>';
    if (b.status === 'new') foot += '<button class="btn btn--gold" data-act="confirm" data-id="' + b.id + '">تأكيد</button>';
    if (b.status !== 'cancelled' && b.status !== 'done') foot += '<button class="btn btn--ghost" data-act="cancel" data-id="' + b.id + '" style="color:var(--danger)">إلغاء</button>';
    $('#dwFoot').innerHTML = foot;
    $('#drawer').classList.add('open');
  }
  function closeDrawer() { $('#drawer').classList.remove('open'); }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id');
    if (act === 'open') { openDrawer(id); return; }
    if (act === 'confirm') {
      var cur = L.byId(id);
      mutate(id, { status: 'confirmed', reply: (cur && cur.reply) || 'تم تأكيد الموعد، برجاء الحضور قبل الميعاد 10 دقايق.' }, 'تم تأكيد الحجز', function () { openDrawer(id); });
      return;
    }
    if (act === 'done') { mutate(id, { status: 'done' }, 'تم تسجيل حضور المريض'); return; }
    if (act === 'cancel') { if (!window.confirm('متأكد من إلغاء الحجز؟')) return; mutate(id, { status: 'cancelled' }, 'تم إلغاء الحجز', closeDrawer); return; }
    if (act === 'refresh') { refresh().then(function () { window.UI.toast('تم تحديث البيانات'); }); return; }
    if (act === 'filter') { state.filter = el.getAttribute('data-f'); render(); return; }
    if (act === 'go') { state.view = el.getAttribute('data-view'); render(); return; }
    if (act === 'saveReply') {
      mutate(id, { reply: $('#dwReply').value.trim(), date: $('#dwDate').value, time: $('#dwTime').value }, 'تم حفظ التغييرات', closeDrawer);
      return;
    }

  });

  /* fees are fixed clinic prices; no inline editing */

  $('#drawer').addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeDrawer(); });
  $$('.side a.nav-item[data-view]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); state.view = a.getAttribute('data-view'); state.filter = 'all'; state.q = ''; $('#side').classList.remove('open'); render(); });
  });
  $('#menuBtn').addEventListener('click', function () { $('#side').classList.toggle('open'); });
  $('#bellBtn').addEventListener('click', function () { state.view = 'bookings'; state.filter = 'new'; render(); });
  $('#globalSearch').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { state.view = 'bookings'; state.q = this.value; render(); }
  });
  $('#logoutBtn').addEventListener('click', function () {
    sessionStorage.removeItem(SESSION); location.reload();
  });

  /* ---------------- auth + sync ---------------- */
  function mutate(id, patch, okMsg, after) {
    return Api.updateBooking(id, patch).then(function (nb) {
      if (nb) L.upsert(nb);
      if (okMsg) window.UI.toast(okMsg);
      render();
      if (after) after();
    }).catch(function (err) {
      if (err && (err.status === 401 || err.status === 403)) {
        Api.logout();
        window.UI.toast('انتهت الجلسة، سجّل الدخول تاني', 'err');
        setTimeout(function () { location.reload(); }, 900);
        return;
      }
      window.UI.toast(err && err.message ? err.message : 'تعذر حفظ التغيير، جرّب تاني', 'err');
    });
  }

  var syncing = false, timer = null;
  function refresh(silent) {
    if (syncing) return Promise.resolve();
    syncing = true;
    return Api.listBookings().then(function (list) {
      syncing = false;
      L.setBookings(list);
      if ($('#app').style.display !== 'none') render();
    }).catch(function (err) {
      syncing = false;
      if (err && (err.status === 401 || err.status === 403)) {
        Api.logout();
        if (!silent) window.UI.toast('انتهت الجلسة، سجّل الدخول تاني', 'err');
        setTimeout(function () { location.reload(); }, 900);
        return;
      }
      if (!silent) window.UI.toast('تعذر تحديث البيانات من السيرفر', 'err');
    });
  }

  function enter() {
    $('#loginScreen').style.display = 'none';
    $('#app').style.display = 'grid';
    render();
    if (!timer) timer = setInterval(function () { refresh(true); }, 20000);
  }

  $('#loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var em = $('#lEmail').value.trim(), pw = $('#lPass').value;
    var btn = $('#loginForm').querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'جاري الدخول...'; }
    Api.login(em, pw).then(function () {
      return refresh();
    }).then(function () {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'دخول'; }
      enter();
    }).catch(function (err) {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'دخول'; }
      window.UI.toast(err && err.message ? err.message : 'بيانات الدخول غير صحيحة', 'err');
    });
  });

  $('#demoLogin').addEventListener('click', function () {
    $('#lEmail').value = CREDS.email;
    $('#lPass').value = CREDS.pass;
    $('#loginForm').dispatchEvent(new Event('submit', { cancelable: true }));
  });

  if (Api.isStaff()) {
    refresh(true).then(function () { enter(); });
  }
})();
