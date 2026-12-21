/* Clay and Kelsy Sessions, private draft (Wren, 2026-12-17; v2 after the outside audit). One sound engine for the page:
   the record clips play through an <audio> element, each approved comparison plays two decoded buffers locked in time,
   and both feed the same analysers, so the record covers and the player bar follow whatever is playing.
   The same file runs room.html (the full gear list); every part checks its elements exist first. */
(() => {
const S = window.SOUNDS || {}, GEAR = window.GEAR_IS_SAMPLE === false ? window.GEAR || [] : [];
const $ = id => document.getElementById(id);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let reduce = motion.matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('cks-' + k)) ?? d; } catch { return d; } },
                set(k, v) { try { localStorage.setItem('cks-' + k, JSON.stringify(v)); } catch {} } };
const PLAY = 'M3 1.5v13l11-6.5z', PAUSE = 'M3 2h4v12H3zM9 2h4v12H9z';
const icon = d => '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '" fill="currentColor"/></svg>';

/* ---------- the offers and the gear, shared by both pages ---------- */
const OFFERS = [
  { id: 'part', name: 'A part', base: 150, price: 'from $150', per: 'a part, 5 to 7 days', unit: 'part',
    what: 'A piano part, a sax line, a harmony or another instrument.',
    inc: 'Each part as its own WAV, your song with the part in it, and two rounds of changes.' },
  { id: 'comp', side: 'vocal', name: 'Vocal comping', base: 75, price: 'from $75', per: 'a vocal track, 3 to 5 days', unit: 'vocal track',
    what: 'Kelsy listens through every take and puts the best lines together.',
    inc: 'You get the comp and a list of which take each line came from.' },
  { id: 'tune', side: 'vocal', name: 'Deep tuning in Melodyne', base: 75, price: 'from $75', per: 'a vocal track, 3 to 5 days', unit: 'vocal track',
    what: 'Tell Kelsy which slides and bends you want to keep.',
    inc: 'You get the tuned vocal and the original.' },
  { id: 'synth', name: 'Synths and sound design', base: 150, price: 'from $150', per: 'a part, 5 to 7 days', unit: 'part',
    what: 'A layered synth part from Clay, played on our hardware or our own instruments.',
    inc: 'Each layer on its own track, with two rounds of changes.' },
  { id: 'ai', name: 'Parts for an AI demo', base: 400, price: 'from $400', per: 'a song', unit: 'song',
    what: 'Tell us which parts of your demo to record.',
    inc: 'We’ll confirm the parts and players in our reply.' },
];
const NAMES = { eq: 'EQ', microphones: 'Microphones', keys: 'Keys and pianos', drums: 'Drums and percussion', amps: 'Amplifiers', monitoring: 'Monitors', instruments: 'Guitars and basses' };
const cats = GEAR.map(c => ({ ...c, title: NAMES[c.id] || c.title }));
const key = (c, it) => c.id + '|' + it.name;
const allKeys = new Set(); cats.forEach(c => c.groups.forEach(g => g.items.forEach(it => allKeys.add(key(c, it)))));
const nameOf = k => k.slice(k.indexOf('|') + 1);
const low = s => s === s.toUpperCase() ? s : s.toLowerCase();      // keeps EQ as EQ in running text

/* the session sheet: offer counts and gear, checked against today's lists so nothing stale survives */
const sheet = { offers: {}, gear: new Set() };
const SAMPLE = window.GEAR_IS_SAMPLE !== false;
const headings = { song: 'Send us your song', vocal: 'Send us your vocal', room: 'Book time in the room' };
const savedWay = () => {
  const w = store.get('way','song');
  return Object.hasOwn(headings, w) ? w : 'song';
};
let mode = savedWay();
const way = () => mode;
const forWay = o => mode === 'song' || (mode === 'vocal' && o.side === 'vocal');
function restore() {
  const counts = store.get('offers2', {});
  sheet.offers = {};
  for (const {id} of OFFERS) {
    const n = counts?.[id];
    if (Number.isInteger(n) && n > 0) sheet.offers[id] = Math.min(9, n);
  }
  const keys = store.get('gear', []);
  sheet.gear = new Set(!SAMPLE && Array.isArray(keys) ? keys.filter(k => allKeys.has(k)) : []);
}
restore();
function save() {
  store.set('offers2', sheet.offers);
  if (!SAMPLE) store.set('gear', [...sheet.gear]);
  renderCount();
  if ($('form')) discardDraft();
}
function renderCount() {
  const n = OFFERS.filter(forWay).reduce((a,o) => a + (sheet.offers[o.id] || 0), 0) + (mode === 'vocal' ? 0 : sheet.gear.size);
  const link = $('sendTop'), c = $('countTop');
  c.hidden = !n; c.textContent = n;
  link.querySelector('.long').textContent = headings[mode];
  link.querySelector('.short').textContent = mode === 'room' ? 'Book' : 'Send';
  link.setAttribute('aria-label', headings[mode] + (n ? ' ' + n + ' on your request' : ''));
}

/* ---------- header: night bar over the photo after 40 px, paper after the photo; a menu on narrow screens ---------- */
const top = $('top'), hero = $('home');
if (hero) {
  const onScroll = () => { top.classList.toggle('scrolled', scrollY > 40); top.classList.toggle('solid', scrollY > hero.offsetHeight - 64); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}
$('menuBtn').addEventListener('click', () => { const open = top.classList.toggle('open'); $('menuBtn').setAttribute('aria-expanded', open); });
$('nav').addEventListener('click', e => { if (e.target.closest('a')) { top.classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { top.classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); $('menuBtn').focus(); } });

/* ---------- gear rows (both pages) ---------- */
function unitHTML(c, it, extra) {
  const k = key(c, it), on = sheet.gear.has(k);
  return '<div class="unit' + (on ? ' on' : '') + '"><span class="led" aria-hidden="true"></span><span class="nm">' + esc(it.name) +
    (it.note ? '<span class="nt">' + esc(it.note) + '</span>' : '') + (extra || '') + '</span><span class="qty">' + (/^\d+$/.test(it.qty) ? '×' + esc(it.qty) : esc(it.qty || '')) + '</span>' +
    '<button class="want" type="button" data-gear="' + esc(k) + '" aria-pressed="' + on + '" aria-label="I want the ' + esc(it.name) + '">' + (on ? 'On my session' : 'I want this') + '</button></div>';
}
function wireWant(box, after) {
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-gear]'); if (!b) return;
    const k = b.dataset.gear; sheet.gear.has(k) ? sheet.gear.delete(k) : sheet.gear.add(k); save();
    const on = sheet.gear.has(k); b.setAttribute('aria-pressed', on); b.textContent = on ? 'On my session' : 'I want this'; b.closest('.unit').classList.toggle('on', on);
    after && after();
  });
}
if ($('sampleBar')) {
  $('sampleBar').hidden = !SAMPLE;
  if (SAMPLE) $('sampleBar').textContent = "The gear list is still being checked.";
}

