/* منصتي — Mansati
   ebook.js : الكتاب الإلكتروني — تصوّر صفحة الكتاب، القطة تفرّغها نص، وتطلع Word أو PDF.
   كل حاجة على الجهاز: الصور والنص محفوظين في نفس مساحة الموقع (localStorage). */
'use strict';

/* ---------------- قائمة الكتب ---------------- */
VIEWS.ebooks = function(){
  var list = db.ebooks || [];
  return (list.length ? '<div class="list">' + list.map(function(b){
      var pages = b.pages || [];
      var shot = pages.filter(function(p){ return p.img; }).length;
      return '<button class="row" data-act="go" data-id="#/ebook/' + b.id + '">' +
        '<span class="av">' + ICON.book + '</span>' +
        '<span class="main"><b>' + esc(b.title) + '</b><span>' + esc(b.grade||'') + ' · ' + pages.length + ' صفحة · ' + shot + ' مصوّرة</span></span></button>';
    }).join('') + '</div>' : '<div class="empty">مفيش كتاب لسه</div>') +
    '<button class="btn block" style="margin-top:14px" data-act="ebNew">' + ICON.plus + ' كتاب جديد</button>';
};

ACT.ebNew = function(){
  openSheet('كتاب جديد',
    '<form data-submit="ebCreate">' +
      '<div class="field"><label>اسم الكتاب</label><input name="title" required placeholder="مثال: كتاب اللغة العربية — الصف الثالث"></div>' +
      '<div class="field"><label>الصف</label><input name="grade" placeholder="مثال: الثالث الإعدادي"></div>' +
      '<button class="btn block">أنشئ الكتاب</button>' +
    '</form>');
};

ACT.ebCreate = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k] = String(v).trim(); });
  if(!d.title){ toast('اكتب اسم الكتاب'); return; }
  var b = {id: uid('e'), title: d.title, grade: d.grade || '', pages: [{img:'', html:''}], created: todayISO()};
  db.ebooks = db.ebooks || [];
  db.ebooks.push(b);
  if(!saveDB()){ db.ebooks.pop(); toast('الذاكرة اتملّت — امسح كتاب قديم أو صور أقل'); return; }
  closeSheet(); toast('اتعمل الكتاب'); go('#/ebook/' + b.id);
};

/* ---------------- الكتاب ---------------- */
function ebCurrent(){
  var r = parseHash();
  return (db.ebooks || []).filter(function(x){ return x.id === r.id; })[0] || null;
}

