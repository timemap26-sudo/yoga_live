import { POSES, COURSES, LEVELS, LIMBS, SEG, buildRounds, toBody, inFrame, handsUp, target, stature, evaluate, advice } from './poses.js';
import { figure, lotus, pond, star, PETALS } from './figure.js';
import * as engine from './engine.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id);
const video = $('video'), canvas = $('overlay'), g = canvas.getContext('2d');

// ---------- 存檔 ----------
const save = (() => {
  try { return { course: 'morning', level: 'easy', sound: true, best: {}, ...JSON.parse(localStorage.getItem('yoga-live') || '{}') }; }
  catch { return { course: 'morning', level: 'easy', sound: true, best: {} }; }
})();
const store = () => { try { localStorage.setItem('yoga-live', JSON.stringify(save)); } catch { /* 無痕模式 */ } };
if (!COURSES.some((c) => c.id === save.course)) save.course = 'morning';
if (!LEVELS[save.level]) save.level = 'easy';

// ---------- 首頁 ----------
function drawHome() {
  $('courses').innerHTML = COURSES.map((c) => {
    const best = save.best[`${c.id}-${save.level}`];
    return `<label><input type="radio" name="course" value="${c.id}"${c.id === save.course ? ' checked' : ''}><b>${c.name}</b><span>${c.note}</span><em>${best ? `最高 ${Number(best)}` : `${buildRounds(c.list).length} 個動作`}</em></label>`;
  }).join('');
}
$('scene').innerHTML = pond({ ...POSES.tree });
$('levels').innerHTML = Object.entries(LEVELS).map(([id, l]) =>
  `<label><input type="radio" name="level" value="${id}"${id === save.level ? ' checked' : ''}>${l.name}</label>`).join('');
const cards = (flow) => Object.entries(POSES).filter(([, p]) => !!p.frames === flow).map(([id, p]) =>
  `<button type="button" data-pose="${id}"><i>${figure(target(p, 1))}</i>${p.name}<small>${p.view === 'side' ? '側身對鏡頭' : ''}</small></button>`).join('');
$('poses').innerHTML = cards(false);
$('baduan').innerHTML = cards(true);
$('lotusBox').innerHTML = lotus('lotus');
const petals = [...document.querySelectorAll('.petal')];
drawHome();
$('courses').onchange = (e) => { save.course = e.target.value; store(); };
$('levels').onchange = (e) => { save.level = e.target.value; store(); drawHome(); };
$('start').onclick = () => begin({ id: save.course, list: COURSES.find((c) => c.id === save.course).list });
$('poses').onclick = $('baduan').onclick = (e) => {
  const b = e.target.closest('[data-pose]');
  if (b) begin({ id: null, list: [b.dataset.pose] });
};

function show(id) {
  for (const m of ['home', 'play', 'result']) $(m).hidden = m !== id;
  scrollTo(0, 0);
}

// ---------- 一場練習 ----------
let game = null;
let session = 0; // 每次開始/離開都加一，讓還在等待的非同步流程知道自己過期了
let body = null, bodyAt = 0;

async function begin(course) {
  const me = ++session;
  sound.unlock();
  sound.say('準備開始');
  game = {
    course, level: LEVELS[save.level], levelId: save.level, rounds: buildRounds(course.list), i: 0,
    phase: 'loading', time: 0, match: 0, held: 0, points: 0, combo: 0, results: [], paused: false,
  };
  body = null;
  show('play');
  $('play').dataset.phase = 'loading';
  $('figureBox').innerHTML = figure(game.rounds[0]);
  $('poseName').textContent = '正在準備';
  $('poseTip').textContent = '第一次要下載動作辨識模型，之後就會很快。';
  $('skipReady').hidden = true;
  $('cheer').hidden = true;
  $('passMark').style.left = game.level.pass + '%';
  hud(); setCue(''); setPetals(0);
  engine.keepAwake(true);
  try {
    // 先要鏡頭權限（需要緊接在點擊之後），模型同時下載
    const cam = engine.openCamera(video);
    const model = engine.loadEngine((mb) => {
      if (me !== session) return;
      setPetals(mb / engine.TOTAL_MB);
      setCue(`下載中 ${mb.toFixed(0)} / ${engine.TOTAL_MB.toFixed(0)} MB`);
    });
    model.catch(() => {});
    await cam;
    if (me !== session) { if (!game) engine.closeCamera(video); return; }
    await model;
    if (me !== session) return;
  } catch (e) {
    if (me === session) fail(e);
    return;
  }
  setPhase('ready');
}

