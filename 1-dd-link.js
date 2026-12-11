/* =========================================================================
   ضاد — ربط الطالب بمدرسه
   دخول المدرس بالإيميل وكلمة المرور + كود 6 حروف للطلاب
   الطالب: يكتب كود المدرس، يسجل اسمه وبياناته والصف ونوع الدرس،
   وبعد كده بيفتح على طول من غير كود.
   ملف مستقل: بيتحمّل جنب المنصة ومش بيلمس أي موديول تاني.
   ========================================================================= */
(function () {
  if (window.DDL) return;
  var V = 'link1';
  var OWNER_EMAIL = 'mr.mr.mr.mr.mahmoud.mr.mr.mr.mr@gmail.com';
  var GRADES = ['الأول الابتدائي', 'الثاني الابتدائي', 'الثالث الابتدائي', 'الرابع الابتدائي', 'الخامس الابتدائي', 'السادس الابتدائي', 'الأول الإعدادي', 'الثاني الإعدادي', 'الثالث الإعدادي', 'الأول الثانوي', 'الثاني الثانوي', 'الثالث الثانوي'];
  var TYPES = [{ k: 'center', n: 'سنتر' }, { k: 'group', n: 'مجموعة' }, { k: 'private', n: 'خاص' }, { k: 'online', n: 'أونلاين' }];
  var ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  var DDL = window.DDL = { ver: V, screen: '', pending: null, student: null, teacher: null, me: null };

  function A() { try { return window.fbAuth || (window.firebase && firebase.auth()); } catch (e) { return null; } }
  function D() { try { return window.fbDb || (window.firebase && firebase.firestore()); } catch (e) { return null; } }
  function FS() { try { return firebase.firestore; } catch (e) { return null; } }
  function norm(s) { return String(s == null ? '' : s).trim().toLowerCase(); }
  function code6() { var s = ''; for (var i = 0; i < 6; i++) s += ALPHA.charAt(Math.floor(Math.random() * ALPHA.length)); return s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(id) { return document.getElementById(id); }
  function S() { try { return (typeof St !== 'undefined') ? St : (window.St || null); } catch (e) { return window.St || null; } }
  function ownerDevice() { try { return localStorage.getItem('ddl_owner') === '1'; } catch (e) { return false; } }
  function setOwnerDevice() { try { localStorage.setItem('ddl_owner', '1'); } catch (e) { } }
  function gateOn() { try { document.documentElement.classList.add('ddl-gated'); } catch (e) { } var g = el('r4_gate'); if (g) DDL.landing(g); }
  function gateOff() { try { document.documentElement.classList.remove('ddl-gated'); } catch (e) { } }
  function toast(m) { try { if (window.Toast && Toast.show) return Toast.show(m); } catch (e) { } try { console.log('[DDL] ' + m); } catch (e) { } }

  /* ---------- CSS ---------- */
  function css() {
    if (el('ddlCss')) return;
    var s = document.createElement('style');
    s.id = 'ddlCss';
    s.textContent = [
      '#ddl_ov{position:fixed;inset:0;z-index:99993;direction:rtl;font-family:Cairo,Tajawal,sans-serif;display:flex;align-items:flex-start;justify-content:center;padding:18px 14px 30px;box-sizing:border-box;overflow:auto;background:linear-gradient(160deg,#3b0764 0%,#1E8A76 45%,#db2777 100%);color:#fff}',
      '#ddl_ov .ddl-c{position:relative;width:100%;max-width:420px;margin:auto 0}',
      '#ddl_ov .ddl-logo{width:74px;height:74px;margin:6px auto 10px;border-radius:24px;background:rgba(255,255,255,.18);border:1.5px solid rgba(255,255,255,.4);display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:900}',
      '#ddl_ov h2{margin:0 0 6px;font-size:23px;font-weight:900;text-align:center}',
      '#ddl_ov .ddl-sub{margin:0 0 16px;font-size:13.5px;line-height:1.9;opacity:.92;text-align:center}',
      '#ddl_ov .ddl-card{background:#fff;color:#1f2937;border-radius:20px;padding:16px;box-shadow:0 14px 34px rgba(0,0,0,.25);margin-bottom:12px}',
      '#ddl_ov label{display:block;font-size:13px;font-weight:800;color:#374151;margin:0 0 6px}',
      '#ddl_ov input,#ddl_ov select{width:100%;box-sizing:border-box;background:#f4f1f7;border:1.5px solid transparent;border-radius:12px;padding:13px 12px;font:700 15px Cairo,Tajawal,sans-serif;color:#111827;outline:0;margin-bottom:11px}',
      '#ddl_ov input:focus,#ddl_ov select:focus{background:#fff;border-color:#1E8A76;box-shadow:0 0 0 3px rgba(30,138,118,.15)}',
      '#ddl_ov input.ddl-code{text-align:center;letter-spacing:8px;font:900 26px/1.2 Cairo,monospace;text-transform:uppercase;direction:ltr;padding:16px 10px}',
      '#ddl_ov .ddl-btn{width:100%;border:0;border-radius:14px;padding:14px;font:800 16px Cairo,Tajawal,sans-serif;cursor:pointer;background:#1E8A76;color:#fff;box-shadow:0 8px 18px rgba(30,138,118,.3);margin-top:2px}',
      '#ddl_ov .ddl-btn:active{opacity:.9}',
      '#ddl_ov .ddl-btn2{width:100%;border:1.5px solid #e5e7eb;border-radius:14px;padding:12px;font:800 14.5px Cairo,Tajawal,sans-serif;cursor:pointer;background:#fff;color:#374151;margin-top:9px}',
      '#ddl_ov .ddl-link{display:block;width:100%;background:none;border:0;color:#fff;opacity:.9;font:700 13.5px Cairo,Tajawal,sans-serif;padding:12px 6px;cursor:pointer;text-decoration:underline}',
      '#ddl_ov .ddl-err{background:#fee2e2;color:#991b1b;border-radius:10px;padding:9px 11px;font-size:13px;font-weight:700;margin-bottom:10px;display:none}',
      '#ddl_ov .ddl-err.on{display:block}',
      '#ddl_ov .ddl-chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}',
      '#ddl_ov .ddl-chip{flex:1 1 44%;border:1.5px solid #e5e7eb;background:#fff;color:#374151;border-radius:12px;padding:12px 6px;font:800 14px Cairo,Tajawal,sans-serif;cursor:pointer}',
      '#ddl_ov .ddl-chip.on{background:#1E8A76;border-color:#1E8A76;color:#fff}',
      '#ddl_ov .ddl-teach{background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.32);border-radius:16px;padding:13px;text-align:center;margin-bottom:10px;font-size:14px;line-height:1.8}',
      '#ddl_ov .ddl-teach b{font-size:16px}',
      '#ddl_ov .ddl-who{display:flex;align-items:center;justify-content:center;gap:10px;background:rgba(255,255,255,.16);border:1.5px solid rgba(255,255,255,.3);border-radius:14px;padding:13px;margin-bottom:10px;font:800 15px Cairo,Tajawal,sans-serif;color:#fff;cursor:pointer;width:100%}',
      '#ddl_ov .ddl-who .em{font-size:22px}',
      '#ddl_ov .ddl-facts{background:#fff;color:#1f2937;border-radius:18px;padding:6px 14px;margin-bottom:12px}',
      '#ddl_ov .ddl-fact{display:flex;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid #f1f5f9;font-size:14px}',
      '#ddl_ov .ddl-fact:last-child{border-bottom:0}',
      '#ddl_ov .ddl-fact b{font-weight:900}',
      '#ddl_ov .ddl-busy{opacity:.6;pointer-events:none}',
      '#ddl_pill{position:fixed;bottom:16px;left:16px;z-index:9100;border:0;border-radius:999px;padding:12px 16px;background:#1E8A76;color:#fff;font:800 14.5px Cairo,Tajawal,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.28);cursor:pointer;display:none}',
      '#ddl_sheet{position:fixed;inset:0;z-index:99994;direction:rtl;font-family:Cairo,Tajawal,sans-serif;display:flex;align-items:flex-end;justify-content:center;background:rgba(15,23,42,.45)}',
      '#ddl_sheet .ddl-sh{width:100%;max-width:460px;max-height:88vh;overflow:auto;background:#fff;color:#1f2937;border-radius:22px 22px 0 0;padding:18px 16px 26px;box-sizing:border-box}',
      '#ddl_sheet h3{margin:0 0 4px;font-size:19px;font-weight:900}',
      '#ddl_sheet .ddl-mut{font-size:12.5px;color:#6b7280;margin:0 0 12px;line-height:1.8}',
      '#ddl_sheet .ddl-bigcode{font:900 34px/1.1 Cairo,monospace;letter-spacing:10px;direction:ltr;text-align:center;background:#ecfdf5;color:#065f46;border:2px dashed #34d399;border-radius:16px;padding:18px 8px;margin-bottom:12px}',
      '#ddl_sheet .ddl-row{display:flex;gap:8px;margin-bottom:10px}',
      '#ddl_sheet .ddl-row button{flex:1;border:0;border-radius:12px;padding:12px;font:800 14px Cairo,Tajawal,sans-serif;cursor:pointer;background:#1E8A76;color:#fff}',
      '#ddl_sheet .ddl-row button.gh{background:#f3f4f6;color:#374151}',
      '#ddl_sheet .ddl-st{border:1px solid #eef2f7;border-radius:14px;padding:11px 12px;margin-bottom:8px}',
      '#ddl_sheet .ddl-st .nm{font-weight:900;font-size:15px}',
      '#ddl_sheet .ddl-st .mt{font-size:12.5px;color:#6b7280;margin-top:3px;line-height:1.7}',
      '#ddl_sheet .ddl-empty{text-align:center;color:#6b7280;font-size:13.5px;padding:18px 8px;line-height:1.9}',
      'html.ddl-gated #r4_gate{display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important}',
      'html.ddl-gated #app{display:none!important}',
      '@media(max-width:420px){#ddl_ov h2{font-size:21px}#ddl_ov{padding:14px 12px 26px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------- overlay ---------- */
  function ov(html) { css(); var o = el('ddl_ov'); if (!o) { o = document.createElement('div'); o.id = 'ddl_ov'; document.body.appendChild(o); } o.innerHTML = '<div class="ddl-c">' + html + '</div>'; return o; }
  function closeOv() { var o = el('ddl_ov'); if (o) o.remove(); DDL.screen = ''; }
  DDL.busy = function () { return !!el('ddl_ov'); };
  DDL.ownsStudent = function () { return !!el('ddl_ov') || !!DDL.student; };

  function err(id, m) { var e = el(id); if (!e) return; e.textContent = m; e.className = 'ddl-err on'; }
  function errOff(id) { var e = el(id); if (e) e.className = 'ddl-err'; }

  /* ---------- buttons on the platform landing screen ---------- */
  DDL.landing = function (gateEl) {
    if (!gateEl || gateEl.querySelector('#ddl_goT')) return;
    var wrap = document.createElement('div');
    wrap.style.cssText = 'margin-top:10px;display:flex;flex-direction:column;gap:9px';
    wrap.innerHTML =
      '<button type="button" id="ddl_goS" class="gb" style="background:#fff;color:#1E8A76;border:0"><span>🎒 دخول الطالب بكود المدرس</span></button>' +
      '<button type="button" id="ddl_goT" class="gb" style="background:rgba(255,255,255,.16);color:#fff;border:1.5px solid rgba(255,255,255,.4);box-shadow:none"><span>🔑 دخول المالك بالإيميل (احتياطي)</span></button>';
    var fine = gateEl.querySelector('.fine');
    if (fine && fine.parentNode) fine.parentNode.insertBefore(wrap, fine); else gateEl.appendChild(wrap);
    el('ddl_goS').onclick = function () { DDL.openStudent(); };
    el('ddl_goT').onclick = function () { DDL.openOwner(); };
  };

  /* ---------- owner fallback (email + password) ---------- */
  DDL.openOwner = function () {
    DDL.screen = 'owner';
    ov('<div class="ddl-logo">ض</div><h2>دخول المالك</h2>' +
      '<p class="ddl-sub">ده دخول احتياطي لصاحب المنصة لو جوجل اتأخر أو فشل. المعلمين والطلاب بيدخلوا من فوق.</p>' +
      '<div class="ddl-card">' +
      '<div class="ddl-err" id="ddlErr"></div>' +
      '<label>إيميل المالك</label><input id="ddlEmail" type="email" inputmode="email" placeholder="' + esc(OWNER_EMAIL) + '" autocomplete="email" dir="ltr">' +
      '<label>كلمة المرور</label><input id="ddlPass" type="password" placeholder="كلمة المرور" autocomplete="current-password" dir="ltr">' +
      '<button type="button" class="ddl-btn" id="ddlGo">دخول</button>' +
      '<button type="button" class="ddl-btn2" id="ddlMake">أول مرة؟ اعمل كلمة مرور للمالك</button>' +
      '</div>' +
      '<button type="button" class="ddl-link" id="ddlBack">رجوع</button>');
    el('ddlBack').onclick = closeOv;
    el('ddlGo').onclick = function () { ownerSubmit(false); };
    el('ddlMake').onclick = function () { ownerSubmit(true); };
    el('ddlPass').onkeydown = function (e) { if (e.key === 'Enter') ownerSubmit(false); };
    var em = el('ddlEmail'); if (em) setTimeout(function () { try { em.focus(); } catch (e) { } }, 120);
  };

  function ownerSubmit(create) {
    var email = norm((el('ddlEmail') || {}).value), pass = (el('ddlPass') || {}).value || '';
    errOff('ddlErr');
    if (email !== OWNER_EMAIL) return err('ddlErr', 'الإيميل ده مش إيميل صاحب المنصة. المعلمين بيدخلوا بحساب Google من فوق.');
    if (pass.length < 6) return err('ddlErr', 'كلمة المرور 6 حروف على الأقل');
    var b = el('ddlGo'); if (b) { b.className = 'ddl-btn ddl-busy'; b.textContent = 'جاري...'; }
    var p = create ? A().createUserWithEmailAndPassword(email, pass) : A().signInWithEmailAndPassword(email, pass);
    p.then(function () { closeOv(); toast('أهلاً بيك'); }).catch(function (e) {
      var c = (e && e.code) || '', m = 'تعذر الدخول. جرّب تاني.';
      if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found') m = 'كلمة المرور غلط (أو لسه معملتش واحدة)';
      else if (c === 'auth/email-already-in-use') m = 'الإيميل ده معمول بيه حساب بالفعل. اكتب كلمة المرور واضغط دخول.';
      else if (c === 'auth/too-many-requests') m = 'محاولات كتير، استنى شوية';
      else if (c === 'auth/network-request-failed') m = 'مفيش إنترنت';
      err('ddlErr', m + (c ? ' (' + c + ')' : ''));
      if (b) { b.className = 'ddl-btn'; b.textContent = 'دخول'; }
    });
  }

  /* ---------- data: teachers ---------- */
  function newCode(uid) {
    var tries = 0;
    function attempt() {
      var c = code6();
      return D().collection('teachers').where('code', '==', c).limit(1).get().then(function (q) {
        if (!q.empty && q.docs[0].id !== uid) { tries++; if (tries < 8) return attempt(); throw new Error('code-clash'); }
        return c;
      });
    }
    return attempt();
  }

  function ensureTeacherDoc(user, name) {
    var ref = D().collection('teachers').doc(user.uid);
    return ref.get().then(function (d) {
      var x = d.exists ? (d.data() || {}) : null;
      if (x && x.code) {
        var upd = {};
        if (name && !x.name) upd.name = name;
        if (user.email && !x.email) upd.email = user.email;
        if (upd.name || upd.email) return ref.set(upd, { merge: true });
        return null;
      }
      return newCode(user.uid).then(function (c) {
        return ref.set({
          email: user.email || (x && x.email) || '',
          name: name || (x && x.name) || '',
          code: c, codeAt: Date.now(), createdAt: (x && x.createdAt) || Date.now(), updatedAt: Date.now()
        }, { merge: true });
      });
    });
  }

  function findTeacherByCode(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 6) return Promise.reject(new Error('bad-code'));
    return D().collection('teachers').where('code', '==', code).limit(1).get().then(function (q) {
      if (q.empty) return null;
      var d = q.docs[0], x = d.data() || {};
      return { tid: d.id, code: code, name: String(x.name || ''), email: String(x.email || '') };
    });
  }

  /* ---------- student: step 1 (code) ---------- */
  DDL.openStudent = function (errMsg) {
    DDL.screen = 'studentCode';
    ov('<div class="ddl-logo">ض</div><h2>دخول الطالب</h2>' +
      '<p class="ddl-sub">اكتب الكود اللي خدته من مدرسك (6 حروف أو أرقام).</p>' +
      '<div class="ddl-card">' +
      '<div class="ddl-err' + (errMsg ? ' on' : '') + '" id="ddlErr">' + esc(errMsg || '') + '</div>' +
      '<label>كود المدرس</label>' +
      '<input id="ddlCode" class="ddl-code" type="text" inputmode="latin" maxlength="6" placeholder="ABC123" autocomplete="off" autocapitalize="characters" spellcheck="false">' +
      '<button type="button" class="ddl-btn" id="ddlGo">التالي</button>' +
      '</div>' +
      '<button type="button" class="ddl-link" id="ddlBack">رجوع</button>');
    el('ddlBack').onclick = closeOv;
    var inp = el('ddlCode');
    inp.oninput = function () { inp.value = String(inp.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); };
    inp.onkeydown = function (e) { if (e.key === 'Enter') codeNext(); };
    el('ddlGo').onclick = codeNext;
    setTimeout(function () { try { inp.focus(); } catch (e) { } }, 120);
  };

  function codeNext() {
    var code = String((el('ddlCode') || {}).value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 6) return err('ddlErr', 'الكود 6 حروف أو أرقام');
    var b = el('ddlGo'); if (b) { b.className = 'ddl-btn ddl-busy'; b.textContent = 'بندور على المدرس...'; }
    findTeacherByCode(code).then(function (t) {
      if (!t) { DDL.openStudent('الكود ده مش موجود. راجع الكود مع مدرسك.'); return; }
      DDL.pending = t;
      openStudentForm(t);
    }).catch(function (e) {
      DDL.openStudent('تعذر التحقق من الكود. جرّب تاني. ' + ((e && e.code) || ''));
    });
  }

  /* ---------- student: step 2 (data) ---------- */
  function openStudentForm(t) {
    DDL.screen = 'studentForm';
    var opts = GRADES.map(function (g) { return '<option value="' + esc(g) + '">' + esc(g) + '</option>'; }).join('');
    var chips = TYPES.map(function (x, i) { return '<button type="button" class="ddl-chip' + (i === 0 ? ' on' : '') + '" data-t="' + x.k + '">' + x.n + '</button>'; }).join('');
    ov('<div class="ddl-logo">ض</div><h2>سجّل بياناتك</h2>' +
      '<div class="ddl-teach">هتكون مع<br><b>' + esc(t.name || 'مدرسك') + '</b></div>' +
      '<div class="ddl-card">' +
      '<div class="ddl-err" id="ddlErr"></div>' +
      '<label>اسمك بالكامل</label><input id="ddlName" type="text" placeholder="مثال: أحمد محمد علي" autocomplete="name">' +
      '<label>رقم موبايلك (أو موبايل ولي الأمر)</label><input id="ddlPhone" type="tel" inputmode="tel" placeholder="01xxxxxxxxx" dir="ltr">' +
      '<label>الصف</label><select id="ddlGrade">' + opts + '</select>' +
      '<label>نوع الدرس</label><div class="ddl-chips" id="ddlChips">' + chips + '</div>' +
      '<button type="button" class="ddl-btn" id="ddlGo">تسجيل ودخول</button>' +
      '</div>' +
      '<button type="button" class="ddl-link" id="ddlBack">رجوع للكود</button>');
    el('ddlBack').onclick = function () { DDL.openStudent(); };
    var chosen = TYPES[0].k;
    Array.prototype.forEach.call(el('ddlChips').querySelectorAll('.ddl-chip'), function (b) {
      b.onclick = function () {
        Array.prototype.forEach.call(el('ddlChips').querySelectorAll('.ddl-chip'), function (x) { x.className = 'ddl-chip'; });
        b.className = 'ddl-chip on'; chosen = b.getAttribute('data-t');
      };
    });
    el('ddlGo').onclick = function () { studentSubmit(t, chosen); };
  }

  function studentSubmit(t, typeKey) {
    var name = ((el('ddlName') || {}).value || '').trim();
    var phone = ((el('ddlPhone') || {}).value || '').trim();
    var grade = ((el('ddlGrade') || {}).value || '') || GRADES[0];
    errOff('ddlErr');
    if (name.length < 3) return err('ddlErr', 'اكتب اسمك بالكامل');
    if (!/^[0-9+\s-]{8,}$/.test(phone)) return err('ddlErr', 'اكتب رقم موبايل صحيح');
    var b = el('ddlGo'); if (b) { b.className = 'ddl-btn ddl-busy'; b.textContent = 'بنحفظ...'; }
    var label = TYPES.filter(function (x) { return x.k === typeKey; })[0];
    registerStudent(t, { name: name, phone: phone, grade: grade, type: typeKey, typeLabel: label ? label.n : typeKey })
      .then(function (rec) { DDL.student = rec; DDL.me = A().currentUser; studentHome(rec); toast('تم التسجيل، أهلاً بيك'); })
      .catch(function (e) {
        var c = (e && e.code) || '';
        var m = 'تعذر التسجيل. جرّب تاني.';
        if (c === 'permission-denied') m = 'السيرفر رفض الحفظ (' + c + ')';
        else if (c) m = m + ' (' + c + ')';
        err('ddlErr', m);
        if (b) { b.className = 'ddl-btn'; b.textContent = 'تسجيل ودخول'; }
      });
  }

  function registerStudent(t, d) {
    var user = A().currentUser;
    var p = user ? Promise.resolve(user) : A().signInAnonymously().then(function (c) { return c.user; });
    return p.then(function (u) {
      var ts = null; try { ts = FS().FieldValue.serverTimestamp(); } catch (e) { ts = Date.now(); }
      var rec = {
        name: d.name, phone: d.phone, grade: d.grade, lessonType: d.type, lessonTypeLabel: d.typeLabel,
        teacherId: t.tid, teacherName: t.name || '', active: true,
        registeredAt: ts, updatedAt: ts
      };
      return D().collection('students').doc(u.uid).set(rec, { merge: true }).then(function () {
        return D().collection('teachers').doc(t.tid).collection('members').doc(u.uid).set({
          uid: u.uid, name: d.name, phone: d.phone, grade: d.grade, lessonType: d.type,
          status: 'active', at: ts
        }, { merge: true });
      }).then(function () {
        return linkExisting(t.tid, u.uid, d).catch(function () { return null; });
      }).then(function () { return rec; });
    });
  }

  /* لو الطالب موجود أصلًا عند المدرس (ملف قديم) نربطه بدل ما يتكرر */
  function linkExisting(tid, uid, d) {
    return D().collection('teachers').doc(tid).get().then(function (doc) {
      if (!doc.exists) return null;
      var x = doc.data() || {};
      var list = [];
      try { list = (JSON.parse(x.people || '{}').students) || []; } catch (e) { list = []; }
      if (!list.length) return null;
      var ph = String(d.phone || '').replace(/[^0-9]/g, '');
      var nm = String(d.name || '').trim();
      var hit = null;
      for (var i = 0; i < list.length; i++) {
        var st = list[i] || {};
        var sph = String(st.phone || st.fatherPhone || st.parentPhone || '').replace(/[^0-9]/g, '');
        if (ph && sph && (sph.indexOf(ph) >= 0 || ph.indexOf(sph) >= 0)) { hit = st; break; }
      }
      if (!hit) {
        for (var j = 0; j < list.length; j++) {
          var st2 = list[j] || {};
          if (nm && String(st2.name || '').trim() === nm) { hit = st2; break; }
        }
      }
      if (!hit) return null;
      var exId = String(hit.id || hit.uid || '');
      if (!exId) return null;
      return D().collection('teachers').doc(tid).collection('members').doc(uid)
        .set({ existingStudentId: exId, existingStudentName: String(hit.name || ''), linkedAt: Date.now() }, { merge: true })
        .then(function () { return exId; });
    });
  }

  /* ---------- student home ---------- */
  function loadStudent(uid) {
    return D().collection('students').doc(uid).get().then(function (d) {
      if (!d.exists) return null;
      var x = d.data() || {};
      if (!x.teacherId) return null;
      return x;
    }).catch(function () { return null; });
  }

  function studentHome(rec) {
    DDL.screen = 'studentHome';
    var t = TYPES.filter(function (x) { return x.k === rec.lessonType; })[0];
    ov('<div class="ddl-logo">ض</div><h2>أهلاً ' + esc(rec.name) + '</h2>' +
      '<p class="ddl-sub">إنت داخل على المنصة باسمك، ومن غير كود تاني من دلوقتي.</p>' +
      '<div class="ddl-facts">' +
      '<div class="ddl-fact"><span>مدرسك</span><b>' + esc(rec.teacherName || '—') + '</b></div>' +
      '<div class="ddl-fact"><span>الصف</span><b>' + esc(rec.grade || '—') + '</b></div>' +
      '<div class="ddl-fact"><span>نوع الدرس</span><b>' + esc((t && t.n) || rec.lessonTypeLabel || '—') + '</b></div>' +
      '<div class="ddl-fact"><span>الموبايل</span><b dir="ltr">' + esc(rec.phone || '—') + '</b></div>' +
      '</div>' +
      '<div class="ddl-card" style="text-align:center">' +
      '<div style="font-size:15px;font-weight:900;margin-bottom:6px">دروسك وواجباتك</div>' +
      '<div style="font-size:13px;color:#6b7280;line-height:1.9">كل درس وواجب يبعتهولك مدرسك هيوصلك هنا حسب صفك ونوع درسك. أول ما ينزل واجب جديد هيظهر لك في اللوحة.</div>' +
      '</div>' +
      '<button type="button" class="ddl-link" id="ddlOut">تسجيل الخروج من الجهاز</button>');
    el('ddlOut').onclick = function () {
      if (!confirm('تخرج من حسابك على الجهاز ده؟ هتحتاج الكود تاني.')) return;
      try { A().signOut(); } catch (e) { }
      DDL.student = null; closeOv(); setTimeout(function () { location.reload(); }, 300);
    };
  }

  /* ---------- teacher panel ---------- */
  function showPill() {
    css();
    var p = el('ddl_pill');
    if (!p) { p = document.createElement('button'); p.id = 'ddl_pill'; p.type = 'button'; p.textContent = '🔑 كود الطلاب'; p.onclick = openSheet; document.body.appendChild(p); }
    p.style.display = 'block';
  }
  function hidePill() { var p = el('ddl_pill'); if (p) p.style.display = 'none'; }

  function teacherCode(uid) {
    return D().collection('teachers').doc(uid).get().then(function (d) {
      var x = d.exists ? (d.data() || {}) : {};
      if (x.code) return x.code;
      return newCode(uid).then(function (c) {
        return D().collection('teachers').doc(uid).set({ code: c, codeAt: Date.now() }, { merge: true }).then(function () { return c; });
      });
    });
  }

  function openSheet() {
    var u = A().currentUser; if (!u) return;
    var sheet = el('ddl_sheet');
    if (sheet) { sheet.remove(); return; }
    css();
    sheet = document.createElement('div'); sheet.id = 'ddl_sheet';
    sheet.innerHTML = '<div class="ddl-sh" id="ddl_sh"></div>';
    document.body.appendChild(sheet);
    sheet.onclick = function (e) { if (e.target === sheet) sheet.remove(); };
    var box = el('ddl_sh');
    box.innerHTML = '<h3>كود طلابك</h3><p class="ddl-mut">ابعت الكود ده لطلابك. الطالب بيكتبه مرة واحدة ويسجل بياناته، وبعد كده بيفتح المنصة على طول.</p><div style="text-align:center;color:#6b7280;font-size:13px;padding:14px">جاري التحميل...</div>';
    teacherCode(u.uid).then(function (code) {
      var isOwner = norm(u.email) === OWNER_EMAIL;
      box.innerHTML =
        '<h3>كود طلابك</h3>' +
        '<p class="ddl-mut">ابعت الكود ده لطلابك. الطالب بيكتبه مرة واحدة ويسجل اسمه وصفه ونوع درسه، وبعد كده بيفتح المنصة على طول من غير كود.</p>' +
        '<div class="ddl-bigcode" id="ddlCodeBox">' + esc(code) + '</div>' +
        '<div class="ddl-row"><button type="button" id="ddlCopy">📋 نسخ الكود</button><button type="button" id="ddlWa">📤 واتساب</button></div>' +
        '<div class="ddl-row"><button type="button" class="gh" id="ddlNew">🔄 تغيير الكود</button><button type="button" class="gh" id="ddlClose">إغلاق</button></div>' +
        '<h3 style="margin-top:16px">طلابك <span id="ddlCnt" style="font-size:13px;color:#6b7280;font-weight:700"></span></h3>' +
        '<div id="ddlRoster"><div class="ddl-empty">جاري التحميل...</div></div>' +
        (isOwner ? '<h3 style="margin-top:18px">كل المدرسين</h3><div id="ddlAllT"><div class="ddl-empty">جاري التحميل...</div></div>' : '');
      el('ddlClose').onclick = function () { sheet.remove(); };
      el('ddlCopy').onclick = function () {
        var txt = code;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(function () { toast('اتنسخ الكود'); }, function () { fallbackCopy(txt); }); return; }
        } catch (e) { }
        fallbackCopy(txt);
      };
      el('ddlWa').onclick = function () {
        var msg = 'كود دخولك على منصة ضاد: ' + code + '\nافتح ' + location.origin + ' واضغط «دخول الطالب بكود المدرس» واكتب الكود.';
        window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
      };
      el('ddlNew').onclick = function () {
        if (!confirm('تغيّر الكود؟ الطلاب اللي دخلوا بيه قبل كده هيفضلوا زي ما هم، لكن الكود القديم مش هينفع لحد جديد.')) return;
        el('ddlNew').textContent = '...';
        newCode(u.uid).then(function (c) {
          return D().collection('teachers').doc(u.uid).set({ code: c, codeAt: Date.now() }, { merge: true }).then(function () { code = c; });
        }).then(function () {
          el('ddlCodeBox').textContent = code;
          el('ddlNew').textContent = '🔄 تغيير الكود';
          toast('الكود اتغير');
        }).catch(function (e) { el('ddlNew').textContent = '🔄 تغيير الكود'; toast('تعذر تغيير الكود'); });
      };
      loadRoster(u.uid);
      if (isOwner) loadAllTeachers();
    }).catch(function (e) {
      box.innerHTML = '<h3>كود طلابك</h3><div class="ddl-empty">تعذر تحميل الكود.<br>' + esc((e && e.code) || '') + '</div>';
    });
  }

  function fallbackCopy(txt) {
    try {
      var i = document.createElement('textarea'); i.value = txt; i.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(i); i.select();
      document.execCommand('copy'); i.remove(); toast('اتنسخ الكود');
    } catch (e) { toast('انسخ الكود: ' + txt); }
  }

  function loadRoster(uid) {
    var box = el('ddlRoster'); if (!box) return;
    D().collection('teachers').doc(uid).collection('members').get().then(function (q) {
      var rows = [];
      q.forEach(function (d) { rows.push(d.data() || {}); });
      rows.sort(function (a, b) { return String(a.name || '').localeCompare(String(b.name || ''), 'ar'); });
      var c = el('ddlCnt'); if (c) c.textContent = '(' + rows.length + ')';
      if (!rows.length) { box.innerHTML = '<div class="ddl-empty">لسه مفيش طلاب دخلوا بالكود.<br>ابعت الكود لطلابك وهتلاقيهم هنا.</div>'; return; }
      box.innerHTML = rows.map(function (x) {
        var t = TYPES.filter(function (y) { return y.k === x.lessonType; })[0];
        return '<div class="ddl-st"><div class="nm">' + esc(x.name || '—') + '</div>' +
          '<div class="mt">' + esc(x.grade || '') + (t ? ' · ' + t.n : '') + (x.phone ? ' · <span dir="ltr">' + esc(x.phone) + '</span>' : '') + '</div></div>';
      }).join('');
    }).catch(function (e) {
      box.innerHTML = '<div class="ddl-empty">تعذر تحميل الطلاب (' + esc((e && e.code) || '') + ')</div>';
    });
  }

  function loadAllTeachers() {
    var box = el('ddlAllT'); if (!box) return;
    D().collection('teachers').limit(60).get().then(function (q) {
      var rows = [];
      q.forEach(function (d) { var x = d.data() || {}; rows.push({ email: x.email || d.id, code: x.code || '—' }); });
      if (!rows.length) { box.innerHTML = '<div class="ddl-empty">مفيش مدرسين</div>'; return; }
      box.innerHTML = rows.map(function (x) {
        return '<div class="ddl-st"><div class="nm" dir="ltr" style="text-align:right">' + esc(x.email) + '</div><div class="mt">كود: <b dir="ltr">' + esc(x.code) + '</b></div></div>';
      }).join('');
    }).catch(function (e) { box.innerHTML = '<div class="ddl-empty">تعذر تحميل المدرسين (' + esc((e && e.code) || '') + ')</div>'; });
  }

  /* ---------- app glue ---------- */
  function patch() {
    var A2 = window.AUTH2;
    if (A2 && !A2.__ddlPatched) {
      A2.__ddlPatched = 1;
      var sIn = A2.studentIn;
      A2.studentIn = function (user) {
        try { if (DDL.ownsStudent()) return Promise.resolve(); } catch (e) { }
        return sIn.apply(this, arguments);
      };
    }
  }

  function ensureMyCode() {
    try {
      var u = A() && A().currentUser;
      var st0 = S();
      if (!u || !st0 || !st0.currentTeacher) return;
      if (DDL.codeFor === u.uid) return;
      DDL.codeFor = u.uid;
      teacherCode(u.uid).catch(function () { DDL.codeFor = ''; });
    } catch (e) { }
  }

  function tickPill() {
    try {
      var u = A() && A().currentUser;
      if (!u) {
        hidePill();
        var g = document.getElementById('r4_gate');
        if (g) DDL.landing(g);
        return;
      }
      var st = S();
      if (!st || !st.currentTeacher) { hidePill(); return; }
      showPill(); ensureMyCode();
    } catch (e) { }
  }

  function boot() {
    if (!A() || !D() || !S() || !window.AUTH2) { setTimeout(boot, 250); return; }
    patch();
    try { if (ownerDevice()) gateOff(); else if (!A().currentUser) gateOn(); } catch (e) { }
    try {
      A().onAuthStateChanged(function (u) {
        DDL.me = u || null;
        try {
          if (!u) {
            DDL.student = null; DDL.teacher = null; DDL.codeFor = ''; hidePill();
            if (!ownerDevice()) gateOn(); else gateOff();
            return;
          }
          var em = norm(u.email);
          if (em === OWNER_EMAIL) { setOwnerDevice(); gateOff(); closeOv(); return; }
          var anon = (u.providerData || []).length === 0 || (u.isAnonymous === true);
          if (!anon) { gateOff(); closeOv(); return; }
          loadStudent(u.uid).then(function (rec) {
            if (rec) { DDL.student = rec; studentHome(rec); }
          });
        } catch (e) { }
      });
    } catch (e) { }
    setInterval(tickPill, 1200);
    try { window.DDL_READY = 1; } catch (e) { }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
