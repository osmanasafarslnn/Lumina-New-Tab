/* ═══════════════════════════════════════════════
   LUMINA NEW TAB — app.js
   ═══════════════════════════════════════════════ */

'use strict';

// ─── Default settings ────────────────────────────────────────────────────────
const DEFAULTS = {
  bg: {
    type: 'gradient',
    value: 'linear-gradient(135deg,#07071a 0%,#110a2e 30%,#0b1a3f 60%,#050512 100%)',
    blur: 0, brightness: 100, contrast: 100, saturation: 100,
    overlayColor: '#000000', overlayOpacity: 0, zoom: 100
  },
  clock: { format: '24h', showSeconds: true, showDate: true, size: 88, color: '#f1f5f9', font: 'Syne' },
  search: { engine: 'google', placeholder: 'Ara veya adres gir...', voice: true, history: true, glow: true, customUrl: '' },
  weather: { enabled: true, apiKey: '', location: 'auto', unit: 'celsius', showForecast: false },
  effects: { stars: true, aurora: true, particles: false, snow: false, fireflies: false },
  ai: { enabled: true, provider: 'anthropic', apiKey: '', model: 'claude-3-5-haiku-20241022', systemPrompt: 'Sen bir tarayıcı yeni sekme panosundaki yardımcı bir AI asistanısın. Kısa ve öz ol.' },
  pomo: { work: 25, rest: 5 },
  visual: { borderRadius: 16, glassBlur: 14 },
  shortcuts: [
    { id: '1', name: 'GitHub',   url: 'https://github.com' },
    { id: '2', name: 'Gmail',    url: 'https://mail.google.com' },
    { id: '3', name: 'YouTube',  url: 'https://youtube.com' },
    { id: '4', name: 'Twitter',  url: 'https://twitter.com' },
    { id: '5', name: 'Reddit',   url: 'https://reddit.com' },
    { id: '6', name: 'Notion',   url: 'https://notion.so' },
  ],
  todos: [],
  widgets: { weather: true, todos: true, pomo: true, quotes: true }
};

// ─── State ────────────────────────────────────────────────────────────────────
let S = deepMerge(DEFAULTS, loadState());

function deepMerge(defaults, saved) {
  const result = { ...defaults };
  for (const key in saved) {
    if (saved[key] && typeof saved[key] === 'object' && !Array.isArray(saved[key])) {
      result[key] = deepMerge(defaults[key] || {}, saved[key]);
    } else {
      result[key] = saved[key];
    }
  }
  return result;
}

function loadState() {
  try {
    const raw = localStorage.getItem('lumina_v2');
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

function save() {
  try { localStorage.setItem('lumina_v2', JSON.stringify(S)); } catch(e) {}
}

// ─── Clock ────────────────────────────────────────────────────────────────────
const DAYS_TR   = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const MONTHS_TR = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];

function pad(n) { return String(n).padStart(2, '0'); }

function updateClock() {
  const t = new Date();
  let h = t.getHours(), m = t.getMinutes(), s = t.getSeconds();
  if (S.clock.format === '12h') h = h % 12 || 12;
  document.getElementById('t-hours').textContent = pad(h);
  document.getElementById('t-mins').textContent  = pad(m);
  document.getElementById('t-secs').textContent  = pad(s);
  if (S.clock.showDate) {
    document.getElementById('date-display').textContent =
      `${DAYS_TR[t.getDay()]} · ${t.getDate()} ${MONTHS_TR[t.getMonth()]} ${t.getFullYear()}`;
  }
}

function applyClock() {
  const td = document.getElementById('time-display');
  td.style.fontSize  = S.clock.size + 'px';
  td.style.color     = S.clock.color;
  td.style.fontFamily = `'${S.clock.font}', sans-serif`;
  document.getElementById('date-display').style.display = S.clock.showDate ? '' : 'none';
  document.getElementById('t-colon2').style.display = S.clock.showSeconds ? '' : 'none';
  document.getElementById('t-secs').style.display   = S.clock.showSeconds ? '' : 'none';
}

updateClock();
applyClock();
setInterval(updateClock, 1000);

// ─── Background ───────────────────────────────────────────────────────────────
function applyBackground() {
  const bg  = document.getElementById('bg-layer');
  const ov  = document.getElementById('bg-overlay');
  const b   = S.bg;

  bg.style.filter    = `brightness(${b.brightness/100}) contrast(${b.contrast/100}) saturate(${b.saturation/100}) blur(${b.blur}px)`;
  bg.style.transform = `scale(${b.zoom/100})`;

  if (b.type === 'gradient') {
    bg.style.background = b.value;
    bg.style.backgroundSize = '';
  } else if (b.type === 'color') {
    bg.style.background = b.value;
  } else if (b.type === 'image' || b.type === 'gif') {
    bg.style.background = `url('${b.value}') center/cover no-repeat`;
  } else if (b.type === 'video') {
    let vid = document.getElementById('bg-video');
    if (!vid) {
      vid = document.createElement('video');
      vid.id = 'bg-video'; vid.autoplay = true; vid.muted = true;
      vid.loop = true; vid.playsInline = true;
      vid.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
      bg.innerHTML = ''; bg.appendChild(vid);
    }
    vid.src = b.value;
    vid.play();
  } else if (b.type === 'youtube') {
    const id = extractYTId(b.value);
    if (id) {
      bg.innerHTML = `<iframe style="position:absolute;width:300%;height:300%;top:-100%;left:-100%;pointer-events:none;"
        src="https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&showinfo=0&rel=0"
        frameborder="0" allow="autoplay"></iframe>`;
    }
  }

  ov.style.background = b.overlayColor;
  ov.style.opacity    = b.overlayOpacity / 100;
}

function extractYTId(url) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?#]+)/);
  return m ? m[1] : null;
}

applyBackground();

// ─── Visual styles ────────────────────────────────────────────────────────────
function applyVisual() {
  document.documentElement.style.setProperty('--radius', S.visual.borderRadius + 'px');
  document.documentElement.style.setProperty('--blur',   S.visual.glassBlur + 'px');
}
applyVisual();

