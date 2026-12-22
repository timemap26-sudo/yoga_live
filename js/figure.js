// 用骨架角度畫出人形與蓮花(SVG 字串)
import { skeleton, norm } from './poses.js';

const C = { skin: '#dc9a6c', skinB: '#b9784d', top: '#ef5b88', topB: '#c93f6c', leg: '#1f5c70', legB: '#164555', hair: '#3a2530' };
const f = (n) => n.toFixed(1);
const line = (pts, w, c) => `<polyline points="${pts.map((p) => f(p.x) + ',' + f(p.y)).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const mix = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });

// 只回傳內容與邊界，方便嵌進別的場景
export function figureParts(a, view, feet, look) {
  const s = skeleton(a, view);
  const side = view === 'side';
  const footDir = feet || [155, 25];
  const foot = (c, i) => {
    const d = (footDir[i] * Math.PI) / 180;
    return { x: s[c + 'A'].x + Math.cos(d) * 11, y: s[c + 'A'].y + Math.sin(d) * 11 };
  };
  const leg = (c, i, back) => line([s[c + 'A'], foot(c, i)], 7, back ? C.skinB : C.skin)
    + line([s[c + 'K'], s[c + 'A']], 8, back ? C.skinB : C.skin)
    + line([s[c + 'H'], s[c + 'K'], mix(s[c + 'K'], s[c + 'A'], 0.72)], 13, back ? C.legB : C.leg);
  const arm = (c, back) => line([s[c + 'S'], s[c + 'E'], s[c + 'W']], 7.5, back ? C.skinB : C.skin)
    + line([s[c + 'S'], mix(s[c + 'S'], s[c + 'E'], 0.35)], 10, back ? C.topB : C.top);
  const torso = side
    ? line([s.mH, s.mS], 21, C.top) + line([s.mH, mix(s.mH, s.mS, 0.14)], 20, C.leg)
    : `<polygon points="${[s.lS, s.rS, mix(s.rH, s.rS, 0.2), mix(s.lH, s.lS, 0.2)].map((p) => f(p.x) + ',' + f(p.y)).join(' ')}" fill="${C.top}" stroke="${C.top}" stroke-width="9" stroke-linejoin="round"/>` + line([s.lH, s.rH], 15, C.leg);
  // 髮髻在頭的後上方
  const up = Math.atan2(s.head.y - s.mS.y, s.head.x - s.mS.x);
  const bun = { x: s.head.x + Math.cos(up) * 13, y: s.head.y + Math.sin(up) * 13 };
  const face = look === 'left' ? -4.5 : look === 'right' ? 4.5 : 0;
  const head = line([s.mS, s.neck], 8, C.skinB)
    + `<circle cx="${f(bun.x)}" cy="${f(bun.y)}" r="5.5" fill="${C.hair}"/><circle cx="${f(s.head.x)}" cy="${f(s.head.y)}" r="11.5" fill="${C.hair}"/>`
    + `<circle cx="${f(s.head.x - Math.cos(up) * 2.6 + face)}" cy="${f(s.head.y - Math.sin(up) * 2.6)}" r="9.6" fill="${C.skin}"/>`
    + (face ? `<circle cx="${f(s.head.x + face * 3)}" cy="${f(s.head.y + 3.5)}" r="2.4" fill="${C.skin}"/>` : '');
  const armsUp = !side && Math.abs(norm(a[1] + 90)) < 40;
  const svg = side
    ? arm('r', true) + leg('r', 1, true) + leg('l', 0) + torso + head + arm('l')
    : (armsUp ? arm('l') + arm('r') : '') + leg('r', 1) + leg('l', 0) + torso + head + (armsUp ? '' : arm('l') + arm('r'));
  const pts = [...Object.values(s), foot('l', 0), foot('r', 1), bun];
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  return { svg, x0: Math.min(...xs) - 10, x1: Math.max(...xs) + 10, y0: Math.min(...ys) - 9, y1: Math.max(...ys) + 5 };
}

export function figure(round) {
  const p = figureParts(round.a, round.view, round.feet, round.look);
  // 至少用同樣的框，避免橫的動作被放太大
  const w = Math.max(p.x1 - p.x0, 150), h = Math.max(p.y1 - p.y0, 150);
  const cx = (p.x0 + p.x1) / 2, cy = (p.y0 + p.y1) / 2;
  const arrow = (x) => `<path d="M${x} ${f(p.y1 - 4)}v-26m-8 8l8 -9l8 9" fill="none" stroke="#d93d6f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const lift = round.rise ? arrow(-38) + arrow(38) : ''; // 踮腳
  return `<svg viewBox="${f(cx - w / 2)} ${f(cy - h / 2)} ${f(w)} ${f(h)}" aria-hidden="true"><ellipse cx="${f(cx)}" cy="${f(p.y1 - 1)}" rx="${f((p.x1 - p.x0) / 2)}" ry="4" fill="#0b4a4f" opacity=".16"/>${p.svg}${lift}</svg>`;
}

