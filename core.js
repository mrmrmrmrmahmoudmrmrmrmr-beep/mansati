/* منصتي — Mansati
   core.js : البيانات والتخزين والأدوات المشتركة
   كل البيانات محفوظة على الجهاز نفسه (localStorage). مفيش حساب ولا سيرفر. */
'use strict';

var DB_KEY = 'mansati.v1';
var DB_VER = 1;

/* ---------- مكان واحد للقراءة والكتابة ----------
   كل البيانات (طلاب، مجموعات، دروس، مدفوعات، ملازم، كتب، إعدادات) بتتقرا وتتكتب من هنا بس.
   Store.account فاضي = مساحة الجهاز الحالية. أول ما يبقى في حساب لكل مدرس،
   بنحط معرّفه هنا وتلقائيًا كل حاجة بقت في مساحة لوحدها، من غير ما نلمس أي صفحة تانية. */
var Store = {
  account: '',
  key: function(acc){
    var a = (acc === undefined ? this.account : acc);
    return a ? (DB_KEY + '.' + a) : DB_KEY;
  },
  read: function(acc){
    try{
      var raw = localStorage.getItem(this.key(acc));
      return raw ? JSON.parse(raw) : null;
    }catch(e){ return null; }
  },
  write: function(data, acc){
    try{ localStorage.setItem(this.key(acc), JSON.stringify(data)); return true; }
    catch(e){ console.warn('تعذر الحفظ', e); return false; }
  },
  clear: function(acc){
    try{ localStorage.removeItem(this.key(acc)); return true; }catch(e){ return false; }
  },
  has: function(acc){ return !!localStorage.getItem(this.key(acc)); }
};

/* ---------- أدوات صغيرة ---------- */
function uid(p){ return (p||'') + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2,6); }
function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function pad(n){ return n<10 ? '0'+n : ''+n; }
function todayISO(){
  var d = new Date();
  return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
}
function monthOf(iso){ return (iso||'').slice(0,7); }
function thisMonth(){ return todayISO().slice(0,7); }
function fmtDate(iso){
  if(!iso) return '';
  var p = iso.split('-');
  if(p.length<3) return iso;
  return p[2]+'/'+p[1]+'/'+p[0];
}
function fmtLong(iso){
  if(!iso) return '';
  var d = new Date(iso+'T00:00:00');
  var days = ['الأحد','الاتنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  var months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return days[d.getDay()]+' ' + d.getDate() + ' ' + months[d.getMonth()];
}
function money(n){
  n = Number(n)||0;
  return n.toLocaleString('en-US') + ' ج.م';
}
function num(n){ return (Number(n)||0).toLocaleString('en-US'); }
function arMonth(m){
  var names = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var p = (m||thisMonth()).split('-');
  return names[(Number(p[1])||1)-1] + ' ' + p[0];
}
function daysBack(n){
  var out = [], d = new Date();
  for(var i=0;i<n;i++){
    var x = new Date(d.getTime() - i*86400000);
    out.push(x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate()));
  }
  return out;
}

