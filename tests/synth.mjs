// 角度 → 假的 MediaPipe 輸出（未鏡像、0~1），給單元測試與瀏覽器測試共用
import { skeleton } from '../js/poses.js';
const IDX = { lS: 11, rS: 12, lE: 13, rE: 14, lW: 15, rW: 16, lH: 23, rH: 24, lK: 25, rK: 26, lA: 27, rA: 28 };
export function landmarks({ a, view, look, rise }, w = 1200, h = 900) {
  const s = skeleton(a, view);
  const up = rise ? 5 : 0;
  const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 1 }));
  const put = (i, x, y) => (lm[i] = { x: 1 - (w / 2 + x * 2.5) / w, y: (h / 2 + (y - up) * 2.5) / h, visibility: 1 });
  for (const k in IDX) put(IDX[k], s[k].x, s[k].y);
  put(0, s.head.x + (look === 'left' ? -6 : look === 'right' ? 6 : 0), s.head.y);
  put(7, s.head.x - 8, s.head.y); put(8, s.head.x + 8, s.head.y);
  put(31, s.lA.x - 6, s.lA.y + 5 + up); put(32, s.rA.x + 6, s.rA.y + 5 + up);
  return lm;
}
