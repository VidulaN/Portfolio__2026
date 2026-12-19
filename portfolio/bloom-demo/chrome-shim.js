// Demo-only stand-in for the Chrome extension APIs, so Bloom's real popup code runs in a normal web page.
// The extension's background.js was not available, so activity scoring here is simulated (see message handler).
(function(){
 const K='bloomDemoData',read=()=>{try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}},write=d=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}};
 let mem=read();
 const hash=s=>{let h=0;for(let i=0;i<s.length;i++){h=((h<<5)-h)+s.charCodeAt(i);h|=0}return h.toString(36)};
 const day=n=>new Date(Date.now()-n*864e5).toISOString(),today=()=>new Date().toISOString().split('T')[0];
 const blank=()=>({user:null,garden:[],today:{date:today(),flowerChosen:null,activityScore:0,sitesVisited:[],minutesActive:0},emailLog:[],settings:{emails:true,notifs:true}});
 window.chrome={storage:{local:{get:async()=>({bloomData:mem||blank()}),set:async o=>{if(o&&o.bloomData){mem=o.bloomData;write(mem)}}}},
  runtime:{sendMessage:()=>Promise.reject(new Error('no background in demo')),onMessage:{addListener(){}}},
  alarms:{create(){},onAlarm:{addListener(){}}},notifications:{create(){}},tabs:{query:async()=>[]}};
 const seed=()=>{mem={user:{name:'Demo Gardener',email:'demo@bloom.app',passwordHash:hash('demo123'),createdAt:day(6),streak:4,totalFlowers:4,daysActive:6},
  garden:[['rose','#e8445c','Rose','🌹',4],['tulip','#ff8fa3','Tulip','🌷',3],['sunflower','#f5c842','Sunflower','🌻',2],['orchid','#9b59b6','Orchid','🌸',1]].map(f=>({type:f[0],color:f[1],name:f[2],emoji:f[3],plantedAt:day(f[4])})),
  today:{date:today(),flowerChosen:{type:'daisy',color:'#fff5e0',name:'Daisy',emoji:'🌼',plantedAt:new Date().toISOString()},activityScore:20,sitesVisited:['example.org','news.example'],minutesActive:4},
  emailLog:[{subject:'🌸 Your Orchid survived!',body:'Sample message. Emails are simulated in Bloom and would use a real email service in production.',date:today()}],settings:{emails:true,notifs:true}};write(mem)};
 // popup.js calls loadState() but the uploaded copy never defines it, so the demo provides it here.
 window.loadState=async function(){const d=await getState();if(d)state=d};
 addEventListener('message',e=>{const a=e.data&&e.data.bloomDemo;if(!a)return;
  if(a==='seed'){seed();location.reload();return}
  if(a==='reset'){try{localStorage.removeItem(K)}catch(_){}mem=null;location.reload();return}
  if(!mem||!mem.user||!mem.today)return;const t=mem.today;
  if(a==='minutes')t.minutesActive=(t.minutesActive||0)+5;
  if(a==='site'){const n=['wikipedia.org','github.com','khanacademy.org','bbc.co.uk','nature.com','ted.com'],d=n.find(x=>!t.sitesVisited.includes(x));if(d)t.sitesVisited.push(d)}
  t.activityScore=Math.min(100,t.minutesActive*2.5+t.sitesVisited.length*5);write(mem);
  if(typeof currentScreen!=='undefined'&&currentScreen==='home')renderHome()});
})();
