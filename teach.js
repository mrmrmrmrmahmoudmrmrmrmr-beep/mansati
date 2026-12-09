/* منصتي — Mansati
   teach.js : الواجبات + رسائل أولياء الأمور */
'use strict';

/* ---------------- الواجبات ---------------- */
function hwOf(gid){
  return (db.homework||[]).filter(function(h){ return !gid || h.groupId===gid; })
    .sort(function(a,b){ return (b.due||'').localeCompare(a.due||''); });
}
VIEWS.homework = function(){
  var list = hwOf();
  var chips = '<button class="chip ' + (!hwFilter?'on':'') + '" data-act="hwFilter" data-id="">الكل</button>' +
    db.groups.map(function(g){
      return '<button class="chip ' + (hwFilter===g.id?'on':'') + '" data-act="hwFilter" data-id="' + g.id + '">' +
        esc(g.name.split('—')[0].trim()) + '</button>';
    }).join('');
  var shown = hwFilter ? hwOf(hwFilter) : list;

  return '<div class="chips">' + chips + '</div>' +
    '<div class="list" style="margin-top:10px">' +
      (shown.length ? shown.map(function(h){
        var total = studentsOf(h.groupId).length;
        var got = (h.done||[]).length;
        return '<button class="row" data-act="openHw" data-id="' + h.id + '">' +
          '<span class="av">' + got + '/' + total + '</span>' +
          '<span class="main"><b>' + esc(h.title) + '</b><span>' + esc(groupName(h.groupId)) + ' · تسليم ' + fmtDate(h.due) + '</span></span>' +
          '</button>';
      }).join('') : '<div class="empty">مفيش واجبات مسجلة</div>') +
    '</div>' +
    '<button class="btn block" style="margin-top:14px" data-act="addHw">' + ICON.plus + ' واجب جديد</button>';
};
var hwFilter = '';
ACT.hwFilter = function(el, id){ hwFilter = id; render(); };
ACT.addHw = function(){
  var opts = db.groups.map(function(g){ return '<option value="' + g.id + '">' + esc(g.name) + '</option>'; }).join('');
  openSheet('واجب جديد',
    '<form data-submit="saveHw">' +
      '<div class="field"><label>العنوان</label><input name="title" required placeholder="مثال: تدريب على الممنوع من الصرف"></div>' +
      '<div class="field"><label>المجموعة</label><select name="groupId">' + opts + '</select></div>' +
      '<div class="field"><label>تاريخ التسليم</label><input name="due" type="date" value="' + todayISO() + '"></div>' +
      '<div class="field"><label>تفاصيل الواجب</label><textarea name="body" placeholder="الصفحات أو الأسئلة المطلوبة"></textarea></div>' +
      '<button class="btn block">حفظ</button>' +
    '</form>');
};
ACT.saveHw = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  if(!d.title){ toast('اكتب عنوان الواجب'); return; }
  db.homework.push({id: uid('h'), groupId:d.groupId, title:d.title, due:d.due||todayISO(), body:d.body||'', done:[]});
  saveDB(); closeSheet(); toast('اتحفظ الواجب'); render();
};
ACT.openHw = function(el, id){
  var h = (db.homework||[]).filter(function(x){ return x.id===id; })[0];
  if(!h) return;
  var list = studentsOf(h.groupId);
  openSheet(h.title,
    '<p class="muted" style="margin-bottom:6px">' + esc(groupName(h.groupId)) + ' · تسليم ' + fmtDate(h.due) + '</p>' +
    (h.body ? '<div class="card" style="margin-bottom:12px;white-space:pre-wrap">' + esc(h.body) + '</div>' : '') +
    '<p class="muted" style="margin-bottom:8px">علّم اللي استلم الواجب:</p>' +
    '<div class="list">' + list.map(function(s){
      var on = (h.done||[]).indexOf(s.id) > -1;
      return '<button class="row" data-act="toggleHw" data-id="' + h.id + '|' + s.id + '">' +
        '<span class="av" style="background:' + (on?'#E4F6E7':'#FBE7E5') + ';color:' + (on?'#2C7A3F':'#A6372C') + '">' + (on?'✓':'✕') + '</span>' +
        '<span class="main"><b>' + esc(s.name) + '</b></span></button>';
    }).join('') + '</div>' +
    '<button class="btn ghost block" style="margin-top:12px;color:var(--red)" data-act="delHw" data-id="' + h.id + '">حذف الواجب</button>');
};
ACT.toggleHw = function(el, val){
  var p = val.split('|'), h = (db.homework||[]).filter(function(x){ return x.id===p[0]; })[0];
  if(!h) return;
  h.done = h.done || [];
  var i = h.done.indexOf(p[1]);
  if(i > -1) h.done.splice(i,1); else h.done.push(p[1]);
  saveDB();
  ACT.openHw(null, h.id);
};
ACT.delHw = function(el, id){
  db.homework = (db.homework||[]).filter(function(x){ return x.id!==id; });
  saveDB(); closeSheet(); toast('اتحذف'); render();
};

