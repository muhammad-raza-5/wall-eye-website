import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root=resolve(process.argv[2]||'public');
const port=Number(process.env.PORT||5173);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp4':'video/mp4','.ttf':'font/ttf','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'};
createServer(async(req,res)=>{
  try {
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    let file=resolve(root,'.'+pathname);
    if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403);return res.end('Forbidden');}
    let info=await stat(file);if(info.isDirectory()){file=resolve(file,'index.html');info=await stat(file);}
    if(!info.isFile())throw new Error('Not a file');
    res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Accept-Ranges','bytes');
    if(req.headers.range && extname(file)==='.mp4'){
      const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if(m){const start=m[1]?Number(m[1]):Math.max(0,info.size-Number(m[2]));const end=m[1]&&m[2]?Math.min(Number(m[2]),info.size-1):info.size-1;
        if(start>end||start>=info.size){res.writeHead(416,{'Content-Range':'bytes */'+info.size});return res.end();}
        res.writeHead(206,{'Content-Range':'bytes '+start+'-'+end+'/'+info.size,'Content-Length':end-start+1});return req.method==='HEAD'?res.end():createReadStream(file,{start,end}).pipe(res);
      }
    }
    res.setHeader('Content-Length',info.size);res.writeHead(200);if(req.method==='HEAD')return res.end();createReadStream(file).pipe(res);
  } catch {res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('Page not found');}
}).listen(port,'0.0.0.0',()=>console.log('WALL-EYE website: http://localhost:'+port));
