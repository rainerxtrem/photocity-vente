// Serveur statique sans dépendance + réception des demandes de démo.
const http=require('http'),fs=require('fs'),path=require('path');
const PUB=path.join(__dirname,'public'),PORT=process.env.PORT||3000,LEADS=process.env.LEADS_FILE||'';
const T={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp4':'video/mp4','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
const SEC={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','X-Frame-Options':'SAMEORIGIN','Permissions-Policy':'camera=(),microphone=(),geolocation=()'};
const hits=new Map();
function limited(ip){const n=Date.now(),a=(hits.get(ip)||[]).filter(t=>n-t<600000);a.push(n);hits.set(ip,a);return a.length>5}
const clean=(s,m)=>String(s??'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,m);
function lead(req,res){
  let b='';req.on('data',c=>{b+=c;if(b.length>8000)req.destroy()});
  req.on('end',()=>{
    const ip=(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim();
    let d;try{d=JSON.parse(b)}catch{return send(res,400,{error:'bad'})}
    if(d.website)return send(res,200,{ok:true}); // honeypot
    if(limited(ip))return send(res,429,{error:'rate'});
    const o={at:new Date().toISOString(),name:clean(d.name,100),email:clean(d.email,160),activity:clean(d.activity,80),plan:clean(d.plan,40),message:clean(d.message,1500)};
    if(!o.name||!/^\S+@\S+\.\S+$/.test(o.email))return send(res,400,{error:'invalid'});
    console.log('LEAD '+JSON.stringify(o));
    if(LEADS)try{fs.appendFileSync(LEADS,JSON.stringify(o)+'\n')}catch(e){console.error('leads file',e.message)}
    send(res,200,{ok:true});
  });
}
function send(res,c,o){res.writeHead(c,{'Content-Type':'application/json',...SEC});res.end(JSON.stringify(o))}
http.createServer((req,res)=>{
  const u=new URL(req.url,'http://x');
  if(u.pathname==='/healthz'){res.writeHead(200);return res.end('ok')}
  if(u.pathname==='/api/lead'&&req.method==='POST')return lead(req,res);
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}
  let p;try{p=decodeURIComponent(u.pathname)}catch{res.writeHead(400);return res.end()}
  if(p.endsWith('/'))p+='index.html';
  const f=path.join(PUB,path.normalize(p));
  if(!f.startsWith(PUB+path.sep)){res.writeHead(403);return res.end()}
  fs.stat(f,(e,s)=>{
    if(e||!s.isFile()){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8',...SEC});return res.end('<h1>404</h1><p><a href="/">Retour à Photocity</a></p>')}
    const ext=path.extname(f),h={'Content-Type':T[ext]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':ext==='.html'?'no-cache':'public, max-age=86400',...SEC};
    const r=req.headers.range&&/bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if(r){let a=r[1]?+r[1]:0,z=r[2]?+r[2]:s.size-1;if(!r[1]&&r[2]){a=s.size-(+r[2]);z=s.size-1}
      if(a>z||a>=s.size){res.writeHead(416,{'Content-Range':`bytes */${s.size}`});return res.end()}
      res.writeHead(206,{...h,'Content-Range':`bytes ${a}-${z}/${s.size}`,'Content-Length':z-a+1});
      return req.method==='HEAD'?res.end():fs.createReadStream(f,{start:a,end:z}).pipe(res)}
    res.writeHead(200,{...h,'Content-Length':s.size});
    req.method==='HEAD'?res.end():fs.createReadStream(f).pipe(res);
  });
}).listen(PORT,'0.0.0.0',()=>console.log('Photocity vente sur :'+PORT));
