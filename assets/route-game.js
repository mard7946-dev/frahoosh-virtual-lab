(()=> {
const $=id=>document.getElementById(id);
if(!$("routeScene3d"))return;
const fa=n=>new Intl.NumberFormat("fa-IR",{maximumFractionDigits:2}).format(n);
const speed=4;
const routes={
 straight:{title:"حرکت مستقیم",text:"پژوهشگر در امتداد یک جاده مستقیم حرکت می‌کند. مسیر را از دید نزدیک دنبال کن و نقطه آغاز و پایان را مقایسه کن.",learning:"نکته علمی: در حرکت مستقیم و بدون تغییر جهت، اندازه جابه‌جایی با مسافت برابر است.",points:[{x:0,z:0},{x:0,z:80}]},
 corner:{title:"حرکت دو مرحله‌ای",text:"پژوهشگر در جاده پیش می‌رود و در یک تقاطع ۹۰ درجه تغییر مسیر می‌دهد. جاده در محل تقاطع به‌صورت پیوسته به مسیر بعدی متصل می‌شود.",learning:"نکته علمی: در مسیر شکسته، معمولاً مسافت از اندازه جابه‌جایی بیشتر است.",points:[{x:0,z:0},{x:0,z:35},{x:30,z:35}]},
 zigzag:{title:"حرکت زیگزاگی",text:"پژوهشگر در مسیر جاده‌ای چند پیچ پیاپی را پشت سر می‌گذارد. مسیر واقعی را دنبال کن و محل نهایی را نسبت به نقطه شروع بسنج.",learning:"نکته علمی: تغییر جهت حرکت بر بردار جابه‌جایی اثر می‌گذارد.",points:[{x:0,z:0},{x:-18,z:30},{x:18,z:60},{x:0,z:90}]},
 return:{title:"رفت و برگشت",text:"پژوهشگر در امتداد جاده حرکت می‌کند و سپس در همان مسیر به نقطه آغاز بازمی‌گردد.",learning:"نکته علمی: در رفت‌وبرگشت کامل، جابه‌جایی صفر است؛ اما مسافت صفر نیست.",points:[{x:0,z:0},{x:0,z:30},{x:0,z:0}]}
};
let route=routes.straight,total=80,progress=0,elapsed=0,running=false,raf=0,last=0,mission=null;
function distance(a,b){return Math.hypot(b.x-a.x,b.z-a.z)}
function measure(r){return r.points.slice(1).reduce((s,p,i)=>s+distance(r.points[i],p),0)}
function pointAt(d){let left=Math.max(0,Math.min(total,d));for(let i=1;i<route.points.length;i++){const a=route.points[i-1],b=route.points[i],len=distance(a,b);if(left<=len||i===route.points.length-1){const f=len?left/len:0;return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}}left-=len}return{...route.points[0]}}
function fmt(t){const m=Math.floor(t/60),s=(t%60).toFixed(1);return fa(m).padStart(2,"۰")+":"+fa(Number(s)).padStart(4,"۰").replace(".","٫")}
function updateReadout(){
 const p=window.RouteWorld.getPointAt(progress);
 $("routeClock").textContent=fmt(elapsed);
 $("routePosition").textContent="موقعیت: ("+fa(p.x)+", "+fa(p.z)+") متر";
 window.RouteWorld.update(progress,0);
}
function setBrief(){
 route=routes[$("routePreset").value];
 total=window.RouteWorld.setRoute(route.points)||measure(route);
 $("routeBriefTitle").textContent=route.title;
 $("routeBriefText").textContent=route.text;
 $("routeLearning").textContent=route.learning;
 $("routeDistanceFact").textContent=fa(total)+" متر";
 $("routeDurationFact").textContent=fa(total/speed)+" ثانیه";
 reset(false);
}
function reset(showHint=true){
 if(raf)cancelAnimationFrame(raf);raf=0;running=false;progress=0;elapsed=0;last=0;
 $("routeMission").hidden=true;$("routeStart").hidden=false;$("routeStart").disabled=false;$("routeAgain").hidden=true;
 $("routeStatus").textContent="آماده حرکت";$("routeHint").textContent=showHint?"وسیله و مسیر را انتخاب کن و برای شروع آماده شو.":"مسیر انتخاب شد؛ محیط را مشاهده کن و آماده شو.";
 updateReadout();
}
function start(){
 if(running||progress>0)return;
 running=true;$("routeStart").disabled=true;$("routeStatus").textContent="در حال حرکت";
 $("routeHint").textContent="حرکت در محیط سه‌بعدی و زمان‌سنج به‌صورت خودکار ادامه دارند.";
 last=0;raf=requestAnimationFrame(frame);
}
function frame(ts){
 if(!running)return;if(!last)last=ts;
 const dt=Math.min(.05,(ts-last)/1000);last=ts;
 const before=progress;progress=Math.min(total,progress+speed*dt);elapsed+=(progress-before)/speed;
 $("routeClock").textContent=fmt(elapsed);
 const p=window.RouteWorld.getPointAt(progress);
 $("routePosition").textContent="موقعیت: ("+fa(p.x)+", "+fa(p.z)+") متر";
 window.RouteWorld.update(progress,dt);
 if(progress>=total-.0001){
  running=false;raf=0;elapsed=total/speed;$("routeClock").textContent=fmt(elapsed);
  $("routeStatus").textContent="مسیر به پایان رسید";
  $("routeHint").textContent="حرکت کامل شد؛ حالا داده‌های مسیر را تحلیل کن.";
  $("routeStart").hidden=true;$("routeAgain").hidden=false;showMission();
 }else raf=requestAnimationFrame(frame);
}
function showMission(){
 const end=route.points[route.points.length-1],disp=distance(route.points[0],end),time=total/speed;
 const items=[
  {q:"طول کل مسیر طی‌شده چند متر است؟",unit:"m",value:total,hint:"طول تمام قطعه‌های مسیر را با هم جمع کن."},
  {q:"اندازه جابه‌جایی از نقطه شروع تا پایان چند متر است؟",unit:"m",value:disp,hint:"فاصله مستقیم میان نقطه شروع و پایان را حساب کن."},
  {q:"تندی متوسط چند متر بر ثانیه است؟",unit:"m/s",value:total/time,hint:"مسافت کل را بر زمان کل تقسیم کن."},
  {q:"اندازه سرعت متوسط چند متر بر ثانیه است؟",unit:"m/s",value:disp/time,hint:"اندازه جابه‌جایی را بر زمان کل تقسیم کن."}
 ];
 mission=items[Math.floor(Math.random()*items.length)];
 $("routeQuestion").textContent=mission.q;$("routeQuestionHint").textContent=mission.hint;
 $("routeUnit").textContent=mission.unit;$("routeAnswer").value="";$("routeFeedback").textContent="";
 $("routeFeedback").className="";$("routeMission").hidden=false;
}
function parse(s){return Number(String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/,/g,".").trim())}
$("routePreset").addEventListener("change",()=>{if(!running)setBrief()});
$("routeVehicle").addEventListener("change",e=>{window.RouteWorld.setVehicle(e.target.value);if(!running)updateReadout()});
$("routeStart").addEventListener("click",start);
$("routeAgain").addEventListener("click",()=>reset());
$("routeAnswerForm").addEventListener("submit",e=>{
 e.preventDefault();if(!mission)return;
 const v=parse($("routeAnswer").value),ok=Number.isFinite(v)&&Math.abs(v-mission.value)<=Math.max(.08,Math.abs(mission.value)*.025);
 $("routeFeedback").textContent=ok?"آفرین! پاسخ درست است: "+fa(mission.value)+" "+mission.unit:"پاسخ دقیق نیست؛ راهنمای محاسبه را بخوان و دوباره تلاش کن.";
 $("routeFeedback").className=ok?"":"error";
});
try{const p=JSON.parse(sessionStorage.getItem("frahooshStudent")||"null");if(p&&p.name){const n=document.createElement("span");n.className="student-greeting";n.textContent="پژوهشگر: "+p.name+" · "+p.grade+" / کلاس "+p.className;document.querySelector(".games-topbar").appendChild(n)}}catch(_){}
setBrief();
})();