/* ---------------- رسائل أولياء الأمور ---------------- */
var MSG_T = {
  absent: 'حضرتك {parent}، {name} غاب النهاردة عن حصة {group}. لو فيه عذر ياريت تعرفني، ولو مفيش هنراجع الدرس مع بعض في الحصة الجاية.',
  due: 'حضرتك {parent}، تذكير بسيط بمصروف شهر {month} لـ {name}، المتبقي {amount}. شكرًا لاهتمامك.',
  good: 'حضرتك {parent}، {name} مستواه اتحسن في {group} ومتفاعل في الحصة. ياريت تكمّلوا كده.',
  hw: 'حضرتك {parent}، فيه واجب على {name} في {group} تسليمه {date}. لو محتاج مساعدة أنا موجود.'
};
function fillTemplate(t, s, extra){
  extra = extra || {};
  var g = groupById(s.groupId);
  return t
    .replace(/\{name\}/g, s.name)
    .replace(/\{parent\}/g, 'ولي أمر ' + (s.name.split(' ')[0] || ''))
    .replace(/\{group\}/g, g ? g.name : '')
    .replace(/\{month\}/g, arMonth(thisMonth()))
    .replace(/\{amount\}/g, money(extra.amount||0))
    .replace(/\{date\}/g, extra.date||'');
}
function waLink(phone, text){
  var p = String(phone||'').replace(/[^0-9]/g,'');
  if(p.indexOf('0') === 0) p = '2' + p;          /* 01xxxxxxxxx ← 201xxxxxxxxx */
  return 'https://wa.me/' + p + '?text=' + encodeURIComponent(text);
}
VIEWS.messages = function(){
  var lastDates = {};
  db.attendance.forEach(function(a){
    if(!lastDates[a.groupId] || a.date > lastDates[a.groupId]) lastDates[a.groupId] = a.date;
  });
  var absent = db.students.filter(function(s){
    var d = lastDates[s.groupId];
    if(!d) return false;
    return db.attendance.some(function(a){ return a.studentId===s.id && a.date===d && a.status==='absent'; });
  });
  var due = db.students.filter(function(s){ return (Number(s.fee)||0) > 0 && payState(s)==='due'; });

  function rows(list, kind, extraFn){
    return list.map(function(s){
      var txt = fillTemplate(MSG_T[kind], s, extraFn ? extraFn(s) : {});
      var phone = s.fatherPhone || s.phone;
      return '<div class="row"><span class="av">' + esc(s.name.charAt(0)) + '</span>' +
        '<span class="main"><b>' + esc(s.name) + '</b><span>' + esc(groupName(s.groupId)) + '</span></span>' +
        '<span class="end">' +
        (phone ? '<a class="btn ghost sm" target="_blank" rel="noopener" href="' + waLink(phone, txt) + '">واتساب</a>' : '<span class="badge warn">مفيش رقم</span>') +
        '</span></div>';
    }).join('');
  }

  return '<div class="card"><h3>الرسالة بتتبعت منك انت</h3>' +
      '<p class="muted">كل زر بيفتح واتساب برسالة جاهزة، وانت اللي بتضغط إرسال. مفيش رسالة بتتبعت لوحدها.</p></div>' +
    '<section class="section"><h2>غابوا آخر حصة</h2><div class="list">' +
      (absent.length ? rows(absent, 'absent') : '<div class="empty">محدش غاب في آخر حصة مسجلة</div>') +
    '</div></section>' +
    '<section class="section"><h2>متأخرين في الدفع</h2><div class="list">' +
      (due.length ? rows(due, 'due', function(s){
        return {amount: Math.max(0, (Number(s.fee)||0) - paidIn(s.id, thisMonth()))};
      }) : '<div class="empty">مفيش متأخرين الشهر ده</div>') +
    '</div></section>' +
    '<section class="section"><h2 class="calm">رسالة تشجيع</h2><div class="list">' +
      rows(db.students.slice(0,6), 'good') +
    '</div></section>';
};

/* ---------------- ربط من الرئيسية ---------------- */
ACT.messages = function(){ go('#/messages'); };