/* the room page: the whole list, searchable */
if ($('rack')) {
  document.querySelectorAll('.roomlede,.gearbar,#rack').forEach(n => n.hidden = SAMPLE);
}
if ($('rack') && !SAMPLE) {
  let kind = 'all', q = '';
  $('chips').innerHTML = [['all', 'Everything']].concat(cats.map(c => [c.id, c.title])).map(([id, t]) =>
    '<button class="chip" type="button" data-kind="' + id + '" aria-pressed="' + (id === 'all') + '">' + esc(t) + '</button>').join('');
  $('chips').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (!b) return; kind = b.dataset.kind;
    $('chips').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b)); renderRack(); });
  $('find').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); renderRack(); });
  function renderRack() {
    const html = cats.filter(c => kind === 'all' || c.id === kind).map(c => {
      const groups = c.groups.map(g => {
        const items = g.items.filter(it => !q || (it.name + ' ' + it.note + ' ' + g.group + ' ' + c.title).toLowerCase().includes(q));
        return items.length ? '<p class="grp">' + esc(g.group) + '</p>' + items.map(it => unitHTML(c, it)).join('') : '';
      }).join('');
      return groups ? '<div class="cat"><div class="side"><h2>' + esc(c.title) + '</h2><div class="shot" data-todo="Photo of the ' + esc(low(c.title)) + ': Clay"></div></div><div>' + groups + '</div></div>' : '';
    }).join('');
    $('rack').innerHTML = html || '<p class="none">Nothing here matches "' + esc(q) + '". Ask us anyway: if it isn\'t in the room, we can usually find it.</p>';
  }
  wireWant($('rack')); renderRack();
}

/* the main page: a few signature pieces (a clip through each comes with Clay's photos), and the rack drawn on the first screen */
if ($('sig')) {
  const WANT = ['ZR36', '1073', 'Pultec', '1176', 'LA2A', 'U48', 'EMT 140', 'Hammond'];
  const picks = [];
  for (const w of WANT) { let hit = null;
    for (const c of cats) { for (const g of c.groups) { const it = g.items.find(x => x.name.toLowerCase().includes(w.toLowerCase())); if (it) { hit = [c, it]; break; } } if (hit) break; }
    if (hit) picks.push(hit); }
  $('sig').innerHTML = picks.map(([c, it]) => unitHTML(c, it)).join('');
  wireWant($('sig'));
  if (SAMPLE) ['sig', 'sigH', 'roomLink', 'gearField'].forEach(id => { if ($(id)) $(id).hidden = true; });
  $('roomLink').textContent = 'See every piece in the room (' + allKeys.size + ')';
}

/* draft marks: what still waits on Margot, North, Clay or Kelsy, shown only on request (the footer switch, or ?marks) */
if ($('marksBtn')) {
  const marks = on => { document.body.classList.toggle('marks', on); $('marksBtn').setAttribute('aria-pressed', on);
    $('marksBtn').textContent = on ? "Hide what's still to decide" : "Show what's still to decide"; };
  $('marksBtn').addEventListener('click', () => marks(!document.body.classList.contains('marks')));
  if (/[?&]marks\b/.test(location.search)) marks(true);
}

renderCount();
if (!$('home')) return;                            /* everything below is the main page only */

/* ---------- the sound engine ---------- */
let ctx = null, master, anL, anR, anM, elSrc = null;
let savedCue = null;
const el = new Audio(); el.preload = 'none';
let clip = null, last = null, dockHidden = false, hideTimer = 0;
function ensure() {
  if (ctx) return ctx;
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}   /* iPhone: play even with the ring switch on silent */
  const AC = window.AudioContext || window.webkitAudioContext;
  ctx = new AC();
  master = ctx.createGain(); master.connect(ctx.destination);
  const split = ctx.createChannelSplitter(2);
  anL = ctx.createAnalyser(); anR = ctx.createAnalyser(); anM = ctx.createAnalyser();
  anL.fftSize = anR.fftSize = 1024; anM.fftSize = 256; anM.smoothingTimeConstant = .8;
  master.connect(split); split.connect(anL, 0); split.connect(anR, 1); master.connect(anM);
  return ctx;
}
function playing() { return (clip && !el.paused) ? 'clip' : (example?.nodes ? 'example' : null); }
function title(which) { return which === 'example' ? example.title + ', ' + example.labels[example.selected] : (clip ? S[clip].title : ''); }
function startRecord(slug) {
  el.play().catch(error => {
    if (clip !== slug || error.name === 'AbortError') return;
    dockHidden = true;
    document.querySelectorAll('.audioError').forEach(p => { p.textContent = 'Couldn’t play ' + S[slug].title + '. Try again.'; });
    sync();
  });
}
function playClip(slug) {
  document.querySelectorAll('.audioError').forEach(p => { p.textContent = ''; });
  if (location.protocol !== 'file:' && (window.AudioContext || window.webkitAudioContext)) {
    ensure(); ctx.resume();
    if (!elSrc) { elSrc = ctx.createMediaElementSource(el); elSrc.connect(master); }
  }
  stopExample(); ++seekVersion; last = 'clip'; dockHidden = false;
  if (clip === slug) { el.paused ? startRecord(slug) : el.pause(); sync(); return; }
  clip = slug; el.src = seekURLs.get(slug) || S[slug].src; el.currentTime = 0; startRecord(slug); sync();
}
el.addEventListener('ended', () => { dockHidden = true; sync(); }); el.addEventListener('pause', sync); el.addEventListener('play', sync);

/* Only cleared sources are eligible. No network request until Play.
   See ../fixes/REVIEW.md for the handoff and export instructions. */
