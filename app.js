'use strict';

// ─── Defaults ────────────────────────────────────────────────────────────────
const DEFAULTS = {
  bg: { type:'gradient', value:'linear-gradient(135deg,#07071a 0%,#110a2e 30%,#0b1a3f 60%,#050512 100%)', blur:0, brightness:100, contrast:100, saturation:100, overlayColor:'#000000', overlayOpacity:0, zoom:100 },
  clock:    { format:'24h', showSeconds:true, showDate:true, size:88, color:'#f1f5f9', font:'Syne' },
  search:   { engine:'google', placeholder:'Ara veya adres gir...', voice:true, history:true, glow:true, customUrl:'' },
  weather:  { enabled:true, apiKey:'', location:'auto', unit:'celsius', showForecast:false },
  effects:  { stars:true, aurora:true, particles:false, snow:false, fireflies:false },
  ai:       { enabled:true, provider:'anthropic', apiKey:'', model:'claude-3-5-haiku-20241022', systemPrompt:'Sen bir tarayıcı yeni sekme panosundaki yardımcı bir AI asistanısın. Kısa ve öz ol.' },
  pomo:     { work:25, rest:5 },
  visual:   { borderRadius:16, glassBlur:14 },
  shortcuts: [
    {id:'1',name:'GitHub',  url:'https://github.com'},
    {id:'2',name:'Gmail',   url:'https://mail.google.com'},
    {id:'3',name:'YouTube', url:'https://youtube.com'},
    {id:'4',name:'Twitter', url:'https://twitter.com'},
    {id:'5',name:'Reddit',  url:'https://reddit.com'},
    {id:'6',name:'Notion',  url:'https://notion.so'},
  ],
  todos:   [],
  widgets: { weather:true, todos:true, pomo:true, quotes:true }
};

function deepMerge(def, saved) {
  const r = { ...def };
  for (const k in saved) {
    if (saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k])) r[k] = deepMerge(def[k] || {}, saved[k]);
    else r[k] = saved[k];
  }
  return r;
}

let S = deepMerge(DEFAULTS, (() => { try { return JSON.parse(localStorage.getItem('lumina_v2') || '{}'); } catch(e) { return {}; } })());
function save() { try { localStorage.setItem('lumina_v2', JSON.stringify(S)); } catch(e) {} }

// ─── Helpers ─────────────────────────────────────────────────────────────────
function $(id) { return document.getElementById(id); }
function pad(n) { return String(n).padStart(2,'0'); }
function escHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function on(id, ev, fn) { const el = $(id); if (el) el.addEventListener(ev, fn); }

// ─── Clock ───────────────────────────────────────────────────────────────────
const DAYS_TR   = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const MONTHS_TR = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];

function updateClock() {
  const t = new Date();
  let h = t.getHours();
  if (S.clock.format === '12h') h = h % 12 || 12;
  $('t-hours').textContent = pad(h);
  $('t-mins').textContent  = pad(t.getMinutes());
  $('t-secs').textContent  = pad(t.getSeconds());
  if (S.clock.showDate) $('date-display').textContent = `${DAYS_TR[t.getDay()]} · ${t.getDate()} ${MONTHS_TR[t.getMonth()]} ${t.getFullYear()}`;
}

function applyClock() {
  const td = $('time-display');
  td.style.fontSize   = S.clock.size + 'px';
  td.style.color      = S.clock.color;
  td.style.fontFamily = `'${S.clock.font}', sans-serif`;
  $('date-display').style.display = S.clock.showDate    ? '' : 'none';
  $('t-secs').style.display       = S.clock.showSeconds ? '' : 'none';
}

updateClock();
applyClock();
setInterval(updateClock, 1000);

// ─── Background ──────────────────────────────────────────────────────────────
function applyBackground() {
  const bg = $('bg-layer'), ov = $('bg-overlay'), b = S.bg;
  bg.style.filter    = `brightness(${b.brightness/100}) contrast(${b.contrast/100}) saturate(${b.saturation/100}) blur(${b.blur}px)`;
  bg.style.transform = `scale(${b.zoom/100})`;
  if (b.type === 'gradient')  bg.style.background = b.value;
  else if (b.type === 'color') bg.style.background = b.value;
  else if (b.type === 'image' || b.type === 'gif') bg.style.background = `url('${b.value}') center/cover no-repeat`;
  else if (b.type === 'video') {
    let vid = $('bg-video');
    if (!vid) { vid = document.createElement('video'); vid.id='bg-video'; vid.autoplay=true; vid.muted=true; vid.loop=true; vid.playsInline=true; vid.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;'; bg.innerHTML=''; bg.appendChild(vid); }
    vid.src = b.value; vid.play();
  } else if (b.type === 'youtube') {
    const m = b.value.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?#]+)/);
    if (m) bg.innerHTML = `<iframe style="position:absolute;width:300%;height:300%;top:-100%;left:-100%;pointer-events:none;" src="https://www.youtube.com/embed/${m[1]}?autoplay=1&mute=1&loop=1&playlist=${m[1]}&controls=0&showinfo=0&rel=0" frameborder="0" allow="autoplay"></iframe>`;
  }
  ov.style.background = b.overlayColor;
  ov.style.opacity    = b.overlayOpacity / 100;
}
applyBackground();

// ─── Visual ──────────────────────────────────────────────────────────────────
function applyVisual() {
  document.documentElement.style.setProperty('--radius', S.visual.borderRadius + 'px');
  document.documentElement.style.setProperty('--blur',   S.visual.glassBlur   + 'px');
}
applyVisual();

// ─── Effects ─────────────────────────────────────────────────────────────────
const efxLayer = $('effects-layer');

function initStars() {
  document.querySelectorAll('.star').forEach(e => e.remove());
  if (!S.effects.stars) return;
  for (let i = 0; i < 120; i++) {
    const s = document.createElement('div'); s.className = 'star';
    s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;width:${(Math.random()*2.5+0.5).toFixed(1)}px;height:${(Math.random()*2.5+0.5).toFixed(1)}px;opacity:${(Math.random()*.7+.1).toFixed(2)};--dur:${(Math.random()*3+2).toFixed(1)}s;--delay:${(Math.random()*4).toFixed(1)}s`;
    efxLayer.appendChild(s);
  }
}
function applyAurora() { $('aurora-layer').style.display = S.effects.aurora ? '' : 'none'; }
function initSnow() {
  document.querySelectorAll('.snowflake').forEach(e => e.remove());
  if (!S.effects.snow) return;
  for (let i = 0; i < 60; i++) {
    const f = document.createElement('div'); f.className = 'snowflake';
    const sz = (Math.random()*4+2).toFixed(1);
    f.style.cssText = `left:${Math.random()*100}%;top:-10px;width:${sz}px;height:${sz}px;--dur:${(Math.random()*5+5).toFixed(1)}s;--delay:${(Math.random()*6).toFixed(1)}s;--drift:${((Math.random()-.5)*50).toFixed(0)}px`;
    efxLayer.appendChild(f);
  }
}
function initFireflies() {
  document.querySelectorAll('.firefly').forEach(e => e.remove());
  if (!S.effects.fireflies) return;
  for (let i = 0; i < 25; i++) {
    const f = document.createElement('div'); f.className = 'firefly';
    f.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;--dur:${(Math.random()*4+4).toFixed(1)}s;--delay:${(Math.random()*5).toFixed(1)}s`;
    efxLayer.appendChild(f);
  }
}
function initParticles() {
  const canvas = $('particle-canvas');
  if (!S.effects.particles) { canvas.style.display = 'none'; return; }
  canvas.style.display = '';
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const pts = Array.from({length:80}, () => ({x:Math.random()*canvas.width, y:Math.random()*canvas.height, vx:(Math.random()-.5)*.4, vy:(Math.random()-.5)*.4, r:Math.random()*2+.5, a:Math.random()*.6+.2}));
  if (canvas._raf) cancelAnimationFrame(canvas._raf);
  function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pts.forEach(p => {
      p.x+=p.vx; p.y+=p.vy;
      if(p.x<0)p.x=canvas.width; if(p.x>canvas.width)p.x=0;
      if(p.y<0)p.y=canvas.height; if(p.y>canvas.height)p.y=0;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fillStyle=`rgba(99,102,241,${p.a})`; ctx.fill();
    });
    for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++) {
      const d=Math.hypot(pts[i].x-pts[j].x,pts[i].y-pts[j].y);
      if(d<120){ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);ctx.strokeStyle=`rgba(99,102,241,${.12*(1-d/120)})`;ctx.lineWidth=.5;ctx.stroke();}
    }
    canvas._raf = requestAnimationFrame(draw);
  }
  draw();
}
function applyEffects() { initStars(); applyAurora(); initSnow(); initFireflies(); initParticles(); }
applyEffects();