// ─── Effects ──────────────────────────────────────────────────────────────────
function initStars() {
  const layer = document.getElementById('effects-layer');
  document.querySelectorAll('.star').forEach(e => e.remove());
  if (!S.effects.stars) return;
  for (let i = 0; i < 120; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;width:${(Math.random()*2.5+0.5).toFixed(1)}px;height:${(Math.random()*2.5+0.5).toFixed(1)}px;opacity:${(Math.random()*.7+.1).toFixed(2)};--dur:${(Math.random()*3+2).toFixed(1)}s;--delay:${(Math.random()*4).toFixed(1)}s`;
    layer.appendChild(s);
  }
}

function applyAurora() {
  document.getElementById('aurora-layer').style.display = S.effects.aurora ? '' : 'none';
}

function initSnow() {
  document.querySelectorAll('.snowflake').forEach(e => e.remove());
  if (!S.effects.snow) return;
  const layer = document.getElementById('effects-layer');
  for (let i = 0; i < 60; i++) {
    const f = document.createElement('div');
    f.className = 'snowflake';
    const size = (Math.random() * 4 + 2).toFixed(1);
    f.style.cssText = `left:${Math.random()*100}%;top:-10px;width:${size}px;height:${size}px;--dur:${(Math.random()*5+5).toFixed(1)}s;--delay:${(Math.random()*6).toFixed(1)}s;--drift:${((Math.random()-.5)*50).toFixed(0)}px`;
    layer.appendChild(f);
  }
}

function initFireflies() {
  document.querySelectorAll('.firefly').forEach(e => e.remove());
  if (!S.effects.fireflies) return;
  const layer = document.getElementById('effects-layer');
  for (let i = 0; i < 25; i++) {
    const f = document.createElement('div');
    f.className = 'firefly';
    f.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;--dur:${(Math.random()*4+4).toFixed(1)}s;--delay:${(Math.random()*5).toFixed(1)}s`;
    layer.appendChild(f);
  }
}

function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!S.effects.particles) { canvas.style.display = 'none'; return; }
  canvas.style.display = '';
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const pts = Array.from({length: 80}, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - .5) * .4,
    vy: (Math.random() - .5) * .4,
    r:  Math.random() * 2 + .5,
    a:  Math.random() * .6 + .2
  }));
  let animId;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pts.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = canvas.width;  if (p.x > canvas.width)  p.x = 0;
      if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(99,102,241,${p.a})`; ctx.fill();
    });
    for (let i = 0; i < pts.length; i++) {
      for (let j = i+1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x-pts[j].x, pts[i].y-pts[j].y);
        if (d < 120) {
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(99,102,241,${.12*(1-d/120)})`; ctx.lineWidth = .5; ctx.stroke();
        }
      }
    }
    animId = requestAnimationFrame(draw);
  }
  if (canvas._animId) cancelAnimationFrame(canvas._animId);
  draw();
  canvas._animId = animId;
}

function applyEffects() { initStars(); applyAurora(); initSnow(); initFireflies(); initParticles(); }
applyEffects();

// ─── Search ───────────────────────────────────────────────────────────────────
const ENGINES = {
  google: 'https://www.google.com/search?q=',
  bing:   'https://www.bing.com/search?q=',
  duckduckgo: 'https://duckduckgo.com/?q=',
  brave:  'https://search.brave.com/search?q=',
  yahoo:  'https://search.yahoo.com/search?p=',
  yandex: 'https://yandex.com/search/?text=',
};
const ENGINE_ICONS = { google:'G', bing:'B', duckduckgo:'🦆', brave:'🦁', yahoo:'Y', yandex:'Я', custom:'⚡' };

function applySearch() {
  const input = document.getElementById('search-input');
  input.placeholder = S.search.placeholder;
  document.getElementById('search-engine-icon').textContent = ENGINE_ICONS[S.search.engine] || 'G';
  document.getElementById('voice-btn').style.display = S.search.voice ? '' : 'none';
}

let searchHistory = [];
try { searchHistory = JSON.parse(localStorage.getItem('lumina_history') || '[]'); } catch(e) {}

function handleSearch(e) {
  if (e.key !== 'Enter') return;
  const q = document.getElementById('search-input').value.trim();
  if (!q) return;
  if (S.search.history) {
    searchHistory = [q, ...searchHistory.filter(h => h !== q)].slice(0, 12);
    localStorage.setItem('lumina_history', JSON.stringify(searchHistory));
  }
  const base = S.search.engine === 'custom' ? S.search.customUrl : (ENGINES[S.search.engine] || ENGINES.google);
  window.location.href = base + encodeURIComponent(q);
}

function showHistory() {
  if (!S.search.history || searchHistory.length === 0) return;
  renderHistory('');
  document.getElementById('search-history-dropdown').classList.add('show');
}
function hideHistory() { document.getElementById('search-history-dropdown').classList.remove('show'); }
function filterHistory(val) {
  if (!val) { renderHistory(''); return; }
  renderHistory(val);
}
function renderHistory(filter) {
  const list = document.getElementById('history-list');
  const items = filter ? searchHistory.filter(h => h.toLowerCase().includes(filter.toLowerCase())) : searchHistory;
  list.innerHTML = items.slice(0, 6).map(h =>
    `<div class="history-item" onmousedown="document.getElementById('search-input').value='${h.replace(/'/g,"\\'")}';hideHistory()">🔍 ${h}</div>`
  ).join('');
}

function voiceSearch() {
  if (!window.webkitSpeechRecognition && !window.SpeechRecognition) { alert('Bu tarayıcı sesli aramayı desteklemiyor.'); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const r = new SR();
  r.lang = 'tr-TR';
  r.onresult = e => {
    const q = e.results[0][0].transcript;
    const base = S.search.engine === 'custom' ? S.search.customUrl : (ENGINES[S.search.engine] || ENGINES.google);
    window.location.href = base + encodeURIComponent(q);
  };
  r.start();
}

applySearch();
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); document.getElementById('search-input').focus(); }
});

// ─── Shortcuts ────────────────────────────────────────────────────────────────
function strToColor(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = s.charCodeAt(i) + ((h << 5) - h);
  return `hsl(${Math.abs(h) % 360},50%,40%)`;
}
function getFavicon(url) {
  try { return `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`; } catch { return ''; }
}

