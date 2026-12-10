/* منصتي — Mansati
   split.js : تقسيم ملف PDF — بيشتغل على الجهاز نفسه، الملف مابيروحش لأي سيرفر. */
'use strict';

var spFile = null;     /* {name, bytes:Uint8Array, pages:int} */
var spOut = [];        /* [{name, url, size, pages}] */
var spMode = 'every';  /* every | ranges | pick */
var spBusy = false;
var spErr = '';

function spPagesOf(size){ return Math.max(1, Math.round(size/1024)) + ' ك.ب'; }
function spBase(name){ return String(name||'ملف').replace(/\.pdf$/i,''); }

function spParseRanges(text, total){
  /* "1-5, 8, 10-" → [[0,4],[7,7],[9,total-1]] */
  var out = [];
  String(text||'').split(/[,،]/).forEach(function(part){
    part = part.trim();
    if(!part) return;
    var m = part.match(/^(\d+)\s*[-–]\s*(\d*)$/);
    if(m){
      var a = parseInt(m[1],10), b = m[2] ? parseInt(m[2],10) : total;
      if(isNaN(a) || a < 1) a = 1;
      if(isNaN(b) || b > total) b = total;
      if(b < a) return;
      out.push([a-1, b-1]);
      return;
    }
    var one = parseInt(part,10);
    if(!isNaN(one) && one >= 1 && one <= total) out.push([one-1, one-1]);
  });
  return out;
}

VIEWS.split = function(){
  var body = '';
  if(!spFile){
    body = '<div class="card">' +
      '<p class="muted">اختار ملف PDF من موبايلك، والموقع يقسّمه لك. الملف بيفضل على جهازك ومش بيترفع لأي سيرفر.</p>' +
      '<button class="btn block" style="margin-top:12px" data-act="splitPick">اختار ملف PDF</button>' +
      '</div>';
  } else {
    var modeChips =
      '<div class="chips">' +
        '<button class="chip ' + (spMode==='every'?'on':'') + '" data-act="splitMode" data-id="every">كل عدد صفحات</button>' +
        '<button class="chip ' + (spMode==='ranges'?'on':'') + '" data-act="splitMode" data-id="ranges">مدى مخصص</button>' +
        '<button class="chip ' + (spMode==='pick'?'on':'') + '" data-act="splitMode" data-id="pick">صفحات معينة</button>' +
      '</div>';
    var field = '';
    if(spMode==='every'){
      field = '<div class="field" style="margin-top:8px"><label>عدد الصفحات في كل ملف</label>' +
        '<input id="spEvery" type="number" inputmode="numeric" min="1" max="' + spFile.pages + '" value="' + (window._spEvery||10) + '"></div>';
    } else if(spMode==='ranges'){
      field = '<div class="field" style="margin-top:8px"><label>المدى</label>' +
        '<input id="spRanges" placeholder="مثال: 1-5، 6-10، 11-" value="' + esc(window._spRanges||'') + '">' +
        '<p class="muted" style="margin-top:5px">كل جزء بينهم فاصلة. «11-» معناها من 11 لآخر صفحة.</p></div>';
    } else {
      field = '<div class="field" style="margin-top:8px"><label>الصفحات</label>' +
        '<input id="spPick" placeholder="مثال: 1، 3، 7" value="' + esc(window._spPick||'') + '">' +
        '<p class="muted" style="margin-top:5px">هيتعمل ملف واحد بالصفحات اللي تختارها.</p></div>';
    }
    body = '<div class="card">' +
        '<div class="row" style="border:0;padding:0;background:none"><span class="av">' + ICON.file + '</span>' +
          '<span class="main"><b>' + esc(spFile.name) + '</b><span>' + spFile.pages + ' صفحة · ' + spPagesOf(spFile.bytes.length) + '</span></span></div>' +
        modeChips + field +
        '<button class="btn block" style="margin-top:10px" data-act="splitRun">' + (spBusy ? 'بيتقسّم...' : 'قسّم الملف') + '</button>' +
        '<button class="btn ghost block" style="margin-top:8px" data-act="splitPick">غيّر الملف</button>' +
      '</div>' +
      (spErr ? '<div class="card" style="border-color:#F3C9C1;background:#FDF1EF"><p style="color:#A6372C;font-size:13px">' + esc(spErr) + '</p></div>' : '') +
      (spOut.length ? '<section class="section"><h2>الملفات الجاهزة</h2><div class="list">' + spOut.map(function(f, i){
          return '<div class="row"><span class="av">' + ICON.download + '</span>' +
            '<span class="main"><b>' + esc(f.name) + '</b><span>' + f.pages + ' صفحة · ' + f.size + '</span></span>' +
            '<span class="end"><button class="btn sm" data-act="splitSave" data-id="' + i + '">نزّل</button></span></div>';
        }).join('') + '</div>' +
        (spOut.length > 1 ? '<button class="btn ghost block" style="margin-top:10px" data-act="splitSaveAll">نزّل الكل</button>' : '') +
      '</section>' : '');
  }
  return '<input type="file" id="splitFile" accept="application/pdf,.pdf" hidden>' + body;
};

