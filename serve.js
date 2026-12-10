// 本機靜態伺服器（支援影片 Range 請求）：node posture-coach/serve.js → http://localhost:5188/
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'www'),port=+process.env.PORT||5188;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm','.mov':'video/quicktime','.wasm':'application/wasm','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.task':'application/octet-stream'};
http.createServer((req,res)=>{
  let p=decodeURIComponent(new URL(req.url,'http://x').pathname);if(p==='/')p='/index.html';
  const f=path.join(root,path.normalize(p));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('not found')}
  const size=fs.statSync(f).size,type=types[path.extname(f).toLowerCase()]||'application/octet-stream',m=/bytes=(\d*)-(\d*)/.exec(req.headers.range||'');
  if(m){const s=m[1]?+m[1]:0,e=m[2]?+m[2]:size-1;
    res.writeHead(206,{'Content-Type':type,'Content-Range':`bytes ${s}-${e}/${size}`,'Accept-Ranges':'bytes','Content-Length':e-s+1});
    return fs.createReadStream(f,{start:s,end:e}).pipe(res)}
  res.writeHead(200,{'Content-Type':type,'Content-Length':size,'Accept-Ranges':'bytes'});fs.createReadStream(f).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log(`posture-coach: http://localhost:${port}/`));
