// 網頁 App、Android App（Capacitor）與一般瀏覽器共用的功能：
// 語音、存檔分享、螢幕常亮、離線快取、安裝到主畫面
(function () {
  const Cap = window.Capacitor;
  const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
  const plug = name => (isNative ? Cap.registerPlugin(name) : null);
  const TTS = plug('TextToSpeech'), FS = plug('Filesystem'), Share = plug('Share');

  async function speak(text) {
    if (!text) return;
    if (TTS) {
      try { await TTS.stop(); await TTS.speak({ text, lang: 'zh-TW', rate: 1.0, volume: 1.0, category: 'playback' }); } catch (e) { console.warn(e); }
      return;
    }
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-TW'; u.rate = 1.05; speechSynthesis.speak(u);
  }

  const toBase64 = blob => new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob);
  });
  const isTouch = matchMedia('(pointer:coarse)').matches;

  // Android App：寫入暫存後開分享選單；手機瀏覽器：系統分享（可存到相簿／檔案）；電腦：直接下載
  async function saveFile(blob, filename) {
    if (FS && Share) {
      const safe = filename.replace(/[\\/:*?"<>|\s]+/g, '_');
      const w = await FS.writeFile({ path: safe, data: await toBase64(blob), directory: 'CACHE' });
      await Share.share({ title: filename, files: [w.uri] });
      return;
    }
    if (isTouch && navigator.canShare) {
      const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
      if (navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: filename }); return; }
        catch (e) { if (e.name === 'AbortError') return; }
      }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  let lock = null;
  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null); }
      if (!on && lock) { await lock.release(); lock = null; }
    } catch (e) { /* 不支援就略過 */ }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && window.__wantAwake) keepAwake(true); });

  // ---------- 網頁 App：離線快取與安裝 ----------
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (!isNative && 'serviceWorker' in navigator && location.protocol !== 'file:') {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('離線快取註冊失敗', e)));
  }
  let deferred = null;
  function installButton() {
    const host = document.querySelector('header');
    if (!host || isNative || standalone || document.getElementById('installBtn')) return null;
    const b = document.createElement('button');
    b.id = 'installBtn'; b.type = 'button'; b.textContent = '安裝到主畫面';
    b.style.cssText = 'margin-left:auto;background:#6fd3a0;color:#0b1a12;border:0;border-radius:999px;padding:6px 14px;font-weight:700;font-size:13px;cursor:pointer';
    const link = host.querySelector('a'); if (link) link.style.marginLeft = '12px';
    host.insertBefore(b, link || null);
    return b;
  }
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferred = e;
    const b = installButton(); if (!b) return;
    b.onclick = async () => { deferred.prompt(); const r = await deferred.userChoice; if (r.outcome === 'accepted') b.remove(); deferred = null; };
  });
  addEventListener('appinstalled', () => { const b = document.getElementById('installBtn'); if (b) b.remove(); });
  // iPhone／iPad 的 Safari 沒有安裝提示，改成教學
  const iOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (iOS && !standalone) addEventListener('DOMContentLoaded', () => {
    const b = installButton(); if (!b) return;
    b.onclick = () => alert('在 Safari 按下方的「分享」按鈕 ⬆️，再選「加入主畫面」，就能像 App 一樣從桌面開啟。');
  });

  window.App = { isNative, standalone, speak, saveFile, keepAwake };
})();
