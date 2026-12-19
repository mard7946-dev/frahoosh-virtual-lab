(()=> {
const $=id=>document.getElementById(id);
if(!$("routeScene3d"))return;
const fa=n=>new Intl.NumberFormat("fa-IR",{maximumFractionDigits:2}).format(n);
const routes={
 straight:{points:[{x:0,z:0},{x:0,z:80}]},
 corner:{points:[{x:0,z:0},{x:0,z:35},{x:30,z:35}]},
 zigzag:{points:[{x:0,z:0},{x:-18,z:30},{x:18,z:60},{x:0,z:90}]},
 return:{points:[{x:0,z:0},{x:0,z:30},{x:0,z:0}]}
};
let route=routes.straight,total=80,progress=0,elapsed=0,running=false,raf=0,last=0;
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const measure=points=>points.slice(1).reduce((sum,p,i)=>sum+distance(points[i],p),0);
const duration=()=>Math.max(1,Math.min(600,Number($("routeDurationInput").value)||20));
const requestedDistance=()=>Math.max(1,Math.min(500,Number($("routeDistanceInput").value)||80));
function fmt(t){
 const m=Math.floor(t/60),whole=Math.floor(t%60),tenth=Math.floor((t%1)*10+0.0001);
 return fa(m).padStart(2,"۰")+":"+fa(whole).padStart(2,"۰")+"٫"+fa(tenth);
}
function scaledPoints(){
 const base=measure(route.points),factor=requestedDistance()/Math.max(base,.001);
 return route.points.map(p=>({x:p.x*factor,z:p.z*factor}));
}
function applySettings(){
 const points=scaledPoints();
 total=window.RouteWorld.setRoute(points)||requestedDistance();
 // Correct for spline smoothing so the requested travelled distance is exact.
 const correction=requestedDistance()/Math.max(total,.001);
 if(Math.abs(correction-1)>.0001){
  total=window.RouteWorld.setRoute(points.map(p=>({x:p.x*correction,z:p.z*correction})))||requestedDistance();
 }
 $("routeSpeedFact").textContent=fa(total/duration())+" متر بر ثانیه";
 reset(false);
}
function lockControls(locked){
 ["routePreset","routeVehicle","routeDistanceInput","routeDurationInput"].forEach(id=>$(id).disabled=locked);
}
function updateReadout(){
 const p=window.RouteWorld.getPointAt(progress);
 $("routeClock").textContent=fmt(elapsed);
 $("routePosition").textContent="موقعیت: ("+fa(p.x)+", "+fa(p.z)+") متر";
 window.RouteWorld.update(progress,0);
}
function reset(showHint=true){
 if(raf)cancelAnimationFrame(raf);
 raf=0;running=false;progress=0;elapsed=0;last=0;lockControls(false);
 $("routeStart").hidden=false;$("routeStart").disabled=false;$("routeAgain").hidden=true;
 $("routeStatus").textContent="آماده حرکت";
 $("routeHint").textContent=showHint?"تنظیمات را تغییر بده یا حرکت را شروع کن.":"تنظیمات ثبت شد؛ محیط سه‌بعدی آماده آزمایش است.";
 updateReadout();
}
function start(){
 if(running)return;
 if(progress>=total-.0001)reset(false);
 running=true;lockControls(true);$("routeStart").disabled=true;$("routeStatus").textContent="در حال حرکت";
 $("routeHint").textContent="حرکت در محیط سه‌بعدی در حال اجراست؛ می‌توانی زاویه دید را با لمس صحنه تغییر بدهی.";
 last=0;raf=requestAnimationFrame(frame);
}
function frame(ts){
 if(!running)return;
 if(!last)last=ts;
 const dt=Math.min(.05,(ts-last)/1000);last=ts;
 elapsed=Math.min(duration(),elapsed+dt);
 progress=Math.min(total,total*(elapsed/duration()));
 $("routeClock").textContent=fmt(elapsed);
 const p=window.RouteWorld.getPointAt(progress);
 $("routePosition").textContent="موقعیت: ("+fa(p.x)+", "+fa(p.z)+") متر";
 window.RouteWorld.update(progress,dt);
 if(elapsed>=duration()-.0001){
  running=false;raf=0;progress=total;elapsed=duration();lockControls(false);
  $("routeClock").textContent=fmt(elapsed);
  $("routeStatus").textContent="حرکت به پایان رسید";
  $("routeHint").textContent="آزمایش کامل شد. برای اجرای دوباره، دکمه اجرای دوباره را بزن یا تنظیمات را تغییر بده.";
  $("routeStart").hidden=true;$("routeAgain").hidden=false;
 }else raf=requestAnimationFrame(frame);
}
$("routePreset").addEventListener("change",()=>{if(!running){route=routes[$("routePreset").value]||routes.straight;applySettings();}});
$("routeDistanceInput").addEventListener("change",e=>{
 e.target.value=requestedDistance();
 if(!running)applySettings();
});
$("routeDurationInput").addEventListener("change",e=>{
 e.target.value=duration();
 if(!running)applySettings();
});
$("routeVehicle").addEventListener("change",e=>{
 window.RouteWorld.setVehicle(e.target.value);
 if(!running)updateReadout();
});
$("routeStart").addEventListener("click",start);
$("routeAgain").addEventListener("click",()=>reset());
route=routes[$("routePreset").value]||routes.straight;
applySettings();
})();