function renderShortcuts() {
  const wrap = document.getElementById('shortcuts-wrap');
  wrap.innerHTML = '';
  S.shortcuts.forEach(sc => {
    const a = document.createElement('a');
    a.className = 'shortcut';
    a.href = sc.url;

    const icon = document.createElement('div');
    icon.className = 'shortcut-icon';

    const img = document.createElement('img');
    img.src = getFavicon(sc.url);
    img.alt = sc.name;
    img.onerror = () => {
      icon.innerHTML = '';
      icon.style.background = strToColor(sc.name);
      const span = document.createElement('span');
      span.className = 'fallback-letter';
      span.textContent = sc.name[0].toUpperCase();
      icon.appendChild(span);
    };
    icon.appendChild(img);

    const removeBtn = document.createElement('div');
    removeBtn.className = 'shortcut-remove-btn';
    removeBtn.textContent = '✕';
    removeBtn.onclick = e => { e.preventDefault(); e.stopPropagation(); removeShortcut(sc.id); };

    const label = document.createElement('span');
    label.className = 'shortcut-label';
    label.textContent = sc.name;

    a.appendChild(icon);
    a.appendChild(removeBtn);
    a.appendChild(label);
    wrap.appendChild(a);
  });

  // Add button
  const addBtn = document.createElement('div');
  addBtn.className = 'add-shortcut';
  addBtn.innerHTML = `<div class="add-shortcut-icon">+</div><span class="add-shortcut-label">Ekle</span>`;
  addBtn.onclick = openShortcutModal;
  wrap.appendChild(addBtn);
}

function removeShortcut(id) {
  S.shortcuts = S.shortcuts.filter(s => s.id !== id);
  save(); renderShortcuts();
}

function openShortcutModal() {
  document.getElementById('shortcut-modal').style.display = '';
  document.getElementById('sc-name').value = '';
  document.getElementById('sc-url').value = '';
  document.getElementById('sc-name').focus();
}
function closeShortcutModal() { document.getElementById('shortcut-modal').style.display = 'none'; }
function saveShortcut() {
  const name = document.getElementById('sc-name').value.trim();
  let   url  = document.getElementById('sc-url').value.trim();
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  S.shortcuts.push({ id: Date.now().toString(), name, url });
  save(); renderShortcuts(); closeShortcutModal();
}

renderShortcuts();

// ─── Edit mode ────────────────────────────────────────────────────────────────
let editMode = false;
function toggleEdit() {
  editMode = !editMode;
  document.body.classList.toggle('edit-mode', editMode);
  document.getElementById('btn-edit').classList.toggle('active', editMode);
}

// ─── Weather ──────────────────────────────────────────────────────────────────
const WEATHER_ICONS = { '01d':'☀️','01n':'🌙','02d':'⛅','02n':'☁️','03d':'☁️','03n':'☁️','04d':'☁️','04n':'☁️','09d':'🌧️','09n':'🌧️','10d':'🌦️','10n':'🌧️','11d':'⛈️','11n':'⛈️','13d':'❄️','13n':'❄️','50d':'🌫️','50n':'🌫️' };
const DAYS_SHORT = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];

function fmtTemp(c) { return S.weather.unit === 'fahrenheit' ? Math.round(c*9/5+32)+'°F' : Math.round(c)+'°C'; }
function fmtTime(unix) { return new Date(unix*1000).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}); }