// ─── Search ──────────────────────────────────────────────────────────────────
const ENGINES = { google:'https://www.google.com/search?q=', bing:'https://www.bing.com/search?q=', duckduckgo:'https://duckduckgo.com/?q=', brave:'https://search.brave.com/search?q=', yahoo:'https://search.yahoo.com/search?p=', yandex:'https://yandex.com/search/?text=' };
const ENGINE_ICONS = { google:'G', bing:'B', duckduckgo:'🦆', brave:'🦁', yahoo:'Y', yandex:'Я', custom:'⚡' };

let searchHistory = [];
try { searchHistory = JSON.parse(localStorage.getItem('lumina_history') || '[]'); } catch(e) {}

function applySearch() {
  $('search-input').placeholder = S.search.placeholder;
  $('search-engine-icon').textContent = ENGINE_ICONS[S.search.engine] || 'G';
  $('voice-btn').style.display = S.search.voice ? '' : 'none';
}

function doSearch(q) {
  if (!q) return;
  if (S.search.history) { searchHistory = [q, ...searchHistory.filter(h=>h!==q)].slice(0,12); localStorage.setItem('lumina_history', JSON.stringify(searchHistory)); }
  const base = S.search.engine === 'custom' ? S.search.customUrl : (ENGINES[S.search.engine] || ENGINES.google);
  window.location.href = base + encodeURIComponent(q);
}

function renderHistory(filter) {
  const items = (filter ? searchHistory.filter(h=>h.toLowerCase().includes(filter.toLowerCase())) : searchHistory).slice(0,6);
  $('history-list').innerHTML = items.map(h => `<div class="history-item" data-q="${escHtml(h)}">🔍 ${escHtml(h)}</div>`).join('');
  $('history-list').querySelectorAll('.history-item').forEach(el => {
    el.addEventListener('mousedown', () => doSearch(el.dataset.q));
  });
}

