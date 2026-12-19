(()=>{
const el=id=>document.getElementById(id);
const canvas=el("motionCanvas"),ctx=canvas.getContext("2d");
const fa=n=>new Intl.NumberFormat("fa-IR",{maximumFractionDigits:2}).format(n);
const num=n=>Number(n).toFixed(2);
let cfg={},path=[],running=false,raf=0,startAt=0,elapsed=0,runData=null,attempts=0,mission=null;
const set=(id,v)=>{el(id).textContent=v};
const vec=(a,b)=>({x:b.x-a.x,y:b.y-a.y});
const mag=v=>Math.hypot(v.x,v.y);
const unit=v=>{const m=mag(v)||1;return{x:v.x/m,y:v.y/m}};
function makePath(){
 const pts=[],kind=el("motionPath").value;
 if(kind==="triangle"){
  const a={x:0,y:0},b={x:4.5,y:0},c={x:2.25,y:3.897};
  for(let i=0;i<=80;i++)pts.push({x:a.x+(b.x-a.x)*i/80,y:a.y+(b.y-a.y)*i/80});
  for(let i=1;i<=80;i++)pts.push({x:b.x+(c.x-b.x)*i/80,y:b.y+(c.y-b.y)*i/80});
  for(let i=1;i<=80;i++)pts.push({x:c.x+(a.x-c.x)*i/80,y:c.y+(a.y-c.y)*i/80});
 }else if(kind==="circle"){
  const f=Number(el("circleFraction").value),end=2*Math.PI*f,R=2;
  for(let i=0;i<=Math.max(30,Math.round(240*f));i++){const t=end*i/Math.max(30,Math.round(240*f));pts.push({x:R*Math.sin(t),y:R*(1-Math.cos(t))});}
 }else{
  const end=4*Math.PI;
  for(let i=0;i<=320;i++){const t=end*i/320,r=.22+.13*t;pts.push({x:r*Math.cos(t)-.22,y:r*Math.sin(t)});}
 }
 let total=0;const cumulative=[0];
 for(let i=1;i<pts.length;i++){total+=mag(vec(pts[i-1],pts[i]));cumulative.push(total);}
 return{pts,cumulative,total};
}
function pointAt(distance){
 const d=Math.max(0,Math.min(distance,path.total));let lo=0,hi=path.cumulative.length-1;
 while(lo<hi){const mid=(lo+hi)>>1;if(path.cumulative[mid]<d)lo=mid+1;else hi=mid;}
 const i=Math.max(1,lo),a=path.pts[i-1],b=path.pts[i],seg=path.cumulative[i]-path.cumulative[i-1],f=seg?(d-path.cumulative[i-1])/seg:0;
 return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
}
function tangentAtEnd(){return unit(vec(path.pts[path.pts.length-2],path.pts[path.pts.length-1]));}
function tangentAtStart(){return unit(vec(path.pts[0],path.pts[1]));}
function getSingleAt(t){
 const a=cfg.friction ? 0.35 : 0,v0=4.2,d=Math.min(path.total,Math.max(0,v0*t-.5*a*t*t)),speed=Math.sqrt(Math.max(0,v0*v0-2*a*d));
 const p=pointAt(d),tan=d>=path.total-.0001?tangentAtEnd():tangentAtStart();
 const pos={x:cfg.origin+p.x,y:p.y};
 return{d,p,pos,speed,velocity:{x:tan.x*speed,y:tan.y*speed}};
}
function singleDuration(){
 const a=cfg.friction ? 0.35 : 0,v=4.2;
 return a===0?path.total/v:(v-Math.sqrt(v*v-2*a*path.total))/a;
}
function dualAt(t){
 const same=el("dualDirection").value==="same",fr=cfg.friction ? 0.18 : 0;
 const vA0=3.4,vB0=same?2.1:-2.6,xA0=same?-7:-6,xB0=same?-1.5:6;
 const aA=fr===0?0:-Math.sign(vA0)*fr,aB=fr===0?0:-Math.sign(vB0)*fr;
 return{xA:xA0+vA0*t+.5*aA*t*t,xB:xB0+vB0*t+.5*aB*t*t,vA:vA0+aA*t,vB:vB0+aB*t,xA0,xB0,vA0,vB0,aA,aB};
}
function dualDuration(){return 4.5;}
function draw(){
 const w=canvas.width,h=canvas.height,scale=Math.min(w/31,h/10.8),ox=w/2,oy=h*.66;
 ctx.clearRect(0,0,w,h);
 const X=x=>ox+x*scale,Y=y=>oy-y*scale;
 ctx.fillStyle="#0b1b29";ctx.fillRect(0,0,w,h);
 ctx.strokeStyle="#183348";ctx.lineWidth=1;
 for(let x=0;x<=w;x+=scale){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
 for(let y=0;y<=h;y+=scale){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
 ctx.strokeStyle="#8ca7b5";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(20,oy);ctx.lineTo(w-20,oy);ctx.stroke();
 ctx.beginPath();ctx.moveTo(ox,20);ctx.lineTo(ox,h-22);ctx.stroke();
 ctx.fillStyle="#9cb5c1";ctx.font="16px Vazirmatn, sans-serif";ctx.fillText("x",w-28,oy-10);ctx.fillText("y",ox+9,26);ctx.fillText("۰",ox+8,oy+22);
 for(let n=-12;n<=12;n+=2){ctx.beginPath();ctx.moveTo(X(n),oy-5);ctx.lineTo(X(n),oy+5);ctx.strokeStyle="#658194";ctx.stroke();ctx.fillStyle="#7692a2";ctx.font="12px Vazirmatn";ctx.fillText(String(n),X(n)-5,oy+22);}
 if(cfg.dual){
  ctx.strokeStyle="#47657a";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(X(-10),oy-36);ctx.lineTo(X(10),oy-36);ctx.stroke();
  const t=running?Math.min(elapsed,dualDuration()):elapsed;
  const d=dualAt(t);
  const drawMover=(x,color,label)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(X(x),oy-36,13,0,Math.PI*2);ctx.fill();ctx.fillStyle="#f3fbfc";ctx.font="bold 15px Vazirmatn";ctx.fillText(label,X(x)-5,oy-61);};
  drawMover(d.xA,"#55e0c9","A");drawMover(d.xB,"#edc77f","B");
  ctx.fillStyle="#93aeba";ctx.font="14px Vazirmatn";ctx.fillText("مسیر مستقیم دو متحرک",30,38);
 }else{
  const origin=cfg.origin;
  ctx.save();ctx.translate(X(origin),oy);
  ctx.beginPath();path.pts.forEach((p,i)=>i?ctx.lineTo(p.x*scale,-p.y*scale):ctx.moveTo(p.x*scale,-p.y*scale));
  ctx.strokeStyle="#2d6e70";ctx.lineWidth=12;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();
  ctx.strokeStyle="#5ce2cf";ctx.lineWidth=4;ctx.stroke();
  const t=running?Math.min(elapsed,singleDuration()):elapsed;
  const d=getSingleAt(t);
  ctx.fillStyle="#edc77f";ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#5ce2cf";ctx.beginPath();ctx.arc(d.p.x*scale,-d.p.y*scale,13,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#e5f6f4";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(d.p.x*scale,-d.p.y*scale);ctx.lineTo(d.p.x*scale+d.velocity.x*9,-d.p.y*scale-d.velocity.y*9);ctx.stroke();
  ctx.restore();
  ctx.fillStyle="#edc77f";ctx.font="13px Vazirmatn";ctx.fillText("نقطه شروع",Math.max(18,X(origin)-75),oy-18);
  ctx.fillStyle="#5ce2cf";ctx.fillText("متحرک",Math.min(w-80,X(origin+d.p.x)+14),Math.max(24,oy-d.p.y*scale-20));
  ctx.fillStyle="#9cb5c1";ctx.font="14px Vazirmatn";ctx.fillText("مسیر حرکت: "+({spiral:"مارپیچی",triangle:"مثلثی",circle:"دایره‌ای"}[cfg.path]),28,38);
 }
}
function timerText(t){const m=Math.floor(t/60),s=(t-m*60).toFixed(2).replace(/[0-9]/g,d=>"۰۱۲۳۴۵۶۷۸۹"[Number(d)]).replace(".", "٫");return fa(m).padStart(2,"۰")+":"+s.padStart(5,"۰");}
function formatTime(t){return fa(t)+" ثانیه";}
function updateClock(){set("motionTimer",timerText(elapsed));}
function resetView(){
 if(raf)cancelAnimationFrame(raf);raf=0;running=false;elapsed=0;runData=null;mission=null;attempts=0;
 set("motionTimer","۰۰:۰۰٫۰۰");set("motionStatus","آماده اجرا");set("motionNote","با فشردن شروع، زمان‌سنج هم‌زمان با حرکت فعال می‌شود.");
 el("motionMission").hidden=true;el("singleData").hidden=false;el("dualData").hidden=true;
 ["dataDistance","dataTime","dataX0","dataXf","dataYf","dataVi","dataVf","dualTime","dualX0A","dualX0B","dualXfA","dualXfB","dualVi","dualVf"].forEach(id=>set(id,"—"));
 el("motionStart").disabled=false;el("motionStart").textContent="▶ شروع حرکت و زمان‌سنج";
 set("originReadout",fa(Number(el("originPosition").value))+" متر");
 draw();
}
function updateConfig(){
 cfg={path:el("motionPath").value,origin:Number(el("originPosition").value),friction:el("frictionMode").value==="friction",dual:el("dualMode").checked};
 el("fractionWrap").hidden=cfg.path!=="circle"||cfg.dual;
 el("motionPath").parentElement.hidden=cfg.dual;
 el("directionWrap").hidden=!cfg.dual;
 el("originPosition").parentElement.hidden=cfg.dual;
 set("originReadout",cfg.dual?"مسیر دو متحرک":fa(cfg.origin)+" متر");
 path=makePath();resetView();
}
function showSingleData(d,T){
 set("dataDistance",fa(path.total)+" متر");set("dataTime",formatTime(T));set("dataX0",fa(cfg.origin)+" متر");set("dataXf",fa(d.end.pos.x)+" متر");set("dataYf",fa(d.end.pos.y)+" متر");
 set("dataVi","("+num(d.vi.x)+", "+num(d.vi.y)+") m/s");set("dataVf","("+num(d.vf.x)+", "+num(d.vf.y)+") m/s");
 el("singleData").hidden=false;el("dualData").hidden=true;
}
function showDualData(d,T){
 set("dualTime",formatTime(T));set("dualX0A",fa(d.start.xA)+" متر");set("dualX0B",fa(d.start.xB)+" متر");set("dualXfA",fa(d.end.xA)+" متر");set("dualXfB",fa(d.end.xB)+" متر");
 set("dualVi",num(d.start.vA)+" و "+num(d.start.vB)+" m/s");set("dualVf",num(d.end.vA)+" و "+num(d.end.vB)+" m/s");
 el("singleData").hidden=true;el("dualData").hidden=false;
}
function makeMission(d,T){
 let tasks=[];
 if(!cfg.dual){
  const displacement=vec(d.start.pos,d.end.pos),avgV=mag(displacement)/T;
  const avgA=mag(vec(d.vi,d.vf))/T,distOrigin=mag(d.end.pos);
  tasks=[
   {key:"speed",q:"تندی متوسط متحرک در کل مسیر چند متر بر ثانیه است؟",unit:"m/s",value:path.total/T,hint:"طول کل مسیر را بر زمان کل حرکت تقسیم کن."},
   {key:"velocity",q:"اندازهٔ سرعت متوسط متحرک چند متر بر ثانیه است؟",unit:"m/s",value:avgV,hint:"ابتدا جابه‌جایی را از مختصات آغاز و پایان به دست آور؛ سپس بر زمان تقسیم کن."},
   {key:"acceleration",q:"اندازهٔ شتاب متوسط متحرک چند متر بر مجذور ثانیه است؟",unit:"m/s²",value:avgA,hint:"بردار سرعت پایانی منهای بردار سرعت آغازین را بر زمان حرکت تقسیم کن."},
   {key:"origin",q:"فاصلهٔ مکان پایانی متحرک تا مبدأ مختصات چند متر است؟",unit:"m",value:distOrigin,hint:"از مختصات نهایی x و y و رابطهٔ فاصله از مبدأ استفاده کن."}
  ];
 }else{
  const rel0=d.start.vA-d.start.vB,rel1=d.end.vA-d.end.vB,relDx=(d.end.xA-d.end.xB)-(d.start.xA-d.start.xB);
  let relDistance=0,steps=600;
  for(let i=0;i<steps;i++){const t1=T*i/steps,t2=T*(i+1)/steps,a=dualAt(t1),b=dualAt(t2);relDistance+=(Math.abs((a.vA-a.vB))+Math.abs((b.vA-b.vB)))*.5*(t2-t1);}
  tasks=[
   {key:"speed",q:"تندی متوسط نسبی دو متحرک نسبت به یکدیگر چند متر بر ثانیه است؟",unit:"m/s",value:relDistance/T,hint:"مسافت نسبی طی‌شده را بر زمان حرکت تقسیم کن؛ جهت را در تندی وارد نکن."},
   {key:"velocity",q:"اندازهٔ سرعت متوسط نسبی دو متحرک چند متر بر ثانیه است؟",unit:"m/s",value:Math.abs(relDx)/T,hint:"تغییر مکان نسبی را از اختلاف مکان‌های آغازین و پایانی به دست آور."},
   {key:"acceleration",q:"اندازهٔ شتاب متوسط نسبی دو متحرک چند متر بر مجذور ثانیه است؟",unit:"m/s²",value:Math.abs(rel1-rel0)/T,hint:"تغییر سرعت نسبی پایانی و آغازین را بر زمان تقسیم کن."},
   {key:"origin",q:"فاصلهٔ متحرک A تا مبدأ مختصات در پایان حرکت چند متر است؟",unit:"m",value:Math.abs(d.end.xA),hint:"قدر مطلق مکان پایانی متحرک A را حساب کن."},
   {key:"separation",q:"فاصلهٔ دو متحرک در پایان حرکت چند متر است؟",unit:"m",value:Math.abs(d.end.xA-d.end.xB),hint:"اختلاف مکان پایانی A و B را به دست بیاور."}
  ];
 }
 mission=tasks[Math.floor(Math.random()*tasks.length)];
 set("missionQuestion",mission.q);set("missionUnit",mission.unit);set("missionHint",mission.hint);
 el("missionAnswer").value="";el("missionFeedback").textContent="";el("missionFeedback").className="";el("motionMission").hidden=false;attempts=0;
}
function finishSingle(T){
 const end=getSingleAt(T),vi={x:tangentAtStart().x*4.2,y:tangentAtStart().y*4.2},vf={x:tangentAtEnd().x*end.speed,y:tangentAtEnd().y*end.speed};
 const d={start:{pos:{x:cfg.origin,y:0}},end,vi,vf};
 showSingleData(d,T);runData=d;makeMission(d,T);
}
function finishDual(T){const d={start:dualAt(0),end:dualAt(T)};showDualData(d,T);runData=d;makeMission(d,T);}
function frame(now){
 if(!running)return;
 elapsed=Math.min((now-startAt)/1000,cfg.dual?dualDuration():singleDuration());updateClock();draw();
 const duration=cfg.dual?dualDuration():singleDuration();
 if(elapsed>=duration){running=false;raf=0;elapsed=duration;updateClock();set("motionStatus","حرکت به پایان رسید · زمان‌سنج متوقف شد");set("motionNote","اکنون داده‌ها را تحلیل کن و پاسخ مأموریت را وارد کن.");el("motionStart").disabled=true;el("motionStart").textContent="حرکت پایان یافت";if(cfg.dual)finishDual(duration);else finishSingle(duration);draw();return;}
 raf=requestAnimationFrame(frame);
}
function start(){
 if(running)return;updateConfig();running=true;startAt=performance.now();elapsed=0;set("motionStatus","متحرک در حال حرکت است");set("motionNote","زمان‌سنج تا رسیدن متحرک به انتهای مسیر فعال می‌ماند.");el("motionStart").disabled=true;raf=requestAnimationFrame(frame);
}
function parseAnswer(s){return Number(String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/,/g,"." ).trim());}
el("missionForm").addEventListener("submit",e=>{
 e.preventDefault();if(!mission)return;const value=parseAnswer(el("missionAnswer").value);
 if(!Number.isFinite(value)){set("missionFeedback","لطفاً یک عدد معتبر وارد کن.");el("missionFeedback").className="bad";return;}
 const tol=Math.max(.08,Math.abs(mission.value)*.025),ok=Math.abs(value-mission.value)<=tol;
 if(ok){set("missionFeedback","آفرین! محاسبه‌ات درست است. پاسخ: "+fa(mission.value)+" "+mission.unit);el("missionFeedback").className="good";}
 else{attempts++;set("missionFeedback",attempts>=2?"هنوز دقیق نیست. راهنمای محاسبه را بخوان و دوباره تلاش کن.":"پاسخ دقیق نیست؛ واحد و رابطهٔ موردنیاز را دوباره بررسی کن.");el("missionFeedback").className="bad";}
});
["motionPath","circleFraction","originPosition","frictionMode","dualMode","dualDirection"].forEach(id=>el(id).addEventListener("change",updateConfig));
el("motionStart").addEventListener("click",start);
el("motionReset").addEventListener("click",updateConfig);
window.addEventListener("motion-game-open",()=>{updateConfig();});
window.addEventListener("resize",draw);
updateConfig();
el("playPanel").hidden=true;el("motionPanel").hidden=false;
})();