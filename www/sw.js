// 離線快取：頁面「先連網、失敗用快取」，程式庫與模型「先用快取」
// 部署時 GitHub Actions 會把 __BUILD__ 換成版本號，讓舊快取自動清掉
const VERSION = '__BUILD__';
const CACHE = 'home-coach-' + VERSION;
const SHELL = [
  './', 'index.html', 'analyze.html', 'privacy.html', 'native.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png',
  'vendor/vision_bundle.js', 'vendor/mp4-muxer.js', 'vendor/jspdf.umd.min.js', 'vendor/html2canvas.min.js',
  'models/pose_landmarker_lite.task' // 即時陪練用的模型先存好；精準模型第一次用到時再存
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('home-coach-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range')) return;

  // 頁面：先連網（拿到最新版），離線時用快取
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }

  // 其他檔案（程式庫、wasm、模型、圖示）：先用快取，沒有就下載並存起來
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
