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
let route=routes.corner,total=80,progress=0,elapsed=0,running=false,raf=0,last=0,state="ready";
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const measure=points=>points.slice(1).reduce((sum,p,i)=>sum+distance(points[i],p),0);
const stageFor=position=>{const lengths=route.points.slice(1).map((p,i)=>distance(route.points[i],p));const sum=lengths.reduce((a,b)=>a+b,0);let covered=0;for(let i=0;i<lengths.length;i++){covered+=lengths[i];if(position<total*covered/Math.max(sum,.001)-.0001)return i+1;}return lengths.length;};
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
function setStatus(value){$("routeStatus").textContent=value;const panel=$("experimenterControlStatus");if(panel)panel.textContent=value;}
function syncButtons(){
 $("routeStart").disabled=running;
 $("routeStart").textContent=progress>0?"▶ ادامه حرکت":"▶ شروع حرکت";
 $("routePause").disabled=!running;
 $("routeStep").disabled=running||progress>=total-.0001;
 $("routeStop").disabled=state==="ready"||state==="complete";
 $("routeAgain").hidden=state!=="complete";
 $("routeStart").hidden=state==="complete";
}
function updateReadout(dt=0){
 const p=window.RouteWorld.getPointAt(progress);
 $("routeClock").textContent=fmt(elapsed);
 $("routeStage").textContent="مرحله "+fa(stageFor(progress))+" از "+fa(route.points.length-1);
 $("routePosition").textContent="موقعیت: ("+fa(p.x)+", "+fa(p.z)+") متر";
 window.RouteWorld.update(progress,dt);
}
function reset(showHint=true){
 if(raf)cancelAnimationFrame(raf);
 raf=0;running=false;progress=0;elapsed=0;last=0;state="ready";lockControls(false);
 setStatus("آماده حرکت");
 $("routeHint").textContent=showHint?"تنظیمات را تغییر بده یا حرکت را شروع کن.":"تنظیمات ثبت شد؛ محیط سه‌بعدی آماده آزمایش است.";
 syncButtons();updateReadout();
}
function finish(){
 running=false;raf=0;progress=total;elapsed=duration();last=0;state="complete";lockControls(false);
 setStatus("حرکت به پایان رسید");
 $("routeHint").textContent="آزمایش کامل شد. برای اجرای دوباره، دکمه اجرای دوباره را بزن.";
 syncButtons();updateReadout();
}
function start(){
 if(running||state==="complete")return;
 running=true;state="running";lockControls(true);
 setStatus("در حال حرکت");
 $("routeHint").textContent="حرکت ادامه دارد؛ برای نگه‌داشتن پژوهشگر «توقف موقت» را بزن.";
 last=0;syncButtons();raf=requestAnimationFrame(frame);
}
function pause(){
 if(!running)return;
 running=false;if(raf)cancelAnimationFrame(raf);raf=0;last=0;state="paused";
 setStatus("حرکت متوقف شده است");
 $("routeHint").textContent="آزمایش در همین موقعیت متوقف است؛ می‌توانی ادامه بدهی یا با «گام بعدی» یک ثانیه جلو بروی.";
 syncButtons();
}
function stepForward(){
 if(running||state==="complete")return;
 if(progress>=total-.0001){finish();return;}
 if(state==="ready")lockControls(true);
 elapsed=Math.min(duration(),elapsed+1);
 progress=total*(elapsed/duration());
 state="paused";
 updateReadout(1);
 if(elapsed>=duration()-.0001){finish();return;}
 setStatus("حرکت مرحله‌ای");
 $("routeHint").textContent="یک ثانیه به آزمایش اضافه شد؛ برای گام بعدی دوباره بزن یا حرکت را ادامه بده.";
 syncButtons();
}
function stopAndReset(){
 if(running&&raf)cancelAnimationFrame(raf);
 reset(true);
}
function frame(ts){
 if(!running)return;
 if(!last)last=ts;
 const dt=Math.min(.05,(ts-last)/1000);last=ts;
 elapsed=Math.min(duration(),elapsed+dt);
 progress=total*(elapsed/duration());
 updateReadout(dt);
 if(elapsed>=duration()-.0001){finish();}
 else raf=requestAnimationFrame(frame);
}
$("routeDistanceInput").addEventListener("change",e=>{e.target.value=requestedDistance();if(!running)applySettings();});
$("routeDurationInput").addEventListener("change",e=>{e.target.value=duration();if(!running)applySettings();});
$("routeVehicle").addEventListener("change",e=>{window.RouteWorld.setVehicle(e.target.value);if(!running)updateReadout();});
$("routeStart").addEventListener("click",start);
$("routePause").addEventListener("click",pause);
$("routeStep").addEventListener("click",stepForward);
$("routeStop").addEventListener("click",stopAndReset);
$("routeAgain").addEventListener("click",()=>reset());
route=routes.corner;
applySettings();
})();