async function fetchWeather() {
  const card = document.getElementById('weather-card');
  if (!S.weather.enabled) { card.style.display = 'none'; return; }
  card.style.display = '';

  if (!S.weather.apiKey) {
    document.getElementById('w-api-hint').style.display = 'flex';
    return;
  }
  document.getElementById('w-api-hint').style.display = 'none';

  try {
    let lat, lon;
    if (S.weather.location === 'auto') {
      const pos = await new Promise((res,rej) => navigator.geolocation.getCurrentPosition(res, rej, {timeout:6000}));
      lat = pos.coords.latitude; lon = pos.coords.longitude;
    } else {
      const gr = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(S.weather.location)}&limit=1&appid=${S.weather.apiKey}`);
      const gd = await gr.json();
      if (!gd[0]) return;
      lat = gd[0].lat; lon = gd[0].lon;
    }

    const [cur, fc] = await Promise.all([
      fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${S.weather.apiKey}&units=metric`).then(r=>r.json()),
      fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${S.weather.apiKey}&units=metric`).then(r=>r.json()),
    ]);

    document.getElementById('w-temp').textContent    = fmtTemp(cur.main.temp);
    document.getElementById('w-desc').textContent    = cur.weather[0].description;
    document.getElementById('w-city').textContent    = cur.name + ', ' + cur.sys.country;
    document.getElementById('w-icon').textContent    = WEATHER_ICONS[cur.weather[0].icon] || '🌡️';
    document.getElementById('w-feels').textContent   = fmtTemp(cur.main.feels_like);
    document.getElementById('w-hum').textContent     = cur.main.humidity + '%';
    document.getElementById('w-wind').textContent    = cur.wind.speed.toFixed(1) + ' m/s';
    document.getElementById('w-sunrise').textContent = fmtTime(cur.sys.sunrise);
    document.getElementById('w-sunset').textContent  = fmtTime(cur.sys.sunset);

    if (S.weather.showForecast) {
      const days = fc.list.filter((_,i) => i%8===0).slice(0,5);
      document.getElementById('w-forecast').innerHTML = days.map(d => `
        <div class="w-fc-day-col">
          <div class="w-fc-day-name">${DAYS_SHORT[new Date(d.dt*1000).getDay()]}</div>
          <div class="w-fc-icon">${WEATHER_ICONS[d.weather[0].icon]||'🌡️'}</div>
          <div class="w-fc-hi">${Math.round(d.main.temp_max)}°</div>
          <div class="w-fc-lo">${Math.round(d.main.temp_min)}°</div>
        </div>`).join('');
    }
  } catch(e) {
    console.warn('Hava durumu alınamadı:', e.message);
  }
}

fetchWeather();

// ─── Todos ────────────────────────────────────────────────────────────────────
const PRIO_COLORS = { low:'#10b981', medium:'#f59e0b', high:'#ef4444' };

function renderTodos() {
  const list   = document.getElementById('todo-list');
  const active = S.todos.filter(t => !t.done);
  const done   = S.todos.filter(t =>  t.done);

  document.getElementById('todo-count').textContent = active.length;

  if (S.todos.length === 0) {
    list.innerHTML = `<div class="todo-empty"><div style="font-size:22px">✓</div>Tüm görevler tamam!</div>`;
    return;
  }

  const makeItem = t => `
    <div class="todo-item">
      <div class="todo-priority-dot" style="background:${PRIO_COLORS[t.priority||'medium']}"></div>
      <div class="todo-check ${t.done?'done':''}" onclick="toggleTodo('${t.id}')">${t.done?'✓':''}</div>
      <span class="todo-text ${t.done?'done':''}">${escHtml(t.text)}</span>
      <span class="todo-del" onclick="deleteTodo('${t.id}')">✕</span>
    </div>`;

  let html = active.map(makeItem).join('');
  if (done.length) html += `<div class="todo-sep">Tamamlanan (${done.length})</div>` + done.slice(0,3).map(makeItem).join('');
  list.innerHTML = html;
}

function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function todoKey(e) { if (e.key === 'Enter') addTodo(); }
function addTodo() {
  const inp  = document.getElementById('todo-input');
  const text = inp.value.trim();
  if (!text) return;
  S.todos.unshift({ id: Date.now().toString(), text, done: false, priority: 'medium' });
  inp.value = ''; save(); renderTodos();
}
function toggleTodo(id) {
  const t = S.todos.find(t => t.id === id);
  if (t) { t.done = !t.done; save(); renderTodos(); }
}
function deleteTodo(id) { S.todos = S.todos.filter(t => t.id !== id); save(); renderTodos(); }

renderTodos();

// ─── Pomodoro ─────────────────────────────────────────────────────────────────
let pomoState = { phase:'work', secondsLeft: S.pomo.work*60, running: false, sessions: 0 };
let pomoInterval = null;
const POMO_CIRC  = 2 * Math.PI * 42; // r=42

function updatePomoUI() {
  const p = pomoState;
  const m = Math.floor(p.secondsLeft / 60);
  const s = p.secondsLeft % 60;
  document.getElementById('pomo-time').textContent    = pad(m) + ':' + pad(s);
  document.getElementById('pomo-phase').textContent   = p.phase === 'work' ? 'Odaklanma' : 'Mola';
  document.getElementById('pomo-icon').textContent    = p.phase === 'work' ? '🧠' : '☕';
  document.getElementById('pomo-sessions').textContent= p.sessions + ' seans tamamlandı';
  const btn = document.getElementById('pomo-play-btn');
  btn.textContent = p.running ? '⏸' : '▶';
  btn.className   = 'pomo-btn pomo-play-btn' + (p.phase === 'rest' ? ' is-break' : '');

  const total    = p.phase === 'work' ? S.pomo.work * 60 : S.pomo.rest * 60;
  const progress = 1 - (p.secondsLeft / total);
  const arc      = document.getElementById('pomo-arc');
  arc.style.strokeDashoffset = POMO_CIRC * progress;
  arc.style.stroke           = p.phase === 'work' ? '#6366f1' : '#10b981';
}

function togglePomo() {
  pomoState.running = !pomoState.running;
  if (pomoState.running) {
    pomoInterval = setInterval(() => {
      pomoState.secondsLeft--;
      if (pomoState.secondsLeft <= 0) {
        clearInterval(pomoInterval); pomoState.running = false;
        if (pomoState.phase === 'work') {
          pomoState.sessions++; pomoState.phase = 'rest'; pomoState.secondsLeft = S.pomo.rest * 60;
        } else {
          pomoState.phase = 'work'; pomoState.secondsLeft = S.pomo.work * 60;
        }
      }
      updatePomoUI();
    }, 1000);
  } else { clearInterval(pomoInterval); }
  updatePomoUI();
}
function resetPomo() {
  clearInterval(pomoInterval);
  pomoState = { phase:'work', secondsLeft: S.pomo.work*60, running: false, sessions: 0 };
  updatePomoUI();
}

updatePomoUI();

// ─── Quotes ───────────────────────────────────────────────────────────────────
const QUOTES = [
  { text:"Geleceği tahmin etmenin en iyi yolu onu yaratmaktır.", author:"Peter Drucker", cat:"motivasyon" },
  { text:"Ne kadar yavaş gittiğin önemli değil, durmadığın sürece.", author:"Konfüçyüs", cat:"kararlılık" },
  { text:"Her zorluğun içinde bir fırsat yatar.", author:"Albert Einstein", cat:"motivasyon" },
  { text:"Harika iş yapmanın tek yolu yaptığını sevmektir.", author:"Steve Jobs", cat:"iş" },
  { text:"Sadelik, nihai sofistikasyondur.", author:"Leonardo da Vinci", cat:"tasarım" },
  { text:"Önce çalıştır, sonra doğru yap, sonra hızlı yap.", author:"Kent Beck", cat:"yazılım" },
  { text:"Önce problemi çöz, sonra kodu yaz.", author:"John Johnson", cat:"yazılım" },
  { text:"Hayat, başka planlar yaparken olan şeydir.", author:"John Lennon", cat:"hayat" },
  { text:"Gelecek, hayallerinin güzelliğine inananlarındır.", author:"Eleanor Roosevelt", cat:"motivasyon" },
  { text:"Yaratıcılık, eğlenen zekanın adıdır.", author:"Albert Einstein", cat:"yaratıcılık" },
  { text:"Mükemmelden iyisi yapılmış olandır.", author:"Sheryl Sandberg", cat:"iş" },
  { text:"Başlamanın sırrı, konuşmayı bırakıp yapmaya başlamaktır.", author:"Walt Disney", cat:"motivasyon" },
  { text:"Başarı genellikle onu aramakla çok meşgul olanların başına gelir.", author:"Henry David Thoreau", cat:"motivasyon" },
  { text:"Bir gün değil, bugün!", author:"Anonim", cat:"motivasyon" },
  { text:"Kod, makinelerin değil insanların anlayacağı şekilde yazılmalıdır.", author:"Martin Fowler", cat:"yazılım" },
  { text:"İlerleme mükemmellik değil, her gün küçük bir adımdır.", author:"Anonim", cat:"gelişim" },
  { text:"Daha az ama daha iyisi.", author:"Dieter Rams", cat:"tasarım" },
  { text:"Cesur ol, meraklı ol ve asla öğrenmeyi bırakma.", author:"Anonim", cat:"hayat" },
  { text:"Bugün zor olan, yarın alışkanlık olur.", author:"Anonim", cat:"gelişim" },
  { text:"Süreç kadar sonuç da önemlidir.", author:"Anonim", cat:"hayat" },
];

let quoteIdx = Math.floor(Date.now() / 86400000) % QUOTES.length;

function renderQuote() {
  const q = QUOTES[quoteIdx % QUOTES.length];
  const el = document.getElementById('quote-text');
  el.classList.add('fading');
  setTimeout(() => {
    el.textContent = '"' + q.text + '"';
    document.getElementById('quote-author').textContent = '— ' + q.author;
    document.getElementById('quote-category').textContent = q.cat;
    el.classList.remove('fading');
  }, 300);
}
function nextQuote() { quoteIdx++; renderQuote(); }
renderQuote();

// ─── AI Panel ─────────────────────────────────────────────────────────────────
let aiHistory = [];

function toggleAI() {
  const panel = document.getElementById('ai-panel');
  const btn   = document.getElementById('btn-ai');
  const open  = !panel.classList.contains('open');
  panel.classList.toggle('open', open);
  btn.classList.toggle('active', open);
  document.getElementById('app').style.paddingRight = open ? '370px' : '';
}

function aiKey(e) { if (e.key === 'Enter') sendAI(); }

async function sendAI(preset) {
  const inputEl = document.getElementById('ai-input');
  const text    = (preset || inputEl.value).trim();
  if (!text) return;
  inputEl.value = '';

  // hide quick prompts after first use
  document.getElementById('ai-quick-prompts').style.display = 'none';

  appendAIMsg('user', text);
  aiHistory.push({ role:'user', content: text });

  const typing = appendTyping();

  try {
    if (!S.ai.apiKey) throw new Error('NO_KEY');

    let endpoint, headers = { 'Content-Type':'application/json' }, body;

    if (S.ai.provider === 'anthropic') {
      endpoint = 'https://api.anthropic.com/v1/messages';
      headers['x-api-key']  = S.ai.apiKey;
      headers['anthropic-version'] = '2023-06-01';
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
      body = { model: S.ai.model || 'claude-3-5-haiku-20241022', max_tokens: 1024, system: S.ai.systemPrompt, messages: aiHistory };
    } else {
      endpoint = 'https://api.openai.com/v1/chat/completions';
      headers['Authorization'] = 'Bearer ' + S.ai.apiKey;
      body = { model: S.ai.model || 'gpt-4o-mini', messages: [{role:'system',content:S.ai.systemPrompt}, ...aiHistory] };
    }

    const res  = await fetch(endpoint, { method:'POST', headers, body: JSON.stringify(body) });
    const data = await res.json();
    const reply = S.ai.provider === 'anthropic' ? data.content?.[0]?.text : data.choices?.[0]?.message?.content;
    if (!reply) throw new Error(data.error?.message || 'Yanıt alınamadı');
    aiHistory.push({ role:'assistant', content: reply });
    typing.remove();
    appendAIMsg('assistant', reply);
  } catch(err) {
    typing.remove();
    const msg = err.message === 'NO_KEY'
      ? 'API anahtarı eklenmemiş. Lütfen Ayarlar → AI Asistan bölümüne gidin.'
      : 'Hata: ' + err.message;
    appendAIMsg('assistant', msg);
  }
}

function appendAIMsg(role, text) {
  const msgs = document.getElementById('ai-messages');
  const row  = document.createElement('div');
  row.className = 'ai-msg ' + role;
  row.innerHTML = `
    <div class="ai-avatar ${role}">${role==='user'?'👤':'✦'}</div>
    <div class="ai-bubble ${role}">${text.replace(/\n/g,'<br>').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/&lt;br&gt;/g,'<br>')}</div>`;
  msgs.appendChild(row);
  msgs.scrollTop = msgs.scrollHeight;
}

function appendTyping() {
  const msgs = document.getElementById('ai-messages');
  const row  = document.createElement('div');
  row.className = 'ai-msg';
  row.innerHTML = `
    <div class="ai-avatar bot">✦</div>
    <div class="ai-typing show">
      <div class="ai-typing-dot"></div>
      <div class="ai-typing-dot"></div>
      <div class="ai-typing-dot"></div>
    </div>`;
  msgs.appendChild(row);
  msgs.scrollTop = msgs.scrollHeight;
  return row;
}

// ─── Settings panel ───────────────────────────────────────────────────────────
let activeTab = 'background';

function openSettings()  { document.getElementById('settings-panel').classList.add('open'); renderTab(activeTab); document.getElementById('btn-settings').classList.add('active'); }
function closeSettings() { document.getElementById('settings-panel').classList.remove('open'); document.getElementById('btn-settings').classList.remove('active'); }

function showTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.stab').forEach(el => el.classList.remove('active'));
  document.getElementById('stab-'+tab).classList.add('active');
  renderTab(tab);
}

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

function toggle(key, nested, callback) {
  const parts = nested ? nested.split('.') : null;
  const cur   = parts ? S[key][parts[0]] : S[key];
  if (parts) S[key][parts[0]] = !cur; else S[key] = !cur;
  save(); if (callback) callback();
  return parts ? S[key][parts[0]] : S[key];
}

function mkToggle(val, onchange) {
  return `<div class="s-toggle ${val?'on':'off'}" onclick="(function(el){
    const on=el.classList.contains('on');
    el.classList.toggle('on',!on);el.classList.toggle('off',on);
    ${onchange};save();
  })(this)"></div>`;
}

