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

/* ---------------- الامتحانات ---------------- */
function examMarks(e){
  return (e.questions||[]).reduce(function(a,q){ return a + (Number(q.marks)||1); }, 0);
}
function examById(id){
  return (db.exams||[]).filter(function(x){ return x.id===id; })[0] || null;
}
var QTYPES = {mcq:'اختيار من متعدد', tf:'صح وخطأ', short:'مقالي'};
var ARAB = ['أ','ب','ج','د','هـ','و'];

VIEWS.exams = function(){
  var list = (db.exams||[]).slice().sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); });
  return (list.length ? '<div class="list">' + list.map(function(e){
      var n = (e.questions||[]).length;
      return '<button class="row" data-act="go" data-id="#/exam/' + e.id + '">' +
        '<span class="av">' + n + '</span>' +
        '<span class="main"><b>' + esc(e.title) + '</b><span>' + esc(groupName(e.groupId)) + ' · ' + examMarks(e) + ' درجة' +
          (e.date ? ' · ' + fmtDate(e.date) : '') + '</span></span></button>';
    }).join('') + '</div>' : '<div class="empty">مفيش امتحانات لسه — اعمل أول امتحان</div>') +
    '<button class="btn block" style="margin-top:14px" data-act="addExam">' + ICON.plus + ' امتحان جديد</button>';
};

VIEWS.exam = function(id){
  var e = examById(id);
  if(!e) return '<div class="empty">الامتحان مش موجود</div>';
  var qs = e.questions || [];
  var body = qs.map(function(q, i){
    var ans = '';
    if(q.type === 'mcq'){
      ans = '<div class="opts">' + (q.options||[]).map(function(o, oi){
        var right = String(o).trim() === String(q.answer||'').trim();
        return '<div class="opt' + (right ? ' right' : '') + '"><b>' + ARAB[oi] + '</b> ' + esc(o) + '</div>';
      }).join('') + '</div>';
    }else if(q.type === 'tf'){
      ans = '<div class="opts"><div class="opt' + (q.answer==='صح'?' right':'') + '">صح</div>' +
            '<div class="opt' + (q.answer==='خطأ'?' right':'') + '">خطأ</div></div>';
    }else{
      ans = '<div class="qans">الإجابة النموذجية: ' + esc(q.answer||'—') + '</div>';
    }
    return '<div class="card qcard">' +
      '<div class="qhead"><span class="qnum">س' + (i+1) + '</span>' +
        '<span class="qmeta">' + esc(QTYPES[q.type]||'') + ' · ' + (Number(q.marks)||1) + ' درجة</span></div>' +
      '<div class="qtext">' + esc(q.text) + '</div>' + ans +
      '<div class="qacts">' +
        '<button class="btn ghost sm" data-act="editQ" data-id="' + e.id + '|' + q.id + '">' + ICON.edit + ' تعديل</button>' +
        '<button class="btn ghost sm" style="color:var(--red)" data-act="delQ" data-id="' + e.id + '|' + q.id + '">' + ICON.trash + '</button>' +
      '</div></div>';
  }).join('');

  return '<div class="card"><h3>' + esc(e.title) + '</h3>' +
    '<div class="kv"><span>المجموعة</span><b>' + esc(groupName(e.groupId)) + '</b></div>' +
    '<div class="kv"><span>التاريخ</span><b>' + (e.date ? fmtDate(e.date) : '—') + '</b></div>' +
    '<div class="kv"><span>المدة</span><b>' + (e.minutes ? e.minutes + ' دقيقة' : '—') + '</b></div>' +
    '<div class="kv"><span>الأسئلة</span><b>' + qs.length + ' سؤال · ' + examMarks(e) + ' درجة</b></div>' +
    '<div style="display:flex;gap:8px;margin-top:12px">' +
      '<button class="btn" style="flex:1" data-act="examWord" data-id="' + e.id + '">' + ICON.download + ' ورقة الامتحان</button>' +
    '</div>' +
    '<div style="display:flex;gap:8px;margin-top:8px">' +
      '<button class="btn ghost sm" style="flex:1" data-act="examKey" data-id="' + e.id + '">نموذج الإجابة</button>' +
      '<button class="btn ghost sm" style="flex:1" data-act="examPdf" data-id="' + e.id + '">PDF</button>' +
      '<button class="btn ghost sm" style="flex:0 0 auto;color:var(--red)" data-act="delExam" data-id="' + e.id + '">' + ICON.trash + '</button>' +
    '</div>' +
  '</div>' + body +
  '<button class="btn block" style="margin-top:12px" data-act="addQ" data-id="' + e.id + '">' + ICON.plus + ' سؤال جديد</button>';
};

