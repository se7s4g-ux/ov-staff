self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{});
// v3 web push
const OV_API='https://script.google.com/macros/s/AKfycbyyIzo-oMaXZFVEDI5L86KQxCbEOqnEIhG-SUr3ADdV-C_T9hk7wi371hmpHLrt-Xdi/exec';
const OV_ICON='https://lh3.googleusercontent.com/d/122NGWywSH0FeaOUB1jJk1t4rxB6peuEc=s512#.png';
self.addEventListener('push',e=>{
  e.waitUntil((async()=>{
    let shown=0;
    try{
      const r=await fetch(OV_API+'?api=list&_='+Date.now());
      const list=await r.json();
      const now=Date.now();
      const fresh=(Array.isArray(list)?list:[]).filter(x=>x&&now-x.ts<120000).sort((a,b)=>a.ts-b.ts).slice(-3);
      for(const x of fresh){
        const title=(x.type==='order'?'🛎 طلب جديد':x.type==='waiter'?'🔔 نداء نادل':'🧾 طلب فاتورة')+' — طاولة '+x.table;
        let body='افتح التطبيق';
        if(x.type==='order'&&x.items&&x.items.length){ body=x.items.map(i=>i.q+'× '+i.n).join('، ')+' — '+x.total+' ر.س'; }
        else if(x.type==='bill'&&x.items&&x.items[0]){ body='الدفع: '+x.items[0].n; }
        await self.registration.showNotification(title,{body:body,tag:'ov-'+x.id,renotify:false,requireInteraction:true,vibrate:[300,120,300,120,300],icon:OV_ICON,lang:'ar',dir:'rtl'});
        shown++;
      }
    }catch(err){}
    if(!shown){
      await self.registration.showNotification('OV — تنبيه جديد',{body:'افتح التطبيق',tag:'ov-generic',renotify:true,requireInteraction:true,vibrate:[300,120,300,120,300],icon:OV_ICON,lang:'ar',dir:'rtl'});
    }
  })());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of cs){ if('focus' in c){ try{ await c.focus(); return; }catch(err){} } }
    await self.clients.openWindow('./');
  })());
});
