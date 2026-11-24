import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=process.cwd();
const folder='design/04f-14-east-lower-layered-art';
const outDir=path.join(root,folder,'evidence');
fs.mkdirSync(outDir,{recursive:true});
const allowed=new Set([
 'ncc14-proposed-over-master-no-added-actors-closeup-873x660.png',
 'ncc14-actors-current-closeup-873x660.png',
 'ncc14-actors-design-alt-closeup-873x660.png',
 'ncc14-current-vs-alt-actors-closeup-1746x660.png',
 'ncc14-master-vs-proposed-closeup-1746x660.png',
 'ncc14-full-club-master-1080x1920.png',
 'ncc14-proposed-over-master-no-added-actors-1080x1920.png',
 'ncc14-full-club-proposed-1080x1920.png',
 'ncc14-full-club-master-vs-proposed-2160x1920.png',
 'ncc14-mobile-master-360x640.png',
 'ncc14-mobile-proposed-360x640.png',
 'ncc14-mobile-master-vs-proposed-720x640.png',
 'ncc14-anchor-deck-rail-debug-873x660.png',
 ...['01-rear-wall','02-windows-illumination','03-standing-deck','04-structural-fascia','05-ornamental-front-rail','06-foreground-occlusion-trim'].map(x=>'layer-'+x+'-941x1672.png')
]);
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.png':'image/png','.json':'application/json; charset=utf-8','.md':'text/markdown; charset=utf-8','.ora':'application/octet-stream'};
function send(res,code,text,type='text/plain; charset=utf-8'){res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'});res.end(text);}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 if(req.method==='GET'&&url.pathname==='/healthz')return send(res,200,JSON.stringify({ok:true,root,folder}),'application/json; charset=utf-8');
 if(req.method==='POST'&&url.pathname.startsWith('/capture/')){
  const name=decodeURIComponent(url.pathname.slice('/capture/'.length));
  if(!allowed.has(name))return send(res,403,'capture name is not allowed');
  const chunks=[];let length=0;
  req.on('data',c=>{length+=c.length;if(length>18_000_000){req.destroy();}else chunks.push(c);});
  req.on('end',()=>{
   const data=Buffer.concat(chunks);
   if(data.length<24||data.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')return send(res,400,'invalid PNG');
   const w=data.readUInt32BE(16),h=data.readUInt32BE(20);
   if(w<1||h<1||w>2400||h>2400)return send(res,400,'unexpected PNG size');
   const out=path.join(outDir,name);fs.writeFileSync(out,data);
   return send(res,200,JSON.stringify({saved:path.relative(root,out),width:w,height:h,bytes:data.length}),'application/json; charset=utf-8');
  });
  return;
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,'method not allowed');
 let pathname=decodeURIComponent(url.pathname);
 if(pathname==='/')pathname='/'+folder+'/mockup.html';
 const target=path.resolve(root,'.'+pathname);
 if(!target.startsWith(path.resolve(root)+path.sep))return send(res,403,'path outside workspace');
 fs.stat(target,(error,stat)=>{
  if(error||!stat.isFile())return send(res,404,'not found');
  res.writeHead(200,{'Content-Type':mime[path.extname(target).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'});
  if(req.method==='HEAD')return res.end();
  fs.createReadStream(target).pipe(res);
 });
});
const arg=process.argv.indexOf('--port');
const port=arg>=0?Number(process.argv[arg+1]):8814;
server.listen(port,'127.0.0.1',()=>console.log('04F-14 design-only capture server on http://127.0.0.1:'+port+'/'+folder+'/mockup.html'));