function mkSlider(id, val, min, max, unit, onchange) {
  return `<div class="s-ctrl">
    <input type="range" min="${min}" max="${max}" value="${val}" style="width:110px"
      oninput="document.getElementById('sv_${id}').textContent=this.value+'${unit}';${onchange};save()"/>
    <span class="s-val" id="sv_${id}">${val}${unit}</span>
  </div>`;
}

function renderTab(tab) {
  const c = document.getElementById('settings-content');

  if (tab === 'background') { c.innerHTML = `
    <div class="s-title">Arka Plan</div>
    <div class="s-sec">
      <div class="s-sec-label">Tür</div>
      <div class="type-btns">
        ${['gradient','color','image','video','youtube','gif'].map(t=>`<div class="type-btn ${S.bg.type===t?'active':''}" onclick="S.bg.type='${t}';save();showTab('background')">${t}</div>`).join('')}
      </div>
      ${S.bg.type==='gradient'?`
        <div class="s-sec-label" style="margin-top:4px">Hazır gradyanlar</div>
        <div class="preset-swatches">${BG_PRESETS.map((p,i)=>`<div class="preset-swatch" style="background:${p}" onclick="S.bg.value='${p}';save();applyBackground()"></div>`).join('')}</div>
        <input class="s-input" value="${S.bg.value}" placeholder="CSS gradyanı..." oninput="S.bg.value=this.value;save();applyBackground()"/>
      `:''}
      ${S.bg.type==='color'?`<div style="margin-top:8px"><input type="color" value="${S.bg.value||'#07071a'}" oninput="S.bg.value=this.value;save();applyBackground()"/></div>`:''}
      ${(S.bg.type==='image'||S.bg.type==='gif')?`<input class="s-input" value="${S.bg.value}" placeholder="https://resim-url.com/..." oninput="S.bg.value=this.value;save();applyBackground()"/><label style="margin-top:6px;display:block;font-size:11px;color:rgba(99,102,241,.8);cursor:pointer">📂 Dosyadan yükle<input type="file" accept="image/*,.gif" style="display:none" onchange="readBgFile(this,'image')"/></label>`:''}
      ${S.bg.type==='video'?`<input class="s-input" value="${S.bg.value}" placeholder="https://video-url.mp4" oninput="S.bg.value=this.value;save();applyBackground()"/><label style="margin-top:6px;display:block;font-size:11px;color:rgba(99,102,241,.8);cursor:pointer">📂 Dosyadan yükle<input type="file" accept="video/*" style="display:none" onchange="readBgFile(this,'video')"/></label>`:''}
      ${S.bg.type==='youtube'?`<input class="s-input" value="${S.bg.value}" placeholder="YouTube URL..." oninput="S.bg.value=this.value;save();applyBackground()"/>`:''}
    </div>
    <div class="s-sec">
      <div class="s-sec-label">Ayarlar</div>
      <div class="s-row"><div><div class="s-label">Bulanıklık</div></div>${mkSlider('bgBlur',S.bg.blur,0,20,'px',"S.bg.blur=Number(this.value);applyBackground()")}</div>
      <div class="s-row"><div><div class="s-label">Parlaklık</div></div>${mkSlider('bgBri',S.bg.brightness,20,200,'%',"S.bg.brightness=Number(this.value);applyBackground()")}</div>
      <div class="s-row"><div><div class="s-label">Kontrast</div></div>${mkSlider('bgCon',S.bg.contrast,50,200,'%',"S.bg.contrast=Number(this.value);applyBackground()")}</div>
      <div class="s-row"><div><div class="s-label">Doygunluk</div></div>${mkSlider('bgSat',S.bg.saturation,0,200,'%',"S.bg.saturation=Number(this.value);applyBackground()")}</div>
      <div class="s-row"><div><div class="s-label">Yakınlaştırma</div></div>${mkSlider('bgZoom',S.bg.zoom,100,200,'%',"S.bg.zoom=Number(this.value);applyBackground()")}</div>
    </div>
    <div class="s-sec">
      <div class="s-sec-label">Bindirme</div>
      <div class="s-row"><div class="s-label">Renk</div><input type="color" value="${S.bg.overlayColor}" oninput="S.bg.overlayColor=this.value;save();applyBackground()"/></div>
      <div class="s-row"><div><div class="s-label">Opaklık</div></div>${mkSlider('bgOv',S.bg.overlayOpacity,0,100,'%',"S.bg.overlayOpacity=Number(this.value);applyBackground()")}</div>
    </div>`; return; }

  if (tab === 'theme') { c.innerHTML = `
    <div class="s-title">Tema</div>
    <div class="s-sec">
      <div class="s-sec-label">Görsel stil</div>
      <div class="s-row"><div class="s-label">Köşe yuvarlaklığı</div>${mkSlider('vRadius',S.visual.borderRadius,0,32,'px',"S.visual.borderRadius=Number(this.value);document.documentElement.style.setProperty('--radius',this.value+'px')")}</div>
      <div class="s-row"><div class="s-label">Cam bulanıklığı</div>${mkSlider('vBlur',S.visual.glassBlur,0,40,'px',"S.visual.glassBlur=Number(this.value);document.documentElement.style.setProperty('--blur',this.value+'px')")}</div>
    </div>`; return; }

  if (tab === 'search') { c.innerHTML = `
    <div class="s-title">Arama</div>
    <div class="s-sec">
      <div class="s-sec-label">Arama motoru</div>
      <select class="s-select" onchange="S.search.engine=this.value;save();applySearch()">
        ${['google','bing','duckduckgo','brave','yahoo','yandex','custom'].map(e=>`<option value="${e}" ${S.search.engine===e?'selected':''}>${e}</option>`).join('')}
      </select>
      ${S.search.engine==='custom'?`<input class="s-input" value="${S.search.customUrl}" placeholder="https://arama.com/?q=" oninput="S.search.customUrl=this.value;save()"/>`:''}
    </div>
    <div class="s-sec">
      <div class="s-sec-label">Seçenekler</div>
      <div class="s-row"><div class="s-label">Yer tutucu metin</div></div>
      <input class="s-input" value="${S.search.placeholder}" oninput="S.search.placeholder=this.value;save();document.getElementById('search-input').placeholder=this.value"/>
      <div class="s-row" style="margin-top:12px"><div><div class="s-label">Sesli arama</div></div>${mkToggle(S.search.voice,"S.search.voice=!S.search.voice;document.getElementById('voice-btn').style.display=S.search.voice?'':'none'")}</div>
      <div class="s-row"><div><div class="s-label">Arama geçmişi</div></div>${mkToggle(S.search.history,'S.search.history=!S.search.history')}</div>
      <div class="s-row"><div><div class="s-label">Parlama efekti</div></div>${mkToggle(S.search.glow,'S.search.glow=!S.search.glow')}</div>
    </div>`; return; }

  if (tab === 'clock') { c.innerHTML = `
    <div class="s-title">Saat</div>
    <div class="s-sec">
      <div class="s-sec-label">Format</div>
      <select class="s-select" onchange="S.clock.format=this.value;save();applyClock()">
        <option value="24h" ${S.clock.format==='24h'?'selected':''}>24 saat</option>
        <option value="12h" ${S.clock.format==='12h'?'selected':''}>12 saat</option>
      </select>
    </div>
    <div class="s-sec">
      <div class="s-sec-label">Görünüm</div>
      <div class="s-row"><div><div class="s-label">Saniyeleri göster</div></div>${mkToggle(S.clock.showSeconds,"S.clock.showSeconds=!S.clock.showSeconds;applyClock()")}</div>
      <div class="s-row"><div><div class="s-label">Tarihi göster</div></div>${mkToggle(S.clock.showDate,"S.clock.showDate=!S.clock.showDate;applyClock()")}</div>
      <div class="s-row"><div><div class="s-label">Renk</div></div><input type="color" value="${S.clock.color}" oninput="S.clock.color=this.value;save();document.getElementById('time-display').style.color=this.value"/></div>
      <div class="s-row"><div><div class="s-label">Boyut</div></div>${mkSlider('clockSize',S.clock.size,40,130,'px',"S.clock.size=Number(this.value);document.getElementById('time-display').style.fontSize=this.value+'px'")}</div>
    </div>`; return; }

  if (tab === 'weather') { c.innerHTML = `
    <div class="s-title">Hava Durumu</div>
    <div class="s-sec">
      <div class="s-row"><div><div class="s-label">Hava durumunu göster</div></div>${mkToggle(S.weather.enabled,"S.weather.enabled=!S.weather.enabled;document.getElementById('weather-card').style.display=S.weather.enabled?'':'none'")}</div>
      <div class="s-sec-label" style="margin-top:12px">API Anahtarı</div>
      <input class="s-input" type="password" value="${S.weather.apiKey}" placeholder="OpenWeatherMap API anahtarı..." oninput="S.weather.apiKey=this.value;save()"/>
      <div class="s-sec-label" style="margin-top:10px">Konum</div>
      <input class="s-input" value="${S.weather.location}" placeholder="auto veya şehir adı (İstanbul)" oninput="S.weather.location=this.value;save()"/>
      <div class="s-sec-label" style="margin-top:10px">Sıcaklık birimi</div>
      <select class="s-select" onchange="S.weather.unit=this.value;save();fetchWeather()">
        <option value="celsius" ${S.weather.unit==='celsius'?'selected':''}>Celsius (°C)</option>
        <option value="fahrenheit" ${S.weather.unit==='fahrenheit'?'selected':''}>Fahrenheit (°F)</option>
      </select>
      <div class="s-row" style="margin-top:12px"><div><div class="s-label">5 günlük tahmin</div></div>${mkToggle(S.weather.showForecast,"S.weather.showForecast=!S.weather.showForecast;fetchWeather()")}</div>
      <button style="margin-top:10px;padding:8px 16px;border-radius:10px;background:rgba(99,102,241,.75);color:#fff;border:none;cursor:pointer;font-size:12px" onclick="fetchWeather()">🔄 Şimdi Güncelle</button>
    </div>
    <div class="info-box">🌡 Canlı hava durumu verisi için <a href="https://openweathermap.org/api" target="_blank" style="color:rgba(99,102,241,.9)">openweathermap.org</a> adresinden ücretsiz API anahtarı alabilirsiniz.</div>`; return; }

  if (tab === 'shortcuts') { c.innerHTML = `
    <div class="s-title">Kısayollar</div>
    <div class="s-sec">
      <div class="s-sec-label">Mevcut kısayollar (${S.shortcuts.length})</div>
      ${S.shortcuts.map(sc=>`
        <div style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04)">
          <img src="${getFavicon(sc.url)}" style="width:18px;height:18px;border-radius:4px" onerror="this.style.display='none'"/>
          <span style="flex:1;font-size:12px;color:rgba(255,255,255,.62)">${escHtml(sc.name)}</span>
          <span style="font-size:11px;color:rgba(255,255,255,.28);max-width:140px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${sc.url}</span>
          <span style="cursor:pointer;color:rgba(239,68,68,.7);font-size:12px;padding:2px 6px;border-radius:6px;transition:background .15s" onmouseover="this.style.background='rgba(239,68,68,.1)'" onmouseout="this.style.background=''" onclick="removeShortcut('${sc.id}');showTab('shortcuts')">✕</span>
        </div>`).join('')}
    </div>
    <button onclick="openShortcutModal()" style="padding:9px 18px;border-radius:12px;background:rgba(99,102,241,.75);color:#fff;border:none;cursor:pointer;font-size:13px;font-family:'DM Sans',sans-serif">+ Kısayol Ekle</button>`; return; }

  if (tab === 'productivity') { c.innerHTML = `
    <div class="s-title">Verimlilik</div>
    <div class="s-sec">
      <div class="s-sec-label">Pomodoro süresi</div>
      <div class="s-row"><div><div class="s-label">Çalışma süresi</div></div>${mkSlider('pomoWork',S.pomo.work,5,90,'dk',"S.pomo.work=Number(this.value);if(!pomoState.running){pomoState.secondsLeft=S.pomo.work*60;updatePomoUI()}")}</div>
      <div class="s-row"><div><div class="s-label">Mola süresi</div></div>${mkSlider('pomoRest',S.pomo.rest,1,30,'dk',"S.pomo.rest=Number(this.value)")}</div>
    </div>
    <div class="s-sec">
      <div class="s-sec-label">Görevler (${S.todos.length} adet)</div>
      <button onclick="if(confirm('Tüm görevler silinecek. Emin misiniz?')){S.todos=[];save();renderTodos()}" style="padding:8px 16px;border-radius:10px;background:rgba(239,68,68,.2);color:rgba(239,68,68,.8);border:1px solid rgba(239,68,68,.3);cursor:pointer;font-size:12px">Tüm görevleri temizle</button>
    </div>`; return; }

  if (tab === 'effects') { c.innerHTML = `
    <div class="s-title">Görsel Efektler</div>
    <div class="s-sec">
      <div class="s-fx-row"><div><div class="s-label">Yıldızlar</div><div class="s-sub">Titreşen yıldız alanı</div></div>${mkToggle(S.effects.stars,"S.effects.stars=!S.effects.stars;initStars()")}</div>
      <div class="s-fx-row"><div><div class="s-label">Aurora</div><div class="s-sub">Kuzey ışıkları parıltısı</div></div>${mkToggle(S.effects.aurora,"S.effects.aurora=!S.effects.aurora;applyAurora()")}</div>
      <div class="s-fx-row"><div><div class="s-label">Partiküller</div><div class="s-sub">Bağlantılı parçacık ağı</div></div>${mkToggle(S.effects.particles,"S.effects.particles=!S.effects.particles;initParticles()")}</div>
      <div class="s-fx-row"><div><div class="s-label">Kar</div><div class="s-sub">Yağan kar taneleri</div></div>${mkToggle(S.effects.snow,"S.effects.snow=!S.effects.snow;initSnow()")}</div>
      <div class="s-fx-row"><div><div class="s-label">Ateşböcekleri</div><div class="s-sub">Parlayan uçan noktalar</div></div>${mkToggle(S.effects.fireflies,"S.effects.fireflies=!S.effects.fireflies;initFireflies()")}</div>
    </div>`; return; }

  if (tab === 'ai') { c.innerHTML = `
    <div class="s-title">AI Asistan</div>
    <div class="s-sec">
      <div class="s-row"><div><div class="s-label">AI panelini etkinleştir</div></div>${mkToggle(S.ai.enabled,"S.ai.enabled=!S.ai.enabled;document.getElementById('btn-ai').style.display=S.ai.enabled?'':'none'")}</div>
      <div class="s-sec-label" style="margin-top:12px">Sağlayıcı</div>
      <select class="s-select" onchange="S.ai.provider=this.value;save();document.getElementById('ai-provider-label').textContent=({'anthropic':'Claude tarafından','openai':'GPT tarafından'})[this.value]||this.value+' tarafından'">
        <option value="anthropic" ${S.ai.provider==='anthropic'?'selected':''}>Anthropic (Claude)</option>
        <option value="openai"    ${S.ai.provider==='openai'?'selected':''}>OpenAI (GPT)</option>
      </select>
      <div class="s-sec-label" style="margin-top:10px">API Anahtarı</div>
      <input class="s-input" type="password" value="${S.ai.apiKey}" placeholder="${S.ai.provider==='anthropic'?'Anthropic API anahtarı...':'OpenAI API anahtarı (sk-...)'}" oninput="S.ai.apiKey=this.value;save()"/>
      <div class="s-sec-label" style="margin-top:10px">Model</div>
      <input class="s-input" value="${S.ai.model}" placeholder="claude-3-5-haiku-20241022" oninput="S.ai.model=this.value;save()"/>
      <div class="s-sec-label" style="margin-top:10px">Sistem komutu</div>
      <textarea class="s-textarea" oninput="S.ai.systemPrompt=this.value;save()">${S.ai.systemPrompt}</textarea>
    </div>
    <div class="info-box">🔐 API anahtarları yalnızca tarayıcınızın yerel deposunda saklanır. Dışarıya gönderilmez.</div>`; return; }

  if (tab === 'widgets') { c.innerHTML = `
    <div class="s-title">Widget'lar</div>
    <div class="s-sec">
      <div class="s-sec-label">Etkinleştir / Devre dışı bırak</div>
      <div class="s-fx-row"><div class="s-label">Hava Durumu</div>${mkToggle(S.widgets.weather,"S.widgets.weather=!S.widgets.weather;document.getElementById('weather-card').style.display=S.widgets.weather?'':'none'")}</div>
      <div class="s-fx-row"><div class="s-label">Yapılacaklar</div>${mkToggle(S.widgets.todos,"S.widgets.todos=!S.widgets.todos;document.getElementById('todo-card').style.display=S.widgets.todos?'':'none'")}</div>
      <div class="s-fx-row"><div class="s-label">Pomodoro</div>${mkToggle(S.widgets.pomo,"S.widgets.pomo=!S.widgets.pomo;document.getElementById('pomo-card').style.display=S.widgets.pomo?'':'none'")}</div>
      <div class="s-fx-row"><div class="s-label">Alıntılar</div>${mkToggle(S.widgets.quotes,"S.widgets.quotes=!S.widgets.quotes;document.getElementById('quotes-card').style.display=S.widgets.quotes?'':'none'")}</div>
    </div>`; return; }
}