function fail(e) {
  console.error(e);
  const [title, text] = {
    NotAllowedError: ['需要使用鏡頭', '請按「再試一次」並選擇「允許」。如果沒有跳出詢問，請到 iPad 的「設定」裡找到 Safari 的「相機」，改成「詢問」或「允許」，再重新整理。'],
    NotFoundError: ['找不到鏡頭', '這台裝置沒有可以用的前鏡頭。'],
    NotReadableError: ['鏡頭被占用了', '請先關掉其他正在使用鏡頭的 App（例如視訊通話），再試一次。'],
    NoCameraAPI: ['這個瀏覽器不能用鏡頭', '請用 Safari 直接開啟這個網址，不要在 LINE 或 Facebook 裡面打開。'],
  }[e.name] || ['沒有準備好', '請檢查網路後再試一次。iPad 需要 iPadOS 16.4 以上。'];
  $('errorTitle').textContent = title;
  $('errorText').textContent = text;
  if (!$('errorBox').open) $('errorBox').showModal();
}

function setPhase(p) {
  game.phase = p; game.time = 0;
  $('play').dataset.phase = p;
  $('cheer').hidden = p !== 'cheer';
  $('skipReady').hidden = p !== 'ready';
  const r = game.rounds[game.i];
  if (p === 'ready') {
    game.up = 0; game.nag = 0; setPetals(0);
    $('poseName').textContent = '先站好位置';
    $('poseTip').textContent = '退後到頭和腳都進畫面，雙手舉高就開始。';
    $('figureBox').innerHTML = figure(POSES.upward);
    sound.say('請退後，讓全身都進到畫面裡，然後雙手舉高');
  }
  if (p === 'intro') {
    game.held = 0; game.match = 0; game.petal = 0; game.offFor = 0; game.saidAt = -9; game.sum = 0; game.peak = 0; game.shot = null; game.shotAt = -9;
    game.res = null; game.step = 0; game.stepHeld = 0; game.base = null; game.demo = 0;
    game.steps = r.frames ? r.frames.length * (r.reps || game.level.reps) : 1;
    setPetals(0);
    $('play').dataset.round = r.id;
    aim(0);
    $('poseName').textContent = r.side ? `${r.name}，${r.side}` : r.name;
    $('poseTip').textContent = r.tip;
    const again = game.i && game.rounds[game.i - 1].id === r.id;
    sound.say(again ? `換邊，${r.side}` : `${r.name}${r.side ? '，' + r.side : ''}。${r.tip}`);
    setCue(again ? '換邊' : r.view === 'side' ? '側身對著鏡頭' : '看右邊的示範，準備');
    if (!again && r.view !== 'side' && matchMedia('(orientation: portrait)').matches) setCue('看下面的示範，準備');
  }
  hud();
}

// 把示範圖換成往復動作的第 step 個定點
function aim(step) {
  const r = game.rounds[game.i];
  $('play').dataset.frame = r.frames ? step % r.frames.length : 0;
  $('figureBox').innerHTML = figure(target(r, step));
}
const stepCue = (r) => `${target(r, game.step).cue}　${Math.floor(game.step / r.frames.length) + 1}/${game.steps / r.frames.length}`;

function finishRound(ok) {
  const r = game.rounds[game.i];
  const avg = ok ? game.sum / game.held : 0;
  const p = game.level.pass;
  const stars = !ok ? 0 : avg >= p + (100 - p) * 0.62 ? 3 : avg >= p + (100 - p) * 0.3 ? 2 : 1;
  game.results.push({ round: r, stars, shot: game.shot });
  if (ok) { game.combo++; game.points += stars * 100; sound.done(); } else { game.combo = 0; sound.missed(); }
  setCue('');
  const word = ok ? ['', '完成', '很穩', '漂亮'][stars] : '下一個';
  $('cheer').innerHTML = `<span>${word}</span>${ok ? `<div>${[1, 2, 3].map((n) => star(n <= stars)).join('')}</div>` : ''}`;
  setPhase('cheer');
  sound.say(ok ? word : '沒關係，我們做下一個');
}