const examples = [
  {slot:'vocalExamples',title:'Kelsy’s tuning',labels:['Untuned','Tuned'],approved:false,files:[],note:''},
  {slot:'vocalExamples',title:'Kelsy’s comp',labels:['Take 1','Take 2','Comp'],approved:false,files:[],note:''},
  {slot:'partExamples',title:'Clay’s part',labels:['Without','With','Solo'],approved:false,files:[],note:''}
];
let example = null, token = 0;
for (const x of examples) {
  if (!x.approved || !x.note || x.files.length !== x.labels.length ||
      !x.files.every(f => /^assets\/[\w-]+\.(wav|mp3|m4a)$/i.test(f) && !/placeholder/i.test(f))) continue;
  const box = document.createElement('div');
  box.className = 'listen';
  box.innerHTML = '<h3>' + esc(x.title) + '</h3><div class="abrow"><button class="play" type="button" aria-label="Play ' + esc(x.title) + '">' + icon(PLAY) +
    '</button><div class="flip" role="group" aria-label="' + esc(x.title) + '">' + x.labels.map((label,i) =>
    '<button type="button" aria-pressed="' + (i===0) + '">' + esc(label) + '</button>').join('') +
    '</div></div><p>' + esc(x.note) + '</p><p role="status"></p>';
  $(x.slot).append(box);
  x.btn = box.querySelector('.play'); x.status = box.querySelector('[role=status]');
  x.selected = 0; x.offset = 0;
  x.btn.addEventListener('click', () => toggleExample(x));
  const switches = box.querySelectorAll('.flip button');
  switches.forEach((b,i) => b.addEventListener('click', () => {
    x.selected = i;
    switches.forEach((s,n) => s.setAttribute('aria-pressed',i === n));
    if (x.nodes) x.nodes.forEach(({gain},n) => gain.gain.setTargetAtTime(i === n ? 1 : 0, ctx.currentTime, .006));
    if (example === x) sync();
  }));
}
function stopExample(reset=false) {
  token++;
  if (!example) return;
  const x = example;
  if (x.nodes) {
    x.offset = Math.max(0,ctx.currentTime - x.start);
    x.nodes.forEach(({src,gain}) => { src.onended = null; src.stop(); src.disconnect(); gain.disconnect(); });
    x.nodes = null;
  }
  if (reset) x.offset = 0;
  x.loading = false; x.status.textContent = '';
  x.btn.innerHTML = icon(PLAY); x.btn.setAttribute('aria-label','Play ' + x.title);
}
async function toggleExample(x) {
  if (example === x && (x.nodes || x.loading)) { stopExample(); sync(); return; }
  ++seekVersion; stopExample(); el.pause(); example = x; last = 'example';
  const current = token;
  x.loading = true; x.status.textContent = 'Loading…';
  x.btn.innerHTML = icon(PAUSE); x.btn.setAttribute('aria-label','Cancel ' + x.title);
  sync();
  try {
    ensure(); await ctx.resume();
    if (!x.buffers) x.buffers = await Promise.all(x.files.map(async path => {
      const response = await fetch(path);
      if (!response.ok) throw Error();
      return ctx.decodeAudioData(await response.arrayBuffer());
    }));
    if (current !== token) return;
    const length = Math.min(...x.buffers.map(b => b.duration));
    if (x.offset >= length - .05) x.offset = 0;
    const when = ctx.currentTime + .025;
    x.nodes = x.buffers.map((buffer,i) => {
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = buffer; gain.gain.value = i === x.selected ? 1 : 0;
      src.connect(gain); gain.connect(master); src.start(when,x.offset,length - x.offset);
      return {src,gain};
    });
    x.start = when - x.offset;
    x.nodes[0].src.onended = () => { stopExample(true); sync(); };
    x.loading = false; x.status.textContent = '';
    x.btn.setAttribute('aria-label','Pause ' + x.title);
    dockHidden = false;
  } catch {
    if (current !== token) return;
    stopExample(true); x.status.textContent = 'Couldn’t load the audio. Try again.';
  }
  sync();
}
/* ---------- what the page shows about the sound ---------- */
/* Use the space of the site name when the inline pause button is offscreen.
   The music never covers the page, even with a keyboard open. */
let dockAvailable = false;
function placePlayer() {
  const d = $('dock');
  let inline = null;
  if (dockAvailable) {
    const active = last === 'example' ? [example.btn] : [
      clip === 'three-little-birds' && $('heroPlay'),
      !$('cuePlayer').hidden && $('cuePlay'),
      document.querySelector('.rec[data-slug="' + clip + '"] .pp')
    ];
    inline = active.find(node => {
      if (!node) return false;
      const r = node.getBoundingClientRect();
      return r.height > 0 && r.top >= 60 && r.bottom <= innerHeight;
    });
  }
  const show = dockAvailable && !inline;
  if (show === !d.hidden) return;
  const focused = d.contains(document.activeElement);
  d.hidden = !show;
  d.classList.toggle('show',show);
  top.classList.toggle('has-audio',show);
  if (focused && !show) (inline?.closest('button') || top.querySelector('.mark')).focus({preventScroll:true});
}
addEventListener('scroll',placePlayer,{passive:true});
addEventListener('resize',placePlayer);
function sync() {
  const p = playing(), has = last === 'example' ? example.offset > 0 || example.nodes : !!clip;
  clearTimeout(hideTimer);
  dockAvailable = !dockHidden && (!!p || has);
  updateCuePlayer();
  placePlayer();
  if (dockAvailable && !p) hideTimer = setTimeout(() => {
    if (!$('dock').contains(document.activeElement)) { dockAvailable = false; placePlayer(); }
  }, 8000);
  $('dockTitle').textContent = p ? title(p) : (has ? 'Paused: ' + title(last) : 'Nothing playing');
  $('dockIcon').setAttribute('d', p ? PAUSE : PLAY); $('dockBtn').setAttribute('aria-label', (p ? 'Pause ' : 'Play ') + title(last));
  const birds = clip === 'three-little-birds' && !el.paused;
  $('heroPlay').classList.toggle('listening', birds);
  if (clip !== 'three-little-birds' || !el.currentTime) $('heroPlay').style.setProperty('--played','0');
  drawRecs();
  $('home').classList.toggle('listening', birds);
  $('heroIcon').setAttribute('d', birds ? PAUSE : PLAY);
  $('heroPlay').querySelector('.sr-action').textContent = birds ? 'Pause' : 'Play';
  document.querySelectorAll('.rec').forEach(b => { const on = clip === b.dataset.slug && !el.paused;
    b.classList.toggle('listening', on);
    b.querySelector('.pp').innerHTML = icon(on ? PAUSE : PLAY);
    b.querySelector('.sr-action').textContent = on ? 'Pause' : 'Play'; });
  loop();
}
$('dockBtn').addEventListener('click', () => { if (last === 'example') toggleExample(example); else if (clip) playClip(clip); });
$('dockX').addEventListener('click', () => { ++seekVersion; stopExample(true); if (!el.paused) el.pause(); if (clip) el.currentTime = 0; dockHidden = true; sync(); });
$('heroPlay').addEventListener('click', () => playClip('three-little-birds'));
/* ---------- canvases ---------- */
function fit(id) {
  const c = $(id); if (!c) return null;
  const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return { c, x: c.getContext('2d'), w, h, d };
}
const lvl = { L: -30, R: -30, m: 0 };
const td = new Float32Array(1024), fd = new Uint8Array(128);
function rms(an) { an.getFloatTimeDomainData(td); let s = 0; for (let i = 0; td.length > i; i++) s += td[i] * td[i]; return Math.sqrt(s / td.length); }
function levels(dt) {
  const p = playing();
  const tgtL = p && anL ? 20 * Math.log10(rms(anL) + 1e-6) + 14 : -30, tgtR = p && anR ? 20 * Math.log10(rms(anR) + 1e-6) + 14 : -30;
  const k = 1 - Math.exp(-dt / .3);                /* VU ballistics: about 300 ms */
  lvl.L += (tgtL - lvl.L) * k; lvl.R += (tgtR - lvl.R) * k;
  lvl.m = p && anM ? (anM.getByteFrequencyData(fd), fd.reduce((a, b) => a + b, 0) / fd.length / 255) : lvl.m * .9;
}
function drawRecs() {
  document.querySelectorAll('.rec').forEach(b => { const on = clip === b.dataset.slug, bar = b.querySelector('.bar i');
    if (bar) bar.style.transform = 'scaleX(' + (on ? Math.min(1, el.currentTime / 30) : 0) + ')'; });
}
function drawDock() {
  if ($('dock').hidden) return;
  const f = fit('dockCanvas'); if (!f) return; const { x, w, h } = f;
  x.clearRect(0, 0, w, h); if (reduce || !anM || !playing() || (!elSrc && playing() === 'clip')) return;
  anM.getByteFrequencyData(fd); const n = 24, bw = w / n;
  for (let i = 0; n > i; i++) { const v = fd[Math.floor(i * 2.6)] / 255, bh = Math.max(2, v * h); x.fillStyle = i % 2 ? '#cc5f97' : '#efe8dc'; x.fillRect(i * bw, h - bh, bw - 2, bh); }
}
/* the loop runs only while something plays (or the level is still falling); idle, nothing is drawn */
let raf = 0, lastT = performance.now(), odd = false;
const visible = { hear: false, records: false };
function frame(now) {
  raf = 0; const dt = Math.min(.1, (now - lastT) / 1000);
  const p = playing();
  odd = !odd;
  if (p || !odd || dockHidden) {
    lastT = now; levels(dt);

    if (visible.records) drawRecs();
    if (visible.home && clip === 'three-little-birds') {
      $('heroPlay').style.setProperty('--played', Math.min(1,el.currentTime/(el.duration||30)));
      if (!reduce && !el.paused) {
        const wave = S[clip].wave;
        const value = elSrc ? lvl.m * 3 : wave[Math.min(wave.length-1,Math.floor(el.currentTime/30*wave.length))];
        $('home').style.setProperty('--level', Math.min(1,value).toFixed(2));
      }
    }
    drawDock();
  }
  if (p || lvl.L > -29.5 || lvl.R > -29.5) loop();
}
function loop() { if (!raf) raf = requestAnimationFrame(frame); }
function paintOnce() { lastT = performance.now(); levels(0); drawRecs(); }
const io = new IntersectionObserver(es => { for (const e of es) visible[e.target.dataset.v] = e.isIntersecting; loop(); }, { rootMargin: '120px' });
[['home','home'],['records', 'records']].forEach(([id, k]) => { $(id).dataset.v = k; io.observe($(id)); });
new ResizeObserver(() => paintOnce()).observe(document.body);

