import test from 'node:test';
import assert from 'node:assert/strict';
import { POSES, COURSES, LEVELS, buildRounds, skeleton, toBody, evaluate, advice, inFrame, handsUp } from '../js/poses.js';

const IDX = { lS: 11, rS: 12, lE: 13, rE: 14, lW: 15, rW: 16, lH: 23, rH: 24, lK: 25, rK: 26, lA: 27, rA: 28 };
// 角度 → 假的 MediaPipe 輸出(未鏡像、0~1)
function landmarks(a, view, w = 1200, h = 900) {
  const s = skeleton(a, view);
  const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 1 }));
  const put = (i, p) => (lm[i] = { x: 1 - (w / 2 + p.x * 2.5) / w, y: (h / 2 + p.y * 2.5) / h, visibility: 1 });
  for (const k in IDX) put(IDX[k], s[k]);
  put(0, s.head);
  return lm;
}
const body = (a, view) => toBody(landmarks(a, view), 1200, 900);
const all = buildRounds(Object.keys(POSES));

test('每個動作做對時接近滿分', () => {
  for (const r of all) assert.ok(evaluate(body(r.a, r.view), r).score >= 98, r.name + r.side);
});

test('做別的動作不會過關（連最輕鬆的難度也不行）', () => {
  const bad = [];
  for (const r of all) for (const o of all) {
    if (o === r) continue;
    const { score } = evaluate(body(o.a, o.view), r);
    if (score >= LEVELS.easy.pass) bad.push(`${r.name}${r.side} ← ${o.name}${o.side} ${score}`);
  }
  assert.deepEqual(bad, []);
});

test('單純站著不會通過山式以外的動作', () => {
  const b = body(POSES.mountain.a, 'front');
  for (const r of all) if (r.id !== 'mountain') assert.ok(evaluate(b, r).score < LEVELS.easy.pass, r.name);
});

test('每個肢段偏 10 度仍然能過最難的難度', () => {
  for (const r of all) {
    const a = r.a.map((d, i) => d + (i % 2 ? 10 : -10));
    assert.ok(evaluate(body(a, r.view), r).score >= LEVELS.hard.pass, r.name);
  }
});

test('側面動作朝左朝右都接受', () => {
  for (const r of all.filter((x) => x.view === 'side')) {
    assert.ok(evaluate(body(r.a.map((d) => 180 - d), 'side'), r).score >= 98, r.name);
  }
});

test('提示的左右與方向正確（鏡像：玩家左手在畫面左邊）', () => {
  const star = buildRounds(['star'])[0];
  const a = [...star.a]; a[1] = 120; a[2] = 120; // 左手垂得太低
  assert.equal(advice(evaluate(body(a, 'front'), star), star), '左手再抬高一點');
  const w2 = buildRounds(['warrior2'])[0];
  const c = [...w2.a]; c[5] = 115; c[6] = 115; // 左腳沒彎
  assert.equal(advice(evaluate(body(c, 'front'), w2), w2), '左膝蓋再彎一點');
});

test('入鏡與舉手判斷', () => {
  const up = body(POSES.upward.a, 'front');
  assert.ok(inFrame(up, 1200, 900) && handsUp(up));
  assert.ok(!handsUp(body(POSES.mountain.a, 'front')));
  up.lA.y = 950;
  assert.ok(!inFrame(up, 1200, 900));
});

test('課程裡的動作都存在', () => {
  for (const c of COURSES) for (const id of c.list) assert.ok(POSES[id], id);
});