ACT.addExam = function(){
  var opts = db.groups.map(function(g){ return '<option value="' + g.id + '">' + esc(g.name) + '</option>'; }).join('');
  openSheet('امتحان جديد',
    '<form data-submit="saveExam">' +
      '<div class="field"><label>اسم الامتحان</label><input name="title" required placeholder="مثال: امتحان النحو — الوحدة الأولى"></div>' +
      '<div class="field"><label>المجموعة</label><select name="groupId">' + opts + '</select></div>' +
      '<div class="field"><label>التاريخ</label><input name="date" type="date" value="' + todayISO() + '"></div>' +
      '<div class="field"><label>المدة بالدقايق</label><input name="minutes" type="number" inputmode="numeric" placeholder="45"></div>' +
      '<button class="btn block">اعمل الامتحان</button>' +
    '</form>');
};
ACT.saveExam = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  if(!d.title){ toast('اكتب اسم الامتحان'); return; }
  var e = {id: uid('e'), title:d.title, groupId:d.groupId||'', date:d.date||todayISO(),
           minutes:Number(d.minutes)||0, questions:[]};
  db.exams.push(e); saveDB(); closeSheet(); toast('اتعمل الامتحان'); go('#/exam/' + e.id);
};
ACT.delExam = function(el, id){
  var e = examById(id);
  openSheet('حذف الامتحان', '<p class="muted">هتحذف «' + esc(e?e.title:'') + '» وكل أسئلته.</p>' +
    '<div style="display:flex;gap:8px;margin-top:14px">' +
    '<button class="btn danger" style="flex:1" data-act="confirmDelExam" data-id="' + id + '">احذف</button>' +
    '<button class="btn ghost" style="flex:1" data-act="closeSheet">إلغاء</button></div>');
};
ACT.confirmDelExam = function(el, id){
  db.exams = (db.exams||[]).filter(function(x){ return x.id!==id; });
  saveDB(); closeSheet(); toast('اتحذف'); go('#/exams');
};
function openQSheet(e, q){
  var isNew = !q;
  var t = q ? q.type : 'mcq';
  var opts = q ? (q.options||[]) : [];
  function opt(i){ return '<input name="o' + i + '" value="' + esc(opts[i]||'') + '" placeholder="الاختيار ' + ARAB[i] + '">'; }
  openSheet(isNew ? 'سؤال جديد' : 'تعديل السؤال',
    '<form data-submit="saveQ">' +
      '<input type="hidden" name="exam" value="' + e.id + '">' +
      '<input type="hidden" name="qid" value="' + (q?q.id:'') + '">' +
      '<div class="field"><label>نوع السؤال</label><select name="type">' +
        '<option value="mcq"' + (t==='mcq'?' selected':'') + '>اختيار من متعدد</option>' +
        '<option value="tf"' + (t==='tf'?' selected':'') + '>صح وخطأ</option>' +
        '<option value="short"' + (t==='short'?' selected':'') + '>مقالي</option>' +
      '</select></div>' +
      '<div class="field"><label>نص السؤال</label><textarea name="text" required style="min-height:90px">' + esc(q?q.text:'') + '</textarea></div>' +
      '<div class="field"><label>الاختيارات (لاختيار من متعدد — سيب اللي مش محتاجه فاضي)</label>' +
        opt(0) + opt(1) + opt(2) + opt(3) + '</div>' +
      '<div class="field"><label>الإجابة الصحيحة (اكتبها زي ما كتبتها في الاختيار، أو «صح»/«خطأ»)</label>' +
        '<input name="answer" value="' + esc(q?q.answer:'') + '"></div>' +
      '<div class="field"><label>الدرجة</label><input name="marks" type="number" inputmode="numeric" value="' + (q&&q.marks?q.marks:1) + '"></div>' +
      '<button class="btn block">حفظ السؤال</button>' +
      (isNew ? '' : '<button type="button" class="btn ghost block" style="margin-top:8px;color:var(--red)" data-act="delQ" data-id="' + e.id + '|' + q.id + '">حذف السؤال</button>') +
    '</form>');
}
ACT.addQ = function(el, id){
  var e = examById(id); if(!e) return;
  openQSheet(e, null);
};
ACT.editQ = function(el, val){
  var p = val.split('|');
  var e = examById(p[0]); if(!e) return;
  var q = (e.questions||[]).filter(function(x){ return x.id===p[1]; })[0];
  if(q) openQSheet(e, q);
};
ACT.saveQ = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  var e = examById(d.exam); if(!e) return;
  if(!d.text){ toast('اكتب نص السؤال'); return; }
  var options = [d.o0, d.o1, d.o2, d.o3].filter(function(x){ return x; });
  var answer = d.answer || '';
  if(d.type === 'mcq'){
    if(options.length < 2){ toast('اكتب اختيارين على الأقل'); return; }
    if(options.indexOf(answer) < 0){ toast('الإجابة لازم تكون واحدة من الاختيارات'); return; }
  }
  if(d.type === 'tf' && answer !== 'صح' && answer !== 'خطأ'){ toast('اكتب «صح» أو «خطأ» في الإجابة'); return; }
  e.questions = e.questions || [];
  if(d.qid){
    var q = e.questions.filter(function(x){ return x.id===d.qid; })[0];
    if(q){ q.type = d.type; q.text = d.text; q.options = options; q.answer = answer; q.marks = Number(d.marks)||1; }
  }else{
    e.questions.push({id: uid('q'), type:d.type, text:d.text, options:options, answer:answer, marks:Number(d.marks)||1});
  }
  saveDB(); closeSheet(); toast('اتحفظ السؤال'); render();
};
ACT.delQ = function(el, val){
  var p = val.split('|');
  var e = examById(p[0]); if(!e) return;
  e.questions = (e.questions||[]).filter(function(x){ return x.id!==p[1]; });
  saveDB(); closeSheet(); render(); toast('اتحذف');
};