/* ---------- who's in the room (names, lines and clips come from Clay, Kelsy and North) ---------- */
/* what Clay and Kelsy have sent so far: set a path once its file is in assets/ (nothing is requested until then, so a missing file never errors) */
const MEDIA = { heroWide: '', heroTall: '', room: [], clips: { Clay: '', Kelsy: '' } };
/* photo spots (MEDIA): a first-screen photo Clay sends replaces ours (the wide one on computers, the tall one on phones) */
{ const src = matchMedia('(max-width: 860px)').matches ? (MEDIA.heroTall || MEDIA.heroWide) : (MEDIA.heroWide || MEDIA.heroTall);
  if (src) { const pic = document.querySelector('#heroShot picture'); pic.querySelectorAll('source').forEach(x => x.remove());
    const im = pic.querySelector('img'); im.removeAttribute('srcset'); im.src = src; im.alt = 'Clay and Kelsy working in their studio'; } }
if ($('room') && (MEDIA.room.length || !SAMPLE)) { $('room').hidden = false; }
if (MEDIA.room.length && $('roomPhotos')) {
  $('roomPhotos').innerHTML = MEDIA.room.map(u => '<figure><img src="' + esc(u) + '" alt="Inside the studio" loading="lazy"></figure>').join(''); $('roomPhotos').hidden = false; }

/* ---------- prices, each a count on the session sheet ---------- */
function renderOffers() {
  const row = o => { const n = sheet.offers[o.id] || 0;
    const ctl = n ? '<div class="step" role="group" aria-label="' + esc(o.name) + ' on my session"><button type="button" data-less="' + o.id + '" aria-label="One fewer: ' + esc(o.name) + '">−</button><span aria-live="polite">' + n + ' ' + esc(o.unit) + (n > 1 ? 's' : '') + '</span><button type="button" data-more="' + o.id + '" aria-label="One more: ' + esc(o.name) + '">+</button></div>'
      : '<button class="add" type="button" data-more="' + o.id + '" aria-label="Add to my session, ' + esc(o.name) + '"><span class="al">Add to my session</span><span class="as">Add</span></button>';
    return '<div class="row' + (n ? ' on' : '') + '"><h3>' + esc(o.name) + '</h3><div class="what"><p>' + esc(o.what) + '</p><p class="inc">' + esc(o.inc) + '</p></div><p class="price">' + esc(o.price) + '<span>' + esc(o.per) + '</span></p>' + ctl + '</div>'; };
  $('offers').innerHTML = OFFERS.filter(o => o.side !== 'vocal').map(row).join('');
  if ($('vocalOffers')) $('editRows').innerHTML = OFFERS.filter(o => o.side === 'vocal').map(row).join('');
}
function onOffer(e) {
  const m = e.target.closest('[data-more]'), l = e.target.closest('[data-less]'); if (!m && !l) return;
  const id = (m || l).dataset.more || (m || l).dataset.less, n = sheet.offers[id] || 0;
  const next = m ? Math.min(9, n + 1) : n - 1; if (next > 0) sheet.offers[id] = next; else delete sheet.offers[id];
  if (m && (mode === 'room' || (mode === 'vocal' && !OFFERS.find(o => o.id === id).side) ||
      (mode === 'song' && !OFFERS.some(o => !o.side && sheet.offers[o.id]) && e.currentTarget.id === 'vocalOffers'))) {
    setWay(OFFERS.find(o => o.id === id).side || 'song');
  }
  save(); renderOffers(); renderPicked();
  if (!next && id === 'part') {
    $('f-player').selectedIndex=0; $('f-instr').selectedIndex=0;
    renderAssignments();
  }
  const again = document.querySelector('#offers ' + (next > 0 ? '[data-' + (m ? 'more' : 'less') + '="' + id + '"]' : '[data-more="' + id + '"]') + ', #vocalOffers ' + (next > 0 ? '[data-' + (m ? 'more' : 'less') + '="' + id + '"]' : '[data-more="' + id + '"]')); if (again) again.focus({preventScroll:true});
}
$('offers').addEventListener('click', onOffer);
if ($('vocalOffers')) $('vocalOffers').addEventListener('click', onOffer);

