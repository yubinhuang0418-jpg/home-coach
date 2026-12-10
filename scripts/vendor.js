// 把第三方程式庫與姿勢模型放進 www/，讓 App 完全離線可用
const fs = require('fs'), path = require('path'), https = require('https');
const root = path.join(__dirname, '..'), www = path.join(root, 'www'), nm = path.join(root, 'node_modules');
const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };

copy(path.join(nm, '@mediapipe/tasks-vision/vision_bundle.mjs'), path.join(www, 'vendor/vision_bundle.js'));
for (const f of fs.readdirSync(path.join(nm, '@mediapipe/tasks-vision/wasm')))
  copy(path.join(nm, '@mediapipe/tasks-vision/wasm', f), path.join(www, 'vendor/wasm', f));
copy(path.join(nm, 'mp4-muxer/build/mp4-muxer.mjs'), path.join(www, 'vendor/mp4-muxer.js'));
copy(path.join(nm, 'jspdf/dist/jspdf.umd.min.js'), path.join(www, 'vendor/jspdf.umd.min.js'));
copy(path.join(nm, 'html2canvas/dist/html2canvas.min.js'), path.join(www, 'vendor/html2canvas.min.js'));

const models = ['lite', 'heavy'];
const get = (url, dest) => new Promise((res, rej) => {
  https.get(url, r => {
    if (r.statusCode >= 300 && r.headers.location) return get(r.headers.location, dest).then(res, rej);
    if (r.statusCode !== 200) return rej(new Error(url + ' → ' + r.statusCode));
    const tmp = dest + '.part', w = fs.createWriteStream(tmp);
    r.pipe(w); w.on('finish', () => { w.close(); fs.renameSync(tmp, dest); res(); });
  }).on('error', rej);
});
(async () => {
  fs.mkdirSync(path.join(www, 'models'), { recursive: true });
  for (const m of models) {
    const dest = path.join(www, 'models', `pose_landmarker_${m}.task`);
    if (fs.existsSync(dest)) continue;
    console.log('下載模型', m);
    await get(`https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${m}/float16/1/pose_landmarker_${m}.task`, dest);
  }
  console.log('vendor 完成');
})().catch(e => { console.error(e); process.exit(1); });
