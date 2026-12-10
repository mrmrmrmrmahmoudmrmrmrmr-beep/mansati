/* منصتي — Mansati
   google.js : أدوات جوجل — تصدير جداول لشيتس، ملفات درايف، فيديو يوتيوب، ورسالة جيميل.
   كلها من غير أي ربط أو كلمة سر: الملفات بتتفتح في جوجل نفسه. */
'use strict';

/* ---------------- أدوات جوجل ---------------- */
/* كلها بتشتغل من غير أي ربط أو كلمة سر: تصدير CSV لشيتس، لينكات درايف،
   تشغيل يوتيوب جوه الصفحة، وفتح رسالة في جيميل. */
function gdata(){
  if(!db.google) db.google = {files:[], videos:[]};
  if(!Array.isArray(db.google.files)) db.google.files = [];
  if(!Array.isArray(db.google.videos)) db.google.videos = [];
  return db.google;
}
function csvCell(v){
  v = String(v==null?'':v);
  return /[",\n]/.test(v) ? '"' + v.replace(/"/g,'""') + '"' : v;
}
function csvText(rows){
  return '\ufeff' + rows.map(function(r){ return r.map(csvCell).join(','); }).join('\r\n');
}
function tsvText(rows){
  return rows.map(function(r){
    return r.map(function(v){ return String(v==null?'':v).replace(/\t/g,' ').replace(/\n/g,' '); }).join('\t');
  }).join('\n');
}
function attAr(s){ return ({present:'حاضر',absent:'غايب',late:'متأخر'})[s] || s || ''; }
function ytId(u){
  u = String(u||'').trim();
  var m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{6,})/);
  if(m) return m[1];
  if(/^[A-Za-z0-9_-]{11}$/.test(u)) return u;
  return '';
}
function saveText(name, text, mime){
  try{
    var blob = new Blob([text], {type:(mime||'text/csv') + ';charset=utf-8'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return true;
  }catch(e){ return false; }
}
function copyText(t, okMsg){
  function fallback(){
    var ta = document.createElement('textarea');
    ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try{ ok = document.execCommand('copy'); }catch(e){ ok = false; }
    ta.remove();
    toast(ok ? (okMsg||'اتنسخ') : 'مقدرتش أنسخ — جرّب تنزيل CSV');
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(function(){ toast(okMsg||'اتنسخ'); }, fallback);
  } else fallback();
}

var GEXPORTS = {
  students: {label:'الطلاب', build:function(){
    var rows = [['الاسم','المجموعة','تليفون الطالب','تليفون ولي الأمر','إيميل ولي الأمر','الاشتراك','تاريخ الانضمام','ملاحظات']];
    db.students.forEach(function(s){
      rows.push([s.name, groupName(s.groupId), s.phone||'', s.fatherPhone||'', s.fatherEmail||'',
        Number(s.fee)||0, s.joined||'', s.notes||'']);
    });
    return rows;
  }},
  attendance: {label:'الحضور', build:function(){
    var rows = [['التاريخ','الطالب','المجموعة','الحالة']];
    db.attendance.slice().sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); })
      .forEach(function(a){
        var st = studentById(a.studentId);
        rows.push([fmtDate(a.date), st?st.name:'', groupName(a.groupId), attAr(a.status)]);
      });
    return rows;
  }},
  payments: {label:'المدفوعات', build:function(){
    var rows = [['التاريخ','الطالب','المجموعة','المبلغ','طريقة الدفع','الشهر','ملاحظة']];
    db.payments.slice().sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); })
      .forEach(function(p){
        var st = studentById(p.studentId);
        rows.push([fmtDate(p.date), st?st.name:'', st?groupName(st.groupId):'',
          Number(p.amount)||0, p.method||'', monthOf(p.date), p.note||'']);
      });
    return rows;
  }}
};