function next() {
  if (++game.i < game.rounds.length) setPhase('intro');
  else finish();
}

// 遊戲時間往前走 dt 秒
function step(dt) {
  if (!game || game.paused || game.phase === 'loading') return;
  game.time += dt;
  const W = video.videoWidth, H = video.videoHeight;
  const fresh = body && performance.now() - bodyAt < 800;

  if (game.phase === 'ready') {
    const okFrame = fresh && inFrame(body, W, H);
    if (okFrame && handsUp(body)) game.up += dt; else game.up = Math.max(0, game.up - dt * 2);
    setPetals(game.up / 1.2);
    setCue(!fresh ? '走到鏡頭前面' : !okFrame ? '再退後一點，讓頭和腳都進畫面' : '很好，雙手舉高開始', okFrame);
    if (game.up >= 1.2) setPhase('intro');
    return;
  }
  if (game.phase === 'cheer') { if (game.time > 2) next(); return; }

  // intro 與 hold 都會即時比對；做對了可以提早開始
  const r = game.rounds[game.i];
  const goal = target(r, game.step);
  game.res = fresh ? evaluate(body, goal, game.base) : null;
  const raw = game.res ? game.res.score : 0;
  game.match += (raw - game.match) * Math.min(1, dt * 7);
  const ok = !!game.res && game.match >= game.level.pass;
  $('matchNum').textContent = Math.round(game.match);
  $('matchBar').style.transform = `scaleX(${game.match / 100})`;
  $('matchBar').parentNode.classList.toggle('ok', ok);

  if (goal.rise === 0 && fresh && game.res.enough) {
    // 踮腳要跟平常站的高度比；站位改變、一直對不上時就重新量
    if (!game.base || game.offFor > 3) game.base = stature(body);
    else if (ok) { const now = stature(body); for (const k in now) game.base[k] += (now[k] - game.base[k]) * Math.min(1, dt * 2); }
  }

  if (game.phase === 'intro') {
    // 往復動作先把每個定點示範一遍
    if (r.frames && Math.floor(game.time / 1.5) !== game.demo) aim(++game.demo);
    if (game.time > 6 || (!r.frames && ok && game.time > 2.5)) {
      game.phase = 'hold'; game.time = 0; $('play').dataset.phase = 'hold';
      if (r.frames) { aim(0); setCue(stepCue(r)); sound.say(r.frames[0].cue); }
    }
    return;
  }

  if (ok) {
    game.offFor = 0;
    game.held += dt; game.sum += game.match * dt;
    game.points += dt * game.match * 0.5 * (1 + game.combo * 0.1);
    if (game.match > game.peak + 1 && game.time - game.shotAt > 0.8) snapshot();
    if (r.frames) {
      setCue(stepCue(r), true);
      game.stepHeld += dt;
      if (game.stepHeld >= (r.beat || game.level.beat)) {
        game.stepHeld = 0; game.step++;
        sound.petal(game.step % 12);
        if (game.step < game.steps) { aim(game.step); setCue(stepCue(r)); sound.say(target(r, game.step).cue); game.saidAt = game.time; }
      }
    }
    const n = r.frames ? 0 : Math.floor((game.held / game.level.hold) * PETALS);
    while (game.petal < Math.min(n, PETALS)) sound.petal(game.petal++);
    const left = Math.ceil(game.level.hold - game.held);
    if (!r.frames) setCue(left <= 3 ? `再 ${Math.max(left, 1)} 秒` : game.match > 90 ? '完美，維持住' : '很好，維持住', true);
  } else {
    game.offFor += dt;
    const text = !fresh ? '找不到你，回到畫面中間' : !game.res.enough ? '讓手腳都進到畫面裡' : advice(game.res, goal);
    // 往復動作要留時間換姿勢，晚一點才提示哪裡不對
    if (game.offFor > (r.frames ? 2 : 0.4)) {
      // 提示至少停留 1.2 秒，避免一直跳字
      if (game.time - (game.cueAt ?? -9) > 1.2 || game.cueRound !== game.i) { setCue(text); game.cueAt = game.time; game.cueRound = game.i; }
      if (game.offFor > (r.frames ? 4 : 2.5) && game.time - game.saidAt > 6) { sound.say(text); game.saidAt = game.time; }
    }
  }
  const progress = r.frames ? game.step / game.steps : game.held / game.level.hold;
  setPetals(progress);
  hud();
  if (progress >= 1) finishRound(true);
  else if (game.time > (r.frames ? 30 + game.steps * 5 : 40 + game.level.hold)) finishRound(false);
}