export const PETALS = 12;
const petal = 'M0 -62C15 -76 17 -92 0 -108C-17 -92 -15 -76 0 -62Z';
export function lotus(id) {
  const ring = Array.from({ length: PETALS }, (_, i) =>
    `<g transform="rotate(${(i * 360) / PETALS})"><path class="petal-bg" d="${petal}"/><path class="petal" d="${petal}"/></g>`).join('');
  return `<svg id="${id}" class="lotus" viewBox="-112 -112 224 224" aria-hidden="true">${ring}<circle r="66" class="lotus-core"/></svg>`;
}

export function star(on) {
  return `<svg class="star${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l3 6.4 7 .9-5.100 4.900 1.300 7L12 18l-6.200 3.400 1.300-7L2 9.500l7-.9z"/></svg>`;
}

// 首頁的池塘
function flower(x, y, k) {
  const p = (r, c, s = 1) => `<path d="M0 0C-16 -14 -15 -40 0 -58C15 -40 16 -14 0 0Z" transform="rotate(${r}) scale(${s})" fill="${c}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="5" rx="52" ry="9" fill="#063b41" opacity=".35"/>${p(-78, '#d9447a', 0.95)}${p(78, '#c93a6e', 0.95)}${p(-52, '#ee6f9c')}${p(52, '#e05a8b')}${p(-26, '#f994b6', 1.04)}${p(26, '#f07fa6', 1.04)}${p(0, '#ffc0d3', 1.02)}</g>`;
}
const pad = (x, y, rx, c = '#3f9d63') => {
  const ry = rx * 0.26;
  return `<ellipse cx="${x + rx * 0.05}" cy="${y + ry * 0.38}" rx="${rx}" ry="${ry}" fill="#063b41" opacity=".4"/><path d="M${x} ${y}L${x + rx * 0.72} ${y - ry * 0.69}A${rx} ${ry} 0 1 0 ${x + rx * 0.96} ${y - ry * 0.27}Z" fill="${c}"/><path d="M${x - rx * 0.86} ${y + ry * 0.5}A${rx} ${ry} 0 0 0 ${x + rx * 0.6} ${y + ry * 0.8}" fill="none" stroke="#8fd08a" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
};
export function pond(round) {
  const p = figureParts(round.a, round.view, round.feet);
  const k = 2.35;
  return `<svg viewBox="0 0 800 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9d86"/><stop offset="1" stop-color="#ffe0a3"/></linearGradient>
<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3b58d"/><stop offset=".16" stop-color="#4aa79c"/><stop offset="1" stop-color="#0b565c"/></linearGradient></defs>
<rect width="800" height="620" fill="url(#sky)"/><circle cx="400" cy="330" r="215" fill="#fff0c4"/>
<path d="M0 470C90 400 170 410 250 455C330 400 450 385 540 440C630 395 720 400 800 445V620H0Z" fill="#f0a88c"/>
<path d="M0 530C120 465 210 480 320 525C430 490 560 470 660 510C720 490 770 495 800 505V620H0Z" fill="#c98383"/>
<rect y="560" width="800" height="340" fill="url(#water)"/>
<path d="M250 600H550M290 626H510M215 654H350M470 660H610" stroke="#fff0c4" stroke-width="5" stroke-linecap="round" opacity=".55"/>
${pad(130, 640, 74, '#5aa878')}${pad(690, 632, 62, '#5aa878')}${flower(672, 626, 0.62)}
${pad(400, 770, 205, '#2f8a57')}
<ellipse cx="408" cy="768" rx="62" ry="9" fill="#063b41" opacity=".35"/>
<g transform="translate(400 ${768 - p.y1 * k}) scale(${k})">${p.svg}</g>
${pad(90, 850, 120)}${flower(120, 838, 1.25)}${pad(735, 838, 110)}${flower(700, 868, 0.95)}</svg>`;
}