VIEWS.ebook = function(){
  var b = ebCurrent();
  if(!b) return '<div class="empty">الكتاب مش موجود</div>';
  b.pages = b.pages || [];

  var cards = b.pages.map(function(pg, i){
    var tools =
      '<div class="pg-tools">' +
        '<button class="ptool" data-act="ebCmd" data-id="' + i + '|h2">عنوان</button>' +
        '<button class="ptool" data-act="ebCmd" data-id="' + i + '|p">نص</button>' +
        '<button class="ptool" data-act="ebCmd" data-id="' + i + '|bold">غامق</button>' +
        '<button class="ptool" data-act="ebTable" data-id="' + i + '">جدول</button>' +
        '<button class="ptool" data-act="ebFrame" data-id="' + i + '">إطار</button>' +
      '</div>';
    var shot = pg.img
      ? '<img class="eb-shot" src="' + pg.img + '" alt="صفحة ' + (i+1) + '">' +
        '<div style="display:flex;gap:8px;margin-top:8px">' +
          '<button class="btn ghost sm" style="flex:1" data-act="ebShot" data-id="' + i + '">غيّر الصورة</button>' +
          '<button class="btn ghost sm" style="flex:1" data-act="ebDrop" data-id="' + i + '">شيل الصورة</button>' +
        '</div>' +
        '<button class="btn block" style="margin-top:8px" data-act="ebRead" data-id="' + i + '">' +
          (ebBusy === i ? 'بتفرّغ...' : 'فرّغ الصفحة بالقطة') + '</button>'
      : '<button class="btn ghost block" data-act="ebShot" data-id="' + i + '">' + ICON.plus + ' صوّر الصفحة</button>';

    return '<div class="pg-card">' +
      '<div class="pg-head"><span>صفحة ' + (i+1) + '</span>' +
        '<button class="iconbtn sm" data-act="ebDelPage" data-id="' + i + '" aria-label="حذف الصفحة">' + ICON.trash + '</button>' +
      '</div>' + shot + tools +
      '<div class="eb-write" contenteditable="true" data-ebpage="' + i + '" dir="rtl" data-ph="اكتب هنا، أو خلّي القطة تفرّغ الصورة">' + (pg.html || '') + '</div>' +
    '</div>';
  }).join('');

  var note = ebErr
    ? '<div class="card" style="border-color:#F3C9C1;background:#FDF1EF"><p style="color:#A6372C;font-size:13px">' + esc(ebErr) + '</p></div>'
    : '';

  return '<div class="card"><h3>' + esc(b.title) + '</h3>' +
      '<div class="kv"><span>الصف</span><b>' + esc(b.grade || '—') + '</b></div>' +
      '<div class="kv"><span>عدد الصفحات</span><b>' + b.pages.length + '</b></div>' +
      '<div style="display:flex;gap:8px;margin-top:12px">' +
        '<button class="btn" style="flex:1" data-act="ebWord" data-id="' + b.id + '">' + ICON.download + ' Word</button>' +
        '<button class="btn ghost" style="flex:1" data-act="ebPdf" data-id="' + b.id + '">' + ICON.file + ' PDF</button>' +
      '</div>' +
      '<div style="display:flex;gap:8px;margin-top:8px">' +
        '<button class="btn ghost sm" style="flex:1" data-act="ebMeta" data-id="' + b.id + '">' + ICON.edit + ' تعديل الاسم</button>' +
        '<button class="btn ghost sm" style="flex:0 0 auto;color:var(--red)" data-act="ebDel" data-id="' + b.id + '">' + ICON.trash + '</button>' +
      '</div>' +
    '</div>' + note + cards +
    '<input type="file" id="ebImg" accept="image/*" hidden>' +
    '<button class="btn block" style="margin-top:12px" data-act="ebAddPage" data-id="' + b.id + '">' + ICON.plus + ' صفحة جديدة</button>';
};

/* ---------------- حالة ---------------- */
var ebBusy = -1;   /* رقم الصفحة اللي بتتفرّغ */
var ebErr = '';
var ebShotFor = -1;

/* ---------------- الكتابة والحفظ ---------------- */
function ebSavePage(el){
  var b = ebCurrent(); if(!b) return;
  var i = Number(el.getAttribute('data-ebpage'));
  if(!b.pages[i]) return;
  b.pages[i].html = el.innerHTML;
  saveDB();
}
document.addEventListener('input', function(e){
  var el = e.target;
  if(el && el.classList && el.classList.contains('eb-write')) ebSavePage(el);
});

function ebEditor(i){
  return document.querySelector('.eb-write[data-ebpage="' + i + '"]');
}
function ebSaveEl(i){
  var el = ebEditor(i); if(el) ebSavePage(el);
}

ACT.ebAddPage = function(el, id){
  var b = (db.ebooks || []).filter(function(x){ return x.id === id; })[0];
  if(!b) return;
  ebSaveEl(b.pages.length - 1);
  b.pages.push({img:'', html:''});
  saveDB(); render();
  var cards = document.querySelectorAll('.pg-card');
  if(cards.length) cards[cards.length-1].scrollIntoView({behavior:'smooth', block:'center'});
};
ACT.ebDelPage = function(el, i){
  var b = ebCurrent(); if(!b) return;
  var n = Number(i);
  if(b.pages.length === 1){ b.pages[0] = {img:'', html:''}; }
  else b.pages.splice(n, 1);
  saveDB(); render();
};

