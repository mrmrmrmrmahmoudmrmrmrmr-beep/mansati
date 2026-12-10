/* منصتي — Mansati
   content.js : الملازم (كتابة + تصدير Word) والدروس */
'use strict';

/* ---------------- الملازم ---------------- */
function pageHtml(pg){
  if(typeof pg === 'string') return pg;
  if(pg && typeof pg.html === 'string') return pg.html;
  if(Object.prototype.toString.call(pg) === '[object Array]'){
    return pg.map(function(bl){
      if(bl.type === 'title') return '<h2>' + esc(bl.text) + '</h2>';
      if(bl.type === 'q') return '<p><b>س' + (bl.n||1) + '.</b> ' + esc(bl.text) + '</p>';
      return '<p>' + esc(bl.text || '').replace(/\n/g,'<br>') + '</p>';
    }).join('');
  }
  return '';
}
function bookletHTML(b){
  var pages = b.pages || [];
  return '<h1>' + esc(b.title) + '</h1>' +
    (b.grade ? '<p class="sub">' + esc(b.grade) + '</p>' : '') +
    pages.map(function(pg, i){
      var inner = pageHtml(pg) || '<p class="muted">— صفحة فاضية —</p>';
      return '<section class="pg">' + (pages.length>1 ? '<div class="pg-no">صفحة ' + (i+1) + '</div>' : '') + inner + '</section>';
    }).join('');
}

VIEWS.booklet = function(id){
  var b = (db.booklets||[]).filter(function(x){ return x.id===id; })[0];
  if(!b) return '<div class="empty">الملزمة مش موجودة</div>';
  var pages = b.pages || [];

  var body = pages.map(function(pg, pi){
    return '<div class="pg-card">' +
      '<div class="pg-head"><span>صفحة ' + (pi+1) + '</span>' +
        '<button class="iconbtn sm" data-act="delPage" data-id="' + pi + '" aria-label="حذف الصفحة">' + ICON.trash + '</button>' +
      '</div>' +
      '<div class="pg-tools">' +
        '<button class="ptool" data-act="pgCmd" data-id="' + pi + '|h2">عنوان</button>' +
        '<button class="ptool" data-act="pgCmd" data-id="' + pi + '|p">نص</button>' +
        '<button class="ptool" data-act="pgCmd" data-id="' + pi + '|bold">غامق</button>' +
        '<button class="ptool" data-act="pgCmd" data-id="' + pi + '|underline">خط تحت</button>' +
        '<button class="ptool" data-act="pgTable" data-id="' + pi + '">جدول</button>' +
        '<button class="ptool" data-act="pgFrame" data-id="' + pi + '">إطار</button>' +
        '<button class="ptool" data-act="pgRow" data-id="' + pi + '">+ صف</button>' +
        '<button class="ptool" data-act="pgCol" data-id="' + pi + '">+ عمود</button>' +
      '</div>' +
      '<div class="pg-edit" contenteditable="true" data-page="' + pi + '" dir="rtl" ' +
        'data-ph="اكتب هنا: العنوان، الشرح، الجدول، أو الإطار">' + (pageHtml(pg) || '') + '</div>' +
    '</div>';
  }).join('');

  return '<div class="card"><h3>' + esc(b.title) + '</h3>' +
    '<div class="kv"><span>الصف</span><b>' + esc(b.grade||'—') + '</b></div>' +
    '<div class="kv"><span>عدد الصفحات</span><b>' + pages.length + '</b></div>' +
    '<div style="display:flex;gap:8px;margin-top:12px">' +
      '<button class="btn" style="flex:1" data-act="exportBooklet" data-id="' + b.id + '">' + ICON.download + ' Word</button>' +
      '<button class="btn ghost" style="flex:1" data-act="pdfBooklet" data-id="' + b.id + '">' + ICON.file + ' PDF</button>' +
    '</div>' +
    '<div style="display:flex;gap:8px;margin-top:8px">' +
      '<button class="btn ghost sm" style="flex:1" data-act="editBooklet" data-id="' + b.id + '">' + ICON.edit + ' تعديل الاسم</button>' +
      '<button class="btn ghost sm" style="flex:0 0 auto;color:var(--red)" data-act="delBooklet" data-id="' + b.id + '">' + ICON.trash + '</button>' +
    '</div>' +
  '</div>' +
  body +
  '<button class="btn block" style="margin-top:12px" data-act="addPage" data-id="' + b.id + '">' + ICON.plus + ' صفحة جديدة</button>';
};

/* ---- حفظ تلقائي أثناء الكتابة ---- */
function savePageFromEl(el){
  var b = currentBooklet(); if(!b) return;
  var pi = Number(el.getAttribute('data-page'));
  b.pages = b.pages || [];
  if(!b.pages[pi]) b.pages[pi] = {html:''};
  if(Object.prototype.toString.call(b.pages[pi]) === '[object Array]') b.pages[pi] = {html: pageHtml(b.pages[pi])};
  b.pages[pi].html = el.innerHTML;
  saveDB();
}
document.addEventListener('input', function(e){
  var el = e.target;
  if(el && el.classList && el.classList.contains('pg-edit')){
    if(el._t) clearTimeout(el._t);
    el._t = setTimeout(function(){ savePageFromEl(el); }, 400);
  }
});
/* أول ما يسيب الصفحة، احفظ على طول */
document.addEventListener('focusout', function(e){
  var el = e.target;
  if(el && el.classList && el.classList.contains('pg-edit')) savePageFromEl(el);
});

