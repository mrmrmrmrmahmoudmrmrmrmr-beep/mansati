/* منصتي — Mansati
   content.js : الملازم (كتابة + تصدير Word) والدروس */
'use strict';

/* ---------------- الملازم ---------------- */
VIEWS.booklet = function(id){
  var b = (db.booklets||[]).filter(function(x){ return x.id===id; })[0];
  if(!b) return '<div class="empty">الملزمة مش موجودة</div>';
  var pages = b.pages || [];
  var body = pages.map(function(pg, pi){
    var blocks = (pg||[]).map(function(bl){
      var inner = bl.type==='title'
        ? '<div class="blk title">' + esc(bl.text) + '</div>'
        : bl.type==='q'
          ? '<div class="blk q"><span class="qn">س' + (bl.n||1) + '</span>' + esc(bl.text) + '</div>'
          : '<div class="blk">' + esc(bl.text) + '</div>';
      return '<button class="blk-wrap" data-act="editBlock" data-id="' + pi + '|' + bl.id + '">' + inner + '</button>';
    }).join('');
    return '<div class="card"><div class="pg-head"><span>صفحة ' + (pi+1) + '</span>' +
      '<button class="iconbtn sm" data-act="delPage" data-id="' + pi + '" aria-label="حذف الصفحة">' + ICON.trash + '</button></div>' +
      (blocks || '<p class="muted">صفحة فاضية — ضيف عنوان أو نص.</p>') +
      '<div class="pg-actions">' +
        '<button class="btn ghost sm" data-act="addBlock" data-id="' + pi + '|text">+ نص</button>' +
        '<button class="btn ghost sm" data-act="addBlock" data-id="' + pi + '|title">+ عنوان</button>' +
        '<button class="btn ghost sm" data-act="addBlock" data-id="' + pi + '|q">+ سؤال</button>' +
      '</div></div>';
  }).join('');

  return '<div class="card"><h3>' + esc(b.title) + '</h3>' +
    '<div class="kv"><span>الصف</span><b>' + esc(b.grade||'—') + '</b></div>' +
    '<div class="kv"><span>عدد الصفحات</span><b>' + pages.length + '</b></div>' +
    '<div style="display:flex;gap:8px;margin-top:12px">' +
      '<button class="btn" style="flex:1" data-act="exportBooklet" data-id="' + b.id + '">' + ICON.download + ' Word</button>' +
      '<button class="btn ghost" style="flex:1" data-act="printBooklet">' + ICON.file + ' طباعة</button>' +
    '</div>' +
    '<div style="display:flex;gap:8px;margin-top:8px">' +
      '<button class="btn ghost sm" style="flex:1" data-act="editBooklet" data-id="' + b.id + '">' + ICON.edit + ' تعديل الاسم</button>' +
      '<button class="btn ghost sm" style="flex:0 0 auto;color:var(--red)" data-act="delBooklet" data-id="' + b.id + '">' + ICON.trash + '</button>' +
    '</div>' +
  '</div>' +
  '<div id="bookletPrint">' + body + '</div>' +
  '<button class="btn block" style="margin-top:12px" data-act="addPage" data-id="' + b.id + '">' + ICON.plus + ' صفحة جديدة</button>';
};

