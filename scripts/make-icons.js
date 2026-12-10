// 產生 App 圖示與啟動畫面原始圖（之後交給 @capacitor/assets 轉成各尺寸）
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const out = path.join(__dirname, '..', 'assets'); fs.mkdirSync(out, { recursive: true });

// 一個人舉手站立，關節以姿勢偵測點表示
const figure = (cx, cy, s) => {
  const P = { head: [0, -330], neck: [0, -230], hip: [0, 40], lsh: [-95, -215], rsh: [95, -215], lel: [-175, -330], rel: [175, -330],
    lwr: [-215, -460], rwr: [215, -460], lhp: [-65, 50], rhp: [65, 50], lkn: [-95, 230], rkn: [95, 230], lan: [-110, 410], ran: [110, 410] };
  const p = k => [cx + P[k][0] * s, cy + P[k][1] * s];
  const L = [['lsh','rsh'],['lsh','lel'],['lel','lwr'],['rsh','rel'],['rel','rwr'],['lsh','lhp'],['rsh','rhp'],['lhp','rhp'],['lhp','lkn'],['lkn','lan'],['rhp','rkn'],['rkn','ran']];
  const lines = L.map(([a, b]) => `<line x1="${p(a)[0]}" y1="${p(a)[1]}" x2="${p(b)[0]}" y2="${p(b)[1]}"/>`).join('');
  const dots = Object.keys(P).filter(k => !['head','neck','hip'].includes(k)).map(k => `<circle cx="${p(k)[0]}" cy="${p(k)[1]}" r="${30 * s}"/>`).join('');
  const [hx, hy] = p('head');
  return `<g stroke="#2dd4bf" stroke-width="${44 * s}" stroke-linecap="round">${lines}</g>
    <g fill="#ffffff">${dots}</g><circle cx="${hx}" cy="${hy}" r="${78 * s}" fill="none" stroke="#2dd4bf" stroke-width="${40 * s}"/>`;
};
const bg = (w, h) => `<defs><radialGradient id="g" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#1f3a2f"/><stop offset="1" stop-color="#0c1310"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>`;
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);

(async () => {
  await sharp(svg(1024, 1024, bg(1024, 1024) + figure(512, 540, 0.8))).png().toFile(path.join(out, 'icon-only.png'));
  await sharp(svg(1024, 1024, figure(512, 545, 0.62))).png().toFile(path.join(out, 'icon-foreground.png'));
  await sharp(svg(1024, 1024, bg(1024, 1024))).png().toFile(path.join(out, 'icon-background.png'));
  const splash = svg(2732, 2732, bg(2732, 2732) + figure(1366, 1366, 1.1));
  await sharp(splash).png().toFile(path.join(out, 'splash.png'));
  await sharp(splash).png().toFile(path.join(out, 'splash-dark.png'));
  // 商店用 512×512 圖示、1024×500 主題圖
  await sharp(path.join(out, 'icon-only.png')).resize(512, 512).png().toFile(path.join(out, 'play-icon-512.png'));
  await sharp(svg(1024, 500, bg(1024, 500) + figure(250, 270, 0.42) +
    `<text x="470" y="235" font-family="Microsoft JhengHei,Noto Sans TC,sans-serif" font-size="68" font-weight="700" fill="#e8efe9">居家動作教練</text>
     <text x="472" y="305" font-family="Microsoft JhengHei,Noto Sans TC,sans-serif" font-size="32" fill="#8fd3b4">鏡頭看姿勢・自動計次・逐下評分</text>`)).png().toFile(path.join(out, 'play-feature-1024x500.png'));
  console.log('icons ok');
})();

// 網頁 App（PWA）圖示
(async () => {
  const dir = path.join(__dirname, '..', 'www', 'icons'); fs.mkdirSync(dir, { recursive: true });
  const full = svg(1024, 1024, bg(1024, 1024) + figure(512, 540, 0.8));
  const maskable = svg(1024, 1024, bg(1024, 1024) + figure(512, 545, 0.62)); // 內容留在安全區
  for (const s of [192, 512]) await sharp(full).resize(s, s).png().toFile(path.join(dir, `icon-${s}.png`));
  await sharp(maskable).resize(512, 512).png().toFile(path.join(dir, 'maskable-512.png'));
  await sharp(full).resize(180, 180).png().toFile(path.join(dir, 'apple-touch-icon.png'));
  await sharp(full).resize(32, 32).png().toFile(path.join(dir, 'favicon-32.png'));
  console.log('pwa icons ok');
})();