ACT.splitPick = function(){ var el = document.getElementById('splitFile'); if(el) el.click(); };

ACT.splitMode = function(el, id){ spMode = id; render(); };

function spSetFile(file){
  spErr = ''; spOut = []; spFile = null;
  if(!file){ render(); return; }
  if(!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf'){ spErr = 'ده مش ملف PDF.'; render(); return; }
  spBusy = true; render();
  var fr = new FileReader();
  fr.onload = function(){
    var bytes = new Uint8Array(fr.result);
    if(!window.PDFLib){ spBusy = false; spErr = 'مكتبة PDF مش محمّلة — افتح الصفحة تاني.'; render(); return; }
    PDFLib.PDFDocument.load(bytes, {ignoreEncryption:true}).then(function(doc){
      spFile = {name:file.name, bytes:bytes, pages:doc.getPageCount()};
      spBusy = false; render();
    }).catch(function(e){
      spBusy = false;
      spErr = 'الملف مش مقروء' + (e && e.message ? ' (' + e.message + ')' : '') + '. لو عليه باسورد، شيله الأول.';
      render();
    });
  };
  fr.onerror = function(){ spBusy = false; spErr = 'مقدرتش أقرا الملف من الجهاز.'; render(); };
  fr.readAsArrayBuffer(file);
}

document.addEventListener('change', function(e){
  var el = e.target;
  if(el && el.id === 'splitFile'){ spSetFile(el.files && el.files[0]); }
});

ACT.splitRun = function(){
  if(!spFile || spBusy) return;
  spErr = '';
  var total = spFile.pages, groups = [];
  if(spMode === 'every'){
    var every = parseInt((document.getElementById('spEvery')||{}).value, 10) || 10;
    window._spEvery = every;
    if(every < 1) every = 1;
    for(var s = 0; s < total; s += every) groups.push([s, Math.min(total-1, s+every-1)]);
  } else if(spMode === 'ranges'){
    var rt = (document.getElementById('spRanges')||{}).value || '';
    window._spRanges = rt;
    groups = spParseRanges(rt, total);
    if(!groups.length){ spErr = 'اكتب المدى بشكل صحيح، مثال: 1-5، 6-10'; render(); return; }
  } else {
    var pt = (document.getElementById('spPick')||{}).value || '';
    window._spPick = pt;
    var idx = [];
    String(pt).split(/[,،]/).forEach(function(x){
      var n = parseInt(x.trim(), 10);
      if(!isNaN(n) && n >= 1 && n <= total) idx.push(n-1);
    });
    if(!idx.length){ spErr = 'اكتب أرقام صفحات بين 1 و' + total; render(); return; }
    groups = [idx];
  }
  spBusy = true; render();
  spOut.forEach(function(f){ try{ URL.revokeObjectURL(f.url); }catch(e){} });
  spOut = [];
  PDFLib.PDFDocument.load(spFile.bytes, {ignoreEncryption:true}).then(function(src){
    var chain = Promise.resolve();
    groups.forEach(function(g, gi){
      chain = chain.then(function(){
        var indexes = [];
        if(Array.isArray(g) && g.length === 2 && typeof g[0] === 'number' && typeof g[1] === 'number'){
          for(var p = g[0]; p <= g[1]; p++) indexes.push(p);
        } else indexes = g.slice();
        return PDFLib.PDFDocument.create().then(function(out){
          return out.copyPages(src, indexes).then(function(pages){
            pages.forEach(function(pg){ out.addPage(pg); });
            return out.save();
          });
        }).then(function(bytes){
          var first = indexes[0] + 1, last = indexes[indexes.length-1] + 1;
          var label = indexes.length === 1 ? ('صفحة ' + first) : ('صفحات ' + first + '-' + last);
          spOut.push({
            name: spBase(spFile.name) + ' — ' + label + '.pdf',
            url: URL.createObjectURL(new Blob([bytes], {type:'application/pdf'})),
            size: spPagesOf(bytes.length),
            pages: indexes.length
          });
        });
      });
    });
    return chain;
  }).then(function(){
    spBusy = false;
    if(!spOut.length) spErr = 'مفيش صفحات اتقسمت — راجع المدى.';
    render();
    toast('جهز ' + spOut.length + ' ملف');
  }).catch(function(e){
    spBusy = false;
    spErr = 'حصل خطأ وأنا بقسّم' + (e && e.message ? ': ' + e.message : '.');
    render();
  });
};

ACT.splitSave = function(el, i){
  var f = spOut[parseInt(i,10)];
  if(!f) return;
  var a = document.createElement('a');
  a.href = f.url; a.download = f.name;
  document.body.appendChild(a); a.click();
  setTimeout(function(){ a.remove(); }, 1200);
  toast('بينزل: ' + f.name);
};

ACT.splitSaveAll = function(){
  spOut.forEach(function(f, i){
    setTimeout(function(){ ACT.splitSave(null, String(i)); }, i * 700);
  });
};