ACT.addBooklet = function(){
  openSheet('ملزمة جديدة',
    '<form data-submit="saveBooklet">' +
      '<div class="field"><label>اسم الملزمة</label><input name="title" required placeholder="مثال: ملزمة النحو — الترم الأول"></div>' +
      '<div class="field"><label>الصف</label><input name="grade" placeholder="مثال: الثالث الإعدادي"></div>' +
      '<button class="btn block">أنشئ الملزمة</button>' +
    '</form>');
};
ACT.saveBooklet = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  if(!d.title){ toast('اكتب اسم الملزمة'); return; }
  var b = {id: uid('b'), title:d.title, grade:d.grade||'', pages:[[]], created: todayISO()};
  db.booklets.push(b); saveDB(); closeSheet(); toast('اتعملت الملزمة'); go('#/booklet/' + b.id);
};
ACT.editBooklet = function(el, id){
  var b = db.booklets.filter(function(x){ return x.id===id; })[0];
  if(!b) return;
  openSheet('تعديل الملزمة',
    '<form data-submit="saveBookletMeta">' +
      '<input type="hidden" name="id" value="' + b.id + '">' +
      '<div class="field"><label>اسم الملزمة</label><input name="title" value="' + esc(b.title) + '"></div>' +
      '<div class="field"><label>الصف</label><input name="grade" value="' + esc(b.grade||'') + '"></div>' +
      '<button class="btn block">حفظ</button>' +
    '</form>');
};
ACT.saveBookletMeta = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  var b = db.booklets.filter(function(x){ return x.id===d.id; })[0];
  if(b){ b.title = d.title; b.grade = d.grade; saveDB(); closeSheet(); toast('اتحفظ'); render(); }
};
ACT.delBooklet = function(el, id){
  var b = db.booklets.filter(function(x){ return x.id===id; })[0];
  openSheet('حذف الملزمة', '<p class="muted">هتحذف «' + esc(b?b.title:'') + '» بكل صفحاتها.</p>' +
    '<div style="display:flex;gap:8px;margin-top:14px">' +
    '<button class="btn danger" style="flex:1" data-act="confirmDelBooklet" data-id="' + id + '">احذف</button>' +
    '<button class="btn ghost" style="flex:1" data-act="closeSheet">إلغاء</button></div>');
};
ACT.confirmDelBooklet = function(el, id){
  db.booklets = db.booklets.filter(function(x){ return x.id!==id; });
  saveDB(); closeSheet(); toast('اتحذفت'); go('#/booklets');
};
ACT.addPage = function(el, id){
  var b = db.booklets.filter(function(x){ return x.id===id; })[0];
  if(!b) return;
  b.pages = b.pages || []; b.pages.push([]); saveDB(); render();
  toast('صفحة جديدة');
};
ACT.delPage = function(el, val){
  var b = currentBooklet(); if(!b) return;
  var pi = Number(val);
  if(b.pages.length===1){ b.pages[0]=[]; }
  else b.pages.splice(pi,1);
  saveDB(); render();
};
function currentBooklet(){
  var r = parseHash();
  return (db.booklets||[]).filter(function(x){ return x.id===r.id; })[0] || null;
}
ACT.addBlock = function(el, val){
  var p = val.split('|'), pi = Number(p[0]), type = p[1];
  var b = currentBooklet(); if(!b) return;
  openBlockSheet(b, pi, null, type);
};
ACT.editBlock = function(el, val){
  var p = val.split('|'), pi = Number(p[0]), bid = p[1];
  var b = currentBooklet(); if(!b) return;
  var bl = (b.pages[pi]||[]).filter(function(x){ return x.id===bid; })[0];
  openBlockSheet(b, pi, bl, bl ? bl.type : 'text');
};
function openBlockSheet(b, pi, bl, type){
  var t = bl ? bl.type : type;
  var labels = {title:'عنوان', text:'نص', q:'سؤال'};
  openSheet(bl ? 'تعديل ' + labels[t] : labels[t] + ' جديد',
    '<form data-submit="saveBlock">' +
      '<input type="hidden" name="page" value="' + pi + '">' +
      '<input type="hidden" name="block" value="' + (bl?bl.id:'') + '">' +
      '<input type="hidden" name="type" value="' + t + '">' +
      '<div class="field"><label>' + (t==='q' ? 'نص السؤال' : t==='title' ? 'العنوان' : 'النص') + '</label>' +
        '<textarea name="text" style="min-height:' + (t==='text'?'160px':'90px') + '">' + esc(bl?bl.text:'') + '</textarea></div>' +
      (t==='q' ? '<div class="field"><label>رقم السؤال</label><input name="n" type="number" inputmode="numeric" value="' + (bl&&bl.n?bl.n:1) + '"></div>' : '') +
      '<button class="btn block">حفظ</button>' +
      (bl ? '<button type="button" class="btn ghost block" style="margin-top:8px;color:var(--red)" data-act="delBlock" data-id="' + pi + '|' + bl.id + '">حذف</button>' : '') +
    '</form>');
}
ACT.saveBlock = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  var b = currentBooklet(); if(!b) return;
  var pi = Number(d.page);
  b.pages[pi] = b.pages[pi] || [];
  if(d.block){
    var bl = b.pages[pi].filter(function(x){ return x.id===d.block; })[0];
    if(bl){ bl.text = d.text; if(d.type==='q') bl.n = Number(d.n)||1; }
  }else{
    b.pages[pi].push({id: uid('k'), type: d.type, text: d.text, n: Number(d.n)||1});
  }
  saveDB(); closeSheet(); toast('اتحفظ'); render();
};
ACT.delBlock = function(el, val){
  var p = val.split('|'), pi = Number(p[0]), bid = p[1];
  var b = currentBooklet(); if(!b) return;
  b.pages[pi] = (b.pages[pi]||[]).filter(function(x){ return x.id!==bid; });
  saveDB(); closeSheet(); render();
};
ACT.printBooklet = function(){ window.print(); };
ACT.exportBooklet = function(el, id){
  var b = (db.booklets||[]).filter(function(x){ return x.id===id; })[0];
  if(!b) return;
  var html = '<h1>' + esc(b.title) + '</h1>' +
    (b.grade ? '<p style="color:#4A6F68">' + esc(b.grade) + '</p>' : '') +
    (b.pages||[]).map(function(pg, i){
      var inner = (pg||[]).map(function(bl){
        if(bl.type==='title') return '<h2>' + esc(bl.text) + '</h2>';
        if(bl.type==='q') return '<p><b>س' + (bl.n||1) + '.</b> ' + esc(bl.text) + '</p>';
        return '<p>' + esc(bl.text).replace(/\n/g,'<br>') + '</p>';
      }).join('');
      return (i>0 ? '<br style="page-break-before:always">' : '') + inner;
    }).join('') +
    '<p style="margin-top:18pt;color:#4A6F68;font-size:11pt">' + esc(db.settings.appName||'منصتي') + ' — ' + esc(db.settings.ownerName||'') + '</p>';
  exportWord(b.title, html, 'booklet-' + b.title.replace(/\s+/g,'-'));
  toast('اتنزلت الملزمة Word');
};