function examHTML(e, withKey){
  var head = '<h1>' + esc(e.title) + '</h1>' +
    '<p class="sub">' + esc(groupName(e.groupId)) + (e.date ? ' · ' + fmtDate(e.date) : '') +
    (e.minutes ? ' · المدة: ' + e.minutes + ' دقيقة' : '') + ' · الدرجة النهائية: ' + examMarks(e) + '</p>' +
    '<p class="sub">الاسم: .................................................  التاريخ: .................</p>';
  var qs = (e.questions||[]).map(function(q, i){
    var line = '<p><b>س' + (i+1) + ')</b> ' + esc(q.text) + ' <span class="mk">(' + (Number(q.marks)||1) + ')</span></p>';
    if(q.type === 'mcq'){
      line += '<p>' + (q.options||[]).map(function(o, oi){
        return '<span class="op">' + ARAB[oi] + ') ' + esc(o) + '</span>';
      }).join('&nbsp;&nbsp;&nbsp;') + '</p>';
    }else if(q.type === 'tf'){
      line += '<p><span class="op">( ) صح</span>&nbsp;&nbsp;&nbsp;<span class="op">( ) خطأ</span></p>';
    }else{
      line += '<p style="color:#7F9E97">....................................................................................................</p>';
    }
    return line;
  }).join('');
  if(!withKey) return head + qs;
  var key = (e.questions||[]).map(function(q, i){
    return '<p><b>س' + (i+1) + ')</b> ' + esc(q.answer || '—') + '</p>';
  }).join('');
  return head + qs + '<div style="page-break-before:always"></div><h2>نموذج الإجابة</h2>' + key;
}
ACT.examWord = function(el, id){
  var e = examById(id); if(!e) return;
  exportWord(e.title, examHTML(e, false), 'exam-' + (e.title||'').replace(/\s+/g,'-'));
  toast('اتنزلت ورقة الامتحان');
};
ACT.examKey = function(el, id){
  var e = examById(id); if(!e) return;
  exportWord(e.title + ' — نموذج الإجابة', examHTML(e, true), 'exam-key-' + (e.title||'').replace(/\s+/g,'-'));
  toast('اتنزل نموذج الإجابة');
};
ACT.examPdf = function(el, id){
  var e = examById(id); if(!e) return;
  var area = document.getElementById('printArea');
  if(!area){ toast('مش لاقي منطقة الطباعة'); return; }
  area.innerHTML = '<section class="pg">' + examHTML(e, false) + '</section>';
  toast('اختار «حفظ كـ PDF» من نافذة الطباعة');
  setTimeout(function(){ window.print(); }, 350);
};

/* ---------------- الحصص المباشرة ---------------- */
function sessionWhen(s){
  if(!s.date) return '';
  return fmtDate(s.date) + (s.time ? ' · ' + s.time : '');
}
function sessionStamp(s){
  return (s.date||'') + 'T' + (s.time||'00:00');
}
function upcomingSessions(){
  var now = new Date();
  var stamp = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0') +
    'T' + String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');
  return (db.sessions||[]).slice().sort(function(a,b){ return sessionStamp(a).localeCompare(sessionStamp(b)); })
    .filter(function(s){ return sessionStamp(s) >= stamp; });
}
function sessionById(id){ return (db.sessions||[]).filter(function(x){ return x.id===id; })[0] || null; }