function snapshot() {
  const c = game.shot || (game.shot = document.createElement('canvas'));
  const k = 640 / video.videoWidth;
  c.width = 640; c.height = Math.round(video.videoHeight * k);
  const x = c.getContext('2d');
  x.translate(c.width, 0); x.scale(-1, 1);
  x.drawImage(video, 0, 0, c.width, c.height);
  game.peak = game.match; game.shotAt = game.time;
}

// ---------- 畫面更新 ----------
function setPetals(f) {
  petals.forEach((p, i) => {
    const o = Math.max(0, Math.min(1, f * PETALS - i)).toFixed(2);
    if (p.dataset.o !== o) { p.dataset.o = o; p.style.opacity = o; }
  });
}
function setCue(text, good = false) {
  const c = $('cue');
  if (c.textContent !== text) c.textContent = text;
  c.classList.toggle('good', good);
}
function hud() {
  $('points').textContent = Math.round(game.points);
  $('combo').textContent = game.combo;
  $('count').textContent = `${Math.min(game.i + 1, game.rounds.length)} / ${game.rounds.length}`;
}

function draw() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  const W = video.videoWidth, H = video.videoHeight;
  if (!body || !W || performance.now() - bodyAt > 800) return;
  // 與 video 的 object-fit: contain 對齊
  const k = Math.min(cw / W, ch / H);
  g.setTransform(dpr * k, 0, 0, dpr * k, (dpr * (cw - W * k)) / 2, (dpr * (ch - H * k)) / 2);
  const px = 1 / k;
  const res = game.phase === 'intro' || game.phase === 'hold' ? game.res : null;
  g.lineCap = g.lineJoin = 'round';

  if (res) guide(res, px);
  for (const n of LIMBS) {
    const [p, q] = SEG[n].map((s) => body[s]);
    if (Math.min(p.v, q.v) < 0.35) continue;
    const good = !res || res.limbs[n].s >= 0.75;
    g.strokeStyle = '#07383c'; g.lineWidth = 15 * px; seg(p, q);
    g.strokeStyle = !res ? '#ffffff' : good ? '#7df0c3' : '#ff8a6b'; g.lineWidth = 9 * px; seg(p, q);
  }
  for (const n of ['lS', 'rS', 'lE', 'rE', 'lW', 'rW', 'lH', 'rH', 'lK', 'rK', 'lA', 'rA']) {
    const p = body[n];
    if (p.v < 0.35) continue;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, 7 * px, 0, 7); g.fill();
  }
}
const seg = (p, q) => { g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); };

// 還沒到位的手腳，用虛線畫出應該去的位置
function guide(res, px) {
  const chains = [['torso'], ['lUA', 'lFA'], ['rUA', 'rFA'], ['lTh', 'lSh'], ['rTh', 'rSh']];
  g.save();
  g.setLineDash([2 * px, 20 * px]); g.lineWidth = 11 * px; g.strokeStyle = '#ffe58f';
  for (const chain of chains) {
    if (chain.every((n) => !res.limbs[n].seen || res.limbs[n].s >= 0.75)) continue;
    let p = body[SEG[chain[0]][0]];
    if (p.v < 0.35) continue;
    for (const n of chain) {
      const [a, b] = SEG[n].map((s) => body[s]);
      const len = Math.hypot(b.x - a.x, b.y - a.y), t = (res.limbs[n].target * Math.PI) / 180;
      const q = { x: p.x + Math.cos(t) * len, y: p.y + Math.sin(t) * len };
      seg(p, q); p = q;
    }
  }
  g.restore();
}