VIEWS.google = function(){
  var g = gdata();
  var expOpts = Object.keys(GEXPORTS).map(function(k){
    return '<option value="' + k + '">' + esc(GEXPORTS[k].label) + '</option>';
  }).join('');

  var filesHtml = g.files.length ? '<div class="list">' + g.files.map(function(f){
      return '<button class="row" data-act="openGFile" data-id="' + f.id + '">' +
        '<span class="av">' + ICON.file + '</span>' +
        '<span class="main"><b>' + esc(f.title) + '</b><span>' + esc(f.kind || 'ملف جوجل') + '</span></span>' +
        '</button>';
    }).join('') + '</div>' : '<div class="empty">مفيش ملفات محفوظة</div>';

  var vidsHtml = g.videos.length ? '<div class="list">' + g.videos.map(function(v){
      return '<button class="row" data-act="playGVideo" data-id="' + v.id + '">' +
        '<span class="av">' + ICON.mic + '</span>' +
        '<span class="main"><b>' + esc(v.title) + '</b><span>فيديو يوتيوب</span></span>' +
        '</button>';
    }).join('') + '</div>' : '';

  var groupOpts = '<option value="">كل الطلاب</option>' + db.groups.map(function(gr){
    return '<option value="' + gr.id + '">' + esc(gr.name) + '</option>';
  }).join('');

  return '<p class="muted" style="margin-bottom:2px">أدوات بتشتغل مع حساب جوجل بتاعك من غير أي ربط أو كلمة سر — الملفات بتتفتح في جوجل نفسه.</p>' +

  '<section class="section"><h2>جداول جوجل</h2><div class="card">' +
    '<div class="field"><label>الجدول</label><select id="gExp">' + expOpts + '</select></div>' +
    '<div style="display:flex;gap:8px">' +
      '<button class="btn sm" style="flex:1" data-act="gCsv">' + ICON.download + ' تنزيل CSV</button>' +
      '<button class="btn ghost sm" style="flex:1" data-act="gCopyTable">' + ICON.file + ' انسخ الجدول</button>' +
    '</div>' +
    '<p class="muted" style="margin-top:8px">في شيتس: ملف ← استيراد ← رفع، واختار الملف. أو دوس «انسخ الجدول» والصق في أول خانة.</p>' +
  '</div></section>' +

  '<section class="section"><h2>ملفات درايف</h2>' + filesHtml +
    '<button class="btn block" style="margin-top:10px" data-act="addGFile">' + ICON.plus + ' ضيف لينك ملف أو فولدر</button>' +
  '</section>' +

  '<section class="section"><h2>فيديو يوتيوب</h2><div class="card">' +
    '<div class="field"><label>لينك الفيديو</label><input id="gYt" inputmode="url" placeholder="https://youtu.be/..."></div>' +
    '<div style="display:flex;gap:8px">' +
      '<button class="btn sm" style="flex:1" data-act="gYtPlay">شغّل هنا</button>' +
      '<button class="btn ghost sm" style="flex:1" data-act="gYtSave">احفظ في القائمة</button>' +
    '</div>' +
    '<div id="gYtBox"></div>' +
  '</div>' + vidsHtml + '</section>' +

  '<section class="section"><h2>رسالة جيميل</h2><div class="card">' +
    '<div class="field"><label>لمين</label><select id="gMailGroup">' + groupOpts + '</select></div>' +
    '<div class="field"><label>الموضوع</label><input id="gMailSub" placeholder="مثال: موعد حصة المراجعة"></div>' +
    '<div class="field"><label>النص</label><textarea id="gMailBody" rows="4" placeholder="اكتب الرسالة هنا"></textarea></div>' +
    '<p class="muted" id="gMailCount">—</p>' +
    '<div style="display:flex;gap:8px">' +
      '<button class="btn sm" style="flex:1" data-act="gMailOpen">افتح جيميل</button>' +
      '<button class="btn ghost sm" style="flex:1" data-act="gMailCopy">انسخ الإيميلات</button>' +
    '</div>' +
    '<p class="muted" style="margin-top:8px">بتفتح صفحة رسالة جديدة في جيميل ومكتوب فيها الإيميلات والموضوع والنص — بتراجعها وتدوس إرسال بنفسك.</p>' +
  '</div></section>';
};

ACT.gCsv = function(){
  var key = (document.getElementById('gExp')||{}).value || 'students';
  var rows = GEXPORTS[key].build();
  if(rows.length < 2){ toast('مفيش بيانات في الجدول ده'); return; }
  var name = 'mansati-' + key + '-' + todayISO() + '.csv';
  if(saveText(name, csvText(rows), 'text/csv')) toast('اتنزّل ' + rows.length-1 + ' سطر');
  else toast('التنزيل مش شغال هنا — جرّب تنسخ الجدول');
};
ACT.gCopyTable = function(){
  var key = (document.getElementById('gExp')||{}).value || 'students';
  var rows = GEXPORTS[key].build();
  if(rows.length < 2){ toast('مفيش بيانات في الجدول ده'); return; }
  copyText(tsvText(rows), 'اتنسخ ' + (rows.length-1) + ' سطر — الصقه في شيتس');
};

