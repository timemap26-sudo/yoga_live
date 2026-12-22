// 鏡頭 + MediaPipe 姿勢辨識
const DIR = new URL('../vendor/mediapipe-1.2.3/', import.meta.url).href;
const FILES = { wasm: ['vision_wasm_internal.wasm', 14665716], model: ['pose_landmarker_full.task', 9398198] };
export const TOTAL_MB = (FILES.wasm[1] + FILES.model[1]) / 1e6;

let assets = null;   // 下載好的檔案
let landmarker = null;
let forceCPU = new URLSearchParams(location.search).has('cpu');

async function download(onBytes) {
  const got = {};
  const one = async (key) => {
    const res = await fetch(DIR + FILES[key][0]);
    if (!res.ok) throw new Error(`下載失敗 ${res.status}`);
    const chunks = [];
    const reader = res.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      got[key] = (got[key] || 0) + value.length;
      onBytes(((got.wasm || 0) + (got.model || 0)) / 1e6);
    }
    return new Blob(chunks, { type: key === 'wasm' ? 'application/wasm' : 'application/octet-stream' });
  };
  const [wasm, model] = await Promise.all([one('wasm'), one('model')]);
  return { wasm: URL.createObjectURL(wasm), model: new Uint8Array(await model.arrayBuffer()) };
}

export async function loadEngine(onBytes) {
  if (landmarker) return;
  assets ??= await download(onBytes);
  const { PoseLandmarker } = await import(DIR + 'vision_bundle.mjs');
  const fileset = { wasmLoaderPath: DIR + 'vision_wasm_internal.js', wasmBinaryPath: assets.wasm };
  const make = (delegate) => PoseLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetBuffer: assets.model.slice(), delegate },
    runningMode: 'VIDEO', numPoses: 1,
    minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5,
  });
  if (!forceCPU) {
    try { landmarker = await make('GPU'); return; } catch (e) { console.warn('GPU 無法使用，改用 CPU', e); forceCPU = true; }
  }
  landmarker = await make('CPU');
}

let fails = 0, switching = false, lastStamp = 0;
// 回傳 33 個點；沒有人是 null;這一格沒有結果是 undefined
export function detect(video) {
  if (!landmarker || switching) return undefined;
  try {
    lastStamp = Math.max(lastStamp + 1, performance.now());
    const res = landmarker.detectForVideo(video, lastStamp);
    fails = 0;
    return res.landmarks[0] || null;
  } catch (e) {
    if (++fails > 10 && !forceCPU) { // GPU 中途壞掉就換 CPU
      forceCPU = true; switching = true; landmarker = null;
      loadEngine(() => {}).catch(console.error).finally(() => { switching = false; });
    }
    return undefined;
  }
}

// ---------- 鏡頭 ----------
let stream = null;
export async function openCamera(video) {
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('no camera api'), { name: 'NoCameraAPI' });
  closeCamera(video);
  stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 }, frameRate: { ideal: 30 } },
  });
  video.srcObject = stream;
  await video.play();
}
export function closeCamera(video) {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  video.srcObject = null;
}
export const cameraAlive = () => !!stream && stream.getVideoTracks().every((t) => t.readyState === 'live' && !t.muted);

let lock = null;
export async function keepAwake(on) {
  try {
    if (on) lock = await navigator.wakeLock?.request('screen');
    else { await lock?.release(); lock = null; }
  } catch { /* 低電量模式會拒絕，不影響遊戲 */ }
}
