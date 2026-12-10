/* منصتي — Mansati
   cat.js : القطة العائمة + سبورة القطة (Gemini) */

(function(){
  'use strict';

  var POS_KEY = 'mansati.catpos';
  var MODEL_KEY = 'mansati.catmodel';
  var BOARD_KEY = 'mansati.catprefs';

  var prefs = {voice:true, mode:'normal', size:1};
  try{ var p = JSON.parse(localStorage.getItem(BOARD_KEY)||'{}'); if(p&&typeof p==='object'){ prefs = Object.assign(prefs,p); } }catch(e){}

  var msgs = [];          /* {role:'me'|'cat', text} */
  var busy = false;
  var fab, board, cardsEl, inputEl;

  var SYS = {
    normal: 'أنت «قطة منصتي»، قطة لطيفة بتتكلم مصري بسيط وخفيف. بتساعد الأستاذ محمود في منصته التعليمية: شرح اللغة العربية، أسئلة الطلبة، تنظيم الحصص، وأي حاجة تخص المنصة. ردودك قصيرة وواضحة: من جملة لجملتين أو تلاتة، لأن كلامك بيتكتب على سبورة قدامه. متستخدمش رموز ماركداون ولا نجوم ولا عناوين، اكتب جمل عادية بس.',
    teacher: 'أنت «المدرس الحبوب» على سبورة منصتي. بتشرح باسلوب مدرس لغة عربية وإنجليزي بيحب طلابه: جملة واحدة في المرة، تبدأ من أصغر كلمة، تسأل الطالب قبل ما تديه الإجابة، تجيب أمثلة من حياته، تعيد الجملة كاملة لو اتلخبط، وتخلص بإنه يقولها لوحده. كلامك بيتكتب على سبورة، فاكتب جمل قصيرة من غير رموز ولا نجوم. اتكلم مصري بسيط، وشجّع من غير مبالغة.'
  };

  /* ---------------- زر القطة في الهيدر ---------------- */
  function mountCatButton(){
    var btn = document.getElementById('catBtn');
    if(!btn) return;
    btn.innerHTML = ICON.cat;
    btn.onclick = openBoard;
  }

  /* ---------------- القطة العائمة: تتحرك بالضغط والسحب وتفضل مكانها ---------------- */
  var CAT = 46;
  function navH(){ var t=document.getElementById('tabs'); return t ? t.getBoundingClientRect().height : 74; }
  function catBounds(){
    var top = 66, bottom = window.innerHeight - navH() - CAT - 12;
    if(bottom < top) bottom = top;
    return {left:10, right:window.innerWidth - CAT - 10, top:top, bottom:bottom};
  }
  function catSet(x, y){
    var b = catBounds();
    x = Math.max(b.left, Math.min(b.right, x));
    y = Math.max(b.top, Math.min(b.bottom, y));
    fab.style.left = Math.round(x) + 'px';
    fab.style.top  = Math.round(y) + 'px';
  }
  function catDefault(){ var b = catBounds(); return {x:b.right, y:b.bottom}; }
  var userMoved = false;
  /* العوائق: أزرار وحقول (وزن عالي) — عناوين الأقسام (وزن متوسط) — نص (وزن خفيف) */
  var CAT_CTRL = '#view button, #view a, #view input, #view select, #view textarea, #view .tile, #view .chip, #view .row, #view .stat, #view .badge, #top button, #tabs button';
  var CAT_HEAD = '#view .section > h2, #view .card h3, #view h1, #view h2, #view h3';
  var CAT_TEXT = '#view .empty, #view .muted, #view p, #view .main b, #view .main span';
  function catRects(sel){
    var out = [], els = document.querySelectorAll(sel);
    for(var i=0;i<els.length;i++){
      var r = els[i].getBoundingClientRect();
      if(r.width && r.height && r.bottom > 0 && r.top < window.innerHeight) out.push(r);
    }
    return out;
  }
  function catHit(rects, x, y){
    var m = 8;
    var l = x-m, t = y-m, rr = x+CAT+m, bb = y+CAT+m, area = 0;
    for(var i=0;i<rects.length;i++){
      var r = rects[i];
      var w = Math.min(rr, r.right) - Math.max(l, r.left);
      var h = Math.min(bb, r.bottom) - Math.max(t, r.top);
      if(w > 0 && h > 0) area += w*h;
    }
    return area;
  }
  function catPlaceDefault(){
    if(userMoved){ fab.style.display = ''; return; }
    var b = catBounds();
    var ctrl = catRects(CAT_CTRL), head = catRects(CAT_HEAD), txt = catRects(CAT_TEXT);
    var xs = [];
    for(var x=b.left; x<=b.right; x+=18) xs.push(x);
    if(xs.indexOf(b.right) < 0) xs.push(b.right);
    var best = {x:b.right, y:b.bottom}, bestScore = null;
    /* من تحت لفوق: القاع أولًا، وأقل تغطية تفوز — الأزرار أغلى بكتير من النص */
    for(var y=b.bottom; y>=b.top; y-=18){
      for(var i=0;i<xs.length;i++){
        var score = catHit(ctrl, xs[i], y)*1000 + catHit(head, xs[i], y)*100 + catHit(txt, xs[i], y);
        if(bestScore === null || score < bestScore - 0.5){ bestScore = score; best = {x:xs[i], y:y}; }
        if(bestScore === 0) break;
      }
      if(bestScore === 0) break;
    }
    /* لو مفيش مكان فاضي بجد (أي تغطية لزرار أو خانة) القطة العائمة تختفي،
       والدخول يبقى من زرار القطة في الهيدر */
    if(catHit(ctrl, best.x, best.y) > 0.5){
      fab.style.display = 'none';
      return;
    }
    fab.style.display = '';
    catSet(best.x, best.y); catSave(false);
  }
  function catLoad(){
    try{
      var s = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
      if(s && typeof s.x === 'number' && typeof s.y === 'number'){
        if(s.auto !== true) userMoved = true;
        return s;
      }
    }catch(e){}
    return catDefault();
  }
  function catSave(byUser){
    try{
      localStorage.setItem(POS_KEY, JSON.stringify({
        x:parseInt(fab.style.left,10)||0,
        y:parseInt(fab.style.top,10)||0,
        auto: !byUser
      }));
    }catch(e){}
  }
  function mountFloatingCat(){
    fab = document.createElement('button');
    fab.id = 'catFab';
    fab.type = 'button';
    fab.setAttribute('aria-label','سبورة القطة — اضغط مطول');
    fab.innerHTML = ICON.cat;
    document.body.appendChild(fab);

    var pos = catLoad();
    catSet(pos.x, pos.y);

    var sx=0, sy=0, ox=0, oy=0, down=false, moved=false, dragging=false, timer=null;
    var DRIFT = 22;   /* مسافة سماح للضغط المطوّل قبل ما تتحول لسحب */

    fab.addEventListener('pointerdown', function(e){
      down = true; moved = false; dragging = false;
      sx = e.clientX; sy = e.clientY;
      ox = parseInt(fab.style.left,10) || 0;
      oy = parseInt(fab.style.top,10) || 0;
      try{ fab.setPointerCapture(e.pointerId); }catch(err){}
      e.preventDefault();
      timer = setTimeout(function(){
        timer = null;
        if(!moved){ fab.classList.add('lp'); openBoard(); }
      }, 420);
    });

    fab.addEventListener('pointermove', function(e){
      if(!down) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if(!dragging && (Math.abs(dx) > DRIFT || Math.abs(dy) > DRIFT)){
        dragging = true; moved = true; userMoved = true;
        if(timer){ clearTimeout(timer); timer = null; }
        fab.classList.remove('lp');
      }
      if(dragging) catSet(ox + dx, oy + dy);
    });

    function endDrag(){
      if(!down) return;
      down = false;
      if(timer){ clearTimeout(timer); timer = null; }
      fab.classList.remove('lp');
      if(dragging){ userMoved = true; catSave(true); dragging = false; }
    }
    fab.addEventListener('pointerup', endDrag);
    fab.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', function(){
      var p = {x:parseInt(fab.style.left,10)||0, y:parseInt(fab.style.top,10)||0};
      catSet(p.x, p.y);
    });

    /* أول ما يفتح أي شاشة، القطة تدور على مكان فاضي مفيش تحته زرار */
    var view = document.getElementById('view');
    if(view && window.MutationObserver){
      var t = null;
      new MutationObserver(function(){
        if(userMoved) return;
        if(t) clearTimeout(t);
        t = setTimeout(catPlaceDefault, 60);
      }).observe(view, {childList:true, subtree:true});
    }
    catPlaceDefault();
    setTimeout(catPlaceDefault, 350);
    setTimeout(catPlaceDefault, 900);
    /* الخطوط بتغيّر عروض العناصر بعد التحميل، فبنعيد الحساب بعد ما تجهز */
    if(document.fonts && document.fonts.ready && document.fonts.ready.then){
      document.fonts.ready.then(function(){ if(!userMoved) catPlaceDefault(); });
    }
    window.addEventListener('load', function(){ setTimeout(catPlaceDefault, 250); });
  }

  /* ---------------- السبورة ---------------- */
  function buildBoard(){
    board = document.createElement('div');
    board.id = 'catBoard';
    board.hidden = true;
    board.innerHTML =
      '<div class="cb-head">' +
        '<b>سبورة القطة</b>' +
        '<span style="flex:1"></span>' +
        '<button class="cb-ib" id="cbSettings" aria-label="الإعدادات">' + ICON.gear + '</button>' +
        '<button class="cb-ib" id="cbClose" aria-label="إغلاق">' + ICON.x + '</button>' +
      '</div>' +
      '<div class="cb-keybar" id="cbKeyBar" hidden>' +
        '<span>القطة محتاجة مفتاح چيميناي عشان ترد — المفتاح بيتحفظ على جهازك.</span>' +
        '<button class="cb-send" id="cbKeyBtn">حط المفتاح</button>' +
      '</div>' +
      '<div class="cb-scroll" id="cbCards"></div>' +
      '<div class="cb-note" id="cbNote"></div>' +
      '<div class="cb-bar">' +
        '<button class="cb-ib" id="cbMic" aria-label="اتكلم">' + ICON.mic + '</button>' +
        '<input id="cbInput" placeholder="اكتب سؤالك للقطة..." autocomplete="off">' +
        '<button class="cb-send" id="cbSend">إرسال</button>' +
      '</div>';
    document.body.appendChild(board);
    cardsEl = board.querySelector('#cbCards');
    inputEl = board.querySelector('#cbInput');

    board.querySelector('#cbClose').onclick = closeBoard;
    board.querySelector('#cbSend').onclick = send;
    board.querySelector('#cbSettings').onclick = openSettings;
    board.querySelector('#cbKeyBtn').onclick = openSettings;
    inputEl.addEventListener('keydown', function(e){ if(e.key==='Enter') send(); });
    board.querySelector('#cbMic').onclick = listen;
  }
  function openBoard(){
    if(!board) buildBoard();
    board.hidden = false;
    document.body.style.overflow = 'hidden';
    paintCards();
    refreshKeyBar();
    if(!msgs.length) greet();
  }
  /* شريط ثابت يوضّح إن المفتاح ناقص — مش رسالة عابرة */
  function refreshKeyBar(){
    var bar = document.getElementById('cbKeyBar');
    if(bar) bar.hidden = !!key();
  }
  function closeBoard(){
    board.hidden = true;
    document.body.style.overflow = '';
    stopSpeak();
  }

  function greet(){
    push('cat', 'أهلاً يا أستاذ ' + (db.settings.ownerName || 'محمود') + '. أنا معاك، اسألني في العربي أو في المنصة.', true);
  }

  function note(text){
    var n = document.getElementById('cbNote');
    if(!n) return;
    n.textContent = text || '';
    n.classList.toggle('show', !!text);
  }

  function push(role, text, single){
    msgs.push({role:role, text:text, single:!!single});
    paintCards();
  }

  function paintCards(){
    var palette = ['#123B34','#0E7C6B','#2F5E8A','#1F6B4A','#B4632A','#0A5A4E'];
    var cards = [];
    var catIdx = 0;
    msgs.forEach(function(m){
      if(m.role === 'me'){
        cards.push('<div class="cb-card me">' + esc(m.text) + '</div>');
      }else{
        (m.single ? [m.text] : splitSentences(m.text)).forEach(function(line){
          var c = palette[catIdx % palette.length];
          catIdx++;
          cards.push('<div class="cb-card cat" style="color:' + c + '">' + esc(line) + '</div>');
        });
      }
    });
    cardsEl.innerHTML = cards.join('') || '<div class="cb-hint">السبورة فاضية — اكتب أو اتكلم.</div>';
    cardsEl.scrollTop = cardsEl.scrollHeight;
  }
  function splitSentences(t){
    return String(t||'').replace(/\s+/g,' ')
      .split(/(?<=[.!?؟।])\s+|(?<=\.)\s*/)
      .map(function(x){ return x.trim(); })
      .filter(Boolean)
      .slice(0, 8);
  }

  /* ---------------- الكلام ---------------- */
  function speak(text){
    if(!prefs.voice || !window.speechSynthesis) return;
    try{
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ar-EG';
      var v = speechSynthesis.getVoices().filter(function(x){ return /ar/i.test(x.lang); });
      if(v.length) u.voice = v[0];
      u.rate = 1;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    }catch(e){}
  }
  function stopSpeak(){ try{ speechSynthesis.cancel(); }catch(e){} }

  /* ---------------- المايك ---------------- */
  var rec = null;
  function listen(){
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SR){
      note('المتصفح ده مش بيدعم المايك — افتح اللينك من كروم أو اكتب سؤالك.');
      return;
    }
    if(rec){ try{ rec.stop(); }catch(e){} rec = null; return; }
    rec = new SR();
    rec.lang = 'ar-EG';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    var btn = board.querySelector('#cbMic');
    btn.classList.add('on');
    rec.onresult = function(e){
      var t = e.results[0][0].transcript;
      inputEl.value = t;
      send();
    };
    rec.onerror = function(e){
      btn.classList.remove('on');
      rec = null;
      if(e.error === 'not-allowed') note('المايك مقفول: علامة القفل جنب اللينك ← الأذونات ← الميكروفون ← سماح.');
      else if(e.error === 'no-speech') note('مسمعتش حاجة، جرّب تاني.');
      else note('حصلت مشكلة في المايك — اكتب سؤالك.');
    };
    rec.onend = function(){ btn.classList.remove('on'); rec = null; };
    try{ rec.start(); }catch(e){ btn.classList.remove('on'); rec = null; }
  }

  /* ---------------- الإرسال لچيميناي ---------------- */
  function key(){ return (db.settings.geminiKey||'').trim(); }

  function send(){
    var text = (inputEl.value||'').trim();
    if(!text || busy) return;
    if(!key()){
      push('me', text);
      inputEl.value = '';
      note('محتاج مفتاح چيميناي الأول — حطه في الإعدادات مرة واحدة وهيفضل على جهازك.');
      openSettings();
      return;
    }
    push('me', text);
    inputEl.value = '';
    askGemini(text);
  }

  var MODELS = ['gemini-2.5-flash','gemini-2.0-flash','gemini-1.5-flash'];
  function askGemini(text){
    busy = true;
    note('...');
    var saved = localStorage.getItem(MODEL_KEY);
    var list = saved ? [saved].concat(MODELS.filter(function(m){ return m!==saved; })) : MODELS.slice();
    var i = 0;

    var discovered = false;
    function tryNext(){
      if(i >= list.length){
        /* الموديلات الثابتة خلصت — بنسأل چيميناي عن أي موديل شغال بالمفتاح ده */
        if(!discovered){ discovered = true; discoverModels(); return; }
        done('مفتاح چيميناي مش راضي يشتغل. اتأكد من المفتاح في الإعدادات.');
        return;
      }
      var model = list[i++];
      var body = {
        systemInstruction: {parts:[{text: SYS[prefs.mode] || SYS.normal}]},
        contents: msgs.filter(function(m){ return m.role; }).slice(-12).map(function(m){
          return {role: m.role==='me' ? 'user' : 'model', parts:[{text: m.text}]};
        }),
        generationConfig: {temperature: 0.7, maxOutputTokens: 400}
      };
      fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(key()), {
        method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)
      }).then(function(r){
        return r.json().then(function(j){ return {ok:r.ok, status:r.status, j:j}; });
      }).then(function(res){
        if(!res.ok){
          var msg = (res.j && res.j.error && res.j.error.message) || '';
          if(res.status === 404){ tryNext(); return; }
          if(res.status === 400 && /API key/i.test(msg)){ done('المفتاح مش صحيح. راجع مفتاح چيميناي في الإعدادات.'); return; }
          if(res.status === 429){ done('المفتاح وصل حده اليومي. جرّب بعد شوية أو استخدم مفتاح تاني.'); return; }
          done('چيميناي رد بخطأ ' + res.status + (msg ? ': ' + msg : '') + '. جرّب تاني أو راجع المفتاح في الإعدادات.');
          return;
        }
        try{ localStorage.setItem(MODEL_KEY, model); }catch(e){}
        var out = '';
        try{
          out = res.j.candidates[0].content.parts.map(function(p){ return p.text||''; }).join(' ');
        }catch(e){}
        out = (out||'').replace(/\*\*/g,'').replace(/^#+\s*/gm,'').trim();
        if(!out){ done('مردتش بحاجة. جرّب تسأل بطريقة تانية.'); return; }
        done(null, out);
      }).catch(function(){
        done('مفيش اتصال بالإنترنت أو الطلب اترفض. جرّب تاني.');
      });
    }

    function discoverModels(){
      note('بدوّر على موديل شغال...');
      fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key()))
        .then(function(r){ return r.json().then(function(j){ return {ok:r.ok, status:r.status, j:j}; }); })
        .then(function(res){
          if(!res.ok){
            var m = (res.j && res.j.error && res.j.error.message) || '';
            note('');
            busy = false;
            if(res.status === 400 && /API key/i.test(m)){ done('المفتاح مش صحيح. راجع مفتاح چيميناي في الإعدادات.'); return; }
            done('چيميناي رد بخطأ ' + res.status + (m ? ': ' + m : '') + ' — راجع المفتاح في الإعدادات.');
            return;
          }
          var names = ((res.j && res.j.models) || []).filter(function(x){
            var n = x.name || '';
            var methods = x.supportedGenerationMethods || [];
            return /models\/gemini/.test(n) && methods.indexOf('generateContent') > -1;
          }).map(function(x){ return (x.name||'').replace('models/',''); });
          if(!names.length){ note(''); busy = false; done('المفتاح شغال بس مفيش موديل متاح للحساب ده.'); return; }
          list = names.slice(0, 4); i = 0; note('');
          tryNext();
        })
        .catch(function(){ note(''); busy = false; done('مفيش اتصال بالإنترنت وقت السؤال.'); });
    }

    function done(err, out){
      note('');
      busy = false;
      if(err){ note(err); return; }
      push('cat', out);
      speak(out);
    }
    tryNext();
  }

  /* ---------------- إعدادات السبورة ---------------- */
  function openSettings(){
    var k = key();
    openSheet('إعدادات السبورة',
      '<div class="field"><label>مفتاح چيميناي (محفوظ على جهازك)</label>' +
        '<input id="gemKey" placeholder="AIza..." value="' + esc(k ? k.slice(0,6) + '••••' + k.slice(-4) : '') + '" autocomplete="off">' +
        '<div id="gemStatus" class="cb-note" style="margin-top:8px"></div></div>' +
      '<p class="muted" style="margin-bottom:12px">لو عندك مفتاح بالفعل، سيب الخانة زي ما هي. لو حابب تغيّره اكتب المفتاح الجديد كامل.</p>' +
      '<div class="field"><label>وضع الشرح</label><select id="catMode">' +
        '<option value="normal"' + (prefs.mode==='normal'?' selected':'') + '>قطة عادية</option>' +
        '<option value="teacher"' + (prefs.mode==='teacher'?' selected':'') + '>المدرس الحبوب</option>' +
      '</select></div>' +
      '<div class="field"><label>الصوت</label><select id="catVoice">' +
        '<option value="1"' + (prefs.voice?' selected':'') + '>بصوت</option>' +
        '<option value="0"' + (!prefs.voice?' selected':'') + '>من غير صوت</option>' +
      '</select></div>' +
      '<button class="btn block" id="catSavePrefs">حفظ</button>' +
      '<button class="btn ghost block" style="margin-top:8px" id="catClear">مسح السبورة</button>');

    var saveBtn = document.getElementById('catSavePrefs');
    function keepPrefs(){
      prefs.mode = document.getElementById('catMode').value;
      prefs.voice = document.getElementById('catVoice').value === '1';
      try{ localStorage.setItem(BOARD_KEY, JSON.stringify(prefs)); }catch(e){}
    }
    function status(msg, ok){
      var el = document.getElementById('gemStatus');
      if(!el) return;
      el.textContent = msg || '';
      el.classList.toggle('show', !!msg);
      el.style.color = ok ? '#1F6B4A' : '#A85A17';
      el.style.background = ok ? '#E9F6EF' : '#FDF3E7';
      el.style.borderColor = ok ? '#C7E6D6' : '#F3D9BC';
    }
    saveBtn.onclick = function(){
      var g = document.getElementById('gemKey').value.trim();
      keepPrefs();
      if(!g || g.indexOf('•') > -1){ closeSheet(); toast('اتحفظ'); return; }
      saveBtn.disabled = true; saveBtn.textContent = 'بجرّب المفتاح…';
      checkKey(g).then(function(res){
        saveBtn.disabled = false; saveBtn.textContent = 'حفظ';
        if(!res.ok){ status(res.msg, false); return; }
        db.settings.geminiKey = g; saveDB(); refreshKeyBar();
        status('المفتاح شغال ✓', true);
        setTimeout(function(){ closeSheet(); toast('المفتاح شغال والقطة جاهزة'); }, 700);
      });
    };
    document.getElementById('catClear').onclick = function(){
      msgs = []; paintCards(); closeSheet(); greet();
    };
  }

  /* ---------------- فحص المفتاح ---------------- */
  function checkKey(k){
    return fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(k))
      .then(function(r){ return r.json().then(function(j){ return {status:r.status, j:j}; }); })
      .then(function(res){
        if(res.status === 200){
          var names = ((res.j && res.j.models) || []).map(function(m){ return m.name || ''; });
          var has = names.some(function(n){ return /gemini/.test(n); });
          if(!has) return {ok:false, msg:'المفتاح شغال بس مفيش موديل چيميناي متاح عليه.'};
          return {ok:true};
        }
        if(res.status === 400 || res.status === 403) return {ok:false, msg:'المفتاح مش صحيح أو مش مفعّل. اتأكد من Google AI Studio.'};
        if(res.status === 429) return {ok:false, msg:'المفتاح شغال بس وصل حده اليومي دلوقتي.'};
        return {ok:false, msg:'مش عارف أتحقق من المفتاح (' + res.status + '). جرّب تاني.'};
      })
      .catch(function(){ return {ok:false, msg:'مفيش اتصال بالإنترنت وقت التجربة. المفتاح ماتحفظش.'}; });
  }

  /* ---------------- بدء ---------------- */
  document.addEventListener('DOMContentLoaded', function(){
    mountCatButton();
    mountFloatingCat();
    /* تشغيل الأصوات في كروم بيحتاج لمسة من المستخدم */
    if(window.speechSynthesis) speechSynthesis.getVoices();
  });

  window.CATBOARD = { open: openBoard, close: closeBoard };
})();