ACT.addGFile = function(){
  openSheet('لينك ملف جوجل',
    '<form data-submit="saveGFile">' +
      '<div class="field"><label>الاسم</label><input name="title" required placeholder="مثال: ملزمة النحو — الترم الأول"></div>' +
      '<div class="field"><label>اللينك</label><input name="url" inputmode="url" required placeholder="https://drive.google.com/..."></div>' +
      '<div class="field"><label>النوع</label><select name="kind">' +
        '<option>مستند</option><option>جدول</option><option>عرض تقديمي</option>' +
        '<option>فولدر درايف</option><option>نموذج جوجل</option><option>ملف تاني</option>' +
      '</select></div>' +
      '<button class="btn block">احفظ</button>' +
    '</form>');
};
ACT.saveGFile = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  if(!d.title){ toast('اكتب الاسم'); return; }
  if(!/^https?:\/\//i.test(d.url)){ toast('اللينك لازم يبدأ بـ https://'); return; }
  gdata().files.unshift({id:uid('gf'), title:d.title, url:d.url, kind:d.kind||'ملف جوجل'});
  saveDB(); closeSheet(); toast('اتحفظ اللينك'); render();
};
ACT.openGFile = function(el, id){
  var f = gdata().files.filter(function(x){ return x.id===id; })[0];
  if(!f) return;
  openSheet(f.title,
    '<p class="muted" style="margin-bottom:10px">' + esc(f.kind||'ملف جوجل') + '</p>' +
    '<a class="btn block" href="' + esc(f.url) + '" target="_blank" rel="noopener" style="text-decoration:none;text-align:center">افتح في جوجل</a>' +
    '<button class="btn ghost block" style="margin-top:8px" data-act="copyGFile" data-id="' + f.id + '">انسخ اللينك</button>' +
    '<button class="btn danger block" style="margin-top:8px" data-act="delGFile" data-id="' + f.id + '">احذف من القائمة</button>');
};
ACT.copyGFile = function(el, id){
  var f = gdata().files.filter(function(x){ return x.id===id; })[0];
  if(f) copyText(f.url, 'اتنسخ اللينك');
};
ACT.delGFile = function(el, id){
  gdata().files = gdata().files.filter(function(x){ return x.id!==id; });
  saveDB(); closeSheet(); toast('اتحذف'); render();
};

ACT.gYtPlay = function(){
  var box = document.getElementById('gYtBox');
  var v = (document.getElementById('gYt')||{}).value || '';
  var id = ytId(v);
  if(!id){ toast('اللينك مش لينك يوتيوب'); return; }
  box.innerHTML = '<div class="vidwrap"><iframe src="https://www.youtube.com/embed/' + id +
    '?rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen title="فيديو"></iframe></div>';
};
ACT.gYtSave = function(){
  var v = (document.getElementById('gYt')||{}).value || '';
  var id = ytId(v);
  if(!id){ toast('اللينك مش لينك يوتيوب'); return; }
  openSheet('حفظ فيديو',
    '<form data-submit="saveGVideo">' +
      '<div class="field"><label>اسم الفيديو</label><input name="title" required placeholder="مثال: شرح الممنوع من الصرف"></div>' +
      '<input type="hidden" name="vid" value="' + esc(id) + '">' +
      '<button class="btn block">احفظ</button>' +
    '</form>');
};
ACT.saveGVideo = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  if(!d.title){ toast('اكتب الاسم'); return; }
  gdata().videos.unshift({id:uid('gv'), title:d.title, vid:d.vid});
  saveDB(); closeSheet(); toast('اتحفظ الفيديو'); render();
};
ACT.playGVideo = function(el, id){
  var v = gdata().videos.filter(function(x){ return x.id===id; })[0];
  if(!v) return;
  openSheet(v.title,
    '<div class="vidwrap" style="margin-top:0"><iframe src="https://www.youtube.com/embed/' + esc(v.vid) +
      '?rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture" allowfullscreen title="فيديو"></iframe></div>' +
    '<button class="btn danger block" style="margin-top:10px" data-act="delGVideo" data-id="' + v.id + '">احذف من القائمة</button>');
};
ACT.delGVideo = function(el, id){
  gdata().videos = gdata().videos.filter(function(x){ return x.id!==id; });
  saveDB(); closeSheet(); toast('اتحذف'); render();
};

function gMailList(){
  var gid = (document.getElementById('gMailGroup')||{}).value || '';
  var out = [];
  db.students.forEach(function(s){
    if(gid && s.groupId !== gid) return;
    var e = String(s.fatherEmail||'').trim();
    if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && out.indexOf(e) < 0) out.push(e);
  });
  return out;
}
ACT.gMailOpen = function(){
  var list = gMailList();
  if(!list.length){ toast('مفيش إيميلات محفوظة للطلاب دول'); return; }
  var sub = (document.getElementById('gMailSub')||{}).value || '';
  var body = (document.getElementById('gMailBody')||{}).value || '';
  var url = 'https://mail.google.com/mail/?view=cm&fs=1&tf=1' +
    '&to=' + encodeURIComponent(list.join(',')) +
    '&su=' + encodeURIComponent(sub) +
    '&body=' + encodeURIComponent(body);
  var w = window.open(url, '_blank');
  if(!w) toast('المتصفح منع النافذة — افتح جيميل وانسخ الإيميلات');
  else toast('فتحت جيميل');
};
ACT.gMailCopy = function(){
  var list = gMailList();
  if(!list.length){ toast('مفيش إيميلات محفوظة للطلاب دول'); return; }
  copyText(list.join(', '), 'اتنسخوا ' + list.length + ' إيميل');
};
document.addEventListener('change', function(e){
  if(e.target && e.target.id === 'gMailGroup'){
    var n = gMailList().length;
    var el = document.getElementById('gMailCount');
    if(el) el.textContent = n ? (n + ' إيميل جاهز') : 'مفيش إيميلات محفوظة للطلاب دول';
  }
});