$('search-input').addEventListener('keydown', e => { if (e.key === 'Enter') doSearch($('search-input').value.trim()); });
$('search-input').addEventListener('focus',   () => { if (S.search.history && searchHistory.length) { renderHistory(''); $('search-history-dropdown').classList.add('show'); } });
$('search-input').addEventListener('blur',    () => { setTimeout(() => $('search-history-dropdown').classList.remove('show'), 180); });
$('search-input').addEventListener('input',   e => renderHistory(e.target.value));
$('voice-btn').addEventListener('click', () => {
  if (!window.webkitSpeechRecognition && !window.SpeechRecognition) { alert('Bu tarayıcı sesli aramayı desteklemiyor.'); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const r = new SR(); r.lang='tr-TR';
  r.onresult = e => doSearch(e.results[0][0].transcript);
  r.start();
});
document.addEventListener('keydown', e => { if ((e.metaKey||e.ctrlKey) && e.key==='k') { e.preventDefault(); $('search-input').focus(); } });
applySearch();

// ─── Shortcuts ───────────────────────────────────────────────────────────────
function getFavicon(url) { try { return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`; } catch(e) { return ''; } }
function strToColor(s) { let h=0; for(let i=0;i<s.length;i++) h=s.charCodeAt(i)+((h<<5)-h); return `hsl(${Math.abs(h)%360},50%,40%)`; }

function renderShortcuts() {
  const wrap = $('shortcuts-wrap');
  wrap.innerHTML = '';
  S.shortcuts.forEach(sc => {
    const a = document.createElement('a');
    a.className = 'shortcut'; a.href = sc.url;

    const icon = document.createElement('div'); icon.className = 'shortcut-icon';
    const img = document.createElement('img'); img.src = getFavicon(sc.url); img.alt = sc.name;
    img.addEventListener('error', () => { icon.innerHTML=''; icon.style.background=strToColor(sc.name); const sp=document.createElement('span'); sp.className='fallback-letter'; sp.textContent=sc.name[0].toUpperCase(); icon.appendChild(sp); });
    icon.appendChild(img);

    const rmBtn = document.createElement('div'); rmBtn.className = 'shortcut-remove-btn'; rmBtn.textContent = '✕';
    rmBtn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); S.shortcuts=S.shortcuts.filter(x=>x.id!==sc.id); save(); renderShortcuts(); });

    const lbl = document.createElement('span'); lbl.className = 'shortcut-label'; lbl.textContent = sc.name;
    a.appendChild(icon); a.appendChild(rmBtn); a.appendChild(lbl);
    wrap.appendChild(a);
  });

  const addBtn = document.createElement('div'); addBtn.className = 'add-shortcut';
  addBtn.innerHTML = `<div class="add-shortcut-icon">+</div><span class="add-shortcut-label">Ekle</span>`;
  addBtn.addEventListener('click', openShortcutModal);
  wrap.appendChild(addBtn);
}
renderShortcuts();

// ─── Edit mode ───────────────────────────────────────────────────────────────
let editMode = false;
$('btn-edit').addEventListener('click', () => {
  editMode = !editMode;
  document.body.classList.toggle('edit-mode', editMode);
  $('btn-edit').classList.toggle('active', editMode);
});

// ─── Shortcut modal ──────────────────────────────────────────────────────────
function openShortcutModal()  { $('shortcut-modal').style.display=''; $('sc-name').value=''; $('sc-url').value=''; $('sc-name').focus(); }
function closeShortcutModal() { $('shortcut-modal').style.display='none'; }
function saveShortcut() {
  const name = $('sc-name').value.trim();
  let   url  = $('sc-url').value.trim();
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  S.shortcuts.push({ id: Date.now().toString(), name, url });
  save(); renderShortcuts(); closeShortcutModal();
}
$('sc-cancel-btn').addEventListener('click', closeShortcutModal);
$('sc-save-btn').addEventListener('click', saveShortcut);
$('sc-url').addEventListener('keydown', e => { if (e.key === 'Enter') saveShortcut(); });
$('shortcut-modal-backdrop').addEventListener('click', e => { if (e.target === $('shortcut-modal-backdrop')) closeShortcutModal(); });

// ─── Weather ─────────────────────────────────────────────────────────────────
const W_ICONS = {'01d':'☀️','01n':'🌙','02d':'⛅','02n':'☁️','03d':'☁️','03n':'☁️','04d':'☁️','04n':'☁️','09d':'🌧️','09n':'🌧️','10d':'🌦️','10n':'🌧️','11d':'⛈️','11n':'⛈️','13d':'❄️','13n':'❄️','50d':'🌫️','50n':'🌫️'};
const DAYS_S  = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
function fmtTemp(c) { return S.weather.unit==='fahrenheit' ? Math.round(c*9/5+32)+'°F' : Math.round(c)+'°C'; }
function fmtTime(u) { return new Date(u*1000).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}); }

async function fetchWeather() {
  if (!S.weather.enabled) { $('weather-card').style.display='none'; return; }
  $('weather-card').style.display = '';
  if (!S.weather.apiKey) { $('w-api-hint').style.display='flex'; return; }
  $('w-api-hint').style.display = 'none';
  try {
    let lat, lon;
    if (S.weather.location === 'auto') {
      const pos = await new Promise((res,rej) => navigator.geolocation.getCurrentPosition(res,rej,{timeout:6000}));
      lat=pos.coords.latitude; lon=pos.coords.longitude;
    } else {
      const gd = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(S.weather.location)}&limit=1&appid=${S.weather.apiKey}`).then(r=>r.json());
      if (!gd[0]) return; lat=gd[0].lat; lon=gd[0].lon;
    }
    const [cur,fc] = await Promise.all([
      fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${S.weather.apiKey}&units=metric`).then(r=>r.json()),
      fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${S.weather.apiKey}&units=metric`).then(r=>r.json()),
    ]);
    $('w-temp').textContent    = fmtTemp(cur.main.temp);
    $('w-desc').textContent    = cur.weather[0].description;
    $('w-city').textContent    = cur.name+', '+cur.sys.country;
    $('w-icon').textContent    = W_ICONS[cur.weather[0].icon]||'🌡️';
    $('w-feels').textContent   = fmtTemp(cur.main.feels_like);
    $('w-hum').textContent     = cur.main.humidity+'%';
    $('w-wind').textContent    = cur.wind.speed.toFixed(1)+' m/s';
    $('w-sunrise').textContent = fmtTime(cur.sys.sunrise);
    $('w-sunset').textContent  = fmtTime(cur.sys.sunset);
    if (S.weather.showForecast) {
      $('w-forecast').innerHTML = fc.list.filter((_,i)=>i%8===0).slice(0,5).map(d=>`<div class="w-fc-day-col"><div class="w-fc-day-name">${DAYS_S[new Date(d.dt*1000).getDay()]}</div><div class="w-fc-icon">${W_ICONS[d.weather[0].icon]||'🌡️'}</div><div class="w-fc-hi">${Math.round(d.main.temp_max)}°</div><div class="w-fc-lo">${Math.round(d.main.temp_min)}°</div></div>`).join('');
    }
  } catch(e) { console.warn('Hava durumu alınamadı:', e.message); }
}
fetchWeather();

// ─── Todos ───────────────────────────────────────────────────────────────────
const PRIO_COLORS = { low:'#10b981', medium:'#f59e0b', high:'#ef4444' };

function renderTodos() {
  const list   = $('todo-list');
  const active = S.todos.filter(t=>!t.done);
  const done   = S.todos.filter(t=> t.done);
  $('todo-count').textContent = active.length;
  if (!S.todos.length) { list.innerHTML='<div class="todo-empty"><div style="font-size:22px">✓</div>Tüm görevler tamam!</div>'; return; }
  const mkItem = t => {
    const row  = document.createElement('div'); row.className = 'todo-item';
    const dot  = document.createElement('div'); dot.className='todo-priority-dot'; dot.style.background=PRIO_COLORS[t.priority||'medium'];
    const chk  = document.createElement('div'); chk.className='todo-check'+(t.done?' done':''); chk.textContent=t.done?'✓':'';
    const txt  = document.createElement('span'); txt.className='todo-text'+(t.done?' done':''); txt.textContent=t.text;
    const del  = document.createElement('span'); del.className='todo-del'; del.textContent='✕';
    chk.addEventListener('click', () => { t.done=!t.done; save(); renderTodos(); });
    del.addEventListener('click', () => { S.todos=S.todos.filter(x=>x.id!==t.id); save(); renderTodos(); });
    row.appendChild(dot); row.appendChild(chk); row.appendChild(txt); row.appendChild(del);
    return row;
  };
  list.innerHTML = '';
  active.forEach(t => list.appendChild(mkItem(t)));
  if (done.length) { const sep=document.createElement('div'); sep.className='todo-sep'; sep.textContent=`Tamamlanan (${done.length})`; list.appendChild(sep); done.slice(0,3).forEach(t=>list.appendChild(mkItem(t))); }
}

function addTodo() { const inp=$('todo-input'), text=inp.value.trim(); if(!text)return; S.todos.unshift({id:Date.now().toString(),text,done:false,priority:'medium'}); inp.value=''; save(); renderTodos(); }
$('todo-input').addEventListener('keydown', e => { if(e.key==='Enter') addTodo(); });
$('todo-add-btn').addEventListener('click', addTodo);
renderTodos();