/* أدوات الكتابة */
ACT.ebCmd = function(el, val){
  var parts = String(val).split('|'), i = Number(parts[0]), cmd = parts[1];
  var ed = ebEditor(i); if(!ed) return;
  ed.focus();
  if(cmd === 'bold'){ document.execCommand('bold'); }
  else if(cmd === 'h2'){ document.execCommand('formatBlock', false, 'h2'); }
  else { document.execCommand('formatBlock', false, 'p'); }
  ebSavePage(ed);
};
ACT.ebTable = function(el, i){
  var ed = ebEditor(Number(i)); if(!ed) return;
  var rows = 2, cols = 3, html = '<table>';
  for(var r = 0; r < rows; r++){
    html += '<tr>';
    for(var c = 0; c < cols; c++) html += r === 0 ? '<th>عنوان</th>' : '<td>—</td>';
    html += '</tr>';
  }
  html += '</table><p><br></p>';
  ed.focus(); document.execCommand('insertHTML', false, html);
  ebSavePage(ed);
};
ACT.ebFrame = function(el, i){
  var ed = ebEditor(Number(i)); if(!ed) return;
  ed.focus();
  document.execCommand('insertHTML', false, '<div class="frame">اكتب هنا جوه الإطار</div><p><br></p>');
  ebSavePage(ed);
};

/* ---------------- الصورة ---------------- */
ACT.ebShot = function(el, i){
  ebShotFor = Number(i);
  var inp = document.getElementById('ebImg');
  if(inp) inp.click();
};
ACT.ebDrop = function(el, i){
  var b = ebCurrent(); if(!b) return;
  b.pages[Number(i)].img = '';
  saveDB(); render();
};