/* ---------- البيانات التجريبية ---------- */
/* أسماء وأرقام واقعية قابلة للتعديل، مش موسومة بكلمة "تجريبي". */
function seedData(){
  var s = 20261210;
  function rnd(){ s = (s*1103515245 + 12345) & 0x7fffffff; return s/0x7fffffff; }
  function pick(a){ return a[Math.floor(rnd()*a.length)]; }
  function int(a,b){ return a + Math.floor(rnd()*(b-a+1)); }

  var male = ['أحمد','محمود','مصطفى','يوسف','عمر','خالد','طه','زياد','مروان','سيف','عبد الرحمن','كريم','حسين','إبراهيم','أنس','مالك','عبد الله','حمزة','معاذ','ياسين'];
  var female = ['مريم','فاطمة','سلمى','حبيبة','جنى','ملك','رقية','أسماء','نور','هبة','ياسمين','تقى','سارة','هاجر','جميلة','ندى','ريتاج','لمار'];
  var fam = ['عبد الله','السيد','حسن','إبراهيم','فتحي','رمضان','شعبان','عادل','صابر','منصور','الجندي','الشرقاوي','عبد العاطي','سليمان','فؤاد','كامل','النجار','الحداد','الشاذلي','بدوي'];
  var streets = ['شارع الجيش','شارع الجمهورية','شارع النصر','ميدان الساعة','شارع الهرم','شارع بورسعيد','شارع التحرير'];

  var groups = [
    {id:'g1', sample:true, name:'أولى إعدادي — مجموعة أ', stage:'إعدادي', grade:'الأول الإعدادي', type:'مجموعة', days:['السبت','الثلاثاء'], time:'16:00', fee:350},
    {id:'g2', sample:true, name:'تانية إعدادي — سنتر', stage:'إعدادي', grade:'الثاني الإعدادي', type:'سنتر', days:['الأحد','الأربعاء'], time:'17:30', fee:400},
    {id:'g3', sample:true, name:'تالتة إعدادي — أونلاين', stage:'إعدادي', grade:'الثالث الإعدادي', type:'أونلاين', days:['الاتنين'], time:'19:00', fee:300},
    {id:'g4', sample:true, name:'أولى ثانوي — خاص', stage:'ثانوي', grade:'الأول الثانوي', type:'خاص', days:['الخميس'], time:'18:00', fee:600},
    {id:'g5', sample:true, name:'تانية ثانوي — أزهر', stage:'ثانوي', grade:'الثاني الثانوي', type:'مجموعة', days:['السبت','الاتنين'], time:'15:00', fee:350},
    {id:'g6', sample:true, name:'تالتة ثانوي — مراجعة', stage:'ثانوي', grade:'الثالث الثانوي', type:'مجموعة', days:['الثلاثاء','الجمعة'], time:'20:00', fee:500}
  ];

  var students = [];
  var n = 0;
  for(var gi=0; gi<groups.length; gi++){
    var count = [6,5,4,4,5,5][gi];
    for(var k=0;k<count;k++){
      n++;
      var isMale = rnd() < 0.58;
      var name = (isMale ? pick(male) : pick(female)) + ' ' + pick(male) + ' ' + pick(fam);
      var phone = '010' + int(10000000,99999999);
      students.push({
        id:'s'+n, sample:true,
        name:name,
        groupId:groups[gi].id,
        age: 12 + gi + int(0,2),
        phone: phone,
        fatherPhone: '010' + int(10000000,99999999),
        fatherEmail: 'parent'+n+'@gmail.com',
        address: pick(streets) + ' — الدور ' + int(1,6),
        fee: groups[gi].fee,
        notes: '',
        joined: (function(){ var d=new Date(Date.now()-int(20,300)*86400000); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); })()
      });
    }
  }

  /* مدفوعات آخر ٣ شهور */
  var payments = [];
  var months = [];
  var now = new Date();
  for(var mi=0; mi<3; mi++){
    var d = new Date(now.getFullYear(), now.getMonth()-mi, 1);
    months.push(d.getFullYear()+'-'+pad(d.getMonth()+1));
  }
  students.forEach(function(st, i){
    months.forEach(function(m, j){
      var chance = j===0 ? 0.62 : 0.9;
      if(rnd() < chance){
        payments.push({
          id: uid('p'), sample:true,
          studentId: st.id,
          amount: st.fee,
          date: m + '-' + pad(int(2,27)),
          method: pick(['كاش','فودافون كاش','انستاباي']),
          note: ''
        });
      }
    });
  });

  /* حضور آخر ٤ أسابيع */
  var attendance = [];
  var dayNames = ['الأحد','الاتنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  var back = daysBack(28);
  back.forEach(function(iso){
    var dn = dayNames[new Date(iso+'T00:00:00').getDay()];
    groups.forEach(function(g){
      if(g.days.indexOf(dn) === -1) return;
      students.filter(function(st){ return st.groupId===g.id; }).forEach(function(st){
        var r = rnd();
        var status = r < 0.82 ? 'present' : (r < 0.93 ? 'absent' : 'late');
        attendance.push({id: uid('a'), sample:true, studentId: st.id, groupId: g.id, date: iso, status: status});
      });
    });
  });

  var lessons = [
    {id:uid('l'), sample:true, groupId:'g1', title:'الهمزة المتوسطة', date: daysBack(6)[0], body:'شرح قواعد الهمزة المتوسطة مع أمثلة وتدريب في آخر الدرس.'},
    {id:uid('l'), sample:true, groupId:'g2', title:'كان وأخواتها', date: daysBack(4)[0], body:'درس كان وأخواتها: المعنى والعمل والإعراب.'},
    {id:uid('l'), sample:true, groupId:'g5', title:'التمييز وأنواعه', date: daysBack(2)[0], body:'التمييز الملحوظ وتمييز الذات مع تدريبات.'}
  ];

  return {
    v: DB_VER,
    settings:{
      appName:'منصتي',
      appNameEn:'Mansati',
      ownerName:'محمود',
      tagline:'منصة تعليم اللغة العربية',
      geminiKey:'',
      createdAt: todayISO()
    },
    groups: groups,
    students: students,
    payments: payments,
    attendance: attendance,
    lessons: lessons,
    homework: [],
    booklets: [],
    exams: [],
    sessions: []
  };
}

