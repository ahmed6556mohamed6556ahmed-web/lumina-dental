/* Lumina Dental — data layer (demo, localStorage) */
window.Lumina = (function () {
  'use strict';
  var KEY = 'lumina.state.v2';

  var CLINIC = {
    name: 'لومينا دنتال',
    tagline: 'مركز متكامل لطب وتجميل الأسنان',
    phoneDisplay: '0122 000 4884',
    phoneHref: 'tel:+201220004884',
    whatsapp: '201220004884',
    address: 'شارع الجيش، أمام برج المحكمة، الزقازيق، الشرقية',
    hours: { 0: [600, 1260], 1: [600, 1260], 2: [600, 1260], 3: [600, 1260], 4: [600, 1260], 5: [840, 1260], 6: [600, 1260] }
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

  var SEED_NAMES = [
    ['محمود السيد', '01001234567'], ['هبة مصطفى', '01112345678'], ['أحمد فتحي', '01223456789'],
    ['منى عبد الله', '01098765432'], ['كريم حسن', '01187654321'], ['سلمى إبراهيم', '01276543210'],
    ['يوسف عادل', '01055512345'], ['نورهان سامي', '01144412345'], ['إسلام رجب', '01233312345'],
    ['أميرة جمال', '01022212345'], ['طارق منير', '01111112345'], ['دعاء شعبان', '01299912345'],
    ['عمر خالد', '01066612345'], ['ريهام ماهر', '01177712345'], ['حسام الدين', '01288812345'],
    ['فاطمة الزهراء', '01011112222'], ['مصطفى كامل', '01122223333'], ['آية الله', '01233334444'],
    ['شريف عاطف', '01044445555'], ['ملك حسين', '01155556666'], ['عادل رضا', '01266667777'],
    ['سمر وحيد', '01077778888'], ['بلال أشرف', '01188889999'], ['ندى عمرو', '01299990000'],
    ['زياد ناصر', '01012340000'], ['رنا هشام', '01123450000'], ['أيمن صابر', '01234560000']
  ];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function parseISO(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }

  function fmtDate(s) {
    var d = parseISO(s);
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }
  function fmtDateShort(s) {
    var d = parseISO(s);
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  }
  function fmtTime(t) {
    var p = t.split(':'), h = +p[0], m = p[1];
    var suffix = h < 12 ? 'ص' : 'م';
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ':' + m + ' ' + suffix;
  }

  function seed() {
    var today = new Date();
    var list = [];
    var plan = [
      // [dayOffset, time, serviceId, doctorId, status]
      [-6, '11:00', 'ortho', 'sara', 'done'], [-6, '12:30', 'endo', 'karim', 'done'],
      [-5, '16:00', 'implant', 'mohamed', 'done'], [-5, '18:30', 'clean', 'sara', 'cancelled'],
      [-4, '10:30', 'kids', 'noha', 'done'], [-4, '17:00', 'cosmetic', 'mohamed', 'done'],
      [-3, '13:00', 'crowns', 'karim', 'done'], [-3, '19:00', 'ortho', 'sara', 'done'],
      [-2, '11:30', 'endo', 'karim', 'cancelled'], [-2, '15:30', 'clean', 'sara', 'done'],
      [-1, '12:00', 'kids', 'noha', 'done'], [-1, '16:30', 'implant', 'mohamed', 'done'],
      [-1, '18:00', 'cosmetic', 'mohamed', 'done'],
      [0, '10:00', 'clean', 'sara', 'done'], [0, '11:00', 'ortho', 'sara', 'confirmed'],
      [0, '12:00', 'endo', 'karim', 'confirmed'], [0, '13:30', 'kids', 'noha', 'confirmed'],
      [0, '17:00', 'implant', 'mohamed', 'new'], [0, '18:00', 'cosmetic', 'mohamed', 'new'],
      [0, '19:00', 'ortho', 'sara', 'new'],
      [1, '10:30', 'endo', 'karim', 'confirmed'], [1, '12:00', 'kids', 'noha', 'new'],
      [1, '16:00', 'implant', 'mohamed', 'confirmed'], [1, '17:30', 'cosmetic', 'mohamed', 'new'],
      [2, '11:00', 'clean', 'sara', 'new'], [2, '13:00', 'crowns', 'karim', 'new'],
      [2, '18:00', 'ortho', 'sara', 'new'],
      [3, '12:30', 'kids', 'noha', 'new'], [3, '16:30', 'surgery', 'mohamed', 'new'],
      [4, '11:30', 'endo', 'karim', 'new'], [4, '17:00', 'ortho', 'sara', 'new'],
      [5, '18:30', 'implant', 'mohamed', 'new']
    ];
    var notes = ['', '', 'محتاج أعرف سعر التقويم الشفاف', '', '', 'حساسية من البنسلين', '', '', '', 'متابعة بعد شهر', '', '', '', '', '', '', '', '', '', '', ''];
    plan.forEach(function (p, i) {
      var n = SEED_NAMES[i % SEED_NAMES.length];
      var d = addDays(today, p[0]);
      list.push({
        id: 'bk' + (1000 + i),
        code: 'LUM-' + (1200 + i),
        name: n[0],
        phone: n[1],
        age: 18 + (i * 7) % 40,
        serviceId: p[2],
        doctorId: p[3],
        date: iso(d),
        time: p[1],
        status: p[4],
        notes: notes[i % notes.length],
        reply: p[4] === 'confirmed' ? 'تم تأكيد الموعد، برجاء الحضور قبل الميعاد 10 دقايق.' : '',
        createdAt: addDays(d, -2).toISOString()
      });
    });
    return { bookings: list, prices: {}, settings: { whatsapp: CLINIC.whatsapp, reminderHours: 24 }, seededAt: new Date().toISOString() };
  }

  var state = null;
  function load() {
    if (state) return state;
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { state = JSON.parse(raw); }
    } catch (e) { state = null; }
    if (!state || !state.bookings) { state = seed(); save(); }
    return state;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function reset() { state = seed(); save(); return state; }

  function all() { return load().bookings.slice(); }
  function serviceById(id) { for (var i = 0; i < SERVICES.length; i++) if (SERVICES[i].id === id) return SERVICES[i]; return null; }
  function doctorById(id) { for (var i = 0; i < DOCTORS.length; i++) if (DOCTORS[i].id === id) return DOCTORS[i]; return null; }
  function doctorsFor(serviceId) { return DOCTORS.filter(function (d) { return d.services.indexOf(serviceId) > -1; }); }

  function slots(dateISO, doctorId) {
    var doc = doctorById(doctorId);
    var d = parseISO(dateISO);
    var dow = d.getDay();
    var out = [];
    if (!doc || doc.days.indexOf(dow) === -1) return out;
    var h = CLINIC.hours[dow];
    var now = new Date();
    var isToday = iso(now) === dateISO;
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var taken = {};
    all().forEach(function (b) {
      if (b.date === dateISO && b.doctorId === doctorId && b.status !== 'cancelled') taken[b.time] = true;
    });
    for (var m = h[0]; m + 30 <= h[1]; m += 30) {
      var t = pad(Math.floor(m / 60)) + ':' + pad(m % 60);
      out.push({ time: t, label: fmtTime(t), taken: !!taken[t], past: isToday && m <= nowMin + 30 });
    }
    return out;
  }

  function add(data) {
    load();
    var maxId = 1000;
    state.bookings.forEach(function (b) { var n = +String(b.id).replace('bk', ''); if (n > maxId) maxId = n; });
    var maxCode = 1200;
    state.bookings.forEach(function (b) { var n = +String(b.code).replace('LUM-', ''); if (n > maxCode) maxCode = n; });
    var b = {
      id: 'bk' + (maxId + 1), code: 'LUM-' + (maxCode + 1),
      name: data.name, phone: data.phone, age: data.age || '', notes: data.notes || '',
      serviceId: data.serviceId, doctorId: data.doctorId, date: data.date, time: data.time,
      status: 'new', reply: '', createdAt: new Date().toISOString()
    };
    state.bookings.push(b); save(); return b;
  }
  function update(id, patch) {
    load();
    for (var i = 0; i < state.bookings.length; i++) {
      if (state.bookings[i].id === id) { Object.keys(patch).forEach(function (k) { state.bookings[i][k] = patch[k]; }); save(); return state.bookings[i]; }
    }
    return null;
  }
  function byId(id) { return all().filter(function (b) { return b.id === id; })[0] || null; }
  function byCode(code, phone) {
    code = (code || '').trim().toUpperCase();
    phone = (phone || '').replace(/[^0-9]/g, '');
    return all().filter(function (b) { return b.code.toUpperCase() === code && String(b.phone).replace(/[^0-9]/g, '').slice(-9) === phone.slice(-9); })[0] || null;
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
      var sv = serviceById(b.serviceId); return s + (sv ? sv.fee : 0);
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
    CLINIC: CLINIC, DAYS: DAYS, MONTHS: MONTHS, SERVICES: SERVICES, DOCTORS: DOCTORS,
    load: load, save: save, reset: reset, all: all, add: add, update: update, byId: byId, byCode: byCode,
    serviceById: serviceById, doctorById: doctorById, doctorsFor: doctorsFor,
    slots: slots, nextDays: nextDays, stats: stats, perDay: perDay,
    iso: iso, parseISO: parseISO, fmtDate: fmtDate, fmtDateShort: fmtDateShort, fmtTime: fmtTime, pad: pad
  };
})();
