/* منصتي — Mansati
   auth.js : الحساب والدخول بجوجل + المزامنة مع فايربيز.
   الملف ده جاهز بالكامل، وناقص بس القيم بتاعة مشروع فايربيز تحت (FIREBASE_CONFIG).
   طول ما القيم فاضية، الموقع شغال زي ما هو: كل حاجة على الجهاز، ومفيش أي اتصال بحساب. */
'use strict';

/* ---------- مكان القيم: تتنسخ من Firebase Console → Project settings ---------- */
var FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAM4uXg47nBskWAZlHq9lhnIXSQG32uR_4',
  authDomain: 'smart-77298.firebaseapp.com',
  projectId: 'smart-77298',
  storageBucket: 'smart-77298.firebasestorage.app',
  messagingSenderId: '250482350271',
  appId: '1:250482350271:web:382fa800fa570583484e0a'
};

var Cloud = {
  user: null,          /* {uid, email, name} */
  ready: false,
  busy: false,
  err: '',
  state: 'off',        /* off | loading | ready | error — الحفظ مسموح في ready بس */
  _sdk: null,
  _pushTimer: null,
  _lastPushed: '',
  _cloudStudents: -1,  /* عدد الطلاب اللي على السيرفر آخر مرة قاريناه */
  _allowEmpty: false,  /* لازم تأكيد صريح قبل ما نكتب صفر طلاب فوق بيانات موجودة */

  /* الحفظ على السيرفر مسموح بس لما بيانات الحساب تكون اتقرت بنجاح */
  canSave: function(){
    if(!this.user) return true;      /* مفيش حساب = شغل على الجهاز زي الأول */
    return this.state === 'ready';
  },

  configured: function(){
    return !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.appId);
  },

  /* تحميل مكتبات فايربيز عند الحاجة بس (مش بتتحمّل لو الإعداد فاضي) */
  load: function(cb){
    if(this._sdk){ cb(null, this._sdk); return; }
    var self = this;
    var urls = [
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js'
    ];
    var i = 0;
    function next(){
      if(i >= urls.length){
        try{
          var app = firebase.apps && firebase.apps.length ? firebase.app() : firebase.initializeApp(FIREBASE_CONFIG);
          self._sdk = {app: app, auth: firebase.auth(), db: firebase.firestore()};
          cb(null, self._sdk);
        }catch(e){ cb(e || new Error('firebase init')); }
        return;
      }
      var s = document.createElement('script');
      s.src = urls[i++];
      s.onload = next;
      s.onerror = function(){ cb(new Error('مكتبة فايربيز مش راضية تتحمّل — اتأكد من الإنترنت.')); };
      document.head.appendChild(s);
    }
    next();
  },

  /* بيبدأ مع فتح الموقع: لو فيه حساب مسجّل من قبل، بيرجّع بياناته */
  start: function(){
    if(!this.configured()) return;
    var self = this;
    this.load(function(e, sdk){
      if(e){ self.err = String(e.message || e); return; }
      self.ready = true;
      sdk.auth.onAuthStateChanged(function(u){
        if(!u){ self.user = null; if(parseHash().name === 'settings') render(); return; }
        self.user = {uid: u.uid, email: u.email || '', name: u.displayName || ''};
        self.state = 'loading'; self.err = '';
        if(parseHash().name === 'settings') render();
        self.pull(u.uid, function(res){
          if(res && res.ok && res.data){
            Store.account = u.uid;
            db = normalize(res.data);
            Store.write(db);
            self.state = 'ready';
            render();
            return;
          }
          if(res && res.ok && res.empty){
            /* حساب جديد فعلاً — مساحة فاضية، ونسأله ينقل بيانات الجهاز */
            Store.account = u.uid;
            self.state = 'ready';
            var guest = Store.read('');
            if(guest && ((guest.students || []).length || (guest.groups || []).length)){
              openSheet('حساب جديد',
                '<p class="muted">الحساب ده فاضي. تحب تنقل بيانات الجهاز (طلابك ومجموعاتك) للحساب؟</p>' +
                '<div style="display:flex;gap:8px;margin-top:14px">' +
                '<button class="btn" style="flex:1" data-act="cloudMigrate">انقل بياناتي</button>' +
                '<button class="btn ghost" style="flex:1" data-act="cloudFresh">ابدأ فاضي</button></div>');
            } else {
              db = seedData(); saveDB(); render();
            }
            return;
          }
          /* أي فشل: بنقفل الحفظ على السيرفر وبنسيب بيانات الجهاز زي ما هي */
          self.state = 'error';
          Store.account = '';
          if(!self.err) self.err = 'مقدرتش أقرا بيانات الحساب، فالحفظ على السيرفر متوقف لحد ما نتأكد.';
          render();
        });
      });
    });
  },

  signIn: function(){
    var self = this;
    if(!this.configured()){
      toast('الدخول بجوجل لسه مش متفعّل — محتاج إعداد فايربيز');
      return;
    }
    this.busy = true; this.err = ''; render();
    this.load(function(e, sdk){
      if(e){ self.busy = false; self.err = String(e.message || e); render(); return; }
      self.ready = true;
      var provider = new firebase.auth.GoogleAuthProvider();
      sdk.auth.signInWithPopup(provider).then(function(){
        self.busy = false; render();
      }).catch(function(err){
        var c0 = (err && err.code) || '';
        if(c0 === 'auth/popup-blocked' || c0 === 'auth/operation-not-supported-in-this-environment' || c0 === 'auth/cancelled-popup-request'){
          /* على الموبايل النافذة بتتحجب كتير — بنحوّل الصفحة بدالها */
          sdk.auth.signInWithRedirect(provider).catch(function(e2){
            self.busy = false;
            self.err = 'الدخول فشل' + (e2 && e2.code ? ' (' + e2.code + ')' : '') + '.';
            render();
          });
          return;
        }
        self.busy = false;
        var c = c0;
        if(c === 'auth/popup-blocked'){ self.err = 'المتصفح منع النافذة. جرّب تاني.'; }
        else if(c === 'auth/unauthorized-domain'){ self.err = 'دومين الموقع مش مضاف في Authorized domains في فايربيز.'; }
        else if(c === 'auth/operation-not-allowed'){ self.err = 'الدخول بجوجل مش مفعّل في Firebase → Authentication.'; }
        else { self.err = 'الدخول فشل' + (c ? ' (' + c + ')' : '') + (err && err.message ? ': ' + err.message : ''); }
        render();
      });
    });
  },

  signOut: function(){
    var self = this;
    if(!this.ready || !this._sdk){ this.user = null; Store.account = ''; loadDB(''); render(); return; }
    this._sdk.auth.signOut().then(function(){
      self.user = null; self.state = 'off'; self._cloudStudents = -1; self.err = '';
      Store.account = ''; loadDB(''); toast('خرجت من الحساب'); render();
    }).catch(function(){ toast('مقدرتش أخرج — جرّب تاني'); });
  },

  /* قراءة بيانات الحساب من فايربيز.
     النتيجة: {ok:true, data} أو {ok:true, empty:true} أو {ok:false} — والفشل مش حساب فاضي. */
  pull: function(uid, cb){
    var self = this;
    if(!this._sdk){ cb({ok:false, reason:'no-sdk'}); return; }
    this.state = 'loading';
    this._sdk.db.collection('teachers').doc(uid).get().then(function(snap){
      if(!snap || !snap.exists){ self._cloudStudents = 0; cb({ok:true, empty:true}); return; }
      var d = snap.data();
      if(!d || !d.data || !Array.isArray(d.data.students)){
        self.state = 'error';
        self.err = 'بيانات الحساب على السيرفر شكلها مش سليم، فالحفظ على السيرفر متوقف لحد ما نتأكد — عشان مانكتبش فوق بياناتك. بياناتك على جهازك زي ما هي.';
        cb({ok:false, reason:'bad-shape'});
        return;
      }
      self._cloudStudents = d.data.students.length;
      cb({ok:true, data:d.data});
    }).catch(function(e){
      self.state = 'error';
      self.err = 'مقدرتش أقرا بيانات الحساب' + (e && e.code ? ' (' + e.code + ')' : '') +
        ' — الحفظ على السيرفر متوقف لحد ما نتأكد، وبياناتك محفوظة على جهازك.';
      cb({ok:false, reason:'read-failed'});
    });
  },

  /* كتابة بيانات الحساب في فايربيز (بتتأخر شوية عشان مش بنكتب مع كل حرف) */
  push: function(uid, data){
    var self = this;
    if(!this._sdk || !uid) return;
    clearTimeout(this._pushTimer);
    this._pushTimer = setTimeout(function(){
      if(!self.canSave()) return;   /* fail-closed: مفيش كتابة على السيرفر قبل ما نتأكد من البيانات */
      var payload = cloudPayload(data);
      var raw;
      try{ raw = JSON.stringify(payload); }catch(e){ self.err = 'البيانات كبيرة على المزامنة.'; return; }
      if(raw === self._lastPushed) return;
      /* حماية من كتابة صفر طلاب فوق بيانات موجودة على السيرفر */
      var nStudents = (payload.students || []).length;
      if(nStudents === 0 && self._cloudStudents > 0 && !self._allowEmpty){
        self.blockedEmpty = true;
        self.err = 'الحساب عليه ' + self._cloudStudents + ' طالب على السيرفر، ومفيش ولا طالب على الجهاز دلوقتي — ' +
          'مش هكتب صفر فوق بياناتك. راجع بياناتك، ولو انت فعلًا عايز تفضّي الحساب دوس الزرار اللي تحت.';
        if(parseHash().name === 'settings') render();
        return;
      }
      /* حد مستند فايربيز 1 ميجابايت — بنحمي قبل ما الحفظ يفشل في صمت */
      if(raw.length > CLOUD_LIMIT){
        self.over = true;
        self.err = 'البيانات قرّبت من حد المزامنة (' + Math.round(raw.length/1024) + ' ك.ب من ' +
          Math.round(CLOUD_LIMIT/1024) + ' ك.ب). البيانات محفوظة على جهازك، بس مش بتتزامن لحد ما تشيل حاجات قديمة.';
        if(parseHash().name === 'settings') render();
        return;
      }
      self.over = false;
      self._lastPushed = raw;
      self._sdk.db.collection('teachers').doc(uid).set({
        data: payload, updatedAt: Date.now(), email: (self.user || {}).email || '', bytes: raw.length
      }).then(function(){
        self._cloudStudents = nStudents;
        self._allowEmpty = false;
        self.blockedEmpty = false;
        if(self.err){ self.err = ''; if(parseHash().name === 'settings') render(); }
      }).catch(function(e){
        self.err = 'الحفظ على السيرفر فشل' + (e && e.message ? ': ' + e.message : '') + ' — البيانات محفوظة على جهازك.';
        if(parseHash().name === 'settings') render();
      });
    }, 2500);
  }
};