/* ---------- التحميل والحفظ ---------- */
var db = null;

function loadDB(acc){
  if(acc !== undefined) Store.account = acc || '';
  var parsed = Store.read();
  if(parsed && parsed.students){ db = normalize(parsed); return db; }
  db = seedData();
  saveDB();
  return db;
}
function normalize(d){
  d.v = DB_VER;
  d.settings = d.settings || {};
  ['groups','students','payments','attendance','lessons','booklets','ebooks','homework','exams','sessions'].forEach(function(k){
    if(!Array.isArray(d[k])) d[k] = [];
  });
  d.google = d.google || {files:[], videos:[]};
  if(!Array.isArray(d.google.files)) d.google.files = [];
  if(!Array.isArray(d.google.videos)) d.google.videos = [];
  return d;
}
function saveDB(){
  var ok = Store.write(db);
  /* لو فيه حساب مسجّل دخول، البيانات بتتزامن مع فايربيز في الخلفية */
  if(ok && typeof Cloud !== 'undefined' && Cloud.user && Cloud.user.uid){
    Cloud.push(Cloud.user.uid, db);
  }
  return ok;
}

/* ---------- استعلامات ---------- */
function groupById(id){ return db.groups.filter(function(g){ return g.id===id; })[0] || null; }
function studentById(id){ return db.students.filter(function(s){ return s.id===id; })[0] || null; }
function studentsOf(groupId){ return db.students.filter(function(s){ return s.groupId===groupId; }); }
function groupName(id){ var g=groupById(id); return g ? g.name : 'بدون مجموعة'; }

function paidIn(studentId, month){
  return db.payments.filter(function(p){ return p.studentId===studentId && monthOf(p.date)===month; })
    .reduce(function(a,p){ return a + (Number(p.amount)||0); }, 0);
}
function paidTotal(studentId){
  return db.payments.filter(function(p){ return p.studentId===studentId; })
    .reduce(function(a,p){ return a + (Number(p.amount)||0); }, 0);
}
function payState(st, month){
  month = month || thisMonth();
  var paid = paidIn(st.id, month);
  if(paid >= (Number(st.fee)||0) && (Number(st.fee)||0) > 0) return 'paid';
  if(paid > 0) return 'part';
  return 'due';
}
function attOf(studentId, fromISO){
  return db.attendance.filter(function(a){
    return a.studentId===studentId && (!fromISO || a.date >= fromISO);
  });
}
function attCounts(studentId, fromISO){
  var c = {present:0, absent:0, late:0};
  attOf(studentId, fromISO).forEach(function(a){ if(c[a.status]!=null) c[a.status]++; });
  return c;
}
function todayAttendance(groupId){
  var t = todayISO();
  return db.attendance.filter(function(a){ return a.date===t && (!groupId || a.groupId===groupId); });
}
function unpaidCount(){
  return db.students.filter(function(s){ return payState(s)==='due' && (Number(s.fee)||0)>0; }).length;
}

/* ---------- تصدير Word ---------- */
function exportWord(title, innerHTML, filename){
  var doc = '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
    'xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">' +
    '<head><meta charset="utf-8"><title>' + esc(title) + '</title>' +
    '<style>@page{size:A4;margin:2cm}body{font-family:"Times New Roman",Arial;direction:rtl;font-size:14pt;color:#123B34}' +
    'h1{color:#0E7C6B;font-size:20pt;margin:0 0 10pt}h2{color:#0A5A4E;font-size:16pt;margin:16pt 0 6pt}' +
    'table{border-collapse:collapse;width:100%}td,th{border:1px solid #7F9E97;padding:6pt;text-align:right}' +
    'th{background:#DFF3EC}p{margin:0 0 8pt;line-height:1.8}.frame{border:1pt solid #0E7C6B;padding:8pt;margin:8pt 0}.sub{color:#4A6F68}</style></head><body dir="rtl">' + innerHTML + '</body></html>';
  var blob = new Blob(['\ufeff' + doc], {type:'application/msword;charset=utf-8'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (filename||'mansati') + '.doc';
  document.body.appendChild(a);
  a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 5000);
}

/* ---------- نسخة احتياطية ---------- */
function backupJSON(){
  var blob = new Blob([JSON.stringify(db, null, 1)], {type:'application/json'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mansati-backup-' + todayISO() + '.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 5000);
}