/* ---------- records ---------- */
const RECS = [
  { slug: 'three-little-birds', art: 'assets/cover-three-little-birds.jpg', webp: 'assets/cover-three-little-birds-640.webp', sub: "Alex Mello on keys." },
  { slug: 'i-am', art: 'assets/cover-i-am.jpg?v=2', webp: 'assets/cover-i-am-640.webp', sub: 'The title track of our first EP, 2024' },
  { slug: 'mirror', art: 'assets/cover-mirror.jpg', webp: 'assets/cover-mirror-640.webp', sub: 'Single, 2025' },
];
$('recs').innerHTML = RECS.map(r => '<button class="rec" type="button" data-slug="' + r.slug + '"><span class="sr-action">Play</span> <span class="art"><picture><source type="image/webp" srcset="assets/cover-' + r.slug + '-336.webp 336w, ' + r.webp + ' 640w, assets/cover-' + r.slug + '-1000.webp 1000w" sizes="(max-width: 700px) 112px, (min-width: 1240px) 372px, calc((92vw - 44px) / 3)"><img src="' + r.art +
  '" alt="" loading="lazy" width="640" height="640"></picture><span class="bar" aria-hidden="true"><i></i></span></span>' +
  '<span class="cap"><span class="pp">' + icon(PLAY) + '</span><span class="tt"><span class="t">' + esc(S[r.slug].title) + '</span> <span class="s">' + esc(r.sub) + '</span></span></span></button>').join('');
$('recs').addEventListener('click', e => { const b = e.target.closest('.rec'); if (b) playClip(b.dataset.slug); });

/* A reference points to the released recording. Only the clip offset and title enter the draft. */
const firstClip = RECS[0].slug;
const seekURLs = new Map(), seekLoads = new Map();
let seekVersion = 0, pendingSeek = null;
// Some preview servers send the entire MP3 without byte-range support.
// In that case use a local object URL on the first explicit seek only.
async function seekTo(second) {
  if (!clip || last !== 'clip') return;
  const slug=clip, version=++seekVersion;
  pendingSeek = { version, second };
  const resume = !el.paused;
  if ((el.seekable.length && el.seekable.end(0) >= second) ||
      location.protocol === 'file:' || seekURLs.has(slug)) {
    el.currentTime = second; pendingSeek = null; cueClock(); return;
  }
  if (!seekLoads.has(slug)) {
    seekLoads.set(slug,fetch(S[slug].src).then(response=>{
      if (!response.ok) throw Error('Could not retrieve preview');
      return response.blob();
    }).then(blob=>{
      const url=URL.createObjectURL(blob);
      seekURLs.set(slug,url); return url;
    }).finally(()=>seekLoads.delete(slug)));
  }
  try {
    const url=await seekLoads.get(slug);
    if (version !== seekVersion || slug !== clip || last !== 'clip') return;
    el.src=url; el.preload='auto'; el.load();
    el.currentTime=second;
    if(resume) startRecord(slug);
    dockHidden=false; sync();
  } catch {
    if (version === seekVersion) $('records').querySelector('.audioError').textContent='Couldn’t skip ahead. Play the preview to reach that moment.';
  } finally {
    if (version === seekVersion) pendingSeek = null;
  }
}
function referenceText() {
  const {slug, second} = savedCue;
  const song = S[slug];
  return song.title + ' at ' + fmt(song.from + second) + ' (' + fmt(second) + ' into the preview)';
}
function renderReference() {
  $('savedCue').hidden = !savedCue || mode === 'room';
  $('cueNote').hidden = !savedCue;
  $('cueLabel').textContent = savedCue ? 'Saved ' + referenceText() : '';
  $('savedText').textContent = savedCue ? 'Sound reference: ' + referenceText() : '';
  $('cueGo').textContent = mode === 'room' ? 'Use for a song' : 'Use in my request';
  $('heroCue').textContent = savedCue?.slug === firstClip ? 'Saved at ' + fmt(savedCue.second) + ' · Update' : 'Save this moment';
  $('cueSave').textContent = savedCue ? 'Update saved moment' : 'Save this moment';
}
function cueClock() {
  if (!clip || last !== 'clip') return;
  const t = Math.min(30, el.currentTime || 0);
  $('cueTime').textContent = fmt(t) + ' / 0:30';
  $('cueSeek').style.setProperty('--pos', Math.min(100, t / 30 * 100) + '%');
  $('cueSeek').value = t;
  $('cueSeek').setAttribute('aria-valuetext', fmt(t) + ' of 30 seconds');
}
function updateCuePlayer() {
  const live = clip && last === 'clip' && (!dockHidden || el.ended);
  $('cuePlayer').hidden = !live;
  $('heroCue').hidden = !live || clip !== firstClip;
  $('heroPlay').classList.toggle('cue-ready', !$('heroCue').hidden);
  if (!live) return;
  $('cuePlay').innerHTML = icon(el.paused ? PLAY : PAUSE);
  $('cuePlay').setAttribute('aria-label', (el.paused ? 'Play preview of ' : 'Pause preview of ') + S[clip].title);
  $('cueTitle').textContent = S[clip].title;
  cueClock();
}
el.addEventListener('timeupdate',cueClock);
$('cueSeek').addEventListener('input', e => {
  seekTo(Math.min(29.95,Number(e.target.value)));
});
$('cuePlay').addEventListener('click', () => { if (clip) playClip(clip); });
function markTime() {
  if (!clip || last !== 'clip') return;
  const t = pendingSeek?.version === seekVersion ? pendingSeek.second : el.currentTime;
  savedCue = {slug:clip,second:Math.min(29,Math.floor(t))};
  discardDraft();
  renderReference();

}
$('cueSave').addEventListener('click',markTime);
$('heroCue').addEventListener('click',markTime);
$('cueGo').addEventListener('click',()=>{if (mode === 'room') setWay('song');});
$('cueRemove').addEventListener('click',()=>{
  savedCue=null; discardDraft(); renderReference(); $('f-notes').focus();
});

/* ---------- the session sheet, the estimate and the request ---------- */