VIEWS.live = function(){
  var up = upcomingSessions();
  var past = (db.sessions||[]).filter(function(s){ return up.indexOf(s) < 0; })
    .sort(function(a,b){ return sessionStamp(b).localeCompare(sessionStamp(a)); }).slice(0,5);
  function row(s){
    return '<button class="row" data-act="openSession" data-id="' + s.id + '">' +
      '<span class="av">' + ICON.clock + '</span>' +
      '<span class="main"><b>' + esc(s.title) + '</b><span>' + esc(groupName(s.groupId)) + ' · ' + esc(sessionWhen(s)) + '</span></span>' +
      '</button>';
  }
  return (up.length ? '<div class="list">' + up.map(row).join('') + '</div>'
      : '<div class="empty">مفيش حصص جاية</div>') +
    (past.length ? '<section class="section"><h2 class="calm">حصص فاتت</h2><div class="list">' + past.map(row).join('') + '</div></section>' : '') +
    '<button class="btn block" style="margin-top:14px" data-act="addSession">' + ICON.plus + ' حصة جديدة</button>';
};

ACT.addSession = function(){
  var opts = db.groups.map(function(g){ return '<option value="' + g.id + '">' + esc(g.name) + '</option>'; }).join('');
  openSheet('حصة مباشرة جديدة',
    '<form data-submit="saveSession">' +
      '<div class="field"><label>عنوان الحصة</label><input name="title" required placeholder="مثال: مراجعة النحو"></div>' +
      '<div class="field"><label>المجموعة</label><select name="groupId">' + opts + '</select></div>' +
      '<div class="field"><label>التاريخ</label><input name="date" type="date" value="' + todayISO() + '"></div>' +
      '<div class="field"><label>الساعة</label><input name="time" type="time" value="20:00"></div>' +
      '<div class="field"><label>المدة بالدقايق</label><input name="minutes" type="number" inputmode="numeric" placeholder="60"></div>' +
      '<div class="field"><label>لينك الحصة (Zoom أو Meet أو أي لينك)</label><input name="link" inputmode="url" placeholder="https://meet.google.com/..."></div>' +
      '<button class="btn block">احفظ الحصة</button>' +
    '</form>');
};
ACT.saveSession = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  if(!d.title){ toast('اكتب عنوان الحصة'); return; }
  db.sessions.push({id: uid('s'), groupId:d.groupId||'', title:d.title, date:d.date||todayISO(),
    time:d.time||'', minutes:Number(d.minutes)||0, link:d.link||''});
  saveDB(); closeSheet(); toast('اتحفظت الحصة'); render();
};
ACT.openSession = function(el, id){
  var s = sessionById(id); if(!s) return;
  openSheet(s.title,
    '<p class="muted" style="margin-bottom:4px">' + esc(groupName(s.groupId)) + '</p>' +
    '<p class="muted" style="margin-bottom:12px">' + esc(sessionWhen(s)) + (s.minutes ? ' · ' + s.minutes + ' دقيقة' : '') + '</p>' +
    (s.link ? '<a class="btn block" href="' + esc(s.link) + '" target="_blank" rel="noopener">افتح الحصة</a>' : '<p class="muted">مفيش لينك محفوظ للحصة دي.</p>') +
    '<button class="btn ghost block" style="margin-top:8px" data-act="shareSession" data-id="' + s.id + '">ابعت اللينك لأولياء الأمور</button>' +
    '<button class="btn ghost block" style="margin-top:8px;color:var(--red)" data-act="delSession" data-id="' + s.id + '">حذف الحصة</button>');
};
ACT.shareSession = function(el, id){
  var s = sessionById(id); if(!s) return;
  var list = studentsOf(s.groupId).filter(function(x){ return x.fatherPhone || x.phone; });
  var text = 'حصة ' + s.title + ' — ' + groupName(s.groupId) + '\n' + sessionWhen(s) + '\n' +
    (s.link ? 'اللينك: ' + s.link : '');
  openSheet('ابعت لأولياء الأمور',
    '<p class="muted" style="margin-bottom:10px">' + esc(groupName(s.groupId)) + ' · ' + list.length + ' ولي أمر</p>' +
    (list.length ? '<div class="list">' + list.map(function(st){
      return '<a class="row" href="' + waLink(st.fatherPhone || st.phone, 'حياك الله يا ولي أمر ' + st.name + '،\n' + text) + '" target="_blank" rel="noopener">' +
        '<span class="av">' + esc((st.name||'?').trim().charAt(0)) + '</span>' +
        '<span class="main"><b>' + esc(st.name) + '</b><span>' + esc(st.fatherPhone || st.phone) + '</span></span>' +
        '<span class="badge ok">واتساب</span></a>';
    }).join('') + '</div>' : '<div class="empty">مفيش أرقام لأولياء الأمور في المجموعة دي</div>'));
};
ACT.delSession = function(el, id){
  db.sessions = (db.sessions||[]).filter(function(x){ return x.id!==id; });
  saveDB(); closeSheet(); toast('اتحذفت'); render();
};
