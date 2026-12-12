const V='mostanadati-v5';
const SHELL=['./','./index.html','./manifest.json'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==='navigate'){
      // يفتح فوراً من النسخة المحفوظة، ويحدّثها في الخلفية للمرة القادمة
      e.respondWith(caches.open(V).then(async c=>{
        const m=await c.match('./index.html')||await c.match('./');
        const net=fetch(r).then(res=>{if(res.ok)c.put('./index.html',res.clone());return res});
        if(m){e.waitUntil(net.catch(()=>{}));return m}
        return Promise.race([net,new Promise((_,j)=>setTimeout(()=>j(new Error('t')),8000))]).catch(()=>new Response('<div dir="rtl" style="font-family:sans-serif;padding:30px;text-align:center"><h3>تعذر تحميل التطبيق</h3><p>افتحه مرة واحدة وأنت متصل بالإنترنت ليعمل بعدها دون اتصال.</p><button onclick="location.reload()" style="height:44px;padding:0 24px;border:0;border-radius:12px;background:#c8693a;color:#fff;font-size:15px">إعادة المحاولة</button></div>',{headers:{'Content-Type':'text/html;charset=utf-8'}}));
      }));
      return;
    }
    e.respondWith(caches.open(V).then(async c=>{
      const m=await c.match(r);
      const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res});
      if(m){e.waitUntil(net.catch(()=>{}));return m}
      return net;
    }));
    return;
  }
  // الخطوط ومكتبة PDF: من الذاكرة فوراً، ولا ننتظر الشبكة أكثر من 3 ثوانٍ
  if(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.host)){
    e.respondWith(caches.open(V).then(async c=>{
      const m=await c.match(r);
      const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res});
      if(m){e.waitUntil(net.catch(()=>{}));return m}
      return Promise.race([net,new Promise((_,j)=>setTimeout(()=>j(new Error('t')),3000))]).catch(()=>new Response('',{status:504}));
    }));
  }
});