function attachDemo() { return mode === 'song' && $('attach').checked; }
function shareMethod() {
  $('attach-row').hidden = mode !== 'song';
  $('partsList').hidden = mode !== 'song';
  const attached = attachDemo();
  $('f-link').disabled = attached;
  $('f-link').required = mode !== 'room' && !attached;
  $('f-link').hidden = $('l-link').hidden = attached;
  if (attached) clearError($('f-link'));
}
const form = $('form'), rates = { 'Two hours': '$120', 'Three hours': '$180', 'Half a day': '$220', 'A full day': '$400' };
if ($('bothPrice')) $('bothPrice').textContent = 'Both edits from $' + OFFERS.filter(o => o.side === 'vocal').reduce((n,o)=>n+o.base,0) + ' per vocal track';
const v = id => $(id).value.trim();
function discardDraft() {
  $('out').hidden = true; $('outText').textContent = '';
  $('mailIt').removeAttribute('href'); $('copy').textContent = 'Copy my request';
}
function renderRate() {
  const r = rates[$('f-hours').value];
  $('roomRate').textContent = (r ? $('f-hours').value + ' · ' + r + '. ' : '') + 'One person at a time, with one of us engineering.';
}
function estimate() { return OFFERS.filter(forWay).reduce((a, o) => a + (sheet.offers[o.id] || 0) * o.base, 0); }
/* Quantities remain the single source of truth for the estimate.
   A blank first row is a free-form inquiry. Extra rows are explicit part requests. */
function assignments() { return [...$('partsList').querySelectorAll('.assignment')]; }
function assignmentText() {
  const rows = assignments();
  return rows.flatMap((r,i)=>[
    ...(rows.length > 1 ? ['Part ' + (i+1)] : []),
    'Instrument: ' + r.querySelector('[name=instrument]').value,
    'Player requested: ' + (r.querySelector('[name=player]').value || 'No preference')
  ]);
}
let suggestedPlayer = "";
function renderAssignments() {
  const count = sheet.offers.part || 0, target = Math.max(1, count);
  const box = $('morePlayers'), first = document.querySelector('#partsList > .assignment');
  while (box.childElementCount >= target) box.lastElementChild.remove();
  while (box.childElementCount < target-1) {
    const i = box.childElementCount + 2, next = first.cloneNode(true);
    next.querySelectorAll('div').forEach(div=>div.removeAttribute('id'));
    next.querySelectorAll('select').forEach(s=>{
      s.id += '-' + i; s.selectedIndex = 0;
      s.previousElementSibling.htmlFor = s.id;
    });
    box.append(next);
  }
  assignments().forEach((r,i)=>{
    r.querySelector('label').textContent = (target > 1 ? 'Part ' + (i+1) + ' · ' : '') + 'Preferred player (optional)';
    const remove = r.querySelector('.removePart');
    remove.hidden = target < 2;
    remove.setAttribute('aria-label','Remove part ' + (i+1));
  });
  if (!count || count >= 9 || assignments().some(r => !r.querySelector('[name=player]').value || r.querySelector('[name=player]').value === suggestedPlayer)) suggestedPlayer = '';
  const rate = OFFERS.find(x=>x.id==='part').base;
  const named = $('f-player').value || $('f-instr').selectedIndex > 0;
  $('morePart').hidden = count >= 9;
  $('morePart').textContent = suggestedPlayer ? 'Add a part for ' + suggestedPlayer + ' from $' + rate : count ? 'Add another part' : 'Add to estimate from $' + rate;
  $('partsHint').textContent = count ? count + (count===1 ? ' part' : ' parts') + ' from $' + (count*rate).toLocaleString('en-US') :
    named ? 'We’ll confirm the player and price by email.' : 'Optional. You can ask us for ideas.';
}
$('morePart').addEventListener('click',()=>{
  const n = sheet.offers.part || 0;
  if(n >= 9) return;
  const player = suggestedPlayer;
  sheet.offers.part=n+1; save(); renderOffers(); renderPicked();
  if (player) assignments().at(-1).querySelector('[name=player]').value = player;
  if(n) assignments().at(-1).querySelector('select').focus();
});
$('partsList').addEventListener('click',e=>{
  if(!e.target.closest('.removePart'))return;
  const rows=assignments(), idx=rows.indexOf(e.target.closest('.assignment'));
  for(let i=idx;i<rows.length-1;i++) for(const key of ['instrument','player']){
    rows[i].querySelector('[name='+key+']').value=rows[i+1].querySelector('[name='+key+']').value;
  }
  sheet.offers.part--; save(); renderOffers(); renderPicked(); $('morePart').focus();
});
function renderPicked() {
  const o = OFFERS.filter(x => sheet.offers[x.id] && forWay(x));
  $('pickedOffers').innerHTML = o.length ? o.map(x => '<span>' + esc(x.name) + (sheet.offers[x.id] > 1 ? ' ×' + sheet.offers[x.id] : '') + '<button type="button" data-unoffer="' + x.id + '" aria-label="Take ' + esc(x.name) + ' off">×</button></span>').join('')
    : '<span class="emptyp"><a href="' + (mode === 'vocal' ? '#vocalOffers' : '#prices') + '">See prices and what’s included</a></span>';
  const labels = {synth:'Synths',comp:'Comping',tune:'Tuning'};
  $('quickPick').innerHTML = OFFERS.filter(x => labels[x.id] && forWay(x) && !sheet.offers[x.id])
    .map(x => '<button type="button" data-pick="' + x.id + '">+ ' + labels[x.id] + ' from $' + x.base + '</button>').join('');
  if (mode === 'song' && o.some(x => x.side === 'vocal') && o.some(x => !x.side)) {
    $('quickPick').insertAdjacentHTML('beforeend','<a href="#vocalOffers">Vocal quantities</a>');
  }
  const g = mode === 'vocal' ? [] : [...sheet.gear];
  $('pickedGear').innerHTML = g.length ? g.map(k => '<span>' + esc(nameOf(k)) + '<button type="button" data-ungear="' + esc(k) + '" aria-label="Take ' + esc(nameOf(k)) + ' off">×</button></span>').join('')
    : '<span class="emptyp">Nothing yet. Pick from <a href="#room">the room</a>.</span>';
  renderAssignments();
  const est = estimate();
  const relevant = o.filter(x=>!x.side);
  const subtotal = relevant.reduce((sum,x)=>sum+x.base*sheet.offers[x.id],0);
  $('partTotal').textContent = subtotal ? 'Parts from $' + subtotal.toLocaleString('en-US') : '';
  $('partTotal').hidden = !subtotal;
  $('estimate').innerHTML = est ? 'From <b>$' + est.toLocaleString('en-US') + '</b>. We’ll confirm the price in our reply. <a href="' + (o.every(x=>x.side === 'vocal') ? '#vocalOffers' : '#prices') + '">Change quantities</a>' : '';

}
$('quickPick').addEventListener('click', e => {
  const b = e.target.closest('[data-pick]'); if (!b) return;
  const id = b.dataset.pick;
  sheet.offers[id] = 1;
  save(); renderOffers(); renderPicked();
  $('pickedOffers').querySelector('[data-unoffer="' + id + '"]').focus({preventScroll:true});
});
$('sig').addEventListener('click', e => { if (e.target.closest('[data-gear]')) renderPicked(); });
$('form').addEventListener('click', e => {
  const a = e.target.closest('[data-unoffer]'), b = e.target.closest('[data-ungear]');
  if (a) {
    if (a.dataset.unoffer === 'part') {
      $('f-player').selectedIndex=0; $('f-instr').selectedIndex=0;
    }
    delete sheet.offers[a.dataset.unoffer]; save(); renderOffers(); renderPicked();
    (a.dataset.unoffer === 'part' ? $('morePart') : $('quickPick').querySelector('[data-pick="' + a.dataset.unoffer + '"]') || $('pickedOffers').querySelector('button,a')).focus({preventScroll:true}); }
  if (b) { sheet.gear.delete(b.dataset.ungear); save(); renderPicked();
    document.querySelectorAll('[data-gear]').forEach(x => { if (x.dataset.gear === b.dataset.ungear) { x.setAttribute('aria-pressed', 'false'); x.textContent = 'I want this'; x.closest('.unit').classList.remove('on'); } }); }
});
function clearError(field) {
  field.removeAttribute('aria-invalid');
  const msg = $(field.id.replace(/^f-/, 'e-'));
  if (field.id.startsWith('f-') && msg) msg.textContent = '';
}
let notesByWay = {};
function setWay(w) {
  if (!Object.hasOwn(headings,w)) w = 'song';
  if (mode !== w) {
    $('f-rights').checked = false; $('f-link').value = '';
    notesByWay[mode] = $('f-notes').value;
    $('f-notes').value = notesByWay[w] || '';
    form.querySelectorAll('[aria-invalid]').forEach(clearError); discardDraft();
  }
  mode = w; store.set('way',w);
  $('w-' + w).checked = true;
  $('h-send').textContent = headings[w];
  form.querySelectorAll('.only-room').forEach(x => { x.hidden = w !== 'room'; });
  form.querySelectorAll('.only-song').forEach(x => { x.hidden = w === 'room'; });
  $('gearField').hidden = SAMPLE || w === 'vocal';
  $('f-rights').required = w !== 'room'; shareMethod();
  $('f-date').required = w === 'room';
  $('instrField').hidden = w !== 'song';
  $('l-picked').textContent = w === 'vocal' ? 'On your vocal' : 'On your song';
  $('l-link').textContent = w === 'vocal' ? 'A link to your vocal takes' : 'A link to your song';
  $('l-rights').textContent = w === 'vocal' ? 'The vocal is mine, or I have the right to have it edited.' : 'The song is mine, or I have the right to add parts to it.';
  $('f-notes').placeholder = w === 'room' ? 'What you need in the room' : w === 'vocal' ? 'How many takes, what you want to keep' : 'Other parts or players, a reference song, or where you’d like us to come in';
  renderRate(); renderPicked(); renderCount(); renderReference();
}
function update(e) {
  discardDraft(); clearError(e.target);
  if (e.target === $('attach')) { shareMethod(); $('f-rights').checked = false; }
  if (e.type === 'change' && e.target.closest('.assignment')) renderAssignments();
  if (e.target.name === 'way') setWay(e.target.value);
  if (e.target === $('f-hours')) renderRate();
  if (e.type === 'input' && e.target === $('f-link')) $('f-rights').checked = false;
}
form.addEventListener('input',update);
form.addEventListener('change',update);
function pickPlayer(name) {
  const rows = assignments();
  const row = rows.find(r=>r.querySelector('[name=player]').value === name)
    || rows.find(r=>!r.querySelector('[name=player]').value) || (!sheet.offers.part && rows[0]);
  suggestedPlayer = row ? '' : name;
  if (row) row.querySelector('[name=player]').value = name;
  renderAssignments(); discardDraft();
}
document.querySelectorAll('a[data-way]').forEach(a => a.addEventListener('click', () => {
  setWay(a.dataset.way);
  if (a.dataset.player) pickPlayer(a.dataset.player);
}));
/* Each player has a link of their own (Kelsy, Dec 21: Rachel sends the page to anyone who offers her a gig):
   /sessions/#rachel, #alex, #kelsy or #clay opens on that player, marked, and the request form already names them. */
