// 動作資料 + 比對邏輯（純函式，不碰 DOM，可直接用 node 測試）
//
// 每個動作用 9 個「肢段方向」描述，單位是角度，畫面座標：0=右、90=下、-90=上、180=左。
// 畫面是鏡像的，所以玩家的左手永遠在畫面左邊。
// 順序：軀幹（髖→肩）、左上臂、左前臂、右上臂、右前臂、左大腿、左小腿、右大腿、右小腿
export const LIMBS = ['torso', 'lUA', 'lFA', 'rUA', 'rFA', 'lTh', 'lSh', 'rTh', 'rSh'];

export const POSES = {
  mountain: {
    name: '山式', view: 'front', a: [-90, 102, 97, 78, 83, 93, 91, 87, 89],
    key: ['torso', 'lUA', 'rUA', 'lTh', 'rTh'],
    tip: '雙腳併攏站直，手臂自然垂在身體兩側，肩膀放鬆。',
  },
  upward: {
    name: '手臂上舉式', view: 'front', a: [-90, -97, -88, -83, -92, 93, 91, 87, 89],
    key: ['torso', 'lUA', 'rUA', 'lFA', 'rFA', 'lTh', 'rTh'],
    tip: '雙手往天空伸直，貼近耳朵，把身體拉長。',
  },
  star: {
    name: '五芒星式', view: 'front', a: [-90, 180, 180, 0, 0, 113, 112, 67, 68],
    key: ['lUA', 'rUA', 'lTh', 'rTh', 'lFA', 'rFA'],
    tip: '雙腳大大打開，手臂往兩側伸直，像一顆星星。',
  },
  sidebend: {
    name: '站姿側彎', view: 'front', a: [-113, 108, 104, -112, -140, 92, 90, 90, 90],
    key: ['torso', 'rUA', 'rFA', 'lTh', 'rTh'], sides: ['往左彎', '往右彎'],
    tip: '一隻手舉過頭，身體往另一側彎，感覺側腰拉長。',
  },
  goddess: {
    name: '女神式', view: 'front', a: [-90, 178, -90, 2, -90, 150, 92, 30, 88],
    key: ['lTh', 'rTh', 'lUA', 'rUA', 'lFA', 'rFA'],
    tip: '雙腳打開，膝蓋朝外蹲低，手肘彎九十度，手掌朝天。',
  },
  tree: {
    name: '樹式', view: 'front', a: [-90, -112, -70, -68, -110, 142, 18, 90, 90],
    key: ['lTh', 'lSh', 'rTh', 'lUA', 'rUA'], sides: ['抬左腳', '抬右腳'],
    tip: '腳掌踩在另一腿的大腿內側，雙手在頭頂合十，眼睛看著一個定點。',
  },
  warrior2: {
    name: '戰士二式', view: 'front', a: [-90, 180, 180, 0, 0, 160, 93, 43, 43],
    key: ['lTh', 'rTh', 'lSh', 'rSh', 'lUA', 'rUA', 'lFA', 'rFA', 'torso'], sides: ['左膝彎', '右膝彎'],
    tip: '雙腳前後大步打開，前膝彎曲，手臂往兩側伸平，看向前手。',
  },
  sideangle: {
    name: '側角伸展式', view: 'front', a: [-138, 97, 97, -130, -140, 162, 92, 40, 40],
    key: ['torso', 'lTh', 'rTh', 'rUA', 'rFA'], sides: ['左膝彎', '右膝彎'],
    tip: '前膝彎曲，身體往前腿靠，上方的手越過耳朵往斜上方伸。',
  },
  triangle: {
    name: '三角式', view: 'front', a: [-160, 92, 92, -90, -90, 116, 116, 62, 62],
    key: ['torso', 'rUA', 'rFA', 'lTh', 'rTh'], sides: ['往左', '往右'],
    tip: '雙腿打直，身體往側邊倒，下方手碰小腿，上方手指向天空。',
  },
  chair: {
    name: '椅子式', view: 'side', a: [-112, -120, -120, -120, -120, 155, 68, 155, 68],
    key: ['lTh', 'rTh', 'torso', 'lUA', 'rUA'], feet: [178, 178],
    tip: '側身站好，像坐椅子一樣往下蹲，雙手往斜前方舉高。',
  },
  warrior1: {
    name: '高弓步', view: 'side', a: [-90, -92, -92, -92, -92, 163, 90, 45, 38],
    key: ['lTh', 'rTh', 'rSh', 'torso', 'lUA', 'rUA'], feet: [178, 120],
    tip: '側身跨一大步，前膝彎曲，後腿伸直，雙手往上舉。',
  },
  warrior3: {
    name: '戰士三式', view: 'side', a: [-174, -178, -178, -178, -178, 90, 90, -2, -2],
    key: ['torso', 'rTh', 'rSh', 'lTh', 'lUA'], feet: [178, 85],
    tip: '側身單腳站，身體往前倒，後腿抬平，全身像一個英文字母 T。',
  },
  downdog: {
    name: '下犬式', view: 'side', a: [138, 140, 140, 140, 140, 62, 62, 62, 62],
    key: ['torso', 'lTh', 'rTh', 'lUA', 'rUA'], feet: [165, 165],
    tip: '側身，手腳撐地，屁股往天空推高，身體像一座山。',
  },
  plank: {
    name: '平板式', view: 'side', a: [-166, 90, 90, 90, 90, 14, 14, 14, 14],
    key: ['torso', 'lTh', 'rTh', 'lUA', 'rUA'], feet: [95, 95], tight: true,
    tip: '側身，雙手撐在肩膀正下方，從頭到腳成一直線，肚子收緊。',
  },
  cobra: {
    name: '眼鏡蛇式', view: 'side', a: [-138, 72, 98, 72, 98, 3, 1, 3, 1],
    key: ['torso', 'lTh', 'rTh', 'lFA', 'rFA'], feet: [4, 4], tight: true,
    tip: '側身趴下，雙手撐地把胸口抬起來，腿貼著地板。',
  },
};

