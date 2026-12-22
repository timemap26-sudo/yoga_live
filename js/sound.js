// 語音提示與音效（全部即時合成，沒有音檔）
let ctx = null;
export let on = true;
export const silence = () => window.speechSynthesis?.cancel();
export function setOn(v) { on = v; if (!v) silence(); }

// iPadOS 規定要在使用者點擊時啟動聲音
export function unlock() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) { ctx ??= new AC(); ctx.resume?.().catch(() => {}); }
}

function note(freq, at = 0, len = 0.5, vol = 0.16) {
  if (!on || !ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + len + 0.05);
}
const SCALE = [0, 2, 4, 7, 9]; // 五聲音階
const pitch = (i) => 261.6 * 2 ** ((SCALE[i % 5] + 12 * Math.floor(i / 5)) / 12);
export const petal = (i) => note(pitch(i), 0, 0.7);
export const done = () => [5, 7, 9, 10].forEach((n, i) => note(pitch(n), i * 0.09, 1.1, 0.14));
export const missed = () => [4, 2].forEach((n, i) => note(pitch(n), i * 0.16, 0.6, 0.1));

let voice = null;
export function say(text) {
  if (!on || !window.speechSynthesis) return;
  voice ??= speechSynthesis.getVoices().find((v) => /zh[-_]TW/i.test(v.lang)) || null;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-TW'; u.rate = 0.95;
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}