function featurePlayer() {
  const slug = location.hash.slice(1).toLowerCase();
  const card = /^(clay|kelsy|alex|rachel)$/.test(slug) ? document.getElementById(slug) : null;
  document.querySelectorAll('#team article.spotlit').forEach(x => x.classList.remove('spotlit'));
  if (!card) return;
  const a = card.querySelector('a[data-player]');
  card.classList.add('spotlit'); lightRow(card);
  setWay(a.dataset.way); pickPlayer(a.dataset.player);
}
window.addEventListener('hashchange', featurePlayer);
/* The four of us, alive: the row under the mouse (or with focus, or on a phone the one in the middle of the screen)
   lights up, and the instruments it shares with the other rows are underlined there in its colour. */
const team = $('team'), people = team ? [...team.querySelectorAll('article')] : [];
function lightRow(row) {
  if (!team) return;
  team.dataset.with = row ? row.id : '';
  people.forEach(r => r.classList.toggle('live', r === row));
  const has = new Set(row ? [...row.querySelectorAll('[data-i]')].map(s => s.dataset.i) : []);
  team.querySelectorAll('[data-i]').forEach(s => s.classList.toggle('shared', !!row && !row.contains(s) && has.has(s.dataset.i)));
}
people.forEach(r => {
  r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') lightRow(r); });
  r.addEventListener('focusin', () => lightRow(r));
  r.addEventListener('click', e => { if (!e.target.closest('a')) lightRow(r); });
});
if (team) {
  team.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') lightRow(null); });
  team.addEventListener('focusout', e => { if (!team.contains(e.relatedTarget)) lightRow(null); });
  if (matchMedia('(hover: none)').matches) {
    /* On a phone the row nearest the middle of the screen is the live one, one at a time as you scroll. */
    let queued = false, current = null;
    const pick = () => {
      queued = false;
      let best = null, gap = innerHeight * 0.3;
      for (const r of people) { const b = r.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - innerHeight / 2); if (d < gap) { gap = d; best = r; } }
      if (best !== current) { current = best; lightRow(best); }
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(pick); } }, {passive: true});
    pick();
  }
}
top.addEventListener('click', e => {
  if (e.target.closest('a')) { top.classList.remove('open'); $('menuBtn').setAttribute('aria-expanded','false'); }
});
function validLink(s) {
  if (!/^https?:\/\/[^\s/]/i.test(s) || /[\s\\]/.test(s)) return false;
  try {
    const u = new URL(s);
    return !!u.hostname && u.hostname.includes('.') && !u.username && !u.password && !u.hostname.startsWith('.') && !u.hostname.includes('..');
  } catch { return false; }
}
function check() {
  const v = id => $(id).value.trim(), errs = [], w = way();
  const set = (id, msg) => { $('e-' + id).textContent = msg; $('f-' + id).setAttribute('aria-invalid', msg ? 'true' : 'false'); if (msg) errs.push(id); };
  set('name', v('f-name') ? '' : 'Tell us your name.');
  set('email', /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('f-email')) ? '' : 'We need an email address to answer you, like you@example.com.');
  if (w === 'room') set('date', v('f-date') ? '' : 'Tell us a day, or a few that work.');
  else {
    set('link', attachDemo() || validLink(v('f-link')) ? '' : 'Paste a full sharing link starting with https:// or http://.');
    $('e-rights').textContent = $('f-rights').checked ? '' : 'Tick this so we know we can work on it.';
    $('f-rights').setAttribute('aria-invalid', $('f-rights').checked ? 'false' : 'true'); if (!$('f-rights').checked) errs.push('rights');
  }
  if (errs.length) $('f-' + errs[0]).focus();
  return !errs.length;
}
function requestText() {
  const o = OFFERS.filter(x => sheet.offers[x.id] && forWay(x)).map(x => x.name + ' x' + sheet.offers[x.id] + ' (' + x.price + ', ' + x.per + ')');
  const est = estimate();
  const gear = 'Gear: ' + (sheet.gear.size && !SAMPLE && mode !== "vocal" ? [...sheet.gear].map(nameOf).join('; ') : (way() === 'room' ? 'whatever suits the session' : 'whatever suits the song'));
  const lines = way() === 'room' ? ['A booking for the room', '',
    'Name: ' + v('f-name'), 'Email: ' + v('f-email'), 'Day: ' + v('f-date'), 'How long: ' + $('f-hours').value,
    'Recording: ' + (v('f-what') || '(not said)'), gear,
    'Rate on the page: ' + (rates[$('f-hours').value] || 'to set together'), '', 'Anything else: ' + (v('f-notes') || '(nothing)')]
  : [way() === 'vocal' ? 'A vocal request for Clay and Kelsy' : 'A session request for Clay and Kelsy', '',
    'Name: ' + v('f-name'), 'Email: ' + v('f-email'), attachDemo() ? 'Demo: sending by email attachment' : (way() === 'vocal' ? 'Vocal takes: ' : 'Song: ') + v('f-link'),
    ...(v('f-tempo') ? ['Tempo and key: ' + v('f-tempo')] : []), ...(way() === 'song' ? assignmentText() : []), ...(savedCue ? ['Sound reference: ' + referenceText()] : []), ...(v('f-when') ? ['When: ' + v('f-when')] : []), '',
    ...(o.length ? ['On the session: ' + o.join('; ')] : []),
    ...(mode === "song" && !SAMPLE && sheet.gear.size ? [gear] : []),
    est ? 'Estimate on the page: from about $' + est.toLocaleString('en-US') : 'Please send me a quote.', '',
    ...(v('f-notes') ? ['Anything else: ' + v('f-notes'), ''] : []), $('l-rights').textContent];
  return lines.join('\n');
}