/* ---------- حدود المزامنة ---------- */
var CLOUD_LIMIT = 700 * 1024;   /* نسيب هامش أمان تحت حد المستند 1 ميجابايت */

/* اللي بيتزامن: البيانات المنظمة بس.
   صور صفحات الكتب الإلكترونية ومفتاح چيميناي بيفضلوا على الجهاز (حد المستند 1 ميجا، والمفتاح سر). */
function cloudPayload(src){
  var copy;
  try{ copy = JSON.parse(JSON.stringify(src)); }catch(e){ return {}; }
  (copy.ebooks || []).forEach(function(b){
    (b.pages || []).forEach(function(p){ if(p && p.img) p.img = ''; });
  });
  if(copy.settings) delete copy.settings.geminiKey;
  return copy;
}

/* ---------- شاشة الحساب في الإعدادات ---------- */
function accountCard(){
  var out = '<div class="card"><h3>الحساب</h3>';
  if(!Cloud.configured()){
    out += '<p class="muted">الدخول بجوجل لسه مش متفعّل. لما نجهّز مشروع فايربيز ونحط قيمه، الزرار ده هيشتغل، وكل مدرس هيلاقي طلابه وملازمه لوحده.</p>' +
      '<button class="btn ghost block" style="margin-top:10px" data-act="cloudSignIn">دخول بجوجل</button>';
  } else if(Cloud.user){
    out += '<div class="kv"><span>الحساب</span><b>' + esc(Cloud.user.email || Cloud.user.name || '—') + '</b></div>' +
      '<div class="kv"><span>المعرّف</span><b>' + esc(Cloud.user.uid.slice(0, 8)) + '</b></div>' +
      '<p class="muted" style="margin-top:8px">بياناتك بتتزامن مع حسابك: الطلاب، المجموعات، الدروس، المدفوعات، الحضور، الملازم، ونصوص الكتب. صور صفحات الكتب بتفضل على الجهاز.</p>' +
      '<button class="btn ghost block" style="margin-top:10px" data-act="cloudSignOut">خروج من الحساب</button>';
  } else {
    out += '<p class="muted">ادخل بجوجل عشان بياناتك تفضل معاك على أي موبايل، وكل مدرس يبقى له طلابه لوحده.</p>' +
      '<button class="btn block" style="margin-top:10px" data-act="cloudSignIn">' + (Cloud.busy ? 'بيدخل...' : 'دخول بجوجل') + '</button>';
  }
  if(Cloud.err) out += '<p style="color:#A6372C;font-size:13px;margin-top:8px">' + esc(Cloud.err) + '</p>';
  if(Cloud.blockedEmpty) out += '<button class="btn ghost block" style="margin-top:8px;color:var(--red)" data-act="cloudAllowEmpty">متأكد: امسح بيانات الحساب من السيرفر</button>';
  return out + '</div>';
}

ACT.cloudSignIn = function(){ Cloud.signIn(); };
ACT.cloudAllowEmpty = function(){
  Cloud._allowEmpty = true; Cloud.blockedEmpty = false; Cloud.err = '';
  saveDB(); toast('هيتمسح من السيرفر بس، بيانات جهازك زي ما هي'); render();
};
ACT.cloudSignOut = function(){ Cloud.signOut(); };
ACT.cloudMigrate = function(){
  var guest = Store.read('');
  if(guest){
    db = normalize(guest);
    Store.write(db);
    saveDB();
  }
  closeSheet(); toast('اتنقلت بياناتك للحساب'); render();
};
ACT.cloudFresh = function(){
  db = seedData(); saveDB(); closeSheet(); toast('بدأت مساحة فاضية'); render();
};

/* يبدأ لوحده بعد ما الموقع يفتح */
document.addEventListener('DOMContentLoaded', function(){ setTimeout(function(){ Cloud.start(); }, 300); });