function pageEditor(pi){
  return document.querySelector('.pg-edit[data-page="' + pi + '"]');
}
function caretInto(el){
  if(!el) return;
  el.focus();
  if(!window.getSelection().rangeCount || !el.contains(window.getSelection().anchorNode)){
    var r = document.createRange();
    r.selectNodeContents(el); r.collapse(false);
    var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
  }
}
function insertAtCaret(el, html){
  caretInto(el);
  var ok = false;
  try{ ok = document.execCommand('insertHTML', false, html); }catch(e){ ok = false; }
  if(!ok) el.insertAdjacentHTML('beforeend', html);
  savePageFromEl(el);
}
ACT.pgCmd = function(el, val){
  var p = val.split('|'), pi = p[0], cmd = p[1];
  var ed = pageEditor(pi); if(!ed) return;
  caretInto(ed);
  if(cmd === 'bold') document.execCommand('bold');
  else if(cmd === 'underline') document.execCommand('underline');
  else if(cmd === 'h2') document.execCommand('formatBlock', false, 'h2');
  else document.execCommand('formatBlock', false, 'p');
  ed.focus(); savePageFromEl(ed);
};
ACT.pgTable = function(el, pi){
  var ed = pageEditor(pi); if(!ed) return;
  insertAtCaret(ed,
    '<table><tbody>' +
      '<tr><th>عنوان</th><th>عنوان</th></tr>' +
      '<tr><td>‎</td><td>‎</td></tr>' +
      '<tr><td>‎</td><td>‎</td></tr>' +
    '</tbody></table><p><br></p>');
  toast('اتضاف جدول — اكتب في الخلايا');
};
ACT.pgFrame = function(el, pi){
  var ed = pageEditor(pi); if(!ed) return;
  insertAtCaret(ed, '<div class="frame"><p>اكتب جوه الإطار…</p></div><p><br></p>');
  toast('اتضاف إطار');
};
ACT.pgRow = function(el, pi){
  var ed = pageEditor(pi); if(!ed) return;
  var tables = ed.querySelectorAll('table');
  if(!tables.length){ toast('مفيش جدول في الصفحة دي'); return; }
  var t = tables[tables.length-1];
  var cols = t.rows[0] ? t.rows[0].cells.length : 1;
  var tr = t.insertRow(-1);
  for(var i=0;i<cols;i++){ var td = tr.insertCell(-1); td.innerHTML = '&#8206;'; }
  savePageFromEl(ed); toast('اتضاف صف');
};
ACT.pgCol = function(el, pi){
  var ed = pageEditor(pi); if(!ed) return;
  var tables = ed.querySelectorAll('table');
  if(!tables.length){ toast('مفيش جدول في الصفحة دي'); return; }
  var t = tables[tables.length-1];
  for(var i=0;i<t.rows.length;i++){
    var cell = t.rows[i].insertCell(-1);
    cell.innerHTML = '&#8206;';
    if(t.rows[i].cells[0] && t.rows[i].cells[0].tagName === 'TH'){ cell.outerHTML = '<th>&#8206;</th>'; }
  }
  savePageFromEl(ed); toast('اتضاف عمود');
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
  b.pages = b.pages || []; b.pages.push({html:''}); saveDB(); render();
  toast('صفحة جديدة');
  var cards = document.querySelectorAll('.pg-card');
  if(cards.length) cards[cards.length-1].scrollIntoView({behavior:'smooth', block:'center'});
};
ACT.delPage = function(el, val){
  var b = currentBooklet(); if(!b) return;
  var pi = Number(val);
  if(b.pages.length === 1){ b.pages[0] = {html:''}; }
  else b.pages.splice(pi,1);
  saveDB(); render();
};
function currentBooklet(){
  var r = parseHash();
  return (db.booklets||[]).filter(function(x){ return x.id===r.id; })[0] || null;
}

/* ---- تصدير ---- */
ACT.exportBooklet = function(el, id){
  var b = (db.booklets||[]).filter(function(x){ return x.id===id; })[0];
  if(!b) return;
  var footer = '<p style="margin-top:18pt;color:#4A6F68;font-size:11pt">' +
    esc(db.settings.appName||'منصتي') + ' — ' + esc(db.settings.ownerName||'') + '</p>';
  exportWord(b.title, bookletHTML(b).replace(/<section class="pg">/g,'<div class="pg">').replace(/<\/section>/g,'</div>') + footer,
    'booklet-' + (b.title||'mansati').replace(/\s+/g,'-'));
  toast('اتنزلت الملزمة Word');
};
ACT.pdfBooklet = function(el, id){
  var b = (db.booklets||[]).filter(function(x){ return x.id===id; })[0];
  if(!b) return;
  var area = document.getElementById('printArea');
  if(!area){ toast('مش لاقي منطقة الطباعة'); return; }
  area.innerHTML = bookletHTML(b);
  toast('اختار «حفظ كـ PDF» من نافذة الطباعة');
  setTimeout(function(){ window.print(); }, 350);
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
