/* Lumina Dental — clinic config + in-page cache (data comes from the server) */
window.Lumina = (function () {
  'use strict';

  /* نسخة عرض (ديمو): مفيش أرقام حقيقية ومفيش حجز حقيقي.
     لما تتبني نسخة حقيقية لعيادة، خلي DEMO = false. */
  var DEMO = true;
  var DEMO_PHONE = '0100 000 0000';

  var CLINIC = {
    name: 'لومينا دنتال',
    tagline: 'مركز متكامل لطب وتجميل الأسنان',
    phoneDisplay: DEMO_PHONE,
    phoneHref: '',
    whatsapp: '',
    address: 'شارع الجيش، أمام برج المحكمة، الزقازيق، الشرقية',
    hours: { 0: [600, 1260], 1: [600, 1260], 2: [600, 1260], 3: [600, 1260], 4: [600, 1260], 5: [840, 1260], 6: [600, 1260] },
    closedDates: []
  };

  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  var SERVICES = [
    { id: 'ortho', name: 'تقويم الأسنان', icon: 'braces', dur: 45, fee: 150, from: 6500,
      desc: 'تقويم ثابت وشفاف لتصحيح ترتيب الأسنان وإطباق الفكين، بخطة علاج ومتابعة شهرية واضحة.' },
    { id: 'implant', name: 'زراعة الأسنان', icon: 'implant', dur: 60, fee: 200, from: 9000,
      desc: 'تعويض الأسنان المفقودة بزرعات ألمانية وتيتانيوم، مع أشعة مقطعية وتخطيط رقمي قبل الجراحة.' },
    { id: 'cosmetic', name: 'تجميل وعدسات الأسنان', icon: 'sparkle', dur: 60, fee: 150, from: 4000,
      desc: 'ابتسامة هوليوود بعدسات إيماكس وتصميم رقمي للابتسامة تشوف النتيجة قبل ما تبدأ.' },
    { id: 'endo', name: 'علاج العصب والحشو', icon: 'tooth', dur: 45, fee: 150, from: 1200,
      desc: 'علاج جذور بالمجهر وأجهزة قياس دقيقة، بدون ألم وبجلسة واحدة في أغلب الحالات.' },
    { id: 'clean', name: 'تنظيف وتبييض', icon: 'shield', dur: 30, fee: 150, from: 900,
      desc: 'إزالة الجير والتصبغات وتبييض بالليزر، مع خطة عناية منزلية تحافظ على النتيجة.' },
    { id: 'kids', name: 'أسنان الأطفال', icon: 'smile', dur: 30, fee: 120, from: 600,
      desc: 'عيادة مخصصة للأطفال بأسلوب يخلي الطفل يحب الدكتور، وحشوات ملونة وحماية للأضراس الدائمة.' },
    { id: 'surgery', name: 'جراحة الفم وضرس العقل', icon: 'scalpel', dur: 45, fee: 200, from: 2500,
      desc: 'خلع ضروس العقل والجراحات الصغيرة بأشعة بانورامية وتخدير موضعي آمن.' },
    { id: 'crowns', name: 'تركيبات وتيجان', icon: 'award', dur: 45, fee: 150, from: 3000,
      desc: 'تيجان زيركونيوم وجسور بدقة رقمية، بلون ولمعة مطابقة لأسنانك الطبيعية.' }
  ];

  var DOCTORS = [
    { id: 'sara', name: 'د. سارة عبد الرحمن', role: 'أخصائية تقويم الأسنان', exp: 12, days: [0, 2, 4, 6],
      img: 'assets/img/doc-sara.jpg', services: ['ortho', 'cosmetic', 'clean'],
      bio: 'ماجستير تقويم الأسنان جامعة الزقازيق، وعضوة الجمعية المصرية لتقويم الأسنان.' },
    { id: 'mohamed', name: 'د. محمد الشاذلي', role: 'استشاري زراعة وتجميل الأسنان', exp: 15, days: [1, 3, 5],
      img: 'assets/img/doc-mohamed.jpg', services: ['implant', 'cosmetic', 'crowns', 'surgery'],
      bio: 'زمالة زراعة الأسنان من ألمانيا، وأكثر من 3000 حالة زراعة وتركيبات.' },
    { id: 'noha', name: 'د. نهى فتحي', role: 'أخصائية أسنان الأطفال', exp: 8, days: [0, 1, 2, 3],
      img: 'assets/img/doc-noha.jpg', services: ['kids', 'clean'],
      bio: 'أخصائية طب أسنان الأطفال، متخصصة في التعامل مع الأطفال والخوف من العيادة.' },
    { id: 'karim', name: 'د. كريم منصور', role: 'أخصائي علاج جذور الأسنان', exp: 10, days: [1, 2, 3, 4, 6],
      img: 'assets/img/doc-karim.jpg', services: ['endo', 'surgery', 'crowns'],
      bio: 'دبلومة علاج الجذور بالمجهر، وبيعالج الحالات المعقدة وإعادة العلاج.' }
  ];

  var DEFAULTS = {
    name: CLINIC.name, nameEn: 'Lumina Dental', phone: CLINIC.phoneDisplay,
    address: CLINIC.address, whatsapp: CLINIC.whatsapp
  };

  function applyConfig(cfg) {
    if (!cfg) return;
    var st = cfg.settings || {};
    if (st.clinic_name) CLINIC.name = st.clinic_name;
    if (st.clinic_name_en) CLINIC.nameEn = st.clinic_name_en;
    if (st.tagline) CLINIC.tagline = st.tagline;
    if (!DEMO) {
      if (st.phone_display) {
        CLINIC.phoneDisplay = st.phone_display;
        var digits = String(st.phone_display).replace(/[^0-9]/g, '');
        if (digits.length === 11 && digits.indexOf('0') === 0) digits = '2' + digits;
        CLINIC.phoneHref = 'tel:+' + digits;
      }
      if (st.whatsapp) { CLINIC.whatsapp = String(st.whatsapp).replace(/[^0-9]/g, ''); }
    }
    if (st.address) CLINIC.address = st.address;
    CLINIC.logoUrl = st.logo_url || '';
    if (st.hours && typeof st.hours === 'object') {
      var map = { 0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat' };
      Object.keys(map).forEach(function (k) {
        var v = st.hours[map[k]];
        if (typeof v === 'string' && v.indexOf('-') > 0) {
          var p = v.split('-');
          var a = p[0].split(':'), b = p[1].split(':');
          CLINIC.hours[k] = [+a[0] * 60 + +a[1], +b[0] * 60 + +b[1]];
        } else if (v === '' || v === null) {
          CLINIC.hours[k] = null;
        }
      });
    }
    if (Array.isArray(st.closed_dates)) {
      CLINIC.closedDates = st.closed_dates.filter(function (x) { return typeof x === 'string' && x; });
    }
    CLINIC.ntfyTopic = st.ntfy_topic || '';
    if (cfg.doctors && cfg.doctors.length) {
      DOCTORS.length = 0;
      cfg.doctors.forEach(function (d) {
        DOCTORS.push({ id: d.id, name: d.name, role: d.role || '', bio: d.bio || '',
          img: d.img || '', days: d.days || [], services: d.services || [],
          exp: (d.exp === undefined || d.exp === null) ? 0 : d.exp, hours: (d.hours && typeof d.hours === 'object') ? d.hours : {} });
      });
    }
    if (cfg.services && cfg.services.length) {
      SERVICES.length = 0;
      cfg.services.forEach(function (x) {
        SERVICES.push({ id: x.id, name: x.name, icon: x.icon || 'tooth', dur: x.dur,
          fee: x.fee, from: x.from, desc: x.desc || '' });
      });
    }
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function parseISO(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }

  function fmtDate(s) {
    var d = parseISO(s);
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function fmtDateShort(s) {
    var d = parseISO(s);
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  }
  function fmtTime(t) {
    var p = String(t).split(':'), h = +p[0], m = p[1];
    var suffix = h < 12 ? 'ص' : 'م';
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ':' + m + ' ' + suffix;
  }

  /* ---------------- state (server-backed) ---------------- */
  var state = { bookings: [], busy: {}, syncedAt: null };

  function load() { return state; }
  function save() {}
  function reset() { state.bookings = []; state.busy = {}; return state; }

  function setBookings(list) { state.bookings = (list || []).slice(); state.syncedAt = new Date(); return state.bookings; }
  function upsert(b) {
    if (!b) return null;
    for (var i = 0; i < state.bookings.length; i++) {
      if (state.bookings[i].id === b.id) { state.bookings[i] = b; return b; }
    }
    state.bookings.push(b);
    return b;
  }
  function setBusy(rows) {
    var m = {};
    (rows || []).forEach(function (r) { m[r.doctor_id + '|' + r.appt_date + '|' + r.appt_time] = 1; });
    state.busy = m;
  }
  function markBusy(doctorId, dateISO, time) { state.busy[doctorId + '|' + dateISO + '|' + time] = 1; }
  function isBusy(doctorId, dateISO, time) { return !!state.busy[doctorId + '|' + dateISO + '|' + time]; }

  function all() { return state.bookings.slice(); }
  function byId(id) { return state.bookings.filter(function (b) { return b.id === id; })[0] || null; }
  function byCode(code, phone) {
    code = (code || '').trim().toUpperCase();
    phone = (phone || '').replace(/[^0-9]/g, '');
    return state.bookings.filter(function (b) {
      return b.code.toUpperCase() === code && String(b.phone).replace(/[^0-9]/g, '').slice(-9) === phone.slice(-9);
    })[0] || null;
  }
  function serviceById(id) { for (var i = 0; i < SERVICES.length; i++) if (SERVICES[i].id === id) return SERVICES[i]; return null; }
  function doctorById(id) { for (var i = 0; i < DOCTORS.length; i++) if (DOCTORS[i].id === id) return DOCTORS[i]; return null; }
  function doctorsFor(serviceId) { return DOCTORS.filter(function (d) { return d.services.indexOf(serviceId) > -1; }); }

  var DOWKEY = { 0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat' };
  function toMin(v) {
    var p = String(v || '').split(':');
    if (p.length < 2) return null;
    var a = +p[0], b = +p[1];
    if (isNaN(a) || isNaN(b)) return null;
    return a * 60 + b;
  }
  function fmtMin(m) { return fmtTime(pad(Math.floor(m / 60)) + ':' + pad(m % 60)); }
  /* doctor's own hours for a weekday; falls back to the clinic hours when the doctor has none */
  function doctorHours(doc, dow) {
    var key = DOWKEY[dow];
    var h = doc && doc.hours ? doc.hours : null;
    if (h && Object.prototype.hasOwnProperty.call(h, key)) {
      var raw = h[key];
      if (typeof raw === 'string' && raw.indexOf('-') > 0) {
        var p = raw.split('-'), a = toMin(p[0]), b = toMin(p[1]);
        if (a !== null && b !== null && b > a) return [a, b];
      }
      return null;
    }
    return CLINIC.hours[dow] || null;
  }
  function isClosed(dateISO) { return CLINIC.closedDates.indexOf(dateISO) > -1; }

  function slots(dateISO, doctorId) {
    var doc = doctorById(doctorId);
    var d = parseISO(dateISO);
    var dow = d.getDay();
    var out = [];
    if (!doc || doc.days.indexOf(dow) === -1) return out;
    if (isClosed(dateISO)) return out;
    var h = doctorHours(doc, dow);
    if (!h) return out;
    var now = new Date();
    var isToday = iso(now) === dateISO;
    var nowMin = now.getHours() * 60 + now.getMinutes();
    for (var m = h[0]; m + 30 <= h[1]; m += 30) {
      var t = pad(Math.floor(m / 60)) + ':' + pad(m % 60);
      out.push({ time: t, label: fmtTime(t), taken: isBusy(doctorId, dateISO, t), past: isToday && m <= nowMin + 30 });
    }
    return out;
  }

  function nextDays(n) {
    var out = [], today = new Date();
    for (var i = 0; i < n; i++) {
      var d = addDays(today, i);
      out.push({ iso: iso(d), dow: DAYS[d.getDay()], day: d.getDate(), month: MONTHS[d.getMonth()], today: i === 0 });
    }
    return out;
  }
  function stats() {
    var list = all(), todayISO = iso(new Date());
    var todayList = list.filter(function (b) { return b.date === todayISO; });
    var revenue = list.filter(function (b) { return b.status === 'done'; }).reduce(function (s, b) {
      var sv = serviceById(b.serviceId);
      var amount = (b.price === null || b.price === undefined) ? (sv ? sv.fee : 0) : +b.price;
      return s + (isNaN(amount) ? 0 : amount);
    }, 0);
    var counts = { new: 0, confirmed: 0, done: 0, cancelled: 0 };
    list.forEach(function (b) { counts[b.status] = (counts[b.status] || 0) + 1; });
    return {
      today: todayList.length,
      todayNew: todayList.filter(function (b) { return b.status === 'new'; }).length,
      week: list.filter(function (b) { var d = parseISO(b.date); return d >= addDays(new Date(), -6) && d <= addDays(new Date(), 0); }).length,
      total: list.length, counts: counts, revenue: revenue,
      patients: Object.keys(list.reduce(function (m, b) { m[b.phone] = 1; return m; }, {})).length
    };
  }
  function perDay(n) {
    var out = [], today = new Date();
    for (var i = n - 1; i >= 0; i--) {
      var d = addDays(today, -i), key = iso(d);
      var day = all().filter(function (b) { return b.date === key && b.status !== 'cancelled'; });
      out.push({ iso: key, label: DAYS[d.getDay()], count: day.length, date: d.getDate() });
    }
    return out;
  }

  return {
    DEMO: DEMO, DEMO_PHONE: DEMO_PHONE,
    CLINIC: CLINIC, DAYS: DAYS, MONTHS: MONTHS, SERVICES: SERVICES, DOCTORS: DOCTORS,
    load: load, save: save, reset: reset, all: all, byId: byId, byCode: byCode,
    setBookings: setBookings, upsert: upsert, setBusy: setBusy, markBusy: markBusy, isBusy: isBusy,
    serviceById: serviceById, doctorById: doctorById, doctorsFor: doctorsFor,
    slots: slots, nextDays: nextDays, doctorHours: doctorHours, isClosed: isClosed, fmtMin: fmtMin, DOWKEY: DOWKEY, stats: stats, perDay: perDay,
    DEFAULTS: DEFAULTS, applyConfig: applyConfig, iso: iso, parseISO: parseISO, fmtDate: fmtDate, fmtDateShort: fmtDateShort, fmtTime: fmtTime, pad: pad
  };
})();