// ─── Pomodoro ────────────────────────────────────────────────────────────────
let pomoState = { phase:'work', secondsLeft:S.pomo.work*60, running:false, sessions:0 };
let pomoInterval = null;
const POMO_CIRC = 2*Math.PI*42;

function updatePomoUI() {
  const p=pomoState;
  $('pomo-time').textContent    = pad(Math.floor(p.secondsLeft/60))+':'+pad(p.secondsLeft%60);
  $('pomo-phase').textContent   = p.phase==='work'?'Odaklanma':'Mola';
  $('pomo-icon').textContent    = p.phase==='work'?'🧠':'☕';
  $('pomo-sessions').textContent= p.sessions+' seans tamamlandı';
  $('pomo-play-btn').textContent= p.running?'⏸':'▶';
  $('pomo-play-btn').className  = 'pomo-btn pomo-play-btn'+(p.phase==='rest'?' is-break':'');
  const total = p.phase==='work' ? S.pomo.work*60 : S.pomo.rest*60;
  $('pomo-arc').style.strokeDashoffset = POMO_CIRC*(1-p.secondsLeft/total);
  $('pomo-arc').style.stroke = p.phase==='work'?'#6366f1':'#10b981';
}

function togglePomo() {
  pomoState.running = !pomoState.running;
  if (pomoState.running) {
    pomoInterval = setInterval(() => {
      pomoState.secondsLeft--;
      if (pomoState.secondsLeft<=0) {
        clearInterval(pomoInterval); pomoState.running=false;
        if (pomoState.phase==='work') { pomoState.sessions++; pomoState.phase='rest'; pomoState.secondsLeft=S.pomo.rest*60; }
        else { pomoState.phase='work'; pomoState.secondsLeft=S.pomo.work*60; }
      }
      updatePomoUI();
    }, 1000);
  } else { clearInterval(pomoInterval); }
  updatePomoUI();
}
function resetPomo() { clearInterval(pomoInterval); pomoState={phase:'work',secondsLeft:S.pomo.work*60,running:false,sessions:0}; updatePomoUI(); }
$('pomo-play-btn').addEventListener('click',  togglePomo);
$('pomo-reset-btn').addEventListener('click', resetPomo);
updatePomoUI();

// ─── Quotes ──────────────────────────────────────────────────────────────────
const QUOTES=[
  {text:"Geleceği tahmin etmenin en iyi yolu onu yaratmaktır.",author:"Peter Drucker",cat:"motivasyon"},
  {text:"Ne kadar yavaş gittiğin önemli değil, durmadığın sürece.",author:"Konfüçyüs",cat:"kararlılık"},
  {text:"Her zorluğun içinde bir fırsat yatar.",author:"Albert Einstein",cat:"motivasyon"},
  {text:"Harika iş yapmanın tek yolu yaptığını sevmektir.",author:"Steve Jobs",cat:"iş"},
  {text:"Sadelik, nihai sofistikasyondur.",author:"Leonardo da Vinci",cat:"tasarım"},
  {text:"Önce çalıştır, sonra doğru yap, sonra hızlı yap.",author:"Kent Beck",cat:"yazılım"},
  {text:"Önce problemi çöz, sonra kodu yaz.",author:"John Johnson",cat:"yazılım"},
  {text:"Hayat, başka planlar yaparken olan şeydir.",author:"John Lennon",cat:"hayat"},
  {text:"Geleceği biçimlendirmek için bugün harekete geçin.",author:"Eleanor Roosevelt",cat:"motivasyon"},
  {text:"Yaratıcılık, eğlenen zekanın adıdır.",author:"Albert Einstein",cat:"yaratıcılık"},
  {text:"Mükemmelden iyisi yapılmış olandır.",author:"Sheryl Sandberg",cat:"iş"},
  {text:"Başlamanın sırrı, konuşmayı bırakıp yapmaya başlamaktır.",author:"Walt Disney",cat:"motivasyon"},
  {text:"Daha az ama daha iyisi.",author:"Dieter Rams",cat:"tasarım"},
  {text:"Kod, makinelerin değil insanların anlayacağı şekilde yazılmalıdır.",author:"Martin Fowler",cat:"yazılım"},
  {text:"Cesur ol, meraklı ol ve asla öğrenmeyi bırakma.",author:"Anonim",cat:"hayat"},
  {text:"Her gün küçük bir adım atmak yeterli.",author:"Anonim",cat:"gelişim"},
  {text:"Başarı, hazırlık ile fırsatın buluşmasıdır.",author:"Seneca",cat:"motivasyon"},
  {text:"İyi kod, iyi müzik gibidir; kendini açıklar.",author:"Anonim",cat:"yazılım"},
  {text:"Bugün zor olan, yarın alışkanlık olur.",author:"Anonim",cat:"gelişim"},
  {text:"Soru sormaktan çekinme; cahil görünmek, cahil kalmaktan iyidir.",author:"Anonim",cat:"hayat"},
];
let quoteIdx = Math.floor(Date.now()/86400000) % QUOTES.length;

function renderQuote() {
  const q = QUOTES[quoteIdx % QUOTES.length];
  const el = $('quote-text');
  el.classList.add('fading');
  setTimeout(() => {
    el.textContent = '"' + q.text + '"';
    $('quote-author').textContent   = '— ' + q.author;
    $('quote-category').textContent = q.cat;
    el.classList.remove('fading');
  }, 300);
}
$('quote-refresh').addEventListener('click', () => { quoteIdx++; renderQuote(); });
renderQuote();

// ─── AI Panel ────────────────────────────────────────────────────────────────
let aiHistory = [];

function toggleAI() {
  const panel = $('ai-panel'), btn = $('btn-ai');
  const open = !panel.classList.contains('open');
  panel.classList.toggle('open', open);
  btn.classList.toggle('active', open);
  $('app').style.paddingRight = open ? '370px' : '';
}