/* ---------------- الدروس داخل المجموعة ---------------- */
function lessonsOf(gid){
  return (db.lessons||[]).filter(function(l){ return l.groupId===gid; })
    .sort(function(a,b){ return (b.date||'').localeCompare(a.date||''); });
}
ACT.addLesson = function(el, gid){
  openSheet('درس جديد',
    '<form data-submit="saveLesson">' +
      '<input type="hidden" name="groupId" value="' + gid + '">' +
      '<div class="field"><label>عنوان الدرس</label><input name="title" required></div>' +
      '<div class="field"><label>التاريخ</label><input name="date" type="date" value="' + todayISO() + '"></div>' +
      '<div class="field"><label>محتوى الدرس</label><textarea name="body" style="min-height:140px" placeholder="الشرح، الأمثلة، الواجب..."></textarea></div>' +
      '<button class="btn block">حفظ الدرس</button>' +
    '</form>');
};
ACT.saveLesson = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k]=String(v).trim(); });
  if(!d.title){ toast('اكتب عنوان الدرس'); return; }
  db.lessons.push({id: uid('l'), groupId:d.groupId, title:d.title, date:d.date||todayISO(), body:d.body||''});
  saveDB(); closeSheet(); toast('اتحفظ الدرس'); render();
};
ACT.openLesson = function(el, id){
  var l = (db.lessons||[]).filter(function(x){ return x.id===id; })[0];
  if(!l) return;
  openSheet(l.title,
    '<p class="muted" style="margin-bottom:10px">' + fmtLong(l.date) + '</p>' +
    '<div style="white-space:pre-wrap;font-size:14px;line-height:1.9">' + esc(l.body||'مفيش شرح مكتوب') + '</div>' +
    '<button class="btn ghost block" style="margin-top:14px;color:var(--red)" data-act="delLesson" data-id="' + l.id + '">حذف الدرس</button>');
};
ACT.delLesson = function(el, id){
  db.lessons = (db.lessons||[]).filter(function(x){ return x.id!==id; });
  saveDB(); closeSheet(); toast('اتحذف'); render();
};
