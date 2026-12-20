(()=> {
const $=id=>document.getElementById(id);
if(!$("routeScene3d"))return;
const fa=n=>new Intl.NumberFormat("fa-IR",{maximumFractionDigits:2}).format(n);
const labels={straight:"مستقیم",circle:"کمان دایره‌ای",triangle:"مثلثی",zigzag:"زیگزاگی"};
let routePoints=[],shape="straight",total=50,progress=0,elapsed=0,running=false,raf=0,last=0,state="ready",radius=35;
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const measure=points=>points.slice(1).reduce((sum,p,i)=>sum+distance(points[i],p),0);
const duration=()=>Math.max(1,Math.min(600,Number($("routeDurationInput").value)||10));
const requestedDistance=()=>Math.max(1,Math.min(500,Number($("routeDistanceInput").value)||50));
const requestedRadius=()=>Math.max(requestedDistance()/2,Math.min(500,Number($("routeRadiusInput").value)||requestedDistance()*.7));
function fmt(t){const m=Math.floor(t/60),whole=Math.floor(t%60),tenth=Math.floor((t%1)*10+0.0001);return fa(m).padStart(2,"۰")+":"+fa(whole).padStart(2,"۰")+"٫"+fa(tenth);}
function makeRoute(){
 const d=requestedDistance(),A={x:0,z:0},B={x:d,z:0};
 shape=$("routeShape").value;
 if(shape==="triangle")return [A,{x:d/2,z:d*.65},B];
 if(shape==="zigzag")return [A,{x:d/3,z:d*.55},{x:2*d/3,z:-d*.55},B];
 if(shape==="circle"){
  radius=requestedRadius();
  $("routeRadiusInput").value=radius;
  const alpha=Math.asin(Math.min(1,d/(2*radius))),centerZ=-Math.sqrt(Math.max(0,radius*radius-d*d/4));
  const start=Math.PI/2+alpha,end=Math.PI/2-alpha,segments=100;
  return Array.from({length:segments+1},(_,i)=>{const a=start+(end-start)*i/segments;return{x:d/2+radius*Math.cos(a),z:centerZ+radius*Math.sin(a)};});
 }
 return [A,B];
}
function setMetricReadouts(){
 $("routePathDistanceFact").textContent=fa(total)+" متر";
 $("routeDisplacementFact").textContent=fa(requestedDistance())+" متر";
 $("routeSpeedFact").textContent=fa(total/duration())+" متر بر ثانیه";
 $("routeAvgVelocityFact").textContent=fa(requestedDistance()/duration())+" متر بر ثانیه";
 const circle=shape==="circle";
 $("routeRadiusWrap").hidden=!circle;$("routeRadiusFactWrap").hidden=!circle;
 if(circle){$("routeRadiusFact").textContent=fa(radius)+" متر";}
}
function applySettings(){
 routePoints=makeRoute();
 total=measure(routePoints);
 const worldLength=window.RouteWorld.setRoute(routePoints)||total;
 if(Math.abs(worldLength-total)>.02)total=worldLength;
 setMetricReadouts();
 reset(false);
}
function lockControls(locked){["routeShape","routeVehicle","routeDistanceInput","routeDurationInput","routeRadiusInput"].forEach(id=>$(id).disabled=locked);}
function setStatus(value){$("routeStatus").textContent=value;const panel=$("experimenterControlStatus");if(panel)panel.textContent=value;}
function syncButtons(){
 $("routeStart").disabled=running;$("routeStart").textContent=progress>0?"▶ ادامه حرکت":"▶ شروع حرکت";
 $("routePause").disabled=!running;$("routeStep").disabled=running||progress>=total-.0001;
 $("routeStop").disabled=state==="ready"||state==="complete";$("routeAgain").hidden=state!=="complete";$("routeStart").hidden=state==="complete";
}
function updateReadout(dt=0){
 const p=window.RouteWorld.getPointAt(progress);
 $("routeClock").textContent=fmt(elapsed);
 $("routeStage").textContent="مسافت طی‌شده: "+fa(progress)+" از "+fa(total)+" متر";
 $("routePosition").textContent="موقعیت پژوهشگر: ("+fa(p.x)+", "+fa(p.z)+")";
 window.RouteWorld.update(progress,dt);
}
function reset(showHint=true){
 if(raf)cancelAnimationFrame(raf);raf=0;running=false;progress=0;elapsed=0;last=0;state="ready";lockControls(false);
 setStatus("آماده حرکت");$("routeHint").textContent=shape==="circle"?"نمای مسیر دایره‌ای از بالا تنظیم شده است؛ تمام کمان، نقطه‌های A و B و حرکت پژوهشگر را یک‌جا دنبال کن.":(showHint?"مسیر و زمان را تعیین کن یا حرکت را شروع کن.":"مسیر از A تا B تنظیم شد؛ آماده آزمایش هستی.");
 syncButtons();updateReadout();
}
function finish(){
 running=false;raf=0;progress=total;elapsed=duration();last=0;state="complete";lockControls(false);
 setStatus("حرکت به نقطه B رسید");$("routeHint").textContent="آزمایش کامل شد؛ مسافت مسیر و جابه‌جایی را با هم مقایسه کن.";
 syncButtons();updateReadout();
}
function start(){
 if(running||state==="complete")return;
 running=true;state="running";lockControls(true);setStatus("در حال حرکت از A به B");
 $("routeHint").textContent="پژوهشگر در مسیر انتخاب‌شده حرکت می‌کند؛ می‌توانی مکث کنی یا گام‌به‌گام پیش بروی.";
 last=0;syncButtons();raf=requestAnimationFrame(frame);
}
function pause(){
 if(!running)return;running=false;if(raf)cancelAnimationFrame(raf);raf=0;last=0;state="paused";
 setStatus("حرکت مکث کرده است");$("routeHint").textContent="حرکت در همین نقطه متوقف شد؛ ادامه بده یا یک ثانیه جلو برو.";syncButtons();
}
function stepForward(){
 if(running||state==="complete")return;
 if(progress>=total-.0001){finish();return;}
 if(state==="ready")lockControls(true);
 elapsed=Math.min(duration(),elapsed+1);progress=total*(elapsed/duration());state="paused";updateReadout(1);
 if(elapsed>=duration()-.0001){finish();return;}
 setStatus("حرکت گام‌به‌گام");$("routeHint").textContent="یک ثانیه به زمان حرکت اضافه شد.";syncButtons();
}
function stopAndReset(){if(running&&raf)cancelAnimationFrame(raf);reset(true);}
function frame(ts){
 if(!running)return;if(!last)last=ts;
 const dt=Math.min(.05,(ts-last)/1000);last=ts;elapsed=Math.min(duration(),elapsed+dt);
 progress=total*(elapsed/duration());updateReadout(dt);
 if(elapsed>=duration()-.0001)finish();else raf=requestAnimationFrame(frame);
}
$("routeShape").addEventListener("change",()=>{if(!running)applySettings();});
$("routeDistanceInput").addEventListener("change",e=>{e.target.value=requestedDistance();if(!running)applySettings();});
$("routeRadiusInput").addEventListener("change",e=>{e.target.value=requestedRadius();if(!running)applySettings();});
$("routeDurationInput").addEventListener("change",e=>{e.target.value=duration();if(!running)applySettings();});
$("routeVehicle").addEventListener("change",e=>{window.RouteWorld.setVehicle(e.target.value);if(!running)updateReadout();});
$("routeStart").addEventListener("click",start);$("routePause").addEventListener("click",pause);
$("routeStep").addEventListener("click",stepForward);$("routeStop").addEventListener("click",stopAndReset);
$("routeAgain").addEventListener("click",()=>reset());
applySettings();
})();