async function sendAI(preset) {
  const inputEl = $('ai-input');
  const text = (preset || inputEl.value).trim();
  if (!text) return;
  inputEl.value = '';
  $('ai-quick-prompts').style.display = 'none';
  appendAIMsg('user', text);
  aiHistory.push({ role:'user', content:text });
  const typing = appendTyping();
  try {
    if (!S.ai.apiKey) throw new Error('NO_KEY');
    let endpoint, headers={'Content-Type':'application/json'}, body;
    if (S.ai.provider === 'anthropic') {
      endpoint = 'https://api.anthropic.com/v1/messages';
      headers['x-api-key'] = S.ai.apiKey;
      headers['anthropic-version'] = '2023-06-01';
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
      body = { model:S.ai.model||'claude-3-5-haiku-20241022', max_tokens:1024, system:S.ai.systemPrompt, messages:aiHistory };
    } else {
      endpoint = 'https://api.openai.com/v1/chat/completions';
      headers['Authorization'] = 'Bearer '+S.ai.apiKey;
      body = { model:S.ai.model||'gpt-4o-mini', messages:[{role:'system',content:S.ai.systemPrompt},...aiHistory] };
    }
    const data = await fetch(endpoint,{method:'POST',headers,body:JSON.stringify(body)}).then(r=>r.json());
    const reply = S.ai.provider==='anthropic' ? data.content?.[0]?.text : data.choices?.[0]?.message?.content;
    if (!reply) throw new Error(data.error?.message||'Boş yanıt');
    aiHistory.push({role:'assistant',content:reply});
    typing.remove();
    appendAIMsg('assistant', reply);
  } catch(err) {
    typing.remove();
    appendAIMsg('assistant', err.message==='NO_KEY' ? 'API anahtarı eklenmemiş. Lütfen Ayarlar → AI Asistan bölümüne gidin.' : 'Hata: '+err.message);
  }
}

function appendAIMsg(role, text) {
  const msgs=$('ai-messages');
  const row=document.createElement('div'); row.className='ai-msg '+role;
  const av=document.createElement('div');  av.className='ai-avatar '+role; av.textContent=role==='user'?'👤':'✦';
  const bbl=document.createElement('div'); bbl.className='ai-bubble '+role; bbl.innerHTML=escHtml(text).replace(/\n/g,'<br>');
  row.appendChild(av); row.appendChild(bbl); msgs.appendChild(row); msgs.scrollTop=msgs.scrollHeight;
}
function appendTyping() {
  const msgs=$('ai-messages');
  const row=document.createElement('div'); row.className='ai-msg';
  row.innerHTML='<div class="ai-avatar bot">✦</div><div class="ai-typing show"><div class="ai-typing-dot"></div><div class="ai-typing-dot"></div><div class="ai-typing-dot"></div></div>';
  msgs.appendChild(row); msgs.scrollTop=msgs.scrollHeight; return row;
}

$('btn-ai').addEventListener('click', toggleAI);
$('ai-close-btn').addEventListener('click', toggleAI);
$('ai-send-btn').addEventListener('click', () => sendAI());
$('ai-input').addEventListener('keydown', e => { if(e.key==='Enter') sendAI(); });
document.querySelectorAll('.ai-qp-btn').forEach(btn => {
  btn.addEventListener('click', () => sendAI(btn.dataset.prompt));
});

// ─── Settings panel ──────────────────────────────────────────────────────────
let activeTab = 'background';

function openSettings()  { $('settings-panel').classList.add('open'); $('btn-settings').classList.add('active'); renderTab(activeTab); }
function closeSettings() { $('settings-panel').classList.remove('open'); $('btn-settings').classList.remove('active'); }

$('btn-settings').addEventListener('click', openSettings);
$('settings-close-btn').addEventListener('click', closeSettings);
$('settings-backdrop').addEventListener('click', closeSettings);

document.querySelectorAll('.stab').forEach(tab => {
  tab.addEventListener('click', () => showTab(tab.dataset.tab));
});

function showTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.stab').forEach(el => el.classList.remove('active'));
  const el = $('stab-'+tab); if(el) el.classList.add('active');
  renderTab(tab);
}

// Import / Export
$('btn-export').addEventListener('click', () => {
  const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download=`lumina-ayarlar-${Date.now()}.json`; a.click(); URL.revokeObjectURL(url);
});
$('btn-import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', e => {
  const file=e.target.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=ev=>{ try { S=deepMerge(DEFAULTS,JSON.parse(ev.target.result)); save(); location.reload(); } catch(e){ alert('Geçersiz ayar dosyası.'); } };
  reader.readAsText(file);
});

// ─── Settings content renderer ───────────────────────────────────────────────
const BG_PRESETS = [
  'linear-gradient(135deg,#07071a 0%,#110a2e 30%,#0b1a3f 60%,#050512 100%)',
  'linear-gradient(135deg,#0d0005 0%,#2a0418 50%,#0a0010 100%)',
  'linear-gradient(135deg,#000d05 0%,#031a0d 50%,#000805 100%)',
  'linear-gradient(135deg,#050010 0%,#14063b 50%,#050010 100%)',
  'linear-gradient(to bottom,#020309 0%,#0d0f2d 50%,#010102 100%)',
  'radial-gradient(ellipse at top,#1a1040 0%,#050508 70%)',
  'linear-gradient(135deg,#000 0%,#111 100%)',
  'linear-gradient(135deg,#0c1a2e 0%,#0a2040 60%,#051020 100%)',
];

function mkToggleEl(val, onChange) {
  const el = document.createElement('div');
  el.className = 's-toggle ' + (val ? 'on' : 'off');
  el.addEventListener('click', () => {
    const isOn = el.classList.contains('on');
    el.classList.toggle('on', !isOn);
    el.classList.toggle('off', isOn);
    onChange(!isOn);
    save();
  });
  return el;
}

function mkSliderEl(val, min, max, unit, onChange) {
  const wrap  = document.createElement('div'); wrap.className = 's-ctrl';
  const input = document.createElement('input'); input.type='range'; input.min=min; input.max=max; input.value=val; input.style.width='110px';
  const span  = document.createElement('span'); span.className='s-val'; span.textContent=val+unit;
  input.addEventListener('input', () => { span.textContent=input.value+unit; onChange(Number(input.value)); save(); });
  wrap.appendChild(input); wrap.appendChild(span); return wrap;
}

function addRow(parent, label, sub, control) {
  const row  = document.createElement('div'); row.className='s-row';
  const left = document.createElement('div');
  const lbl  = document.createElement('div'); lbl.className='s-label'; lbl.textContent=label; left.appendChild(lbl);
  if (sub) { const s=document.createElement('div'); s.className='s-sub'; s.textContent=sub; left.appendChild(s); }
  row.appendChild(left); row.appendChild(control); parent.appendChild(row);
}

function addSection(parent, title) {
  const s=document.createElement('div'); s.className='s-sec';
  const l=document.createElement('div'); l.className='s-sec-label'; l.textContent=title;
  s.appendChild(l); parent.appendChild(s); return s;
}