document.addEventListener('change', function(e){
  var el = e.target;
  if(!el || el.id !== 'ebImg') return;
  var file = el.files && el.files[0];
  el.value = '';
  if(!file) return;
  var b = ebCurrent(); if(!b || ebShotFor < 0) return;
  if(!/^image\//.test(file.type || '')){ ebErr = 'ده مش ملف صورة.'; render(); return; }
  ebErr = '';
  var i = ebShotFor;
  var fr = new FileReader();
  fr.onload = function(){
    var img = new Image();
    img.onload = function(){
      /* نصغّر الصورة عشان تفضل مساحة كافية في ذاكرة الجهاز */
      var maxW = 1000;
      var scale = Math.min(1, maxW / (img.width || maxW));
      var cv = document.createElement('canvas');
      cv.width = Math.round((img.width || maxW) * scale);
      cv.height = Math.round((img.height || maxW) * scale);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      var data = cv.toDataURL('image/jpeg', 0.72);
      b.pages[i] = b.pages[i] || {img:'', html:''};
      b.pages[i].img = data;
      if(!saveDB()){
        b.pages[i].img = '';
        ebErr = 'الصور كتير على ذاكرة الجهاز. امسح صورة قديمة أو كتاب قديم وجرّب تاني.';
      }
      render();
    };
    img.onerror = function(){ ebErr = 'الصورة مش مقروءة.'; render(); };
    img.src = fr.result;
  };
  fr.onerror = function(){ ebErr = 'مقدرتش أقرا الصورة من الجهاز.'; render(); };
  fr.readAsDataURL(file);
});

/* ---------------- التفريغ بالقطة (چيميناي) ---------------- */
var EB_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
var EB_PROMPT =
  'فرّغ كل الكلام اللي في صورة صفحة الكتاب دي، بالحرف وبالترتيب، من غير أي تعليق منك ومن غير شرح.\n' +
  'رجّع HTML بس، من غير أي كلام قبله أو بعده، بالقواعد دي:\n' +
  '- العنوان الرئيسي: <h2>العنوان</h2>\n' +
  '- أي فقرة أو سطر: <p>النص</p>\n' +
  '- الجداول: <table> بصفوف <tr> وخلايا <th> للعناوين و<td> للمحتوى، بنفس عدد الأعمدة والصفوف اللي في الصورة\n' +
  '- أي كلام جوه مستطيل أو إطار ملوّن: <div class="frame">النص</div>\n' +
  '- الأسئلة والأرقام والقوائم تُكتب زي ما هي بالظبط\n' +
  'متسيبش ولا كلمة، ومتضيفش ولا كلمة. لو الصفحة فيها رسومات بس من غير كلام، ارجع <p></p> فاضي.';

function ebKey(){ return ((db.settings || {}).geminiKey || '').trim(); }

ACT.ebRead = function(el, i){
  var idx = Number(i);
  var b = ebCurrent(); if(!b) return;
  var pg = b.pages[idx] || {};
  ebErr = '';
  if(!pg.img){ ebErr = 'صوّر الصفحة الأول، وبعدين خلّي القطة تفرّغها.'; render(); return; }
  if(!ebKey()){
    ebErr = 'التفريغ محتاج مفتاح چيميناي. حطه في الإعدادات مرة واحدة وهيفضل على جهازك.';
    render();
    return;
  }
  if(ebBusy > -1) return;
  ebSaveEl(idx);
  ebBusy = idx; render();

  var base64 = String(pg.img).split(',')[1] || '';
  var i2 = 0;

  function tryNext(){
    if(i2 >= EB_MODELS.length){
      ebBusy = -1;
      ebErr = 'مفتاح چيميناي مش راضي يشتغل على موديلات التفريغ. راجع المفتاح في الإعدادات.';
      render(); return;
    }
    var model = EB_MODELS[i2++];
    var body = {
      contents: [{role:'user', parts: [
        {inline_data: {mime_type: 'image/jpeg', data: base64}},
        {text: EB_PROMPT}
      ]}],
      generationConfig: {temperature: 0.1, maxOutputTokens: 4096}
    };
    fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(ebKey()), {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)
    }).then(function(r){
      return r.json().then(function(j){ return {ok: r.ok, status: r.status, j: j}; });
    }).then(function(res){
      if(!res.ok){
        var msg = (res.j && res.j.error && res.j.error.message) || '';
        if(res.status === 404){ tryNext(); return; }
        ebBusy = -1;
        if(res.status === 400 && /API key/i.test(msg)){ ebErr = 'المفتاح مش صحيح. راجع مفتاح چيميناي في الإعدادات.'; }
        else if(res.status === 429){ ebErr = 'المفتاح وصل حده اليومي. جرّب بعد شوية.'; }
        else { ebErr = 'چيميناي رد بخطأ ' + res.status + (msg ? ': ' + msg : '') + '.'; }
        render(); return;
      }
      var out = '';
      try{ out = res.j.candidates[0].content.parts.map(function(p){ return p.text || ''; }).join(''); }catch(e){}
      out = ebClean(out);
      ebBusy = -1;
      if(!out){ ebErr = 'القصة مردّتش نص للصفحة دي. جرّب صورة أوضح.'; render(); return; }
      var bb = ebCurrent();
      if(!bb){ ebErr = ''; render(); return; }
      bb.pages[idx] = bb.pages[idx] || {img:'', html:''};
      bb.pages[idx].html = out;
      saveDB();
      ebErr = '';
      render();
      toast('اتفرّغت صفحة ' + (idx+1));
    }).catch(function(){
      ebBusy = -1;
      ebErr = 'مفيش اتصال بالإنترنت وقت التفريغ. جرّب تاني.';
      render();
    });
  }
  tryNext();
};