function prepare() {
  discardDraft();
  if (!check()) return false;
  const text = requestText();
  $('outText').textContent = text;
  const subject = {room:'Booking the room', vocal:'Vocal editing', song:'Session request'}[mode] + ': ' + v('f-name');
  $('mailIt').href = 'mailto:' + $('inbox').textContent + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
  $('remind').hidden = !attachDemo();
  $('out').hidden = false;
  return true;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!prepare()) return;
  $('out').focus({preventScroll:true});
  $('out').scrollIntoView({behavior:reduce ? 'auto':'smooth',block:'start'});
});
function currentDraft() {
  if (!$('out').hidden && form.querySelector('input[name=way]:checked')?.value === mode && requestText() === $('outText').textContent && check()) return true;
  discardDraft();
  $('submitBtn').focus();
  return false;
}
$('mailIt').addEventListener('click', e => { if (!currentDraft()) e.preventDefault(); });
$('copy').addEventListener('click', async () => {
  if (!currentDraft()) return;
  const txt = $('outText').textContent;
  try {
    await navigator.clipboard.writeText(txt);
    if ($('outText').textContent === txt) $('copy').textContent = 'Copied';
  } catch {
    if ($('outText').textContent !== txt) return;
    const r = document.createRange(); r.selectNodeContents($('outText'));
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    $('copy').textContent = 'Selected. Copy the text.';
  }
  setTimeout(() => { $('copy').textContent = 'Copy my request'; }, 2500);
});
function cleanForm() {
  discardDraft();
  notesByWay = {}; suggestedPlayer = ''; savedCue = null; renderReference(); form.reset(); $('morePlayers').replaceChildren();
  form.querySelectorAll('[aria-invalid]').forEach(clearError);
}
$('startOver').addEventListener('click', () => {
  if (!confirm('Clear this request, including your selections and link?')) return;
  cleanForm(); sheet.offers = {}; sheet.gear.clear(); save();
  renderOffers(); setWay('song');
  $('w-song').focus({preventScroll:true}); $('send').scrollIntoView();
});
addEventListener('pagehide', () => { ++seekVersion; cleanForm(); stopExample(true); if (!el.paused) el.pause(); dockHidden = true; sync(); });
addEventListener('pageshow', e => {
  if (e.persisted) { cleanForm(); restore(); renderOffers(); setWay(savedWay()); featurePlayer(); }
  discardDraft();
});
cleanForm(); renderOffers(); setWay(mode); sync(); paintOnce(); loop();
featurePlayer();   /* after the form's own start-up, which clears it */

/* Small entrances only. No content waits for a timer or observer. */
const arrivals = document.querySelectorAll('#us, #offers, .vocstory, #vocalOffers, .rec, #how .steps, #way-room, #send .head');
if ('IntersectionObserver' in window) {
  const show = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      show.unobserve(entry.target);
      if (!reduce && entry.boundingClientRect.top > 40 && !entry.target.contains(document.activeElement)) entry.target.classList.add('arrive');
    }
  }, {threshold:0, rootMargin:'0px 0px -18px 0px'});
  arrivals.forEach(node => show.observe(node));
}
motion.addEventListener?.('change', e => {reduce = e.matches;});

})();