function renderTab(tab) {
  const c = $('settings-content'); c.innerHTML='';

  const title = document.createElement('div'); title.className='s-title';
  const tabTitles = {background:'Arka Plan',theme:'Tema',search:'Arama',clock:'Saat',weather:'Hava Durumu',shortcuts:'Kısayollar',productivity:'Verimlilik',effects:'Görsel Efektler',ai:'AI Asistan',widgets:"Widget'lar"};
  title.textContent = tabTitles[tab] || tab; c.appendChild(title);

  if (tab === 'background') {
    const sec1 = addSection(c, 'Tür');

    // Type buttons
    const typeBtns = document.createElement('div'); typeBtns.className='type-btns';
    ['gradient','color','image','video','youtube','gif'].forEach(t => {
      const btn = document.createElement('div'); btn.className='type-btn'+(S.bg.type===t?' active':''); btn.textContent=t;
      btn.addEventListener('click', () => { S.bg.type=t; save(); applyBackground(); renderTab('background'); });
      typeBtns.appendChild(btn);
    }); sec1.appendChild(typeBtns);

    if (S.bg.type === 'gradient') {
      const pl = document.createElement('div'); pl.className='s-sec-label'; pl.style.marginTop='4px'; pl.textContent='Hazır gradyanlar'; sec1.appendChild(pl);
      const sw = document.createElement('div'); sw.className='preset-swatches';
      BG_PRESETS.forEach(p => {
        const d = document.createElement('div'); d.className='preset-swatch'; d.style.background=p;
        d.addEventListener('click', () => { S.bg.value=p; save(); applyBackground(); renderTab('background'); });
        sw.appendChild(d);
      }); sec1.appendChild(sw);
      const inp=document.createElement('input'); inp.className='s-input'; inp.value=S.bg.value; inp.placeholder='CSS gradyanı...';
      inp.addEventListener('input', () => { S.bg.value=inp.value; save(); applyBackground(); }); sec1.appendChild(inp);
    }
    if (S.bg.type === 'color') {
      const inp=document.createElement('input'); inp.type='color'; inp.value=S.bg.value||'#07071a'; inp.style.marginTop='8px';
      inp.addEventListener('input', () => { S.bg.value=inp.value; save(); applyBackground(); }); sec1.appendChild(inp);
    }
    if (S.bg.type==='image'||S.bg.type==='gif') {
      const inp=document.createElement('input'); inp.className='s-input'; inp.value=S.bg.value; inp.placeholder='https://resim-url.com/...';
      inp.addEventListener('input', () => { S.bg.value=inp.value; save(); applyBackground(); }); sec1.appendChild(inp);
      const lbl=document.createElement('label'); lbl.style.cssText='margin-top:6px;display:block;font-size:11px;color:rgba(99,102,241,.8);cursor:pointer'; lbl.textContent='📂 Dosyadan yükle';
      const fi=document.createElement('input'); fi.type='file'; fi.accept='image/*,.gif'; fi.style.display='none';
      fi.addEventListener('change', () => { const f=fi.files[0]; if(!f)return; const r=new FileReader(); r.onload=ev=>{S.bg.value=ev.target.result;S.bg.type='image';save();applyBackground();renderTab('background');}; r.readAsDataURL(f); });
      lbl.appendChild(fi); sec1.appendChild(lbl);
    }
    if (S.bg.type==='video') {
      const inp=document.createElement('input'); inp.className='s-input'; inp.value=S.bg.value; inp.placeholder='https://video.mp4';
      inp.addEventListener('input', () => { S.bg.value=inp.value; save(); applyBackground(); }); sec1.appendChild(inp);
      const lbl=document.createElement('label'); lbl.style.cssText='margin-top:6px;display:block;font-size:11px;color:rgba(99,102,241,.8);cursor:pointer'; lbl.textContent='📂 Dosyadan yükle';
      const fi=document.createElement('input'); fi.type='file'; fi.accept='video/*'; fi.style.display='none';
      fi.addEventListener('change', () => { const f=fi.files[0]; if(!f)return; const r=new FileReader(); r.onload=ev=>{S.bg.value=ev.target.result;S.bg.type='video';save();applyBackground();renderTab('background');}; r.readAsDataURL(f); });
      lbl.appendChild(fi); sec1.appendChild(lbl);
    }
    if (S.bg.type==='youtube') {
      const inp=document.createElement('input'); inp.className='s-input'; inp.value=S.bg.value; inp.placeholder='YouTube URL...';
      inp.addEventListener('input', () => { S.bg.value=inp.value; save(); applyBackground(); }); sec1.appendChild(inp);
    }

    const sec2 = addSection(c, 'Ayarlar');
    addRow(sec2,'Bulanıklık','',mkSliderEl(S.bg.blur,0,20,'px',v=>{S.bg.blur=v;applyBackground();}));
    addRow(sec2,'Parlaklık','',mkSliderEl(S.bg.brightness,20,200,'%',v=>{S.bg.brightness=v;applyBackground();}));
    addRow(sec2,'Kontrast','',mkSliderEl(S.bg.contrast,50,200,'%',v=>{S.bg.contrast=v;applyBackground();}));
    addRow(sec2,'Doygunluk','',mkSliderEl(S.bg.saturation,0,200,'%',v=>{S.bg.saturation=v;applyBackground();}));
    addRow(sec2,'Yakınlaştırma','',mkSliderEl(S.bg.zoom,100,200,'%',v=>{S.bg.zoom=v;applyBackground();}));

    const sec3 = addSection(c, 'Bindirme');
    const ci=document.createElement('input'); ci.type='color'; ci.value=S.bg.overlayColor;
    ci.addEventListener('input',()=>{S.bg.overlayColor=ci.value;save();applyBackground();});
    addRow(sec3,'Renk','',ci);
    addRow(sec3,'Opaklık','',mkSliderEl(S.bg.overlayOpacity,0,100,'%',v=>{S.bg.overlayOpacity=v;applyBackground();}));
    return;
  }

  if (tab === 'theme') {
    const sec = addSection(c,'Görsel stil');
    addRow(sec,'Köşe yuvarlaklığı','',mkSliderEl(S.visual.borderRadius,0,32,'px',v=>{S.visual.borderRadius=v;document.documentElement.style.setProperty('--radius',v+'px');}));
    addRow(sec,'Cam bulanıklığı','',mkSliderEl(S.visual.glassBlur,0,40,'px',v=>{S.visual.glassBlur=v;document.documentElement.style.setProperty('--blur',v+'px');}));
    return;
  }

  if (tab === 'search') {
    const sec1 = addSection(c,'Arama motoru');
    const sel=document.createElement('select'); sel.className='s-select';
    ['google','bing','duckduckgo','brave','yahoo','yandex','custom'].forEach(e=>{const o=document.createElement('option');o.value=e;o.textContent=e;if(S.search.engine===e)o.selected=true;sel.appendChild(o);});
    sel.addEventListener('change',()=>{S.search.engine=sel.value;save();applySearch();renderTab('search');});
    sec1.appendChild(sel);
    if (S.search.engine==='custom'){const inp=document.createElement('input');inp.className='s-input';inp.value=S.search.customUrl;inp.placeholder='https://arama.com/?q=';inp.addEventListener('input',()=>{S.search.customUrl=inp.value;save();});sec1.appendChild(inp);}

    const sec2=addSection(c,'Seçenekler');
    const phLbl=document.createElement('div');phLbl.className='s-label';phLbl.textContent='Yer tutucu metin';sec2.appendChild(phLbl);
    const phInp=document.createElement('input');phInp.className='s-input';phInp.value=S.search.placeholder;
    phInp.addEventListener('input',()=>{S.search.placeholder=phInp.value;save();$('search-input').placeholder=phInp.value;});sec2.appendChild(phInp);
    addRow(sec2,'Sesli arama','',mkToggleEl(S.search.voice,v=>{S.search.voice=v;$('voice-btn').style.display=v?'':'none';}));
    addRow(sec2,'Arama geçmişi','',mkToggleEl(S.search.history,v=>{S.search.history=v;}));
    return;
  }

  if (tab === 'clock') {
    const sec1=addSection(c,'Format');
    const sel=document.createElement('select');sel.className='s-select';
    [{v:'24h',l:'24 saat'},{v:'12h',l:'12 saat'}].forEach(o=>{const opt=document.createElement('option');opt.value=o.v;opt.textContent=o.l;if(S.clock.format===o.v)opt.selected=true;sel.appendChild(opt);});
    sel.addEventListener('change',()=>{S.clock.format=sel.value;save();});sec1.appendChild(sel);
    const sec2=addSection(c,'Görünüm');
    addRow(sec2,'Saniyeleri göster','',mkToggleEl(S.clock.showSeconds,v=>{S.clock.showSeconds=v;applyClock();}));
    addRow(sec2,'Tarihi göster','',mkToggleEl(S.clock.showDate,v=>{S.clock.showDate=v;applyClock();}));
    const ci2=document.createElement('input');ci2.type='color';ci2.value=S.clock.color;ci2.addEventListener('input',()=>{S.clock.color=ci2.value;save();$('time-display').style.color=ci2.value;});
    addRow(sec2,'Renk','',ci2);
    addRow(sec2,'Boyut','',mkSliderEl(S.clock.size,40,130,'px',v=>{S.clock.size=v;$('time-display').style.fontSize=v+'px';}));
    return;
  }

  if (tab === 'weather') {
    const sec=addSection(c,'Genel');
    addRow(sec,'Hava durumunu göster','',mkToggleEl(S.weather.enabled,v=>{S.weather.enabled=v;$('weather-card').style.display=v?'':'none';}));
    const al=document.createElement('div');al.className='s-sec-label';al.style.marginTop='12px';al.textContent='API Anahtarı';sec.appendChild(al);
    const ai=document.createElement('input');ai.className='s-input';ai.type='password';ai.value=S.weather.apiKey;ai.placeholder='OpenWeatherMap API anahtarı...';
    ai.addEventListener('input',()=>{S.weather.apiKey=ai.value;save();});sec.appendChild(ai);
    const ll=document.createElement('div');ll.className='s-sec-label';ll.style.marginTop='10px';ll.textContent='Konum';sec.appendChild(ll);
    const li=document.createElement('input');li.className='s-input';li.value=S.weather.location;li.placeholder='auto veya şehir adı (İstanbul)';
    li.addEventListener('input',()=>{S.weather.location=li.value;save();});sec.appendChild(li);
    const ul=document.createElement('div');ul.className='s-sec-label';ul.style.marginTop='10px';ul.textContent='Sıcaklık birimi';sec.appendChild(ul);
    const us=document.createElement('select');us.className='s-select';[{v:'celsius',l:'Celsius (°C)'},{v:'fahrenheit',l:'Fahrenheit (°F)'}].forEach(o=>{const opt=document.createElement('option');opt.value=o.v;opt.textContent=o.l;if(S.weather.unit===o.v)opt.selected=true;us.appendChild(opt);});
    us.addEventListener('change',()=>{S.weather.unit=us.value;save();fetchWeather();});sec.appendChild(us);
    addRow(sec,'5 günlük tahmin','',mkToggleEl(S.weather.showForecast,v=>{S.weather.showForecast=v;fetchWeather();}));
    const rb=document.createElement('button');rb.style.cssText='margin-top:10px;padding:8px 16px;border-radius:10px;background:rgba(99,102,241,.75);color:#fff;border:none;cursor:pointer;font-size:12px';rb.textContent='🔄 Şimdi Güncelle';rb.addEventListener('click',fetchWeather);sec.appendChild(rb);
    const info=document.createElement('div');info.className='info-box';info.innerHTML='🌡 Canlı hava durumu için <a href="https://openweathermap.org/api" target="_blank" style="color:rgba(99,102,241,.9)">openweathermap.org</a> adresinden ücretsiz API anahtarı alın.';c.appendChild(info);
    return;
  }

  if (tab === 'shortcuts') {
    const sec=addSection(c,`Mevcut kısayollar (${S.shortcuts.length})`);
    S.shortcuts.forEach(sc=>{
      const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04)';
      const img=document.createElement('img');img.src=getFavicon(sc.url);img.style.cssText='width:18px;height:18px;border-radius:4px';img.onerror=()=>img.style.display='none';
      const nm=document.createElement('span');nm.style.cssText='flex:1;font-size:12px;color:rgba(255,255,255,.62)';nm.textContent=sc.name;
      const url=document.createElement('span');url.style.cssText='font-size:11px;color:rgba(255,255,255,.28);max-width:140px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis';url.textContent=sc.url;
      const del=document.createElement('span');del.style.cssText='cursor:pointer;color:rgba(239,68,68,.7);font-size:12px;padding:2px 6px;border-radius:6px;transition:background .15s';del.textContent='✕';
      del.addEventListener('mouseover',()=>del.style.background='rgba(239,68,68,.1)');del.addEventListener('mouseout',()=>del.style.background='');
      del.addEventListener('click',()=>{S.shortcuts=S.shortcuts.filter(x=>x.id!==sc.id);save();renderShortcuts();renderTab('shortcuts');});
      row.appendChild(img);row.appendChild(nm);row.appendChild(url);row.appendChild(del);sec.appendChild(row);
    });
    const ab=document.createElement('button');ab.style.cssText='padding:9px 18px;border-radius:12px;background:rgba(99,102,241,.75);color:#fff;border:none;cursor:pointer;font-size:13px;font-family:\'DM Sans\',sans-serif';ab.textContent='+ Kısayol Ekle';ab.addEventListener('click',openShortcutModal);c.appendChild(ab);
    return;
  }

  if (tab === 'productivity') {
    const sec=addSection(c,'Pomodoro süresi');
    addRow(sec,'Çalışma süresi','',mkSliderEl(S.pomo.work,5,90,'dk',v=>{S.pomo.work=v;if(!pomoState.running){pomoState.secondsLeft=v*60;updatePomoUI();}}));
    addRow(sec,'Mola süresi','',mkSliderEl(S.pomo.rest,1,30,'dk',v=>{S.pomo.rest=v;}));
    const sec2=addSection(c,`Görevler (${S.todos.length} adet)`);
    const cb=document.createElement('button');cb.style.cssText='padding:8px 16px;border-radius:10px;background:rgba(239,68,68,.2);color:rgba(239,68,68,.8);border:1px solid rgba(239,68,68,.3);cursor:pointer;font-size:12px';cb.textContent='Tüm görevleri temizle';
    cb.addEventListener('click',()=>{if(confirm('Tüm görevler silinecek. Emin misiniz?')){S.todos=[];save();renderTodos();renderTab('productivity');}});sec2.appendChild(cb);
    return;
  }

  if (tab === 'effects') {
    const sec=addSection(c,'');
    const rows=[
      ['Yıldızlar','Titreşen yıldız alanı','stars',v=>{S.effects.stars=v;initStars();}],
      ['Aurora','Kuzey ışıkları parıltısı','aurora',v=>{S.effects.aurora=v;applyAurora();}],
      ['Partiküller','Bağlantılı parçacık ağı','particles',v=>{S.effects.particles=v;initParticles();}],
      ['Kar','Yağan kar taneleri','snow',v=>{S.effects.snow=v;initSnow();}],
      ['Ateşböcekleri','Parlayan uçan noktalar','fireflies',v=>{S.effects.fireflies=v;initFireflies();}],
    ];
    rows.forEach(([lbl,sub,key,cb])=>{
      const row=document.createElement('div');row.className='s-fx-row';
      const left=document.createElement('div');
      const l=document.createElement('div');l.className='s-label';l.textContent=lbl;
      const s=document.createElement('div');s.className='s-sub';s.textContent=sub;
      left.appendChild(l);left.appendChild(s);row.appendChild(left);
      row.appendChild(mkToggleEl(S.effects[key],v=>{cb(v);}));
      sec.appendChild(row);
    });
    return;
  }

  if (tab === 'ai') {
    const sec=addSection(c,'Genel');
    addRow(sec,'AI panelini etkinleştir','',mkToggleEl(S.ai.enabled,v=>{S.ai.enabled=v;$('btn-ai').style.display=v?'':'none';}));
    const pl=document.createElement('div');pl.className='s-sec-label';pl.style.marginTop='12px';pl.textContent='Sağlayıcı';sec.appendChild(pl);
    const ps=document.createElement('select');ps.className='s-select';[{v:'anthropic',l:'Anthropic (Claude)'},{v:'openai',l:'OpenAI (GPT)'}].forEach(o=>{const opt=document.createElement('option');opt.value=o.v;opt.textContent=o.l;if(S.ai.provider===o.v)opt.selected=true;ps.appendChild(opt);});
    ps.addEventListener('change',()=>{S.ai.provider=ps.value;save();$('ai-provider-label').textContent=({anthropic:'Claude tarafından',openai:'GPT tarafından'})[ps.value]||ps.value;});sec.appendChild(ps);
    const al=document.createElement('div');al.className='s-sec-label';al.style.marginTop='10px';al.textContent='API Anahtarı';sec.appendChild(al);
    const ai=document.createElement('input');ai.className='s-input';ai.type='password';ai.value=S.ai.apiKey;ai.placeholder='API anahtarınızı girin...';ai.addEventListener('input',()=>{S.ai.apiKey=ai.value;save();});sec.appendChild(ai);
    const ml=document.createElement('div');ml.className='s-sec-label';ml.style.marginTop='10px';ml.textContent='Model';sec.appendChild(ml);
    const mi=document.createElement('input');mi.className='s-input';mi.value=S.ai.model;mi.placeholder='claude-3-5-haiku-20241022';mi.addEventListener('input',()=>{S.ai.model=mi.value;save();});sec.appendChild(mi);
    const sl=document.createElement('div');sl.className='s-sec-label';sl.style.marginTop='10px';sl.textContent='Sistem komutu';sec.appendChild(sl);
    const st=document.createElement('textarea');st.className='s-textarea';st.textContent=S.ai.systemPrompt;st.addEventListener('input',()=>{S.ai.systemPrompt=st.value;save();});sec.appendChild(st);
    const info=document.createElement('div');info.className='info-box';info.textContent='🔐 API anahtarları yalnızca tarayıcınızın yerel deposunda saklanır.';c.appendChild(info);
    return;
  }

  if (tab === 'widgets') {
    const sec=addSection(c,"Etkinleştir / Devre dışı bırak");
    const rows=[
      ['Hava Durumu','weather',v=>{S.widgets.weather=v;$('weather-card').style.display=v?'':'none';}],
      ['Yapılacaklar','todos',v=>{S.widgets.todos=v;$('todo-card').style.display=v?'':'none';}],
      ['Pomodoro','pomo',v=>{S.widgets.pomo=v;$('pomo-card').style.display=v?'':'none';}],
      ['Alıntılar','quotes',v=>{S.widgets.quotes=v;$('quotes-card').style.display=v?'':'none';}],
    ];
    rows.forEach(([lbl,key,cb])=>{
      const row=document.createElement('div');row.className='s-fx-row';
      const l=document.createElement('div');l.className='s-label';l.textContent=lbl;
      row.appendChild(l);row.appendChild(mkToggleEl(S.widgets[key],v=>{cb(v);}));sec.appendChild(row);
    });
    return;
  }
}

// ─── Initial widget visibility ───────────────────────────────────────────────
$('weather-card').style.display = S.widgets.weather ? '' : 'none';
$('todo-card').style.display    = S.widgets.todos   ? '' : 'none';
$('pomo-card').style.display    = S.widgets.pomo    ? '' : 'none';
$('quotes-card').style.display  = S.widgets.quotes  ? '' : 'none';
$('btn-ai').style.display       = S.ai.enabled      ? '' : 'none';
$('ai-provider-label').textContent = ({anthropic:'Claude tarafından', openai:'GPT tarafından'})[S.ai.provider] || S.ai.provider;
