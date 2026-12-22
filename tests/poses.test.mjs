import test from 'node:test';
import assert from 'node:assert/strict';
import { POSES, COURSES, LEVELS, buildRounds, toBody, evaluate, advice, inFrame, handsUp, target, stature } from '../js/poses.js';
import { landmarks } from './synth.mjs';

const body = (a, view, extra) => toBody(landmarks({ a, view, ...extra }), 1200, 900);
const pose = (t) => body(t.a, t.view, t);
const all = buildRounds(Object.keys(POSES).filter((k) => !POSES[k].frames));
const flows = buildRounds(Object.keys(POSES).filter((k) => POSES[k].frames));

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

const base = stature(body(POSES.mountain.a, 'front'));

test('八段錦：八式，每個定點做對時接近滿分', () => {
  assert.equal(flows.length, 8);
  for (const r of flows) r.frames.forEach((_, i) => {
    const t = target(r, i);
    assert.ok(evaluate(pose(t), t, base).score >= 98, `${r.name} ${t.cue}`);
  });
});

test('八段錦：停在同一個定點不會一直往下跳', () => {
  for (const r of flows) r.frames.forEach((_, i) => {
    const t = target(r, i), stay = target(r, i + 1);
    const { score } = evaluate(pose(stay), t, base);
    assert.ok(score < LEVELS.easy.pass, `${r.name}：${stay.cue} → ${t.cue} ${score}`);
  });
});

test('八段錦：站著不動無法完成任何一式', () => {
  const b = body(POSES.mountain.a, 'front');
  for (const r of flows) assert.ok(r.frames.some((_, i) => evaluate(b, target(r, i), base).score < LEVELS.easy.pass), r.name);
});

test('八段錦：每個肢段偏 10 度仍然能過最難的難度', () => {
  for (const r of flows) r.frames.forEach((_, i) => {
    const t = target(r, i);
    const b = pose({ ...t, a: t.a.map((d, j) => d + (j % 2 ? 10 : -10)) });
    const own = t.rise === undefined ? base : null; // 歪斜會改變身高，踮腳另外測
    if (t.rise === undefined) assert.ok(evaluate(b, t, own).score >= LEVELS.hard.pass, `${r.name} ${t.cue}`);
  });
});

test('轉頭與踮腳的提示', () => {
  const look = target(POSES.bd4, 0);
  assert.equal(advice(evaluate(pose({ ...look, look: '' }), look), look), '頭再往左轉一點');
  const up = target(POSES.bd8, 1);
  assert.equal(advice(evaluate(pose({ ...up, rise: 0 }), up, base), up), '腳跟再踮高一點');
});
