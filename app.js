/* منصتي — Mansati
   app.js : الواجهة والتنقل والشاشات */
'use strict';

/* ---------------- الأيقونات ---------------- */
var S = function(p, extra){
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + (extra||'') + '</svg>';
};
var ICON = {
  home: S('<path d="M3.5 10.6 12 3.5l8.5 7.1V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/>'),
  users: S('<circle cx="9" cy="8" r="3.2"/><path d="M2.8 20c0-3.4 2.8-5.6 6.2-5.6s6.2 2.2 6.2 5.6"/><path d="M16.5 5.2a3 3 0 0 1 0 5.6"/><path d="M18 14.6c2.1.7 3.4 2.4 3.4 4.6"/>'),
  check: S('<rect x="3" y="4.5" width="18" height="16" rx="3.2"/><path d="M8 12.6l2.6 2.6L16.4 9.6"/>'),
  wallet: S('<rect x="3" y="6" width="18" height="13" rx="3.2"/><path d="M3 10.5h18"/><circle cx="16.5" cy="14.8" r="1.2" fill="currentColor" stroke="none"/>'),
  gear: S('<circle cx="12" cy="12" r="3.1"/><path d="M19.3 14.6a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1 2 2 0 1 1-4 0 1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7 2 2 0 1 1 0-4 1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1 2 2 0 1 1 4 0 1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7 2 2 0 1 1 0 4 1.6 1.6 0 0 0-1.5 1z"/>'),
  plus: S('<path d="M12 5.5v13M5.5 12h13"/>'),
  search: S('<circle cx="11" cy="11" r="6.8"/><path d="M20 20l-3.6-3.6"/>'),
  back: S('<path d="M9 5.5 15.5 12 9 18.5"/>'),
  phone: S('<path d="M7 3.5h2.6l1.5 4-2 1.4a12 12 0 0 0 5.9 5.9l1.4-2 4 1.5V17a2.2 2.2 0 0 1-2.4 2.2C11 18.6 5.4 13 4.8 5.9A2.2 2.2 0 0 1 7 3.5z"/>'),
  edit: S('<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="M14.5 5.5 18.5 9.5"/>'),
  trash: S('<path d="M4.5 7h15"/><path d="M9.5 7V4.2h5V7"/><path d="M6.5 7l1 13.2h9L17.5 7"/>'),
  book: S('<path d="M4.5 5.5A2 2 0 0 1 6.5 3.5H20v15H6.5a2 2 0 0 0-2 2z"/><path d="M4.5 19.5V5.5"/>'),
  calendar: S('<rect x="3" y="5" width="18" height="16" rx="2.6"/><path d="M8 3v4M16 3v4M3 10h18"/>'),
  user: S('<circle cx="12" cy="8.2" r="3.6"/><path d="M4.6 20c0-4 3.3-6.4 7.4-6.4s7.4 2.4 7.4 6.4"/>'),
  clock: S('<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>'),
  x: S('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  download: S('<path d="M12 4v11"/><path d="M8 11.5 12 15.5l4-4"/><path d="M4.5 19.5h15"/>'),
  chart: S('<path d="M4 19.5V5"/><path d="M4 19.5h15.5"/><path d="M8 16V11M12 16V7.5M16 16v-3"/>'),
  mic: S('<rect x="9" y="3" width="6" height="10.5" rx="3"/><path d="M5.2 11a6.8 6.8 0 0 0 13.6 0"/><path d="M12 17.8V21"/>'),
  cat: S('<path d="M5 10.5 4 4.5l4.6 2.4a9.5 9.5 0 0 1 6.8 0L20 4.5l-1 6a7 7 0 1 1-14 0z"/><circle cx="9.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="1" fill="currentColor" stroke="none"/>'),
  grid: S('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
  file: S('<path d="M6 3.5h7l5 5v12H6z"/><path d="M13 3.5v5h5"/>')
};

/* ---------------- الحالة ---------------- */
var viewEl, titleEl, backBtn;
var attDraft = {};      /* مسودة الحضور: studentId -> status */
var attKey = '';        /* مجموعة/تاريخ المسودة */
var studentQuery = '';
var studentFilter = 'all';
var payMonth = thisMonth();

/* ---------------- أدوات واجهة ---------------- */
function toast(msg){
  var t = document.getElementById('toast');
  t.innerHTML = '<div>' + esc(msg) + '</div>';
  clearTimeout(t._tm);
  t._tm = setTimeout(function(){ t.innerHTML = ''; }, 2200);
}
function openSheet(title, html){
  document.getElementById('sheetTitle').textContent = title;
  document.getElementById('sheetBody').innerHTML = html;
  document.getElementById('sheet').hidden = false;
}
function closeSheet(){
  document.getElementById('sheet').hidden = true;
  document.getElementById('sheetBody').innerHTML = '';
}
function go(hash){ location.hash = hash; }

/* ---------------- التنقل ---------------- */
var TITLES = {
  home:'منصتي', students:'طلابي', student:'ملف الطالب', groups:'مجموعاتي',
  group:'المجموعة', attendance:'الحضور والغياب', payments:'المدفوعات',
  settings:'الإعدادات', booklets:'الملازم', booklet:'الملزمة', schedule:'جدول الأسبوع',
  homework:'الواجبات', messages:'رسائل أولياء الأمور',
  exams:'الامتحانات', exam:'الامتحان', live:'الحصص المباشرة', session:'الحصة',
  google:'أدوات جوجل', split:'تقسيم ملف',
  ebooks:'الكتاب الإلكتروني', ebook:'الكتاب'
};
var TOP = {home:1, students:1, attendance:1, payments:1, settings:1};

function parseHash(){
  var h = (location.hash || '#/home').replace(/^#\/?/, '');
  var p = h.split('/');
  return { name: p[0] || 'home', id: p[1] || '' };
}
function render(){
  var r = parseHash();
  var fn = VIEWS[r.name];
  if(!fn){ r = {name:'home', id:''}; fn = VIEWS.home; }
  viewEl.innerHTML = fn(r.id);
  titleEl.textContent = TITLES[r.name] || 'منصتي';
  backBtn.hidden = !!TOP[r.name];
  document.querySelectorAll('#tabs button').forEach(function(b){
    var tab = b.getAttribute('data-tab');
    var on = (tab===r.name) || (tab==='students' && (r.name==='student'||r.name==='groups'||r.name==='group'));
    b.classList.toggle('on', on);
  });
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', render);

/* ---------------- الأحداث ---------------- */
document.addEventListener('click', function(e){
  var el = e.target.closest('[data-act]');
  if(!el) return;
  var fn = ACT[el.getAttribute('data-act')];
  if(fn){ e.preventDefault(); fn(el, el.getAttribute('data-id')); }
});
document.addEventListener('submit', function(e){
  var f = e.target.closest('form[data-submit]');
  if(!f) return;
  e.preventDefault();
  var fn = ACT[f.getAttribute('data-submit')];
  if(fn) fn(f);
});
document.addEventListener('change', function(e){
  var el = e.target;
  if(el && el.id === 'restoreFile'){ ACT.restoreFile(el); }
});
document.addEventListener('input', function(e){
  var el = e.target;
  if(el.id === 'q'){ studentQuery = el.value; paintStudentList(); }
  if(el.id === 'notesBox'){ /* يحفظ بالزر */ }
});

/* ---------------- شاشة الرئيسية ---------------- */
function statCard(n, label, href){
  return '<button class="stat" data-act="go" data-id="' + href + '"><b>' + num(n) + '</b><span>' + label + '</span></button>';
}
function tile(label, icon, href, act, cls){
  var attr = href ? 'data-act="go" data-id="' + href + '"' : 'data-act="' + act + '"';
  return '<button class="tile ' + (cls||'') + '" ' + attr + '>' + ICON[icon] + '<em>' + label + '</em></button>';
}
var VIEWS = {};

VIEWS.home = function(){
  var st = db.students.length;
  var unpaid = unpaidCount();
  var t = todayISO();
  var todayAtt = db.attendance.filter(function(a){ return a.date===t; }).length;
  var monthCollected = db.payments.filter(function(p){ return monthOf(p.date)===thisMonth(); })
    .reduce(function(a,p){ return a+(Number(p.amount)||0); },0);

  return '' +
  '<section class="hero">' +
    '<span class="hi-sm">أهلاً بيك</span>' +
    '<strong>' + esc(db.settings.ownerName || 'يا أستاذ') + '</strong>' +
    '<p>' + esc(db.settings.tagline || 'منصة تعليم اللغة العربية') + '</p>' +
  '</section>' +
  '<div class="stats">' +
    statCard(st,'طالب','#/students') +
    statCard(db.groups.length,'مجموعة','#/groups') +
    statCard(todayAtt,'حضور النهاردة','#/attendance') +
    statCard(unpaid,'متأخر دفع','#/payments') +
  '</div>' +

  '<section class="section"><h2>الطلاب</h2><div class="grid">' +
    tile('طلابي','users','#/students') +
    tile('إضافة طالب','plus','','addStudent','accent') +
    tile('الحضور والغياب','check','#/attendance') +
    tile('مجموعاتي','grid','#/groups') +
  '</div></section>' +

  '<section class="section"><h2>المحتوى</h2><div class="grid">' +
    tile('الملازم','book','#/booklets') +
    tile('الجدول','calendar','#/schedule') +
    tile('الواجبات','check','#/homework') +
    tile('الامتحانات','file','#/exams') +
    tile('الحصص المباشرة','clock','#/live') +
    tile('رسائل الأهل','users','','messages') +
    tile('أدوات جوجل','grid','#/google') +
    tile('تقسيم ملف','file','#/split') +
    tile('الكتاب الإلكتروني','book','#/ebooks') +
  '</div></section>' +

  '<section class="section"><h2>المتابعة</h2><div class="grid">' +
    tile('المدفوعات','wallet','#/payments') +
    tile('ملف طالب','user','','pickStudent') +
    tile('لوحة الأرقام','chart','','numbers') +
  '</div></section>' +

  '<section class="section"><h2 class="calm">النظام</h2><div class="grid">' +
    tile('الإعدادات','gear','#/settings') +
    tile('نسخة احتياطية','download','','backup') +
  '</div></section>' +

  '<p class="muted" style="text-align:center;margin-top:18px">' +
    esc(db.settings.appName || 'منصتي') + ' — البيانات محفوظة على جهازك' +
  '</p>';
};

/* ---------------- الطلاب ---------------- */
VIEWS.students = function(){
  var chips = '<button class="chip ' + (studentFilter==='all'?'on':'') + '" data-act="filterGroup" data-id="all">الكل</button>';
  db.groups.forEach(function(g){
    chips += '<button class="chip ' + (studentFilter===g.id?'on':'') + '" data-act="filterGroup" data-id="' + g.id + '">' +
      esc(g.name.split('—')[0].trim()) + '</button>';
  });
  return '' +
    '<div class="search">' + ICON.search +
      '<input id="q" placeholder="ابحث بالاسم أو رقم الهاتف" value="' + esc(studentQuery) + '" autocomplete="off">' +
    '</div>' +
    '<div class="chips">' + chips + '</div>' +
    '<button class="btn block" data-act="addStudent" style="margin:12px 0 4px">' + ICON.plus + ' إضافة طالب</button>' +
    '<div class="list" id="studentList">' + studentRows() + '</div>';
};
function filteredStudents(){
  var q = studentQuery.trim();
  return db.students.filter(function(s){
    if(studentFilter!=='all' && s.groupId!==studentFilter) return false;
    if(!q) return true;
    return (s.name||'').indexOf(q) > -1 || (s.phone||'').indexOf(q) > -1 || (s.fatherPhone||'').indexOf(q) > -1;
  }).sort(function(a,b){ return (a.name||'').localeCompare(b.name||'','ar'); });
}
function studentRows(){
  var list = filteredStudents();
  if(!list.length) return '<div class="empty">مفيش طالب بالاسم ده</div>';
  return list.map(function(s){
    var ps = payState(s);
    var badge = ps==='paid' ? '<span class="badge ok">مدفوع</span>'
      : ps==='part' ? '<span class="badge warn">دفع جزئي</span>'
      : '<span class="badge bad">متأخر</span>';
    return '<button class="row" data-act="go" data-id="#/student/' + s.id + '">' +
      '<span class="av">' + esc((s.name||'?').trim().charAt(0)) + '</span>' +
      '<span class="main"><b>' + esc(s.name) + '</b><span>' + esc(groupName(s.groupId)) + '</span></span>' +
      '<span class="end">' + badge + '</span></button>';
  }).join('');
}
function paintStudentList(){
  var el = document.getElementById('studentList');
  if(el) el.innerHTML = studentRows();
}

/* ---------------- ملف الطالب ---------------- */
VIEWS.student = function(id){
  var s = studentById(id);
  if(!s) return '<div class="empty">الطالب مش موجود</div>';
  var c30 = attCounts(s.id, daysBack(30)[29]);
  var total = paidTotal(s.id);
  var thisPaid = paidIn(s.id, thisMonth());
  var pays = db.payments.filter(function(p){ return p.studentId===s.id; })
    .sort(function(a,b){ return b.date.localeCompare(a.date); }).slice(0,8);
  var atts = attOf(s.id).sort(function(a,b){ return b.date.localeCompare(a.date); }).slice(0,8);
  var attLabels = {present:'حاضر', absent:'غايب', late:'متأخر'};

  return '' +
  '<div class="card">' +
    '<div style="display:flex;align-items:center;gap:12px">' +
      '<span class="av" style="width:52px;height:52px;border-radius:16px;font-size:20px">' + esc((s.name||'?').charAt(0)) + '</span>' +
      '<div style="flex:1;min-width:0;text-align:start">' +
        '<b style="font-size:16px;display:block">' + esc(s.name) + '</b>' +
        '<span class="muted">' + esc(groupName(s.groupId)) + '</span>' +
      '</div>' +
      '<button class="iconbtn sm" data-act="editStudent" data-id="' + s.id + '">' + ICON.edit + '</button>' +
    '</div>' +
    '<div style="display:flex;gap:8px;margin-top:12px">' +
      (s.phone ? '<a class="btn ghost sm" style="flex:1" href="tel:' + esc(s.phone) + '">' + ICON.phone + ' اتصال</a>' : '') +
      (s.phone ? '<a class="btn ghost sm" style="flex:1" target="_blank" rel="noopener" href="https://wa.me/2' + esc(s.phone) + '">واتساب</a>' : '') +
    '</div>' +
  '</div>' +

  '<div class="card"><h3>البيانات</h3>' +
    kv('الصف / المجموعة', groupName(s.groupId)) +
    kv('السن', s.age ? s.age + ' سنة' : '—') +
    kv('هاتف الطالب', s.phone || '—') +
    kv('هاتف الأب', s.fatherPhone || '—') +
    kv('إيميل الأب', s.fatherEmail || '—') +
    kv('العنوان', s.address || '—') +
    kv('المصروف الشهري', money(s.fee)) +
    kv('تاريخ الإضافة', fmtDate(s.joined)) +
  '</div>' +

  '<div class="card"><h3>الحضور — آخر ٣٠ يوم</h3>' +
    '<div class="stats" style="grid-template-columns:repeat(3,1fr);margin-top:0">' +
      '<div class="stat"><b style="color:#2C7A3F">' + c30.present + '</b><span>حاضر</span></div>' +
      '<div class="stat"><b style="color:#A6372C">' + c30.absent + '</b><span>غايب</span></div>' +
      '<div class="stat"><b style="color:#A85A17">' + c30.late + '</b><span>متأخر</span></div>' +
    '</div>' +
    '<div style="margin-top:10px">' +
      (atts.length ? atts.map(function(a){
        var cls = a.status==='present'?'ok':a.status==='absent'?'bad':'warn';
        return '<div class="kv"><span>' + fmtLong(a.date) + '</span><span class="badge ' + cls + '">' + attLabels[a.status] + '</span></div>';
      }).join('') : '<p class="muted">مفيش حضور مسجل</p>') +
    '</div>' +
  '</div>' +

  '<div class="card"><h3>المدفوعات</h3>' +
    kv('الشهر الحالي', money(thisPaid) + ' من ' + money(s.fee)) +
    kv('إجمالي المدفوع', money(total)) +
    '<button class="btn block" style="margin-top:10px" data-act="addPayment" data-id="' + s.id + '">' + ICON.plus + ' تسجيل دفعة</button>' +
    '<div style="margin-top:10px">' +
      (pays.length ? pays.map(function(p){
        return '<div class="kv"><span>' + fmtDate(p.date) + ' — ' + esc(p.method||'كاش') + '</span><b>' + money(p.amount) + '</b></div>';
      }).join('') : '<p class="muted">مفيش دفعات مسجلة</p>') +
    '</div>' +
  '</div>' +

  '<div class="card"><h3>ملاحظات</h3>' +
    '<div class="field"><textarea id="notesBox" placeholder="أي ملاحظة عن الطالب">' + esc(s.notes||'') + '</textarea></div>' +
    '<button class="btn ghost block" data-act="saveNotes" data-id="' + s.id + '">حفظ الملاحظات</button>' +
  '</div>' +

  '<div style="display:flex;gap:8px;margin-top:12px">' +
    '<button class="btn ghost" style="flex:1" data-act="exportStudent" data-id="' + s.id + '">' + ICON.download + ' ملف Word</button>' +
    '<button class="btn ghost" style="flex:0 0 auto;color:var(--red)" data-act="deleteStudent" data-id="' + s.id + '">' + ICON.trash + '</button>' +
  '</div>';
};
function kv(k, v){
  return '<div class="kv"><span>' + esc(k) + '</span><b>' + esc(v) + '</b></div>';
}

/* ---------------- المجموعات ---------------- */
VIEWS.groups = function(){
  if(!db.groups.length) return '<div class="empty">مفيش مجموعات لسه</div>';
  return '<div class="list">' + db.groups.map(function(g){
    var c = studentsOf(g.id).length;
    return '<button class="row" data-act="go" data-id="#/group/' + g.id + '">' +
      '<span class="av">' + c + '</span>' +
      '<span class="main"><b>' + esc(g.name) + '</b><span>' + esc(g.grade) + ' · ' + esc(g.type) + ' · ' + esc((g.days||[]).join(' و ')) + ' ' + esc(g.time||'') + '</span></span>' +
      '<span class="end"><span class="badge calm">' + money(g.fee) + '</span></span></button>';
  }).join('') + '</div>' +
  '<button class="btn block" style="margin-top:14px" data-act="addGroup">' + ICON.plus + ' مجموعة جديدة</button>';
};
VIEWS.group = function(id){
  var g = groupById(id);
  if(!g) return '<div class="empty">المجموعة مش موجودة</div>';
  var list = studentsOf(id);
  return '<div class="card"><h3>' + esc(g.name) + '</h3>' +
    kv('الصف', g.grade) + kv('النوع', g.type) + kv('الأيام', (g.days||[]).join(' و ')) +
    kv('الميعاد', g.time) + kv('المصروف', money(g.fee)) + kv('عدد الطلاب', String(list.length)) +
    '<div style="display:flex;gap:8px;margin-top:12px">' +
      '<button class="btn ghost sm" style="flex:1" data-act="editGroup" data-id="' + g.id + '">' + ICON.edit + ' تعديل</button>' +
      '<button class="btn ghost sm" style="flex:1" data-act="go" data-id="#/attendance/' + g.id + '">' + ICON.check + ' الحضور</button>' +
      '<button class="btn ghost sm" style="flex:0 0 auto" data-act="exportGroupAtt" data-id="' + g.id + '" aria-label="كشف حضور Word">' + ICON.download + '</button>' +
    '</div></div>' +
    '<div class="section"><h2 class="calm">دروس المجموعة</h2><div class="list">' +
      (lessonsOf(id).length ? lessonsOf(id).map(function(l){
        return '<button class="row" data-act="openLesson" data-id="' + l.id + '">' +
          '<span class="av">' + ICON.book + '</span>' +
          '<span class="main"><b>' + esc(l.title) + '</b><span>' + fmtDate(l.date) + '</span></span></button>';
      }).join('') : '<div class="empty">مفيش دروس مسجلة</div>') +
      '<button class="btn ghost block" style="margin-top:8px" data-act="addLesson" data-id="' + g.id + '">' + ICON.plus + ' درس جديد</button>' +
    '</div></div>' +
    '<div class="section"><h2 class="calm">طلاب المجموعة</h2><div class="list">' +
      (list.length ? list.map(function(s){
        return '<button class="row" data-act="go" data-id="#/student/' + s.id + '">' +
          '<span class="av">' + esc(s.name.charAt(0)) + '</span>' +
          '<span class="main"><b>' + esc(s.name) + '</b><span>' + esc(s.phone||'') + '</span></span></button>';
      }).join('') : '<div class="empty">مفيش طلاب في المجموعة دي</div>') +
    '</div></div>';
};

/* ---------------- الحضور ---------------- */
VIEWS.attendance = function(gid){
  var groups = db.groups;
  if(!groups.length) return '<div class="empty">اعمل مجموعة الأول</div>';
  var g = gid ? groupById(gid) : groups[0];
  if(!g) g = groups[0];
  var date = (attKey.split('|')[1]) || todayISO();
  if(attKey.split('|')[0] !== g.id){ attDraft = {}; attKey = g.id + '|' + date; }
  var saved = db.attendance.filter(function(a){ return a.groupId===g.id && a.date===date; });
  var list = studentsOf(g.id);

  /* نبني المسودة من المسجل إن وجد */
  if(!Object.keys(attDraft).length && saved.length){
    saved.forEach(function(a){ attDraft[a.studentId] = a.status; });
  }

  var chips = groups.map(function(x){
    return '<button class="chip ' + (x.id===g.id?'on':'') + '" data-act="attGroup" data-id="' + x.id + '">' + esc(x.name.split('—')[0].trim()) + '</button>';
  }).join('');

  var rows = list.map(function(s){
    var st = attDraft[s.id] || '';
    return '<div class="att-row"><span class="main"><b>' + esc(s.name) + '</b><span>' + esc(s.phone||'') + '</span></span>' +
      '<span class="seg">' +
        segBtn(s.id,'present',st) + segBtn(s.id,'absent',st) + segBtn(s.id,'late',st) +
      '</span></div>';
  }).join('');

  var counts = {present:0,absent:0,late:0};
  Object.keys(attDraft).forEach(function(k){ if(counts[attDraft[k]]!=null) counts[attDraft[k]]++; });

  return '<div class="chips">' + chips + '</div>' +
    '<div class="field" style="margin-top:6px"><label>التاريخ</label>' +
      '<input type="date" id="attDate" value="' + date + '" data-act="attDate">' +
      '<p class="muted" style="margin-top:5px">' + fmtLong(date) + (saved.length ? ' — مسجل بالفعل، أي تعديل هيستبدله' : '') + '</p></div>' +
    '<div class="stats" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="stat"><b style="color:#2C7A3F">' + counts.present + '</b><span>حاضر</span></div>' +
      '<div class="stat"><b style="color:#A6372C">' + counts.absent + '</b><span>غايب</span></div>' +
      '<div class="stat"><b style="color:#A85A17">' + counts.late + '</b><span>متأخر</span></div>' +
    '</div>' +
    '<div class="list" style="margin-top:12px">' + (rows || '<div class="empty">مفيش طلاب في المجموعة دي</div>') + '</div>' +
    '<div class="att-actions">' +
      '<button class="btn" style="flex:1" data-act="saveAtt">حفظ الحضور</button>' +
      '<button class="btn ghost" data-act="allPresent" data-id="' + g.id + '">الكل حاضر</button>' +
    '</div>';
};
function segBtn(sid, status, current){
  var ico = status==='present' ? ICON.check : status==='absent' ? ICON.x : ICON.clock;
  return '<button data-act="setAtt" data-id="' + sid + '|' + status + '" data-s="' + status + '" class="' + (current===status?'on':'') + '" aria-label="' + status + '">' + ico + '</button>';
}

/* ---------------- المدفوعات ---------------- */
VIEWS.payments = function(){
  var rows = db.students.slice().sort(function(a,b){ return (a.name||'').localeCompare(b.name||'','ar'); });
  var total = 0, due = 0, paidCount = 0;
  rows.forEach(function(s){
    var p = paidIn(s.id, payMonth);
    total += p;
    if(p < (Number(s.fee)||0)) due += (Number(s.fee)||0) - p;
    if(p >= (Number(s.fee)||0) && (Number(s.fee)||0)>0) paidCount++;
  });

  return '<div class="field"><label>الشهر</label><input type="month" id="payMonth" value="' + payMonth + '" data-act="payMonth">' +
    '<p class="muted" style="margin-top:5px">' + arMonth(payMonth) + '</p></div>' +
    '<div class="stats" style="grid-template-columns:repeat(3,1fr)">' +
      '<div class="stat"><b>' + money(total).replace(' ج.م','') + '</b><span>محصّل</span></div>' +
      '<div class="stat"><b style="color:var(--orange)">' + money(due).replace(' ج.م','') + '</b><span>متأخر</span></div>' +
      '<div class="stat"><b>' + paidCount + '/' + rows.length + '</b><span>سددوا</span></div>' +
    '</div>' +
    '<button class="btn ghost block" style="margin-top:12px" data-act="exportPayments">' + ICON.download + ' كشف الشهر Word</button>' +
    '<div class="list" style="margin-top:12px">' + rows.map(function(s){
      var p = paidIn(s.id, payMonth);
      var fee = Number(s.fee)||0;
      var st = p>=fee && fee>0 ? 'paid' : p>0 ? 'part' : 'due';
      var badge = st==='paid' ? '<span class="badge ok">مدفوع</span>' : st==='part' ? '<span class="badge warn">جزئي ' + num(p) + '</span>' : '<span class="badge bad">مطلوب</span>';
      return '<div class="row"><span class="av">' + esc(s.name.charAt(0)) + '</span>' +
        '<span class="main"><b>' + esc(s.name) + '</b><span>' + esc(groupName(s.groupId)) + ' · ' + money(fee) + '</span></span>' +
        '<span class="end" style="display:flex;align-items:center;gap:6px">' + badge +
        '<button class="iconbtn sm" data-act="addPayment" data-id="' + s.id + '">' + ICON.plus + '</button></span></div>';
    }).join('') + '</div>';
};

/* ---------------- الملازم ---------------- */
VIEWS.booklets = function(){
  var b = db.booklets || [];
  return (b.length ? '<div class="list">' + b.map(function(x){
      return '<button class="row" data-act="go" data-id="#/booklet/' + x.id + '">' +
        '<span class="av">' + ICON.book + '</span>' +
        '<span class="main"><b>' + esc(x.title) + '</b><span>' + esc(x.grade||'') + ' · ' + (x.pages||[]).length + ' صفحة</span></span></button>';
    }).join('') + '</div>' : '<div class="empty">مفيش ملازم لسه</div>') +
    '<button class="btn block" style="margin-top:14px" data-act="addBooklet">' + ICON.plus + ' ملزمة جديدة</button>';
};

/* ---------------- جدول الأسبوع ---------------- */
VIEWS.schedule = function(){
  var days = ['السبت','الأحد','الاتنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
  var out = '';
  days.forEach(function(d){
    var gs = db.groups.filter(function(g){ return (g.days||[]).indexOf(d) > -1; })
      .sort(function(a,b){ return (a.time||'').localeCompare(b.time||''); });
    if(!gs.length) return;
    out += '<section class="section"><h2>' + d + '</h2><div class="list">' +
      gs.map(function(g){
        return '<button class="row" data-act="go" data-id="#/group/' + g.id + '">' +
          '<span class="av" style="font-size:12px">' + esc(g.time||'') + '</span>' +
          '<span class="main"><b>' + esc(g.name) + '</b><span>' + esc(g.grade) + ' · ' + studentsOf(g.id).length + ' طالب</span></span>' +
          '</button>';
      }).join('') + '</div></section>';
  });
  return out || '<div class="empty">مفيش مجموعات بأيام محددة</div>';
};

/* ---------------- الإعدادات ---------------- */
VIEWS.settings = function(){
  var s = db.settings;
  return accountCard() +
    '<div class="card"><h3>بيانات المنصة</h3>' +
    '<form data-submit="saveSettings">' +
      '<div class="field"><label>اسم المنصة</label><input name="appName" value="' + esc(s.appName||'') + '"></div>' +
      '<div class="field"><label>اسم المعلم</label><input name="ownerName" value="' + esc(s.ownerName||'') + '"></div>' +
      '<div class="field"><label>الوصف تحت الاسم</label><input name="tagline" value="' + esc(s.tagline||'') + '"></div>' +
      '<button class="btn block">حفظ</button>' +
    '</form></div>' +

    '<div class="card"><h3>البيانات</h3>' +
      kv('الطلاب', String(db.students.length)) +
      kv('المجموعات', String(db.groups.length)) +
      kv('الدفعات', String(db.payments.length)) +
      kv('سجلات الحضور', String(db.attendance.length)) +
      '<div style="display:flex;gap:8px;margin-top:12px">' +
        '<button class="btn ghost" style="flex:1" data-act="backup">' + ICON.download + ' نسخة احتياطية</button>' +
        '<button class="btn ghost" style="flex:1" data-act="restore">استعادة</button>' +
      '</div>' +
      '<input type="file" id="restoreFile" accept="application/json,.json" hidden data-act="restoreFile">' +
      (sampleCount() ? '<button class="btn ghost block" style="margin-top:8px" data-act="clearSample">امسح بيانات النموذج (' + sampleCount() + ' طالب) وابدأ بطلابك</button>' : '') +
      '<button class="btn ghost block" style="margin-top:8px;color:var(--red)" data-act="reset">تصفير البيانات</button>' +
    '</div>' +

    '<div class="card"><h3>عن المنصة</h3>' +
      '<p class="muted">' + esc(s.appName||'منصتي') + ' — نسخة 1.0. البيانات على جهازك، وبتتزامن مع حسابك لما تدخل بجوجل.</p>' +
    '</div>';
};

/* ---------------- الأحداث ---------------- */
var ACT = {};

ACT.go = function(el, id){ go(id); };
ACT.back = function(){ if(history.length>1) history.back(); else go('#/home'); };
ACT.closeSheet = function(){ closeSheet(); };

ACT.filterGroup = function(el, id){
  studentFilter = id;
  document.querySelectorAll('.chip[data-act="filterGroup"]').forEach(function(c){
    c.classList.toggle('on', c.getAttribute('data-id')===id);
  });
  paintStudentList();
};

ACT.addStudent = function(){ openStudentForm(null); };
ACT.editStudent = function(el, id){ openStudentForm(id); };

function openStudentForm(id){
  var s = id ? studentById(id) : null;
  var g = s ? s.groupId : (db.groups[0] ? db.groups[0].id : '');
  var opts = db.groups.map(function(x){
    return '<option value="' + x.id + '"' + (x.id===g?' selected':'') + '>' + esc(x.name) + '</option>';
  }).join('');
  openSheet(s ? 'تعديل بيانات الطالب' : 'طالب جديد',
    '<form data-submit="saveStudent">' +
      (s ? '<input type="hidden" name="id" value="' + s.id + '">' : '') +
      '<div class="field"><label>الاسم الثلاثي</label><input name="name" required value="' + esc(s?s.name:'') + '" autocomplete="off"></div>' +
      '<div class="field"><label>المجموعة</label><select name="groupId">' + opts + '</select></div>' +
      '<div class="two">' +
        '<div class="field"><label>السن</label><input name="age" type="number" inputmode="numeric" value="' + esc(s?s.age:'') + '"></div>' +
        '<div class="field"><label>المصروف الشهري</label><input name="fee" type="number" inputmode="numeric" value="' + esc(s?s.fee:'') + '"></div>' +
      '</div>' +
      '<div class="field"><label>هاتف الطالب</label><input name="phone" inputmode="tel" value="' + esc(s?s.phone:'') + '"></div>' +
      '<div class="field"><label>هاتف الأب</label><input name="fatherPhone" inputmode="tel" value="' + esc(s?s.fatherPhone:'') + '"></div>' +
      '<div class="field"><label>إيميل الأب</label><input name="fatherEmail" inputmode="email" value="' + esc(s?s.fatherEmail:'') + '"></div>' +
      '<div class="field"><label>العنوان</label><input name="address" value="' + esc(s?s.address:'') + '"></div>' +
      '<div class="field"><label>ملاحظات</label><textarea name="notes">' + esc(s?s.notes:'') + '</textarea></div>' +
      '<button class="btn block">حفظ</button>' +
    '</form>');
}

ACT.saveStudent = function(f){
  var d = {};
  new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  if(!d.name){ toast('اكتب اسم الطالب'); return; }
  if(d.id){
    var s = studentById(d.id);
    if(s){ Object.keys(d).forEach(function(k){ if(k!=='id') s[k]=d[k]; }); s.age=Number(s.age)||''; s.fee=Number(s.fee)||0; }
    toast('تم التعديل');
  }else{
    db.students.push({
      id: uid('s'), name:d.name, groupId:d.groupId||'', age:Number(d.age)||'', phone:d.phone||'',
      fatherPhone:d.fatherPhone||'', fatherEmail:d.fatherEmail||'', address:d.address||'',
      fee:Number(d.fee)||0, notes:d.notes||'', joined: todayISO()
    });
    toast('تمت إضافة الطالب');
  }
  saveDB(); closeSheet(); render();
};

ACT.deleteStudent = function(el, id){
  var s = studentById(id);
  if(!s) return;
  openSheet('حذف الطالب', '<p class="muted">هتحذف «' + esc(s.name) + '» وكل حضوره ودفعاته. مش هينفع ترجع.</p>' +
    '<div style="display:flex;gap:8px;margin-top:14px">' +
    '<button class="btn danger" style="flex:1" data-act="confirmDeleteStudent" data-id="' + id + '">احذف</button>' +
    '<button class="btn ghost" style="flex:1" data-act="closeSheet">إلغاء</button></div>');
};
ACT.confirmDeleteStudent = function(el, id){
  db.students = db.students.filter(function(s){ return s.id!==id; });
  db.attendance = db.attendance.filter(function(a){ return a.studentId!==id; });
  db.payments = db.payments.filter(function(p){ return p.studentId!==id; });
  saveDB(); closeSheet(); toast('اتحذف'); go('#/students');
};

ACT.saveNotes = function(el, id){
  var s = studentById(id), box = document.getElementById('notesBox');
  if(s && box){ s.notes = box.value; saveDB(); toast('اتحفظت الملاحظات'); }
};

ACT.addPayment = function(el, id){
  var s = studentById(id);
  if(!s) return;
  openSheet('تسجيل دفعة — ' + s.name,
    '<form data-submit="savePayment">' +
      '<input type="hidden" name="studentId" value="' + s.id + '">' +
      '<div class="field"><label>المبلغ</label><input name="amount" type="number" inputmode="numeric" value="' + (Number(s.fee)||0) + '"></div>' +
      '<div class="field"><label>التاريخ</label><input name="date" type="date" value="' + todayISO() + '"></div>' +
      '<div class="field"><label>طريقة الدفع</label><select name="method"><option>كاش</option><option>فودافون كاش</option><option>انستاباي</option><option>تحويل بنكي</option></select></div>' +
      '<div class="field"><label>ملاحظة</label><input name="note"></div>' +
      '<button class="btn block">حفظ الدفعة</button>' +
    '</form>');
};
ACT.savePayment = function(f){
  var d = {};
  new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  var amt = Number(d.amount)||0;
  if(amt<=0){ toast('اكتب مبلغ صحيح'); return; }
  db.payments.push({id:uid('p'), studentId:d.studentId, amount:amt, date:d.date||todayISO(), method:d.method||'كاش', note:d.note||''});
  saveDB(); closeSheet(); toast('اتسجلت الدفعة'); render();
};

ACT.exportStudent = function(el, id){
  var s = studentById(id);
  if(!s) return;
  var c = attCounts(s.id);
  var pays = db.payments.filter(function(p){ return p.studentId===s.id; }).sort(function(a,b){ return a.date.localeCompare(b.date); });
  var html = '<h1>ملف الطالب — ' + esc(s.name) + '</h1>' +
    '<h2>البيانات</h2><table>' +
      '<tr><th>المجموعة</th><td>' + esc(groupName(s.groupId)) + '</td></tr>' +
      '<tr><th>السن</th><td>' + esc(s.age||'—') + '</td></tr>' +
      '<tr><th>هاتف الطالب</th><td>' + esc(s.phone||'—') + '</td></tr>' +
      '<tr><th>هاتف الأب</th><td>' + esc(s.fatherPhone||'—') + '</td></tr>' +
      '<tr><th>الإيميل</th><td>' + esc(s.fatherEmail||'—') + '</td></tr>' +
      '<tr><th>العنوان</th><td>' + esc(s.address||'—') + '</td></tr>' +
      '<tr><th>المصروف الشهري</th><td>' + esc(money(s.fee)) + '</td></tr>' +
    '</table>' +
    '<h2>الحضور</h2><table><tr><th>حاضر</th><th>غايب</th><th>متأخر</th></tr>' +
      '<tr><td>' + c.present + '</td><td>' + c.absent + '</td><td>' + c.late + '</td></tr></table>' +
    '<h2>المدفوعات</h2><table><tr><th>التاريخ</th><th>المبلغ</th><th>الطريقة</th></tr>' +
      (pays.length ? pays.map(function(p){
        return '<tr><td>' + fmtDate(p.date) + '</td><td>' + esc(money(p.amount)) + '</td><td>' + esc(p.method||'') + '</td></tr>';
      }).join('') : '<tr><td colspan="3">مفيش دفعات</td></tr>') +
    '</table>' +
    '<p style="margin-top:14pt;color:#4A6F68">' + esc(db.settings.appName||'منصتي') + ' — ' + fmtDate(todayISO()) + '</p>';
  exportWord('ملف الطالب', html, 'student-' + s.name.replace(/\s+/g,'-'));
  toast('اتنزل ملف Word');
};

ACT.exportGroupAtt = function(el, gid){
  var g = groupById(gid); if(!g) return;
  var list = studentsOf(gid);
  var dates = [];
  db.attendance.forEach(function(a){ if(a.groupId===gid && dates.indexOf(a.date)===-1) dates.push(a.date); });
  dates.sort(); dates = dates.slice(-10);
  var head = '<tr><th>الطالب</th>' + dates.map(function(d){ return '<th>' + fmtDate(d) + '</th>'; }).join('') + '<th>غايب</th></tr>';
  var body = list.map(function(s){
    var cells = dates.map(function(d){
      var r = db.attendance.filter(function(a){ return a.studentId===s.id && a.date===d; })[0];
      return '<td>' + (r ? (r.status==='present'?'✓':r.status==='absent'?'غ':'م') : '-') + '</td>';
    }).join('');
    var absent = attOf(s.id).filter(function(a){ return a.status==='absent'; }).length;
    return '<tr><td>' + esc(s.name) + '</td>' + cells + '<td>' + absent + '</td></tr>';
  }).join('');
  var html = '<h1>كشف حضور — ' + esc(g.name) + '</h1>' +
    '<p>' + esc(g.grade) + ' · ' + esc((g.days||[]).join(' و ')) + ' · ' + esc(g.time||'') + '</p>' +
    '<table>' + head + body + '</table>' +
    '<p style="font-size:10pt;color:#4A6F68">✓ حاضر · غ غايب · م متأخر</p>';
  exportWord('كشف حضور', html, 'attendance-' + g.name.replace(/\s+/g,'-'));
  toast('اتنزل كشف الحضور');
};

/* --- المجموعات --- */
ACT.addGroup = function(){ openGroupForm(null); };
ACT.editGroup = function(el, id){ openGroupForm(id); };
function openGroupForm(id){
  var g = id ? groupById(id) : null;
  openSheet(g ? 'تعديل المجموعة' : 'مجموعة جديدة',
    '<form data-submit="saveGroup">' +
      (g ? '<input type="hidden" name="id" value="' + g.id + '">' : '') +
      '<div class="field"><label>اسم المجموعة</label><input name="name" required value="' + esc(g?g.name:'') + '"></div>' +
      '<div class="field"><label>الصف</label><input name="grade" value="' + esc(g?g.grade:'') + '"></div>' +
      '<div class="field"><label>النوع</label><select name="type">' +
        ['مجموعة','سنتر','خاص','أونلاين'].map(function(t){ return '<option' + (g&&g.type===t?' selected':'') + '>' + t + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="field"><label>الأيام (مفصولة بفاصلة)</label><input name="days" value="' + esc(g?(g.days||[]).join(', '):'') + '"></div>' +
      '<div class="field"><label>الميعاد</label><input name="time" type="time" value="' + esc(g?g.time:'') + '"></div>' +
      '<div class="field"><label>المصروف الشهري</label><input name="fee" type="number" inputmode="numeric" value="' + esc(g?g.fee:'') + '"></div>' +
      '<button class="btn block">حفظ</button>' +
    '</form>');
}
ACT.saveGroup = function(f){
  var d = {};
  new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  if(!d.name){ toast('اكتب اسم المجموعة'); return; }
  var days = (d.days||'').split(/[,،]/).map(function(x){ return x.trim(); }).filter(Boolean);
  if(d.id){
    var g = groupById(d.id);
    if(g){ g.name=d.name; g.grade=d.grade; g.type=d.type; g.days=days; g.time=d.time; g.fee=Number(d.fee)||0; }
  }else{
    db.groups.push({id:uid('g'), name:d.name, stage:'', grade:d.grade, type:d.type, days:days, time:d.time, fee:Number(d.fee)||0});
  }
  saveDB(); closeSheet(); toast('اتحفظت'); render();
};

/* --- الحضور --- */
ACT.attGroup = function(el, id){ attDraft = {}; attKey = ''; go('#/attendance/' + id); };
ACT.setAtt = function(el, val){
  var p = val.split('|');
  attDraft[p[0]] = p[1];
  el.parentNode.querySelectorAll('button').forEach(function(b){ b.classList.remove('on'); });
  el.classList.add('on');
  var counts = {present:0,absent:0,late:0};
  Object.keys(attDraft).forEach(function(k){ if(counts[attDraft[k]]!=null) counts[attDraft[k]]++; });
  var stats = document.querySelectorAll('#view .stats .stat b');
  if(stats.length===3){ stats[0].textContent=counts.present; stats[1].textContent=counts.absent; stats[2].textContent=counts.late; }
};
ACT.attDate = function(el){ attKey = attKey.split('|')[0] + '|' + el.value; attDraft = {}; render(); };
ACT.allPresent = function(el, gid){
  studentsOf(gid).forEach(function(s){ attDraft[s.id]='present'; });
  render();
  toast('الكل حاضر — اضغط حفظ');
};
ACT.saveAtt = function(){
  var parts = attKey.split('|');
  var gid = parts[0], date = parts[1] || todayISO();
  if(!Object.keys(attDraft).length){ toast('علّم الحضور الأول'); return; }
  db.attendance = db.attendance.filter(function(a){ return !(a.groupId===gid && a.date===date); });
  Object.keys(attDraft).forEach(function(sid){
    db.attendance.push({id:uid('a'), studentId:sid, groupId:gid, date:date, status:attDraft[sid]});
  });
  saveDB(); toast('اتحفظ حضور ' + fmtDate(date)); render();
};

/* --- المدفوعات --- */
ACT.payMonth = function(el){ payMonth = el.value || thisMonth(); render(); };

ACT.exportPayments = function(){
  var rows = db.students.slice().sort(function(a,b){ return (a.name||'').localeCompare(b.name||'','ar'); });
  var totalFee = 0, totalPaid = 0;
  var body = rows.map(function(s){
    var fee = Number(s.fee)||0, paid = paidIn(s.id, payMonth);
    totalFee += fee; totalPaid += paid;
    var state = paid >= fee && fee > 0 ? 'مدفوع' : paid > 0 ? 'دفع جزئي' : 'متأخر';
    return '<tr><td>' + esc(s.name) + '</td><td>' + esc(groupName(s.groupId)) + '</td>' +
      '<td>' + esc(money(fee)) + '</td><td>' + esc(money(paid)) + '</td>' +
      '<td>' + esc(money(Math.max(0, fee-paid))) + '</td><td>' + state + '</td></tr>';
  }).join('');
  var html = '<h1>كشف مدفوعات ' + esc(arMonth(payMonth)) + '</h1>' +
    '<p>' + esc(db.settings.appName||'منصتي') + ' — ' + esc(db.settings.ownerName||'') + '</p>' +
    '<table><tr><th>الطالب</th><th>المجموعة</th><th>المصروف</th><th>المدفوع</th><th>المتأخر</th><th>الحالة</th></tr>' +
    body +
    '<tr><th>الإجمالي</th><th></th><th>' + esc(money(totalFee)) + '</th><th>' + esc(money(totalPaid)) + '</th><th>' + esc(money(Math.max(0,totalFee-totalPaid))) + '</th><th></th></tr></table>';
  exportWord('كشف مدفوعات', html, 'payments-' + payMonth);
  toast('اتنزل كشف الشهر');
};

/* --- الإعدادات --- */
ACT.saveSettings = function(f){
  var d = {};
  new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  db.settings.appName = d.appName || 'منصتي';
  db.settings.ownerName = d.ownerName || '';
  db.settings.tagline = d.tagline || '';
  saveDB(); toast('اتحفظت الإعدادات'); render();
};
ACT.backup = function(){ backupJSON(); toast('اتنزلت النسخة الاحتياطية'); };
ACT.restore = function(){ document.getElementById('restoreFile').click(); };
ACT.restoreFile = function(el){
  var f = el.files && el.files[0];
  if(!f) return;
  var fr = new FileReader();
  fr.onload = function(){
    try{
      var d = JSON.parse(String(fr.result));
      if(!d || !Array.isArray(d.students)) throw new Error('bad');
      db = normalize(d); saveDB(); toast('اترجعت البيانات'); render();
    }catch(e){ toast('الملف مش صحيح'); }
  };
  fr.readAsText(f);
};
function sampleCount(){
  return db.students.filter(function(s){ return s.sample; }).length;
}
ACT.clearSample = function(){
  openSheet('مسح بيانات النموذج',
    '<p class="muted">هتمسح ' + sampleCount() + ' طالب تجريبي وكل مجموعاتهم ودفعاتهم وحضورهم. اللي انت ضفته بنفسك مش هيتلمس.</p>' +
    '<div style="display:flex;gap:8px;margin-top:14px">' +
      '<button class="btn danger" style="flex:1" data-act="confirmClearSample">امسح النموذج</button>' +
      '<button class="btn ghost" style="flex:1" data-act="closeSheet">إلغاء</button>' +
    '</div>');
};
ACT.confirmClearSample = function(){
  var ids = {};
  db.students.forEach(function(s){ if(s.sample) ids[s.id] = 1; });
  db.students = db.students.filter(function(s){ return !s.sample; });
  db.payments = db.payments.filter(function(p){ return !p.sample && !ids[p.studentId]; });
  db.attendance = db.attendance.filter(function(a){ return !a.sample && !ids[a.studentId]; });
  db.lessons = (db.lessons||[]).filter(function(l){ return !l.sample; });
  db.homework = (db.homework||[]).filter(function(h){ return !h.sample; });
  db.exams = (db.exams||[]).filter(function(x){ return !x.sample; });
  db.sessions = (db.sessions||[]).filter(function(x){ return !x.sample; });
  /* المجموعة اللي فيها طالب من عندك بتفضل، عشان الطالب مايتعلقش من غير مجموعة */
  var used = {};
  db.students.forEach(function(s){ if(s.groupId) used[s.groupId] = 1; });
  db.groups = db.groups.filter(function(g){ return !g.sample || used[g.id]; });
  db.groups.forEach(function(g){ if(g.sample && used[g.id]) delete g.sample; });
  saveDB(); closeSheet(); toast('اتمسحت بيانات النموذج'); go('#/home');
};

ACT.reset = function(){
  openSheet('تصفير البيانات',
    '<p class="muted">هتمسح كل الطلاب والمجموعات والدفعات والحضور من الجهاز. نزّل نسخة احتياطية الأول لو محتاجها.</p>' +
    '<div style="display:flex;gap:8px;margin-top:14px">' +
      '<button class="btn danger" style="flex:1" data-act="confirmReset">امسح الكل</button>' +
      '<button class="btn ghost" style="flex:1" data-act="closeSheet">إلغاء</button>' +
    '</div>');
};
ACT.confirmReset = function(){
  db = {v:DB_VER, settings:db.settings, groups:[], students:[], payments:[], attendance:[], lessons:[], booklets:[]};
  saveDB(); closeSheet(); toast('اتصفّرت البيانات'); go('#/home');
};
ACT.backup = function(){ backupJSON(); toast('اتنزلت النسخة الاحتياطية'); };

/* --- أدوات مساعدة في الرئيسية --- */
ACT.files = function(){ go('#/booklets'); };
ACT.pickStudent = function(){ go('#/students'); };
ACT.numbers = function(){
  var t = todayISO();
  var month = thisMonth();
  var collected = db.payments.filter(function(p){ return monthOf(p.date)===month; }).reduce(function(a,p){ return a+(Number(p.amount)||0); },0);
  var expected = db.students.reduce(function(a,s){ return a+(Number(s.fee)||0); },0);
  var att = db.attendance.filter(function(a){ return a.date >= daysBack(30)[29]; });
  var present = att.filter(function(a){ return a.status==='present'; }).length;
  var rate = att.length ? Math.round(present/att.length*100) : 0;
  openSheet('لوحة الأرقام',
    '<div class="stats" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="stat"><b>' + num(db.students.length) + '</b><span>طالب</span></div>' +
      '<div class="stat"><b>' + num(db.groups.length) + '</b><span>مجموعة</span></div>' +
      '<div class="stat"><b>' + money(collected).replace(' ج.م','') + '</b><span>محصّل الشهر</span></div>' +
      '<div class="stat"><b>' + money(expected).replace(' ج.م','') + '</b><span>المتوقع</span></div>' +
      '<div class="stat"><b>' + rate + '%</b><span>نسبة الحضور ٣٠ يوم</span></div>' +
      '<div class="stat"><b>' + unpaidCount() + '</b><span>متأخر دفع</span></div>' +
    '</div>');
};

/* ---------------- البداية ---------------- */
document.addEventListener('DOMContentLoaded', function(){
  viewEl = document.getElementById('view');
  titleEl = document.getElementById('title');
  backBtn = document.getElementById('backBtn');
  backBtn.innerHTML = ICON.back;
  document.querySelectorAll('#tabs .ti').forEach(function(sp){
    var tab = sp.parentNode.getAttribute('data-tab');
    sp.innerHTML = ICON[tab==='home'?'home':tab==='students'?'users':tab==='attendance'?'check':tab==='payments'?'wallet':'gear'];
  });
  document.querySelector('#top .iconbtn[data-act="go"]').innerHTML = ICON.gear;
  loadDB();
  if(!location.hash) location.replace('#/home');
  render();
});