function readBgFile(input, type) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => { S.bg.value = e.target.result; S.bg.type = type; save(); applyBackground(); showTab('background'); };
  reader.readAsDataURL(file);
}

// ─── Import / Export ──────────────────────────────────────────────────────────
function exportSettings() {
  const blob = new Blob([JSON.stringify(S, null, 2)], {type:'application/json'});
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `lumina-ayarlar-${Date.now()}.json`; a.click();
  URL.revokeObjectURL(url);
}

function importSettings(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const imported = JSON.parse(ev.target.result);
      S = deepMerge(DEFAULTS, imported);
      save(); location.reload();
    } catch { alert('Geçersiz ayar dosyası.'); }
  };
  reader.readAsText(file);
}

// ─── Widget visibility from saved state ──────────────────────────────────────
document.getElementById('weather-card').style.display = S.widgets.weather ? '' : 'none';
document.getElementById('todo-card').style.display    = S.widgets.todos   ? '' : 'none';
document.getElementById('pomo-card').style.display    = S.widgets.pomo    ? '' : 'none';
document.getElementById('quotes-card').style.display  = S.widgets.quotes  ? '' : 'none';
document.getElementById('btn-ai').style.display       = S.ai.enabled      ? '' : 'none';
document.getElementById('ai-provider-label').textContent =
  ({anthropic:'Claude tarafından', openai:'GPT tarafından'})[S.ai.provider] || S.ai.provider;