let last = 0, lastVideo = -1, lastDetect = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.25, (t - last) / 1000); last = t;
  if (!game) return;
  if (!game.paused && game.phase !== 'loading' && video.readyState >= 2 && video.currentTime !== lastVideo && t - lastDetect > 32) {
    lastVideo = video.currentTime; lastDetect = t;
    const lm = engine.detect(video);
    if (lm) { body = toBody(lm, video.videoWidth, video.videoHeight); bodyAt = performance.now(); }
  }
  step(dt);
  if (game) draw();
}
requestAnimationFrame(frame);

// ---------- 結束 ----------
let urls = [];
function stop() {
  session++;
  game = null;
  engine.closeCamera(video);
  engine.keepAwake(false);
}
function finish() {
  const { results, course, levelId } = game;
  const total = Math.round(game.points);
  stop();
  const done = results.filter((r) => r.stars).length;
  const ratio = results.reduce((s, r) => s + r.stars, 0) / (results.length * 3);
  $('rank').textContent = ratio > 0.85 ? '蓮花全開' : ratio > 0.55 ? '花開得很好' : done ? '花苞打開了' : '下次再來開花';
  let note = `完成 ${done} / ${results.length} 個動作`;
  if (course.id) {
    const key = `${course.id}-${levelId}`;
    if (total > (save.best[key] || 0)) { if (save.best[key]) note += '，刷新最高分'; save.best[key] = total; store(); }
    else if (save.best[key]) note += `，最高分 ${save.best[key]}`;
  }
  $('resultNote').textContent = note;
  $('total').textContent = total;
  urls.forEach(URL.revokeObjectURL); urls = [];
  $('shots').innerHTML = results.map((r) =>
    `<figure><div class="pic${r.stars ? '' : ' none'}">${figure(target(r.round, 1))}</div><figcaption><span>${r.round.name}${r.round.side ? '，' + r.round.side : ''}</span><span>${[1, 2, 3].map((n) => star(n <= r.stars)).join('')}</span></figcaption></figure>`).join('');
  results.forEach((r, i) => r.shot?.toBlob((b) => {
    if (!b) return;
    const img = new Image();
    img.alt = r.round.name; img.src = URL.createObjectURL(b); urls.push(img.src);
    $('shots').children[i]?.firstChild.replaceChildren(img);
  }, 'image/jpeg', 0.88));
  $('again').onclick = () => begin(course);
  show('result');
  sound.say(`練習結束，你得到 ${total} 分，辛苦了`);
}
function goHome() {
  if (game) stop();
  sound.silence();
  drawHome();
  show('home');
}
$('toHome').onclick = goHome;

// ---------- 暫停與聲音 ----------
function pause() {
  if (!game || game.paused || game.phase === 'loading') return;
  game.paused = true;
  sound.silence();
  $('skip').hidden = game.phase !== 'hold' && game.phase !== 'intro';
  $('pauseBox').showModal();
}
async function resume() {
  $('pauseBox').close();
  sound.unlock();
  engine.keepAwake(true);
  // iPadOS 切到別的 App 時會把鏡頭收走，回來要重開
  if (!engine.cameraAlive()) {
    const me = session;
    try { await engine.openCamera(video); } catch (e) { if (me === session) fail(e); return; }
    if (me !== session) { if (!game) engine.closeCamera(video); return; }
  } else if (video.paused) await video.play().catch(() => {});
  if (game) game.paused = false;
}
$('pause').onclick = () => { if (game?.phase === 'loading') goHome(); else pause(); };
$('resume').onclick = resume;
$('pauseBox').oncancel = (e) => { e.preventDefault(); resume(); };
$('skip').onclick = async () => { await resume(); if (game && !game.paused && game.phase !== 'cheer') finishRound(false); };
$('quit').onclick = () => { $('pauseBox').close(); goHome(); };
$('skipReady').onclick = () => { if (game?.phase === 'ready') setPhase('intro'); };
$('retry').onclick = () => { $('errorBox').close(); const c = game?.course; if (c) begin(c); else goHome(); };
$('errorHome').onclick = () => { $('errorBox').close(); goHome(); };
$('errorBox').oncancel = (e) => { e.preventDefault(); $('errorHome').click(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

function drawSound() {
  sound.setOn(save.sound);
  $('sound').textContent = save.sound ? '聲音開' : '聲音關';
  $('sound').setAttribute('aria-pressed', save.sound);
}
$('sound').onclick = () => { save.sound = !save.sound; store(); drawSound(); };
drawSound();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