/* تنظيف رد الموديل: نشيل أي كلام بره HTML وأي ``` */
function ebClean(txt){
  var t = String(txt || '').trim();
  t = t.replace(/```html/gi, '').replace(/```/g, '').trim();
  var a = t.indexOf('<'), z = t.lastIndexOf('>');
  if(a > 0 || (z > -1 && z < t.length - 1)){ t = t.slice(Math.max(0, a), z + 1); }
  if(!/<(p|h2|table|div)/i.test(t)) return '';
  return t;
}

/* ---------------- التصدير ---------------- */
function ebHTML(b){
  var pages = b.pages || [];
  return '<h1>' + esc(b.title) + '</h1>' +
    (b.grade ? '<p class="sub">' + esc(b.grade) + '</p>' : '') +
    pages.map(function(pg, i){
      var inner = (pg && pg.html) ? pg.html : '<p class="muted">— صفحة فاضية —</p>';
      return '<section class="pg">' + (pages.length > 1 ? '<div class="pg-no">صفحة ' + (i+1) + '</div>' : '') + inner + '</section>';
    }).join('');
}

ACT.ebMeta = function(el, id){
  var b = (db.ebooks || []).filter(function(x){ return x.id === id; })[0];
  if(!b) return;
  openSheet('تعديل الكتاب',
    '<form data-submit="ebMetaSave">' +
      '<input type="hidden" name="id" value="' + b.id + '">' +
      '<div class="field"><label>اسم الكتاب</label><input name="title" value="' + esc(b.title) + '"></div>' +
      '<div class="field"><label>الصف</label><input name="grade" value="' + esc(b.grade || '') + '"></div>' +
      '<button class="btn block">حفظ</button>' +
    '</form>');
};
ACT.ebMetaSave = function(f){
  var d = {}; new FormData(f).forEach(function(v,k){ d[k] = String(v).trim(); });
  var b = (db.ebooks || []).filter(function(x){ return x.id === d.id; })[0];
  if(b){ b.title = d.title || b.title; b.grade = d.grade; saveDB(); closeSheet(); toast('اتحفظ'); render(); }
};
ACT.ebDel = function(el, id){
  var b = (db.ebooks || []).filter(function(x){ return x.id === id; })[0];
  openSheet('حذف الكتاب', '<p class="muted">هتحذف «' + esc(b ? b.title : '') + '» بكل صفحاته وصوره.</p>' +
    '<div style="display:flex;gap:8px;margin-top:14px">' +
    '<button class="btn danger" style="flex:1" data-act="ebDelGo" data-id="' + id + '">احذف</button>' +
    '<button class="btn ghost" style="flex:1" data-act="closeSheet">إلغاء</button></div>');
};
ACT.ebDelGo = function(el, id){
  db.ebooks = (db.ebooks || []).filter(function(x){ return x.id !== id; });
  saveDB(); closeSheet(); toast('اتحذف'); go('#/ebooks');
};

ACT.ebWord = function(el, id){
  var b = (db.ebooks || []).filter(function(x){ return x.id === id; })[0];
  if(!b) return;
  var footer = '<p style="margin-top:18pt;color:#4A6F68;font-size:11pt">' +
    esc((db.settings || {}).appName || 'منصتي') + ' — ' + esc((db.settings || {}).ownerName || '') + '</p>';
  exportWord(b.title, ebHTML(b).replace(/<section class="pg">/g, '<div class="pg">').replace(/<\/section>/g, '</div>') + footer,
    'ebook-' + (b.title || 'mansati').replace(/\s+/g, '-'));
  toast('اتنزل الكتاب Word');
};

ACT.ebPdf = function(el, id){
  var b = (db.ebooks || []).filter(function(x){ return x.id === id; })[0];
  if(!b) return;
  var area = document.getElementById('printArea');
  if(!area){ toast('مش لاقي منطقة الطباعة'); return; }
  area.innerHTML = ebHTML(b);
  toast('اختار «حفظ كـ PDF» من نافذة الطباعة');
  setTimeout(function(){ window.print(); }, 350);
};