export const COURSES = [
  { id: 'morning', name: '晨間喚醒', note: '新手，全程站著', list: ['mountain', 'upward', 'sidebend', 'star', 'goddess', 'upward'] },
  { id: 'warrior', name: '戰士之路', note: '腿力與伸展', list: ['star', 'warrior2', 'sideangle', 'triangle', 'goddess'] },
  { id: 'balance', name: '平衡大師', note: '單腳站穩', list: ['mountain', 'tree', 'warrior1', 'warrior3', 'tree'] },
  { id: 'floor', name: '地板核心', note: '側身對鏡頭，需要瑜珈墊', list: ['chair', 'downdog', 'plank', 'cobra', 'downdog'] },
];

export const LEVELS = {
  easy: { name: '輕鬆', pass: 62, hold: 8 },
  normal: { name: '標準', pass: 72, hold: 12 },
  hard: { name: '挑戰', pass: 82, hold: 20 },
};

// ---------- 角度 ----------
export const norm = (d) => ((((d + 180) % 360) + 360) % 360) - 180;
const flipX = (a) => a.map((d) => norm(180 - d));
const swapLR = (a) => [a[0], a[3], a[4], a[1], a[2], a[7], a[8], a[5], a[6]];
export const otherSide = (a) => swapLR(flipX(a));

// 把課程展開成一關一關：有左右邊的動作會變成兩關
export function buildRounds(ids) {
  return ids.flatMap((id) => {
    const p = POSES[id];
    const base = { ...p, id };
    if (!p.sides) return [{ ...base, side: '' }];
    return [
      { ...base, side: p.sides[0] },
      { ...base, side: p.sides[1], a: otherSide(p.a), key: p.key.map(swapName) },
    ];
  });
}
const swapName = (n) => (n[0] === 'l' ? 'r' + n.slice(1) : n[0] === 'r' ? 'l' + n.slice(1) : n);

// ---------- 骨架 ----------
const PT = { lS: 11, rS: 12, lE: 13, rE: 14, lW: 15, rW: 16, lH: 23, rH: 24, lK: 25, rK: 26, lA: 27, rA: 28 };
export const SEG = {
  torso: ['mH', 'mS'], lUA: ['lS', 'lE'], lFA: ['lE', 'lW'], rUA: ['rS', 'rE'], rFA: ['rE', 'rW'],
  lTh: ['lH', 'lK'], lSh: ['lK', 'lA'], rTh: ['rH', 'rK'], rSh: ['rK', 'rA'],
};

// MediaPipe 的 33 點 → 鏡像後的像素座標
export function toBody(lm, w, h) {
  const b = {};
  for (const k in PT) {
    const p = lm[PT[k]];
    b[k] = { x: (1 - p.x) * w, y: p.y * h, v: p.visibility ?? 1 };
  }
  const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, v: Math.max(p.v, q.v) });
  b.mS = mid(b.lS, b.rS);
  b.mH = mid(b.lH, b.rH);
  const n = lm[0];
  b.nose = { x: (1 - n.x) * w, y: n.y * h, v: n.visibility ?? 1 };
  return b;
}

// 全身是否都在畫面裡
export function inFrame(b, w, h) {
  const m = 0.01;
  return ['nose', 'lS', 'rS', 'lH', 'rH', 'lK', 'rK', 'lA', 'rA'].every(
    (k) => b[k].v > 0.5 && b[k].x > w * m && b[k].x < w * (1 - m) && b[k].y > h * m && b[k].y < h * (1 - m));
}
export const handsUp = (b) => b.lW.v > 0.4 && b.rW.v > 0.4 && b.lW.y < b.nose.y && b.rW.y < b.nose.y;

const FULL = 12, ZERO = 50; // 誤差 12° 內滿分，50° 以上零分(tight 動作的軀幹是 28°，用來分開平板式與眼鏡蛇式)
const limbScore = (e, zero = ZERO) => Math.max(0, Math.min(1, (zero - Math.abs(e)) / (zero - FULL)));

