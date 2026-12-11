/* Lumina Dental — clinic dashboard */
(function () {
  'use strict';
  var L = window.Lumina, Api = window.Api;
  if (!L || !Api) return;
  if (typeof Api.config !== 'function' && window.UI) {
    window.UI.toast('حدّث الصفحة (Ctrl+F5) — النسخة المحفوظة قديمة', 'err');
  }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SESSION = 'lumina.session';
  var ST = { new: ['جديد', 'st-new'], confirmed: ['مؤكد', 'st-confirmed'], done: ['مكتمل', 'st-done'], cancelled: ['ملغي', 'st-cancelled'] };
  var state = { view: 'overview', filter: 'all', q: '', range: 'all', rep: null };

  function pill(s) { var t = ST[s] || ST.new; return '<span class="status-pill ' + t[1] + '">' + t[0] + '</span>'; }
  function ini(n) { return (n || '?').trim().charAt(0); }
  function money(n) { return n.toLocaleString('en-US'); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  var ICONS = ['tooth', 'braces', 'implant', 'sparkle', 'shield', 'smile', 'scalpel', 'award'];
  function svcName(id) { var s = L.serviceById(id); return s ? s.name : '—'; }
  function docName(id) { var d = L.doctorById(id); return d ? d.name : '—'; }
  function feeOf(id) { var s = L.serviceById(id); return s ? s.fee : 0; }
  function paidOf(b) { return (b.price === null || b.price === undefined) ? feeOf(b.serviceId) : +b.price; }
  function sorted() {
    return L.all().slice().sort(function (a, b) {
      if (a.date === b.date) return a.time < b.time ? -1 : 1;
      return a.date < b.date ? 1 : -1;
    });
  }
  function todayISO() { return L.iso(new Date()); }
  function addDaysISO(n) { var d = new Date(); d.setDate(d.getDate() + n); return L.iso(d); }
  state.rep = { from: addDaysISO(-29), to: todayISO(), chip: '30' };
  function waNum(p) {
    var d = String(p || '').replace(/[^0-9]/g, '');
    if (d.indexOf('0') === 0) d = '2' + d;
    return d;
  }
  function reminderText(b) {
    var nl = String.fromCharCode(10);
    return ['أهلاً ' + b.name + '، تذكير بموعد حضرتك في ' + L.CLINIC.name + ':',
      'الخدمة: ' + svcName(b.serviceId),
      'الطبيب: ' + docName(b.doctorId),
      'الموعد: ' + L.fmtDate(b.date) + ' — ' + L.fmtTime(b.time),
      'كود الحجز: ' + b.code,
      'برجاء الحضور قبل الميعاد 10 دقايق. لو حابب تغيّر الميعاد رد على الرسالة دي وهنظبطه.'].join(nl);
  }
  function confirmText(b) {
    var nl = String.fromCharCode(10);
    return ['أهلاً ' + b.name + '،',
      'حجزك في ' + L.CLINIC.name + ' اتأكد.',
      'الخدمة: ' + svcName(b.serviceId),
      'الطبيب: ' + docName(b.doctorId),
      'الموعد: ' + L.fmtDate(b.date) + ' — ' + L.fmtTime(b.time),
      'كود الحجز: ' + b.code,
      'برجاء الحضور قبل الميعاد 10 دقايق. لو حابب تغيّر الميعاد كلمنا على ' + L.CLINIC.phoneDisplay + '.'].join(nl);
  }
  function waConfirmHref(b) {
    return 'https://wa.me/' + waNum(b.phone) + '?text=' + encodeURIComponent(confirmText(b));
  }
  function waReminderHref(b) {
    return 'https://wa.me/' + waNum(b.phone) + '?text=' + encodeURIComponent(reminderText(b));
  }
  function agendaBlock(from, to) {
    var days = [], d = L.parseISO(from), end = L.parseISO(to);
    while (d <= end) { days.push(L.iso(d)); d.setDate(d.getDate() + 1); }
    var html = '<div class="agenda">';
    days.forEach(function (day) {
      var rows = L.all().filter(function (b) { return b.date === day; }).sort(function (a, b) { return a.time < b.time ? -1 : 1; });
      html += '<div class="agenda__day"><div class="agenda__head"><b>' + L.fmtDate(day) + '</b><span>'
        + (rows.length ? rows.length + ' مواعيد' : 'مفيش مواعيد') + '</span></div>';
      if (rows.length) {
        html += rows.map(function (b) {
          return '<div class="agenda__row" data-act="open" data-id="' + b.id + '">'
            + '<span class="agenda__time">' + L.fmtTime(b.time) + '</span>'
            + '<span class="agenda__who"><b>' + esc(b.name) + '</b><small>' + svcName(b.serviceId) + ' · ' + docName(b.doctorId) + '</small></span>'
            + pill(b.status) + '</div>';
        }).join('');
      }
      html += '</div>';
    });
    return html + '</div>';
  }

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
    var range = state.range || 'all', from = null, to = null;
    if (range === 'today') { from = todayISO(); to = from; }
    else if (range === 'tomorrow') { from = addDaysISO(1); to = from; }
    else if (range === 'week') { from = todayISO(); to = addDaysISO(6); }
    if (from) list = list.filter(function (b) { return b.date >= from && b.date <= to; });
    if (state.filter !== 'all') list = list.filter(function (b) { return b.status === state.filter; });
    if (state.q) {
      var q = state.q.trim().toLowerCase();
      list = list.filter(function (b) { return b.name.toLowerCase().indexOf(q) > -1 || b.phone.indexOf(q) > -1 || b.code.toLowerCase().indexOf(q) > -1; });
    }
    var ranges = [['today', 'النهاردة'], ['tomorrow', 'بكرة'], ['week', 'هذا الأسبوع'], ['all', 'كل المواعيد']];
    var tabs = [['all', 'كل الحالات'], ['new', 'جديد'], ['confirmed', 'مؤكد'], ['done', 'مكتمل'], ['cancelled', 'ملغي']];
    return '<div class="panel"><div class="panel__head" style="flex-wrap:wrap; gap:10px">'
      + '<div class="filters">' + ranges.map(function (t) {
          return '<button class="filter-btn' + (range === t[0] ? ' active' : '') + '" data-act="range" data-r="' + t[0] + '">' + t[1] + '</button>';
        }).join('') + '<span class="filters__sep"></span>' + tabs.map(function (t) {
          return '<button class="filter-btn' + (state.filter === t[0] ? ' active' : '') + '" data-act="filter" data-f="' + t[0] + '">' + t[1] + '</button>';
        }).join('') + '</div>'
      + '<div class="search"><svg><use href="#i-search"/></svg><input id="bSearch" placeholder="ابحث بالاسم أو الموبايل أو الكود" value="' + (state.q || '') + '"></div>'
      + '</div>'
      + (from ? agendaBlock(from, to) : '')
      + (list.length ? tableRows(list) : '<div class="empty">مفيش حجوزات مطابقة للفلتر ده</div>') + '</div>';
  }

  function patients() {
    var map = {};
    L.all().forEach(function (b) {
      var k = b.phone;
      if (!map[k]) map[k] = { name: b.name, phone: b.phone, visits: 0, last: b.date, service: b.serviceId, status: b.status, spent: 0 };
      map[k].visits++;
      if (b.date > map[k].last) { map[k].last = b.date; map[k].service = b.serviceId; map[k].status = b.status; }
      if (b.status === 'done') map[k].spent += paidOf(b);
    });
    var rows = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return a.last < b.last ? 1 : -1; });
    var body = rows.map(function (p) {
      return '<tr class="row-click" data-act="openPatient" data-phone="' + esc(p.phone) + '"><td><div class="who"><span class="av">' + ini(p.name) + '</span><div><b>' + p.name + '</b><small>' + p.phone + '</small></div></div></td>'
        + '<td>' + p.visits + '</td><td>' + svcName(p.service) + '</td>'
        + '<td style="white-space:nowrap">' + L.fmtDateShort(p.last) + '</td>'
        + '<td>' + money(p.spent) + ' ج</td><td>' + pill(p.status) + '</td></tr>';
    }).join('');
    return '<div class="kpis kpis--3">'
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
      return '<tr data-svc="' + s.id + '">'
        + '<td><input class="input svc-name" style="padding:7px 10px; font-size:13.5px; min-width:150px" value="' + esc(s.name) + '">'
        + '<small style="color:var(--muted-2); display:block; margin-top:4px">' + count + ' حجز</small></td>'
        + '<td><input class="input svc-fee" type="number" style="padding:7px 10px; max-width:92px; font-size:13.5px" value="' + s.fee + '"></td>'
        + '<td><input class="input svc-from" type="number" style="padding:7px 10px; max-width:104px; font-size:13.5px" value="' + s.from + '"></td>'
        + '<td><input class="input svc-dur" type="number" style="padding:7px 10px; max-width:80px; font-size:13.5px" value="' + s.dur + '"></td>'
        + '<td style="color:var(--muted); font-size:13px">' + docs + '</td>'
        + '<td><div class="tbl__actions"><button class="mini-btn ok" data-act="svcSave" data-id="' + s.id + '">حفظ</button>'
        + '<button class="mini-btn bad" data-act="svcDel" data-id="' + s.id + '">حذف</button></div></td></tr>';
    }).join('');
    var iconOpts = ICONS.map(function (i) { return '<option value="' + i + '">' + i + '</option>'; }).join('');
    return '<div class="panel"><div class="panel__head"><div><h2>الخدمات والأسعار</h2><small>عدّل الاسم أو السعر أو المدة واضغط حفظ، والتغيير بيظهر على الموقع فورًا</small></div></div>'
      + (rows ? '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>الخدمة</th><th>سعر الكشف</th><th>يبدأ من</th><th>المدة (دقيقة)</th><th>الأطباء</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<div class="empty">مفيش خدمات مضافة</div>')
      + '</div>'
      + '<div class="panel"><div class="panel__head"><div><h2>إضافة خدمة أو نوع كشف جديد</h2><small>بيظهر فورًا في صفحة الخدمات وفي خطوات الحجز</small></div></div>'
      + '<div class="panel__body"><div class="row2">'
      + '<div class="field"><label>اسم الخدمة</label><input class="input" id="newSvcName" placeholder="مثال: حشو تجميلي"></div>'
      + '<div class="field"><label>وصف قصير</label><input class="input" id="newSvcDesc" placeholder="سطر واحد يظهر في كارت الخدمة"></div>'
      + '</div><div class="row2" style="margin-top:14px">'
      + '<div class="field"><label>سعر الكشف (جنيه)</label><input class="input" id="newSvcFee" type="number" value="150"></div>'
      + '<div class="field"><label>يبدأ من (جنيه)</label><input class="input" id="newSvcFrom" type="number" value="1000"></div>'
      + '</div><div class="row2" style="margin-top:14px">'
      + '<div class="field"><label>مدة الجلسة (دقيقة)</label><input class="input" id="newSvcDur" type="number" value="30"></div>'
      + '<div class="field"><label>الأيقونة</label><select class="input" id="newSvcIcon">' + iconOpts + '</select></div>'
      + '</div><button class="btn" style="margin-top:18px" data-act="svcAdd">إضافة الخدمة</button></div></div>';
  }

  function daysBoxes(sel, idPrefix) {
    return L.DAYS.map(function (d, i) {
      var on = sel.indexOf(i) > -1;
      return '<label style="display:inline-flex;align-items:center;gap:4px;margin:0 8px 6px 0;font-size:13px">'
        + '<input type="checkbox" class="' + idPrefix + '" value="' + i + '"' + (on ? ' checked' : '') + '> ' + d + '</label>';
    }).join('');
  }

  function svcBoxes(sel, cls) {
    return L.SERVICES.map(function (x) {
      var on = sel.indexOf(x.id) > -1;
      return '<label style="display:inline-flex;align-items:center;gap:4px;margin:0 10px 6px 0;font-size:13px">'
        + '<input type="checkbox" class="' + cls + '" value="' + x.id + '"' + (on ? ' checked' : '') + '> ' + x.name + '</label>';
    }).join('');
  }

  function docHoursSummary(d) {
    var out = [];
    L.DAYS.forEach(function (nm, i) {
      if (d.days.indexOf(i) === -1) return;
      var h = L.doctorHours(d, i);
      out.push(nm + ' ' + (h ? L.fmtMin(h[0]) + '–' + L.fmtMin(h[1]) : 'مقفول'));
    });
    return out.length ? out.join(' · ') : 'مفيش أيام عمل محددة';
  }

  function doctorsView() {
    var rows = L.DOCTORS.map(function (d) {
      var count = L.all().filter(function (b) { return b.doctorId === d.id; }).length;
      return '<tr data-doc="' + d.id + '">'
        + '<td><input class="input doc-name" style="padding:7px 10px;font-size:13.5px;min-width:150px" value="' + esc(d.name) + '">'
        + '<small style="color:var(--muted-2);display:block;margin-top:4px">' + count + ' حجز</small></td>'
        + '<td><input class="input doc-role" style="padding:7px 10px;font-size:13px;min-width:130px" value="' + esc(d.role) + '"></td>'
        + '<td>' + daysBoxes(d.days, 'doc-day') + '</td>'
        + '<td>' + svcBoxes(d.services, 'doc-svc') + '</td>'
        + '<td><div class="doc-hours">' + docHoursSummary(d) + '</div><button class="mini-btn" data-act="docHours" data-id="' + d.id + '">تعديل المواعيد</button></td>'
        + '<td><div class="tbl__actions"><button class="mini-btn ok" data-act="docSave" data-id="' + d.id + '">حفظ</button>'
        + '<button class="mini-btn bad" data-act="docDel" data-id="' + d.id + '">حذف</button></div></td></tr>';
    }).join('');
    return '<div class="panel"><div class="panel__head"><div><h2>الأطباء</h2><small>عدّل اسم الدكتور أو أيامه أو مواعيده أو الخدمات اللي بيعملها، والتغيير بيظهر على الموقع وفي خطوات الحجز</small></div></div>'
      + '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>الطبيب</th><th>التخصص</th><th>أيام العمل</th><th>الخدمات</th><th>مواعيده</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>إضافة دكتور جديد</h2><small>بيظهر فورًا في صفحة الأطباء وفي اختيار الدكتور وقت الحجز</small></div></div>'
      + '<div class="panel__body"><div class="row2">'
      + '<div class="field"><label>الاسم</label><input class="input" id="newDocName" placeholder="د. اسم الدكتور"></div>'
      + '<div class="field"><label>التخصص</label><input class="input" id="newDocRole" placeholder="مثال: أخصائي علاج جذور"></div>'
      + '</div><div class="field" style="margin-top:14px"><label>نبذة قصيرة</label><input class="input" id="newDocBio" placeholder="سطرين عن خبرته"></div>'
      + '<div class="field" style="margin-top:14px"><label>أيام العمل</label><div>' + daysBoxes([], 'newdoc-day') + '</div></div>'
      + '<div class="field" style="margin-top:10px"><label>الخدمات اللي بيعملها</label><div>' + svcBoxes([], 'newdoc-svc') + '</div></div>'
      + '<button class="btn" style="margin-top:16px" data-act="docAdd">إضافة الدكتور</button></div></div>';
  }

  function payLabel(m) {
    var map = { cash: 'كاش', card: 'فيزا / ماستر', instapay: 'إنستاباي', transfer: 'تحويل بنكي' };
    return map[m] || 'غير مسجل';
  }
  var PAYS = [['', 'لسه متسجلش'], ['cash', 'كاش'], ['card', 'فيزا / ماستر'], ['instapay', 'إنستاباي'], ['transfer', 'تحويل بنكي']];
  function payOptions(cur) {
    var c = cur || '';
    return PAYS.map(function (m) {
      return '<option value="' + m[0] + '"' + (c === m[0] ? ' selected' : '') + '>' + m[1] + '</option>';
    }).join('');
  }
  function inRange(list, from, to) {
    return list.filter(function (b) { return (!from || b.date >= from) && (!to || b.date <= to); });
  }
  function csvText(list) {
    var lines = [['كود الحجز', 'اسم المريض', 'الموبايل', 'الخدمة', 'الطبيب', 'التاريخ', 'الوقت', 'الحالة', 'المبلغ المحصل', 'طريقة الدفع']];
    list.forEach(function (b) {
      lines.push([b.code, b.name, b.phone, svcName(b.serviceId), docName(b.doctorId), b.date, b.time,
        (ST[b.status] || ST.new)[0], (b.status === 'done' ? paidOf(b) : ''), payLabel(b.paymentMethod)]);
    });
    return '\ufeff' + lines.map(function (r) {
      return r.map(function (c) {
        return '"' + String(c === null || c === undefined ? '' : c).replace(/"/g, '""') + '"';
      }).join(',');
    }).join('\r\n');
  }
  function downloadCsv(list, from, to) {
    var blob = new Blob([csvText(list)], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'lumina-report-' + (from || 'all') + '_' + (to || 'all') + '.csv';
    document.body.appendChild(a);
    a.click();
    window.setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  function reports() {
    var rep = state.rep || {};
    var from = rep.from || '', to = rep.to || '';
    var all = inRange(L.all(), from, to);
    var done = all.filter(function (b) { return b.status === 'done'; });
    var cancelled = all.filter(function (b) { return b.status === 'cancelled'; });
    var revenue = done.reduce(function (s2, b) { return s2 + paidOf(b); }, 0);
    var avg = done.length ? Math.round(revenue / done.length) : 0;
    var seen = done.length + cancelled.length;
    var attendance = seen ? Math.round(done.length / seen * 100) : 0;
    var active = all.filter(function (b) { return b.status !== 'cancelled'; }).length;

    function bars(items) {
      var max = Math.max.apply(null, items.map(function (i) { return i.n; }).concat([1]));
      return items.map(function (i) {
        return '<div style="margin-bottom:14px"><div style="display:flex; justify-content:space-between; font-size:13.5px; margin-bottom:6px"><span>' + i.label + '</span><b>' + i.n + '</b></div>'
          + '<div style="height:9px; background:#EEF2F0; border-radius:99px; overflow:hidden"><div style="height:100%; width:' + Math.round(i.n / max * 100) + '%; background:linear-gradient(90deg,#1C7A6C,#0E5C52); border-radius:99px"></div></div></div>';
      }).join('');
    }
    var bySvc = L.SERVICES.map(function (x) { return { label: x.name, n: all.filter(function (b) { return b.serviceId === x.id; }).length }; })
      .sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
    var byDoc = L.DOCTORS.map(function (d) { return { label: d.name, n: all.filter(function (b) { return b.doctorId === d.id; }).length }; })
      .sort(function (a, b) { return b.n - a.n; });
    var payRows = PAYS.filter(function (m) { return m[0]; }).map(function (m) {
      var rows = done.filter(function (b) { return (b.paymentMethod || '') === m[0]; });
      return { label: m[1], n: rows.length, sum: rows.reduce(function (s2, b) { return s2 + paidOf(b); }, 0) };
    });
    var noPay = done.filter(function (b) { return !b.paymentMethod; }).length;
    var payTotal = payRows.reduce(function (s2, r) { return s2 + r.sum; }, 0) || 1;
    var chips = [['7', 'آخر 7 أيام'], ['30', 'آخر 30 يوم'], ['month', 'الشهر ده'], ['all', 'كل الفترة']];
    var cur = rep.chip || '30';

    return '<div class="panel"><div class="panel__head" style="flex-wrap:wrap; gap:12px">'
      + '<div><h2>تقرير الفترة</h2><small>اختار الفترة اللي عايز تحللها، والأرقام بتتحسب على طول من بيانات الحجوزات</small></div>'
      + '<div class="rep-filters">'
      + '<div class="field"><label>من</label><input class="input" type="date" id="repFrom" value="' + from + '"></div>'
      + '<div class="field"><label>إلى</label><input class="input" type="date" id="repTo" value="' + to + '"></div>'
      + '<button class="btn btn--sm" data-act="repCsv"><svg><use href="#i-list"/></svg> تصدير CSV</button>'
      + '</div></div>'
      + '<div class="panel__body" style="display:flex; gap:8px; flex-wrap:wrap; padding-top:0">'
      + chips.map(function (c) { return '<button class="filter-btn' + (cur === c[0] ? ' active' : '') + '" data-act="repChip" data-r="' + c[0] + '">' + c[1] + '</button>'; }).join('')
      + '</div></div>'
      + '<div class="kpis">'
      + kpi('cal', all.length, 'حجوزات الفترة')
      + kpi('check-c', done.length, 'زيارات مكتملة')
      + kpi('wallet', money(revenue) + ' ج', 'إيراد محصل')
      + kpi('chart', money(avg) + ' ج', 'متوسط الكشف')
      + '</div>'
      + '<div class="grid2">'
      + '<div class="panel"><div class="panel__head"><div><h2>أكثر الخدمات طلباً</h2><small>عدد الحجوزات في الفترة</small></div></div><div class="panel__body">' + (bySvc.length ? bars(bySvc) : '<div class="empty">مفيش بيانات في الفترة دي</div>') + '</div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>توزيع الحجوزات على الأطباء</h2><small>عدد الحجوزات في الفترة</small></div></div><div class="panel__body">' + (byDoc.length ? bars(byDoc) : '<div class="empty">مفيش بيانات في الفترة دي</div>') + '</div></div>'
      + '</div>'
      + '<div class="grid2">'
      + '<div class="panel"><div class="panel__head"><div><h2>طرق الدفع</h2><small>على الزيارات المكتملة في الفترة</small></div></div><div class="panel__body">'
      + (payRows.some(function (r) { return r.n; }) ? payRows.map(function (r) {
          return '<div style="margin-bottom:16px"><div style="display:flex; justify-content:space-between; font-size:13.5px"><span>' + r.label + '</span><b>' + money(r.sum) + ' ج <span style="color:var(--muted-2); font-weight:400">(' + r.n + ' زيارة)</span></b></div>'
            + '<div class="pay-bar"><i style="width:' + Math.round(r.sum / payTotal * 100) + '%"></i></div></div>';
        }).join('') + (noPay ? '<div style="font-size:12.5px; color:var(--muted-2)">' + noPay + ' زيارة من غير طريقة دفع مسجلة</div>' : '')
          : '<div class="empty">مفيش مدفوعات مسجلة في الفترة دي</div>')
      + '</div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>ملخص الفترة</h2><small>أرقام سريعة تصلح للمراجعة الشهرية</small></div></div>'
      + '<div class="panel__body" style="font-size:14px; line-height:2.4">'
      + '<div style="display:flex; justify-content:space-between"><span>حجوزات فعلية (بدون الملغي)</span><b>' + active + '</b></div>'
      + '<div style="display:flex; justify-content:space-between"><span>ملغية</span><b>' + cancelled.length + '</b></div>'
      + '<div style="display:flex; justify-content:space-between"><span>نسبة الحضور</span><b>' + attendance + '%</b></div>'
      + '<div style="display:flex; justify-content:space-between"><span>إجمالي المحصل</span><b>' + money(revenue) + ' ج</b></div>'
      + '<div style="display:flex; justify-content:space-between"><span>عدد المرضى في الفترة</span><b>' + Object.keys(all.reduce(function (m, b) { m[b.phone] = 1; return m; }, {})).length + '</b></div>'
      + '<div style="font-size:12.5px; color:var(--muted-2); margin-top:10px; line-height:1.9">ملف CSV بينزل بنفس بيانات الفترة المختارة ويفتح في Excel بالعربي.</div>'
      + '</div></div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>تفصيل الحجوزات في الفترة</h2><small>' + all.length + ' حجز</small></div></div>'
      + (all.length ? tableRows(all) : '<div class="empty">مفيش حجوزات في الفترة دي</div>') + '</div>';
  }

  function field(label, id, value, type) {
    return '<div class="field" style="margin-top:14px"><label>' + label + '</label>'
      + '<input class="input" id="' + id + '" type="' + (type || 'text') + '" value="' + esc(value) + '"></div>';
  }

  function hoursPanel() {
    var keys = [6, 0, 1, 2, 3, 4, 5];
    var rows = keys.map(function (d) {
      var h = L.CLINIC.hours[d];
      var open = !!h;
      var from = h ? ('0' + Math.floor(h[0] / 60)).slice(-2) + ':' + ('0' + (h[0] % 60)).slice(-2) : '10:00';
      var to = h ? ('0' + Math.floor(h[1] / 60)).slice(-2) + ':' + ('0' + (h[1] % 60)).slice(-2) : '21:00';
      return '<div class="hour-row" data-day="' + d + '" style="display:flex; align-items:center; gap:10px; padding:9px 0; border-bottom:1px solid var(--line)">'
        + '<label style="display:flex; align-items:center; gap:7px; min-width:96px; font-size:14px"><input type="checkbox" class="hour-on"' + (open ? ' checked' : '') + '> ' + L.DAYS[d] + '</label>'
        + '<input class="input hour-from" type="time" value="' + from + '" style="max-width:120px"' + (open ? '' : ' disabled') + '>'
        + '<span style="color:var(--muted-2)">—</span>'
        + '<input class="input hour-to" type="time" value="' + to + '" style="max-width:120px"' + (open ? '' : ' disabled') + '>'
        + '</div>';
    }).join('');
    return '<div class="panel"><div class="panel__head"><div><h2>مواعيد العمل</h2><small>شيل العلامة من اليوم لو العيادة مقفولة، والمواعيد المتاحة في صفحة الحجز بتتغير أوتوماتيك</small></div></div>'
      + '<div class="panel__body">' + rows
      + '<button class="btn" style="margin-top:16px" data-act="hoursSave">حفظ مواعيد العمل</button></div></div>';
  }

  function closedPanel() {
    var list = (L.CLINIC.closedDates || []).slice().sort();
    return '<div class="panel"><div class="panel__head"><div><h2>أيام الإجازة والعيادة المقفولة</h2><small>أي يوم تضيفه هنا مايتحجزش أونلاين، وبيظهر في صفحة الحجز إن العيادة مقفولة</small></div></div>'
      + '<div class="panel__body">'
      + '<div class="row2"><div class="field"><label>تاريخ الإجازة</label><input class="input" type="date" id="closedDate"></div>'
      + '<div class="field" style="display:flex; align-items:flex-end"><button class="btn btn--ghost" data-act="closedAdd">إضافة اليوم</button></div></div>'
      + (list.length
          ? '<div class="chips" style="margin-top:16px">' + list.map(function (d) {
              return '<span class="chip chip--x">' + L.fmtDate(d) + '<button data-act="closedDel" data-date="' + d + '" title="حذف">&times;</button></span>';
            }).join('') + '</div>'
          : '<div class="empty" style="margin-top:14px">مفيش أيام إجازة مسجلة، العيادة شغالة بمواعيدها العادية</div>')
      + '</div></div>';
  }

  function settings() {
    var st = L.load(), c = L.CLINIC;
    var synced = st.syncedAt ? st.syncedAt.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '—';
    return '<div class="grid2"><div class="panel"><div class="panel__head"><div><h2>بيانات العيادة</h2><small>أي تغيير هنا بيظهر على الموقع كله بعد الحفظ</small></div></div>'
      + '<div class="panel__body">'
      + field('اسم العيادة (بالعربي)', 'setName', c.name)
      + field('الاسم بالإنجليزي', 'setNameEn', c.nameEn || 'Lumina Dental')
      + field('الجملة التعريفية', 'setTagline', c.tagline)
      + field('رقم الموبايل المعروض', 'setPhone', c.phoneDisplay)
      + field('رقم الواتساب (بكود الدولة)', 'setWa', c.whatsapp)
      + field('العنوان', 'setAddress', c.address)
      + '<div class="field" style="margin-top:14px"><label>لوجو العيادة (صورة PNG أو JPG)</label>'
      + '<input class="input" id="setLogo" type="file" accept="image/*">'
      + (c.logoUrl ? '<div style="margin-top:10px; display:flex; align-items:center; gap:10px"><img src="' + c.logoUrl + '" alt="logo" style="width:54px;height:54px;object-fit:contain;border-radius:12px;background:#fff;border:1px solid var(--line)"><span style="font-size:12.5px;color:var(--muted-2)">اللوجو الحالي</span></div>' : '<div style="margin-top:8px;font-size:12.5px;color:var(--muted-2)">مفيش لوجو مرفوع، بيظهر شكل الأسنان الافتراضي</div>')
      + '</div>'
      + '<button class="btn" style="margin-top:18px" data-act="settingsSave">حفظ بيانات العيادة</button></div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>النظام وقاعدة البيانات</h2><small>الحجوزات والإعدادات محفوظة على السيرفر ومتزامنة مع كل الأجهزة</small></div></div>'
      + '<div class="panel__body" style="font-size:14px; color:var(--muted); line-height:2.2">'
      + '<div style="display:flex; justify-content:space-between"><span>حالة الاتصال</span><b style="color:var(--teal)">متصل ✓</b></div>'
      + '<div style="display:flex; justify-content:space-between"><span>حجوزات محفوظة</span><b>' + L.all().length + '</b></div>'
      + '<div style="display:flex; justify-content:space-between"><span>خدمات مضافة</span><b>' + L.SERVICES.length + '</b></div>'
      + '<div style="display:flex; justify-content:space-between"><span>آخر مزامنة</span><b>' + synced + '</b></div>'
      + '<button class="btn btn--ghost btn--sm" style="margin-top:14px" data-act="refresh">تحديث البيانات الآن</button></div></div></div>'
      + '<div class="panel"><div class="panel__head"><div><h2>إشعارات الحجز</h2><small>كل حجز جديد بيوصل على تليفون العيادة في نفس اللحظة</small></div></div>'
      + '<div class="panel__body">'
      + '<div class="field"><label>موضوع الإشعارات</label><input class="input" id="setNtfy" value="' + esc(c.ntfyTopic || '') + '"></div>'
      + '<div style="font-size:13px;color:var(--muted);line-height:1.95;margin-top:12px">العيادة تنزّل تطبيق <b>ntfy</b> من المتجر (مجاني)، وتضيف الموضوع اللي فوق، وبعدها كل حجز جديد هيوصلها إشعار فيه اسم المريض والخدمة والدكتور والميعاد وكود الحجز.</div>'
      + '<button class="btn btn--ghost btn--sm" style="margin-top:14px" data-act="notifyTest">ابعت إشعار تجريبي</button></div></div>'
      + hoursPanel() + closedPanel();
  }

  var VIEWS = { overview: overview, bookings: bookings, patients: patients, services: services, doctors: doctorsView, reports: reports, settings: settings };
  var TITLES = {
    overview: ['نظرة عامة', 'ملخص أداء العيادة النهاردة'],
    bookings: ['الحجوزات', 'كل الحجوزات — أكّد أو ألغِ أو رد على المرضى'],
    patients: ['المرضى', 'ملفات المرضى وعدد الزيارات'],
    services: ['الخدمات والأسعار', 'عدّل أسعار الكشف والخدمات'],
    doctors: ['الأطباء', 'أيام العمل والمواعيد والخدمات اللي كل دكتور بيعملها'],
    reports: ['التقارير', 'أداء العيادة والإيرادات'],
    settings: ['الإعدادات', 'بيانات العيادة والتذكيرات']
  };

  function render() {
    $('#view').innerHTML = VIEWS[state.view]();
    if (L.applyBrand) L.applyBrand();
    var sn = document.getElementById('sideName');
    if (sn) sn.textContent = L.CLINIC.name;
    var sr = document.getElementById('sideRole');
    if (sr) sr.textContent = 'إدارة العيادة';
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
  function openDrawer(id, opts) {
    var b = L.byId(id);
    if (!b) return;
    var justConfirmed = !!(opts && opts.justConfirmed);
    $('#dwTitle').textContent = b.name;
    $('#dwSub').textContent = 'كود الحجز ' + b.code + ' · ' + L.fmtDate(b.date);
    var banner = (justConfirmed || b.status === 'confirmed')
      ? '<div class="confirm-banner' + (justConfirmed ? ' confirm-banner--fresh' : '') + '">'
        + '<div class="confirm-banner__ic"><svg><use href="#i-check-c"/></svg></div>'
        + '<div><b>' + (justConfirmed ? 'تم تأكيد الحجز' : 'الحجز مؤكد') + '</b>'
        + '<small>' + (justConfirmed ? 'الخطوة الجاية: ابعت التأكيد للمريض على واتساب.' : 'ابعت للمريض تأكيد على واتساب في أي وقت.') + '</small></div></div>'
      : '';
    $('#dwBody').innerHTML = banner
      + '<div style="display:flex; gap:10px; flex-wrap:wrap">' + pill(b.status) + '<span class="chip">' + svcName(b.serviceId) + '</span><span class="chip">' + docName(b.doctorId) + '</span></div>'
      + '<div class="summary" style="margin:0">'
      + '<div class="summary__row"><span>الموعد</span><b>' + L.fmtDate(b.date) + ' — ' + L.fmtTime(b.time) + '</b></div>'
      + '<div class="summary__row"><span>الموبايل</span><b>' + b.phone + '</b></div>'
      + '<div class="summary__row"><span>السن</span><b>' + (b.age || '—') + '</b></div>'
      + '<div class="summary__row"><span>سعر الكشف</span><b>' + feeOf(b.serviceId) + ' جنيه</b></div>'
      + '<div class="summary__row"><span>المبلغ المحصل</span><b>' + (b.price === null || b.price === undefined ? 'لسه متسجلش' : money(b.price) + ' جنيه') + '</b></div>'
      + '<div class="summary__row"><span>طريقة الدفع</span><b>' + payLabel(b.paymentMethod) + '</b></div>'
      + '</div>'
      + '<div class="field"><label>ملاحظات المريض</label><div class="note" style="background:#FAFCFB; border-color:var(--line); color:var(--muted)">' + (b.notes || 'لا يوجد') + '</div></div>'
      + '<div class="field"><label>رسالة للعيادة (بتظهر للمريض في متابعة الحجز)</label><textarea class="textarea" id="dwReply" placeholder="مثال: تم تأكيد الموعد، برجاء الحضور قبل الميعاد 10 دقايق">' + (b.reply || '') + '</textarea></div>'
      + '<div class="field"><label>تغيير الموعد</label><div class="row2"><input class="input" type="date" id="dwDate" value="' + b.date + '"><input class="input" type="time" id="dwTime" value="' + b.time + '"></div></div>'
      + '<div class="field"><label>المبلغ المحصل من المريض (قيمة العلاج الفعلية)</label><input class="input" id="dwPrice" type="number" min="0" placeholder="مثال: 1200" value="' + (b.price === null || b.price === undefined ? '' : b.price) + '"></div>'
      + '<div class="field"><label>طريقة الدفع</label><select class="input" id="dwPay">' + payOptions(b.paymentMethod) + '</select></div>';
    var foot = '';
    if (b.status === 'confirmed' || justConfirmed) {
      foot += '<a class="btn btn--block" data-act="waConfirm" data-id="' + b.id + '" target="_blank" rel="noopener" href="' + waConfirmHref(b) + '"><svg><use href="#i-wa"/></svg> ابعت تأكيد للمريض</a>';
    }
    foot += '<button class="btn btn--block' + ((b.status === 'confirmed' || justConfirmed) ? ' btn--ghost' : '') + '" data-act="saveReply" data-id="' + b.id + '">حفظ الرد والموعد</button>';
    foot += '<button class="btn btn--ghost btn--block" data-act="savePay" data-id="' + b.id + '">حفظ المبلغ وطريقة الدفع</button>';
    foot += '<button class="btn btn--ghost btn--block" data-act="receipt" data-id="' + b.id + '"><svg><use href="#i-print"/></svg> طباعة إيصال</button>';
    foot += '<a class="btn btn--ghost btn--block" target="_blank" rel="noopener" href="' + waReminderHref(b) + '"><svg><use href="#i-wa"/></svg> تذكير على واتساب</a>';
    if (b.status === 'new') foot += '<button class="btn btn--gold" data-act="confirm" data-id="' + b.id + '">تأكيد</button>';
    if (b.status !== 'cancelled' && b.status !== 'done') foot += '<button class="btn btn--ghost" data-act="cancel" data-id="' + b.id + '" style="color:var(--danger)">إلغاء</button>';
    $('#dwFoot').innerHTML = foot;
    $('#drawer').classList.add('open');
  }
  function closeDrawer() { $('#drawer').classList.remove('open'); }

  function openReceipt(id) {
    var b = L.byId(id);
    if (!b) return;
    var c = L.CLINIC;
    var amount = paidOf(b);
    var today = todayISO();
    var rcNo = b.code + '/' + today.replace(/-/g, '').slice(2);
    var area = $('#printArea');
    if (!area) { window.UI.toast('تعذر تجهيز الإيصال، حدّث الصفحة', 'err'); return; }
    area.innerHTML = '<div class="rcpt">'
      + '<div class="rcpt__top">'
      + '<div class="rcpt__brand">'
      + (c.logoUrl ? '<img src="' + c.logoUrl + '" alt="">' : '<span class="rcpt__mark"><svg><use href="#i-tooth"/></svg></span>')
      + '<div><b>' + esc(c.name) + '</b><small>' + esc(c.tagline) + '</small><small>' + esc(c.address) + '</small><small dir="ltr">' + esc(c.phoneDisplay) + '</small></div>'
      + '</div>'
      + '<div class="rcpt__meta"><b>إيصال استلام نقدية</b><small>رقم الإيصال: ' + esc(rcNo) + '</small><small>تاريخ الإصدار: ' + L.fmtDate(today) + '</small></div>'
      + '</div>'
      + '<table class="rcpt__grid"><tbody>'
      + '<tr><th>اسم المريض</th><td>' + esc(b.name) + '</td><th>الموبايل</th><td dir="ltr">' + esc(b.phone) + '</td></tr>'
      + '<tr><th>الخدمة</th><td>' + svcName(b.serviceId) + '</td><th>الطبيب</th><td>' + docName(b.doctorId) + '</td></tr>'
      + '<tr><th>موعد الزيارة</th><td>' + L.fmtDate(b.date) + ' — ' + L.fmtTime(b.time) + '</td><th>كود الحجز</th><td dir="ltr">' + esc(b.code) + '</td></tr>'
      + '</tbody></table>'
      + '<table class="rcpt__lines"><thead><tr><th>البيان</th><th>المبلغ</th></tr></thead><tbody>'
      + '<tr><td>' + svcName(b.serviceId) + (b.status === 'done' ? ' — زيارة مكتملة' : '') + '</td><td>' + money(amount) + ' ج</td></tr>'
      + '<tr class="rcpt__total"><td>الإجمالي المستلم</td><td>' + money(amount) + ' ج</td></tr>'
      + '</tbody></table>'
      + '<div class="rcpt__pay"><span>طريقة الدفع: <b>' + payLabel(b.paymentMethod) + '</b></span>'
      + '<span>المبلغ: <b>' + money(amount) + ' جنيه مصري</b></span></div>'
      + '<div class="rcpt__foot"><div class="rcpt__sign">توقيع المستلم<div></div></div>'
      + '<div class="rcpt__note">شكراً لزيارتكم ' + esc(c.name) + '. الإيصال صادر إلكترونياً من نظام العيادة، ونسخة منه محفوظة في ملف المريض.</div></div>'
      + '</div>';
    window.print();
  }

  function doctorHoursDrawer(id) {
    var d = L.doctorById(id);
    if (!d) return;
    var rows = L.DAYS.map(function (nm, i) {
      var working = d.days.indexOf(i) > -1;
      var h = L.doctorHours(d, i) || L.CLINIC.hours[i] || [600, 1260];
      var from = L.pad(Math.floor(h[0] / 60)) + ':' + L.pad(h[0] % 60);
      var to = L.pad(Math.floor(h[1] / 60)) + ':' + L.pad(h[1] % 60);
      return '<div class="hour-row" data-day="' + i + '">'
        + '<label style="display:flex; align-items:center; gap:7px; min-width:96px; font-size:14px"><input type="checkbox" class="dh-on"' + (working ? ' checked' : '') + '> ' + nm + '</label>'
        + '<input class="input dh-from" type="time" value="' + from + '" style="max-width:120px"' + (working ? '' : ' disabled') + '>'
        + '<span style="color:var(--muted-2)">—</span>'
        + '<input class="input dh-to" type="time" value="' + to + '" style="max-width:120px"' + (working ? '' : ' disabled') + '>'
        + '</div>';
    }).join('');
    $('#dwTitle').textContent = 'مواعيد ' + d.name;
    $('#dwSub').textContent = 'حدد ساعات كل يوم بيشتغل فيه — الأيام من غير علامة معناها الدكتور مش موجود';
    $('#dwBody').innerHTML = '<div class="note" style="background:var(--sand); border-color:var(--line); color:var(--muted); margin:0">المواعيد دي هي اللي بتظهر للمريض في صفحة الأطباء، وبتحدد الساعات المتاحة للحجز مع الدكتور.</div>'
      + '<div style="margin-top:6px">' + rows + '</div>';
    $('#dwFoot').innerHTML = '<button class="btn btn--block" data-act="docHoursSave" data-id="' + id + '">حفظ المواعيد</button>'
      + '<button class="btn btn--ghost btn--block" data-act="closeDrawer">إغلاق</button>';
    $('#drawer').classList.add('open');
  }

  function openPatient(phone) {
    var rows = L.all().filter(function (b) { return b.phone === phone; });
    if (!rows.length) return;
    var byDate = rows.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var p = byDate[0];
    var done = rows.filter(function (b) { return b.status === 'done'; });
    var spent = done.reduce(function (s2, b) { return s2 + paidOf(b); }, 0);
    var lastD = L.parseISO(byDate[0].date);
    var lastTxt = lastD.getDate() + ' ' + L.MONTHS[lastD.getMonth()];
    var next = rows.filter(function (b) { return b.status === 'new' || b.status === 'confirmed'; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
    $('#dwTitle').textContent = p.name;
    $('#dwSub').textContent = 'ملف المريض · ' + p.phone;
    $('#dwBody').innerHTML =
      '<div class="kpis" style="grid-template-columns:repeat(3,1fr); gap:10px">'
      + '<div class="kpi" style="padding:14px 16px"><b>' + rows.length + '</b><small>زيارة</small></div>'
      + '<div class="kpi kpi--sm" style="padding:14px 16px"><b>' + lastTxt + '</b><small>آخر زيارة</small></div>'
      + '<div class="kpi" style="padding:14px 16px"><b>' + money(spent) + ' ج</b><small>إجمالي المحصّل</small></div>'
      + '</div>'
      + (next ? '<div class="note" style="background:var(--mint); border-color:var(--mint-2); color:var(--teal-900); margin:0">الموعد الجاي: <b>' + L.fmtDate(next.date) + ' — ' + L.fmtTime(next.time) + '</b> · ' + svcName(next.serviceId) + '</div>' : '')
      + '<div class="field"><label>الملاحظات الطبية</label><textarea class="textarea" id="ptNote" rows="4" placeholder="مثال: حساسية من البنسلين، ضغط مرتفع، تفضل جلسات قصيرة..."></textarea><span style="font-size:12px; color:var(--muted-2)">بتتحفظ على السيرفر وبتظهر لأي حد داخل بحساب العيادة، ومش بتظهر للمريض.</span></div>'
      + '<div class="field"><label>سجل الزيارات</label>'
      + byDate.map(function (b) {
          return '<div class="visit"><div class="visit__date"><b>' + L.fmtDateShort(b.date) + '</b><small>' + L.fmtTime(b.time) + '</small></div>'
            + '<div class="visit__body"><b>' + svcName(b.serviceId) + '</b><small>' + docName(b.doctorId) + ' · ' + money(paidOf(b)) + ' ج' + (b.paymentMethod ? ' · ' + payLabel(b.paymentMethod) : '') + '</small></div>'
            + pill(b.status) + '</div>';
        }).join('')
      + '</div>';
    $('#dwFoot').innerHTML = '<button class="btn btn--block" data-act="saveNote" data-phone="' + esc(phone) + '">حفظ الملاحظات الطبية</button>'
      + (next ? '<a class="btn btn--ghost btn--block" target="_blank" rel="noopener" href="' + waReminderHref(next) + '"><svg><use href="#i-wa"/></svg> تذكير على واتساب</a>' : '')
      + '<button class="btn btn--ghost btn--block" data-act="closeDrawer">إغلاق</button>';
    $('#drawer').classList.add('open');
    var noteEl = $('#ptNote');
    if (noteEl) {
      noteEl.value = '';
      noteEl.placeholder = 'جاري تحميل الملاحظات...';
      Api.getPatientNote(phone).then(function (txt) {
        noteEl.value = txt || '';
        noteEl.placeholder = 'مفيش ملاحظات محفوظة — اكتب ملاحظاتك الطبية هنا';
      }).catch(function () { noteEl.value = ''; });
    }
  }

  function quickBook() {
    var today = new Date().toISOString().slice(0, 10);
    var svcOpts = L.SERVICES.filter(function (x) { return x.active !== false; })
      .map(function (x) { return '<option value="' + x.id + '">' + x.name + '</option>'; }).join('');
    $('#dwTitle').textContent = 'حجز سريع من الاستقبال';
    $('#dwSub').textContent = 'اكتب بيانات المريض والموعد، والكود هيظهر لك في الآخر';
    $('#dwBody').innerHTML =
      '<div class="field"><label>اسم المريض</label><input class="input" id="qbName" placeholder="اسم المريض"></div>'
      + '<div class="field"><label>الموبايل</label><input class="input" id="qbPhone" type="tel" placeholder="01xxxxxxxxx"></div>'
      + '<div class="field"><label>الخدمة</label><select class="input" id="qbSvc">' + svcOpts + '</select></div>'
      + '<div class="field"><label>الدكتور</label><select class="input" id="qbDoc"></select></div>'
      + '<div class="field"><label>الميعاد</label><div class="row2"><input class="input" type="date" id="qbDate" value="' + today + '"><input class="input" type="time" id="qbTime" value="10:00"></div></div>'
      + '<div id="qbHint" style="font-size:12.5px;color:var(--muted);line-height:1.9"></div>';
    $('#dwFoot').innerHTML = '<button class="btn btn--block" data-act="qbSave">حجز وحفظ</button>';
    $('#drawer').classList.add('open');
    fillDocs();
  }

  function fillDocs() {
    var svc = $('#qbSvc') ? $('#qbSvc').value : '';
    var list = L.doctorsFor(svc);
    if (!list.length) list = L.DOCTORS;
    var sel = $('#qbDoc');
    if (!sel) return;
    sel.innerHTML = list.map(function (d) { return '<option value="' + d.id + '">' + d.name + '</option>'; }).join('');
    hintSlots();
  }

  function hintSlots() {
    var el = $('#qbHint'); if (!el) return;
    var d = $('#qbDate').value, doc = $('#qbDoc').value;
    if (!d) { el.textContent = ''; return; }
    var free = L.slots(d, doc).filter(function (s) { return !s.taken && !s.past; });
    el.innerHTML = free.length
      ? 'مواعيد فاضية في اليوم ده: <b>' + free.slice(0, 8).map(function (s) { return L.fmtTime(s.time); }).join(' · ') + '</b>'
      : 'مفيش مواعيد فاضية للدكتور ده في اليوم ده — اختار يوم تاني.';
  }

  function saveQuick() {
    var name = ($('#qbName').value || '').trim(), phone = ($('#qbPhone').value || '').trim();
    var svc = $('#qbSvc').value, doc = $('#qbDoc').value, d = $('#qbDate').value, t = $('#qbTime').value;
    if (name.length < 3) { window.UI.toast('اكتب اسم المريض', 'err'); return; }
    if (!/^01[0-9]{9}$/.test(phone.replace(/\s/g, ''))) { window.UI.toast('رقم الموبايل مش صحيح', 'err'); return; }
    if (!d || !t) { window.UI.toast('اختار التاريخ والساعة', 'err'); return; }
    var btn = document.querySelector('[data-act="qbSave"]'); if (btn) btn.disabled = true;
    Api.createBooking({ name: name, phone: phone.replace(/\s/g, ''), serviceId: svc, doctorId: doc, date: d, time: t })
      .then(function (b) {
        window.UI.toast('تم الحجز — الكود ' + b.code);
        closeDrawer();
        refresh();
      })
      .catch(function (err) {
        window.UI.toast(err && err.message ? err.message : 'الحجز ما تمش', 'err');
      })
      .then(function () { if (btn) btn.disabled = false; });
  }

  /* ---------------- events ---------------- */
  document.addEventListener('change', function (e) {
    if (e.target && e.target.classList && (e.target.classList.contains('hour-on') || e.target.classList.contains('dh-on'))) {
      var row = e.target.closest('.hour-row');
      row.querySelectorAll('input[type="time"]').forEach(function (i) { i.disabled = !e.target.checked; });
      return;
    }
    var t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'qbSvc') { fillDocs(); return; }
    if (t.id === 'qbDate' || t.id === 'qbDoc' || t.id === 'qbTime') { hintSlots(); return; }
    if (t.id === 'repFrom') { state.rep = { from: t.value, to: state.rep.to, chip: '' }; render(); return; }
    if (t.id === 'repTo') { state.rep = { from: state.rep.from, to: t.value, chip: '' }; render(); return; }
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id');
    if (act === 'open') { openDrawer(id); return; }
    if (act === 'quickBook') { quickBook(); return; }
    if (act === 'savePay') {
      var pv = $('#dwPrice') ? $('#dwPrice').value : '';
      var pm = $('#dwPay') ? $('#dwPay').value : '';
      Api.payBooking(id, pv === '' ? null : +pv, pm).then(function () {
        window.UI.toast('تم حفظ المبلغ وطريقة الدفع');
        return refresh();
      }).then(function () { openDrawer(id); })
        .catch(function (err) { window.UI.toast(err && err.message ? err.message : 'ماحفظش', 'err'); });
      return;
    }
    if (act === 'receipt') { openReceipt(id); return; }
    if (act === 'waConfirm') { window.UI.toast('اتفتح واتساب برسالة التأكيد — ابعت الرسالة'); return; }
    if (act === 'docHours') { doctorHoursDrawer(id); return; }
    if (act === 'docHoursSave') {
      var dcur = L.doctorById(id);
      if (!dcur) return;
      var hours = {}, days = [];
      $$('#dwBody .hour-row').forEach(function (row) {
        var day = +row.getAttribute('data-day');
        var on = row.querySelector('.dh-on').checked;
        if (on) {
          days.push(day);
          hours[L.DOWKEY[day]] = row.querySelector('.dh-from').value + '-' + row.querySelector('.dh-to').value;
        } else {
          hours[L.DOWKEY[day]] = '';
        }
      });
      if (!days.length) { window.UI.toast('اختار يوم عمل واحد على الأقل', 'err'); return; }
      saveCfg(Api.saveDoctor({ id: id, name: dcur.name, role: dcur.role, days: days, services: dcur.services, hours: hours }), 'تم حفظ مواعيد الدكتور')
        .then(function () { closeDrawer(); });
      return;
    }
    if (act === 'closedAdd') {
      var dv = $('#closedDate') ? $('#closedDate').value : '';
      if (!dv) { window.UI.toast('اختار تاريخ الإجازة', 'err'); return; }
      var arr = (L.CLINIC.closedDates || []).slice();
      if (arr.indexOf(dv) === -1) arr.push(dv);
      saveCfg(Api.saveSettings({ closed_dates: arr }), 'تم إضافة يوم الإجازة');
      return;
    }
    if (act === 'closedDel') {
      var dd = el.getAttribute('data-date');
      var arr2 = (L.CLINIC.closedDates || []).filter(function (x) { return x !== dd; });
      saveCfg(Api.saveSettings({ closed_dates: arr2 }), 'تم حذف يوم الإجازة');
      return;
    }
    if (act === 'repCsv') {
      downloadCsv(inRange(L.all(), state.rep.from, state.rep.to), state.rep.from, state.rep.to);
      window.UI.toast('تم تنزيل ملف التقرير');
      return;
    }
    if (act === 'repChip') {
      var rr = el.getAttribute('data-r'), td = todayISO();
      if (rr === '7') state.rep = { from: addDaysISO(-6), to: td, chip: '7' };
      else if (rr === '30') state.rep = { from: addDaysISO(-29), to: td, chip: '30' };
      else if (rr === 'month') state.rep = { from: td.slice(0, 8) + '01', to: td, chip: 'month' };
      else state.rep = { from: '', to: '', chip: 'all' };
      render();
      return;
    }
    if (act === 'qbSave') { saveQuick(); return; }
    if (act === 'confirm') {
      var cur = L.byId(id);
      mutate(id, { status: 'confirmed', reply: (cur && cur.reply) || 'تم تأكيد الموعد، برجاء الحضور قبل الميعاد 10 دقايق.' }, 'تم تأكيد الحجز', function () { openDrawer(id, { justConfirmed: true }); });
      return;
    }
    if (act === 'done') { mutate(id, { status: 'done' }, 'تم تسجيل حضور المريض'); return; }
    if (act === 'cancel') { if (!window.confirm('متأكد من إلغاء الحجز؟')) return; mutate(id, { status: 'cancelled' }, 'تم إلغاء الحجز', closeDrawer); return; }
    if (act === 'refresh') { refresh().then(function () { window.UI.toast('تم تحديث البيانات'); }); return; }
    if (act === 'qbSave') { saveQuick(); return; }
    if (act === 'docSave') {
      var dtr = el.closest('tr');
      var days = [...dtr.querySelectorAll('.doc-day:checked')].map(function (x) { return +x.value; });
      var svcs = [...dtr.querySelectorAll('.doc-svc:checked')].map(function (x) { return x.value; });
      saveCfg(Api.saveDoctor({
        id: id,
        name: dtr.querySelector('.doc-name').value.trim(),
        role: dtr.querySelector('.doc-role').value.trim(),
        days: days, services: svcs
      }), 'تم حفظ بيانات الدكتور');
      return;
    }
    if (act === 'docDel') {
      if (!window.confirm('متأكد من حذف الدكتور؟')) return;
      saveCfg(Api.deleteDoctor(id), 'تم حذف الدكتور');
      return;
    }
    if (act === 'docAdd') {
      var nm2 = $('#newDocName').value.trim();
      if (nm2.length < 3) { window.UI.toast('اكتب اسم الدكتور', 'err'); return; }
      var ndays = [...document.querySelectorAll('.newdoc-day:checked')].map(function (x) { return +x.value; });
      var nsvc = [...document.querySelectorAll('.newdoc-svc:checked')].map(function (x) { return x.value; });
      if (!ndays.length) { window.UI.toast('اختار يوم عمل واحد على الأقل', 'err'); return; }
      saveCfg(Api.saveDoctor({
        name: nm2, role: $('#newDocRole').value.trim(), bio: $('#newDocBio').value.trim(),
        days: ndays, services: nsvc, sort: 100
      }), 'تمت إضافة الدكتور');
      return;
    }
    if (act === 'svcSave') {
      var tr = el.closest('tr');
      var payload = {
        id: id,
        name: tr.querySelector('.svc-name').value.trim(),
        fee: +tr.querySelector('.svc-fee').value || 0,
        from: +tr.querySelector('.svc-from').value || 0,
        dur: +tr.querySelector('.svc-dur').value || 30
      };
      var svc = L.serviceById(id);
      if (svc) payload.icon = svc.icon;
      saveCfg(Api.saveService(payload), 'تم حفظ الخدمة');
      return;
    }
    if (act === 'svcDel') {
      var sname = (L.serviceById(id) || {}).name || 'الخدمة';
      if (!window.confirm('متأكد من حذف "' + sname + '"؟')) return;
      saveCfg(Api.deleteService(id), 'تم حذف الخدمة');
      return;
    }
    if (act === 'svcAdd') {
      var nm = $('#newSvcName').value.trim();
      if (nm.length < 3) { window.UI.toast('اكتب اسم الخدمة', 'err'); $('#newSvcName').focus(); return; }
      saveCfg(Api.saveService({
        name: nm,
        desc: $('#newSvcDesc').value.trim(),
        fee: +$('#newSvcFee').value || 0,
        from: +$('#newSvcFrom').value || 0,
        dur: +$('#newSvcDur').value || 30,
        icon: $('#newSvcIcon').value,
        sort: 100
      }), 'تمت إضافة الخدمة');
      return;
    }
    if (act === 'hoursSave') {
      var out = {};
      var map = { 0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat' };
      document.querySelectorAll('.hour-row').forEach(function (row) {
        var d = +row.getAttribute('data-day');
        var on = row.querySelector('.hour-on').checked;
        out[map[d]] = on ? (row.querySelector('.hour-from').value + '-' + row.querySelector('.hour-to').value) : '';
      });
      saveCfg(Api.saveSettings({ hours: out }), 'تم حفظ مواعيد العمل');
      return;
    }
    if (act === 'notifyTest') {
      el.disabled = true;
      Api.notifyTest().then(function () {
        window.UI.toast('تم إرسال إشعار تجريبي');
      }).catch(function (err) {
        window.UI.toast(err && err.message ? err.message : 'تعذر إرسال الإشعار', 'err');
      }).then(function () { el.disabled = false; });
      return;
    }
    if (act === 'settingsSave') {
      var patch = {
        clinic_name: $('#setName').value.trim(),
        clinic_name_en: $('#setNameEn').value.trim(),
        tagline: $('#setTagline').value.trim(),
        phone_display: $('#setPhone').value.trim(),
        whatsapp: $('#setWa').value.trim(),
        address: $('#setAddress').value.trim(),
        ntfy_topic: $('#setNtfy') ? $('#setNtfy').value.trim() : undefined
      };
      var file = $('#setLogo') && $('#setLogo').files && $('#setLogo').files[0];
      var btn = el;
      btn.disabled = true;
      var chain = file ? Api.uploadLogo(file).then(function (url) { patch.logo_url = url; }) : Promise.resolve();
      chain.then(function () { return Api.saveSettings(patch); })
        .then(function (cfg) { L.applyConfig(cfg); window.UI.toast('تم حفظ بيانات العيادة'); render(); })
        .catch(function (err) { window.UI.toast(err && err.message ? err.message : 'تعذر الحفظ، جرّب تاني', 'err'); })
        .then(function () { btn.disabled = false; });
      return;
    }
    if (act === 'filter') { state.filter = el.getAttribute('data-f'); render(); return; }
    if (act === 'range') { state.range = el.getAttribute('data-r'); render(); return; }
    if (act === 'openPatient') { openPatient(el.getAttribute('data-phone')); return; }
    if (act === 'closeDrawer') { closeDrawer(); return; }
    if (act === 'saveNote') {
      var ph = el.getAttribute('data-phone');
      var noteVal = $('#ptNote') ? $('#ptNote').value : '';
      el.disabled = true;
      Api.savePatientNote(ph, noteVal).then(function () {
        window.UI.toast('تم حفظ الملاحظات الطبية');
      }).catch(function (err) {
        window.UI.toast(err && err.message ? err.message : 'ماحفظتش، جرّب تاني', 'err');
      }).then(function () { el.disabled = false; });
      return;
    }
    if (act === 'go') { state.view = el.getAttribute('data-view'); render(); return; }
    if (act === 'saveReply') {
      mutate(id, { reply: $('#dwReply').value.trim(), date: $('#dwDate').value, time: $('#dwTime').value }, 'تم حفظ التغييرات', closeDrawer);
      return;
    }

  });

  /* fees are fixed clinic prices; no inline editing */

  $('#drawer').addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeDrawer(); });
  $$('.side a.nav-item[data-view]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); state.view = a.getAttribute('data-view'); state.filter = 'all'; state.q = ''; state.range = 'all'; $('#side').classList.remove('open'); render(); });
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
  function saveCfg(promise, okMsg) {
    return promise.then(function (cfg) {
      L.applyConfig(cfg);
      window.UI.toast(okMsg);
      render();
    }).catch(function (err) {
      window.UI.toast(err && err.message ? err.message : 'تعذر الحفظ، جرّب تاني', 'err');
    });
  }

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
      return Api.config().then(function (cfg) { L.applyConfig(cfg); }).catch(function () {});
    }).then(function () {
      return refresh();
    }).then(function () {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'دخول'; }
      enter();
    }).catch(function (err) {
      if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'دخول'; }
      window.UI.toast(err && err.message ? err.message : 'بيانات الدخول غير صحيحة', 'err');
    });
  });

  if (Api.isStaff()) {
    Api.config().then(function (cfg) { L.applyConfig(cfg); }).catch(function () {}).then(function () {
      return refresh(true);
    }).then(function () { enter(); });
  }
})();
