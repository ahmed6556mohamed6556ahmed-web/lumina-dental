/* Lumina Dental — backend client (Supabase) */
window.Api = (function () {
  'use strict';
  var BASE = 'https://nrkczqkutlsycruvgemb.supabase.co';
  var KEY = 'sb_publishable_RTKZ2qKVAWl4jJNTGmDkjA_cy3aTpZi';
  var TOKEN_KEY = 'lumina.staff.token';

  function token() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) {
    try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); } catch (e) {}
  }

  function headers(auth) {
    return {
      'apikey': KEY,
      'Authorization': 'Bearer ' + ((auth && token()) || KEY),
      'Content-Type': 'application/json'
    };
  }

  function norm(r) {
    if (!r) return null;
    return {
      id: r.id, code: r.code, name: r.name, phone: r.phone, age: r.age || '',
      notes: r.notes || '', serviceId: r.service_id, doctorId: r.doctor_id,
      date: r.appt_date, time: r.appt_time, status: r.status,
      reply: r.reply || '', createdAt: r.created_at, price: (r.price === null || r.price === undefined) ? null : +r.price,
      paymentMethod: r.payment_method || ''
    };
  }

  function toDb(p) {
    var o = {};
    if (p.name !== undefined) o.name = p.name;
    if (p.phone !== undefined) o.phone = p.phone;
    if (p.age !== undefined) o.age = p.age;
    if (p.notes !== undefined) o.notes = p.notes;
    if (p.serviceId !== undefined) o.service_id = p.serviceId;
    if (p.doctorId !== undefined) o.doctor_id = p.doctorId;
    if (p.date !== undefined) o.appt_date = p.date;
    if (p.time !== undefined) o.appt_time = p.time;
    if (p.status !== undefined) o.status = p.status;
    if (p.reply !== undefined) o.reply = p.reply;
    if (p.price !== undefined) o.price = p.price;
    if (p.paymentMethod !== undefined) o.payment_method = p.paymentMethod;
    return o;
  }

  function fail(res) {
    return res.text().then(function (t) {
      var msg = 'حصل خطأ في الاتصال، جرّب تاني';
      try {
        var j = JSON.parse(t);
        msg = j.message || j.msg || j.hint || msg;
      } catch (e) {}
      var err = new Error(msg);
      err.status = res.status;
      throw err;
    });
  }

  function json(res) {
    if (!res.ok) return fail(res);
    if (res.status === 204) return null;
    return res.text().then(function (t) { return t ? JSON.parse(t) : null; });
  }

  function rpc(fn, args, auth) {
    return fetch(BASE + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: headers(auth), body: JSON.stringify(args || {})
    }).then(json);
  }

  /* ---------- public (visitor) ---------- */

  function createBooking(d) {
    return rpc('lumina_create', {
      p_name: d.name, p_phone: d.phone, p_age: d.age || '', p_notes: d.notes || '',
      p_service: d.serviceId, p_doctor: d.doctorId, p_date: d.date, p_time: d.time
    }).then(function (rows) { return norm(rows && rows[0]); });
  }

  function getBooking(code, phone) {
    return rpc('lumina_booking', { p_code: code, p_phone: phone })
      .then(function (rows) { return norm(rows && rows[0]); });
  }

  function reschedule(code, phone, date, time) {
    return rpc('lumina_reschedule', { p_code: code, p_phone: phone, p_date: date, p_time: time })
      .then(function (rows) { return norm(rows && rows[0]); });
  }

  function cancelBooking(code, phone) {
    return rpc('lumina_cancel', { p_code: code, p_phone: phone })
      .then(function (rows) { return norm(rows && rows[0]); });
  }

  function busy(fromISO, toISO) {
    return rpc('lumina_busy', { p_from: fromISO, p_to: toISO });
  }

  /* ---------- staff ---------- */

  function login(email, password) {
    var em = String(email || '').trim().toLowerCase();
    if (em.indexOf('@') === -1) em = em + '@lumina-dental.com';
    return fetch(BASE + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: em, password: password })
    }).then(function (res) {
      return res.text().then(function (t) {
        var j = {};
        try { j = JSON.parse(t) || {}; } catch (e) {}
        if (!res.ok || !j.access_token) {
          var m = j.error_description || j.msg || j.error || '';
          if (/confirm/i.test(m)) m = 'الإيميل مش مفعّل';
          else if (/invalid/i.test(m)) m = 'بيانات الدخول غير صحيحة';
          else if (!m) m = 'تعذر تسجيل الدخول، جرّب تاني';
          var err = new Error(m); err.status = res.status; throw err;
        }
        setToken(j.access_token);
        return j;
      });
    });
  }

  function logout() { setToken(''); }
  function isStaff() { return !!token(); }

  function listBookings() {
    return fetch(BASE + '/rest/v1/lumina_bookings?select=*&order=appt_date.asc', { headers: headers(true) })
      .then(function (res) {
        if (res.status === 401 || res.status === 403) { setToken(''); }
        return json(res);
      })
      .then(function (rows) { return (rows || []).map(norm); });
  }

  function updateBooking(id, patch) {
    return fetch(BASE + '/rest/v1/lumina_bookings?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      headers: (function () { var h = headers(true); h['Prefer'] = 'return=representation'; return h; })(),
      body: JSON.stringify(toDb(patch))
    }).then(function (res) {
      if (res.status === 401 || res.status === 403) { setToken(''); }
      return json(res);
    }).then(function (rows) { return norm(rows && rows[0]); });
  }


  /* ---------- patient medical notes ---------- */
  function getPatientNote(phone) {
    return rpc('lumina_patient_note_get', { p_phone: phone }, true)
      .then(function (o) { return (o && o.notes) ? o.notes : ''; });
  }
  function savePatientNote(phone, notes) {
    return rpc('lumina_patient_note_save', { p_phone: phone, p_notes: notes }, true);
  }

  /* ---------- clinic config (name, logo, services) ---------- */
  var cfgPromise = null;
  function config() {
    if (!cfgPromise) {
      cfgPromise = rpc('lumina_public_config', {}).catch(function (e) { cfgPromise = null; throw e; });
    }
    return cfgPromise;
  }
  function keep(c) { cfgPromise = Promise.resolve(c); return c; }
  function saveSettings(p) { return rpc('lumina_settings_save', { p: p }, true).then(keep); }
  function saveService(svc) { return rpc('lumina_service_save', { p: svc }, true).then(keep); }
  function deleteService(id) { return rpc('lumina_service_delete', { p_id: id }, true).then(keep); }
  function saveDoctor(doc) { return rpc('lumina_doctor_save', { p: doc }, true).then(keep); }
  function deleteDoctor(id) { return rpc('lumina_doctor_delete', { p_id: id }, true).then(keep); }
  function setPrice(id, price) { return rpc('lumina_booking_price', { p_id: id, p_price: price }, true); }
  function payBooking(id, price, method) {
    return rpc('lumina_booking_pay', { p_id: id, p_price: price, p_method: method || '' }, true);
  }
  function notifyTest() {
    var topic = (window.Lumina && window.Lumina.CLINIC && window.Lumina.CLINIC.ntfyTopic || '').trim();
    if (!topic) return Promise.reject(new Error('اكتب موضوع الإشعارات الأول'));
    return fetch('https://ntfy.sh/' + encodeURIComponent(topic), {
      method: 'POST',
      headers: { 'Title': 'Lumina Dental', 'Priority': 'default', 'Tags': 'white_check_mark' },
      body: 'إشعار تجريبي من لوحة العيادة — الإشعارات شغالة ✅'
    }).then(function (res) {
      if (!res.ok) throw new Error('الإشعار ما وصلش، جرّب تاني');
      return true;
    });
  }
  function uploadLogo(file) {
    var ext = (file.name.split('.').pop() || 'png').toLowerCase();
    var path = 'logo-' + Date.now() + '.' + ext;
    return fetch(BASE + '/storage/v1/object/clinic/' + path, {
      method: 'POST',
      headers: {
        'apikey': KEY, 'Authorization': 'Bearer ' + token(),
        'Content-Type': file.type || 'image/png', 'x-upsert': 'true'
      },
      body: file
    }).then(function (res) {
      if (!res.ok) return fail(res);
      return BASE + '/storage/v1/object/public/clinic/' + path;
    });
  }

  return {
    createBooking: createBooking, getBooking: getBooking, reschedule: reschedule,
    cancelBooking: cancelBooking, busy: busy, login: login, logout: logout,
    isStaff: isStaff, listBookings: listBookings, updateBooking: updateBooking,
    config: config, saveSettings: saveSettings, saveService: saveService,
    deleteService: deleteService, uploadLogo: uploadLogo, notifyTest: notifyTest, setPrice: setPrice, payBooking: payBooking, saveDoctor: saveDoctor, deleteDoctor: deleteDoctor, norm: norm,
    getPatientNote: getPatientNote, savePatientNote: savePatientNote
  };
})();