function scoreAgainst(b, a, key, side, tight) {
  let sum = 0, weight = 0, worst = 1;
  const limbs = {};
  LIMBS.forEach((n, i) => {
    const [p, q] = SEG[n].map((k) => b[k]);
    const seen = Math.min(p.v, q.v) > (side ? 0.2 : 0.35);
    const dir = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    const err = norm(a[i] - dir);
    const isKey = key.includes(n);
    const s = seen ? limbScore(err, tight && n === 'torso' ? 28 : ZERO) : 0;
    limbs[n] = { dir, target: a[i], err, s, seen };
    if (!seen && side && !(isKey && n === 'torso')) return; // 側面時被身體擋住的手腳不扣分
    const w = isKey ? 2 : 1;
    sum += s * w; weight += w;
    if (isKey) worst = Math.min(worst, s);
  });
  // 側身時若看得到的肢段太少，就不算數
  const enough = weight >= 8;
  const score = enough ? Math.round(100 * (0.65 * (sum / weight) + 0.35 * worst)) : 0;
  return { score, limbs, enough };
}

// 側面動作不管朝哪邊、哪隻腳在前都接受，取分數最高的解讀
export function evaluate(b, round) {
  const side = round.view === 'side';
  const swapped = round.key.map(swapName);
  const tries = side
    ? [[round.a, round.key], [swapLR(round.a), swapped], [flipX(round.a), round.key], [otherSide(round.a), swapped]]
    : [[round.a, round.key]];
  return tries.map(([a, k]) => scoreAgainst(b, a, k, side, round.tight)).reduce((x, y) => (y.score > x.score ? y : x));
}

// 找出最需要修正的地方，變成一句中文
export function advice(res, round) {
  const { limbs } = res;
  const side = round.view === 'side';
  const rank = LIMBS.filter((n) => limbs[n].seen && limbs[n].s < 0.75)
    .sort((x, y) => limbs[x].s - limbs[y].s - (round.key.includes(x) ? 0.2 : 0) + (round.key.includes(y) ? 0.2 : 0));
  if (!rank.length) return LIMBS.some((n) => !limbs[n].seen) && !side ? '讓手腳都進到畫面裡' : '很好，維持住';
  const n = rank[0];
  const l = limbs[n];
  const rad = Math.PI / 180;
  const dx = Math.cos(l.target * rad) - Math.cos(l.dir * rad);
  const dy = Math.sin(l.target * rad) - Math.sin(l.dir * rad);
  const move = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? '再抬高一點' : '再放低一點') : dx < 0 ? '再往左一點' : '再往右一點';
  if (n === 'torso') return `上半身${Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? '再立起來一點' : '再放低一點') : dx < 0 ? '再往左一點' : '再往右一點'}`;
  const who = side ? '' : n[0] === 'l' ? '左' : '右';
  const arm = n.endsWith('A');
  const [up, low] = arm ? [n[0] + 'UA', n[0] + 'FA'] : [n[0] + 'Th', n[0] + 'Sh'];
  const bendNow = Math.abs(norm(limbs[up].dir - limbs[low].dir));
  const bendWant = Math.abs(norm(limbs[up].target - limbs[low].target));
  if (limbs[up].seen && limbs[low].seen) {
    if (bendNow - bendWant > 25) return arm ? `${who}手伸直一點` : `${who}腳伸直一點`;
    if (bendWant - bendNow > 25) return arm ? `${who}手肘再彎一點` : `${who}膝蓋再彎一點`;
  }
  return `${who}${arm ? '手' : '腳'}${move}`;
}

// ---------- 用角度推出人形（示範圖、測試都用同一份資料） ----------
const LEN = { torso: 50, UA: 27, FA: 27, Th: 43, Sh: 42 };
export function skeleton(a, view) {
  const at = (p, deg, len) => ({ x: p.x + Math.cos((deg * Math.PI) / 180) * len, y: p.y + Math.sin((deg * Math.PI) / 180) * len });
  const g = Object.fromEntries(LIMBS.map((n, i) => [n, a[i]]));
  const [sw, hw] = view === 'side' ? [1.5, 1.5] : [15, 9];
  const s = { mH: { x: 0, y: 0 } };
  s.mS = at(s.mH, g.torso, LEN.torso);
  const across = g.torso - 90; // 垂直於軀幹，指向左側
  s.lS = at(s.mS, across, sw); s.rS = at(s.mS, across, -sw);
  s.lH = { x: -hw, y: 0 }; s.rH = { x: hw, y: 0 };
  for (const c of ['l', 'r']) {
    s[c + 'E'] = at(s[c + 'S'], g[c + 'UA'], LEN.UA);
    s[c + 'W'] = at(s[c + 'E'], g[c + 'FA'], LEN.FA);
    s[c + 'K'] = at(s[c + 'H'], g[c + 'Th'], LEN.Th);
    s[c + 'A'] = at(s[c + 'K'], g[c + 'Sh'], LEN.Sh);
  }
  s.neck = at(s.mS, g.torso, 9);
  s.head = at(s.mS, g.torso, 22);
  return s;
}
