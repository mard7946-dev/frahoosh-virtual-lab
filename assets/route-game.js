(()=>{
const $=id=>document.getElementById(id),canvas=$("routeCanvas");
if(!canvas)return;
const ctx=canvas.getContext("2d"),fa=n=>new Intl.NumberFormat("fa-IR",{maximumFractionDigits:2}).format(n);
let points=[{x:0,y:0,label:"مبدأ"}],segments=[],total=0,progress=0,elapsed=0,running=false,raf=0,lastFrame=0,target=0,mission=null;
const speed=2;
const directions={right:{x:1,y:0,label:"راست"},left:{x:-1,y:0,label:"چپ"},up:{x:0,y:1,label:"بالا"},down:{x:0,y:-1,label:"پایین"}};
const fmt=t=>{const m=Math.floor(t/60),s=(t%60).toFixed(1);return fa(m).padStart(2,"۰")+":"+fa(Number(s)).padStart(4,"۰").replace(".", "٫")};
function addPoint(){const d=Number($("routeDistance").value),dir=directions[$("routeDirection").value];if(!Number.isFinite(d)||d<=0||d>500){$("routeHint").textContent="فاصله باید عددی بین ۱ تا ۵۰۰ متر باشد.";return}if(running||progress>0){$("routeHint").textContent="برای تغییر مسیر، ابتدا «بازنشانی متحرک» را بزن.";return}
 const prev=points[points.length-1],p={x:prev.x+dir.x*d,y:prev.y+dir.y*d,label:dir.label};segments.push({from:prev,to:p,distance:d,start:total,end:total+d});total+=d;points.push(p);renderList();draw();$("routeMission").hidden=true;$("routeStatus").textContent="مسیر آمادهٔ اجرا";$("routeHint").textContent="نقطهٔ بعدی اضافه شد. می‌توانی مسیر را ادامه بدهی یا حرکت را آغاز کنی.";}
function renderList(){$("routePointCount").textContent=fa(segments.length)+" قطعه · "+fa(total)+" متر مسیر";$("routePointList").innerHTML=segments.length?segments.map((s,i)=>'<li>نقطهٔ '+fa(i+1)+': '+fa(s.distance)+' متر به '+s.to.label+'</li>').join(""):'<li class="route-empty">برای ساخت مسیر، جهت و فاصله را انتخاب و «افزودن نقطه» را بزن.</li>';}
function pointAt(dist){if(!segments.length)return{x:0,y:0};const d=Math.max(0,Math.min(total,dist)),s=segments.find(x=>d<=x.end)||segments[segments.length-1],f=s.distance?(d-s.start)/s.distance:1;return{x:s.from.x+(s.to.x-s.from.x)*f,y:s.from.y+(s.to.y-s.from.y)*f};}
function draw(){const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle="#0a1b29";ctx.fillRect(0,0,w,h);
 for(let x=0;x<w;x+=40){ctx.strokeStyle="#183247";ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=40){ctx.strokeStyle="#183247";ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y),minX=Math.min(-2,...xs),maxX=Math.max(2,...xs),minY=Math.min(-2,...ys),maxY=Math.max(2,...ys),pad=70,scale=Math.min((w-pad*2)/(maxX-minX),(h-pad*2)/(maxY-minY)),ox=pad+(w-pad*2-(maxX-minX)*scale)/2-minX*scale,oy=h-pad-(pad+(h-pad*2-(maxY-minY)*scale)/2-minY*scale);
 const xy=p=>({x:ox+p.x*scale,y:oy-p.y*scale});
 ctx.strokeStyle="#4acdbb";ctx.lineWidth=5;ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();points.forEach((p,i)=>{const q=xy(p);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)});ctx.stroke();
 points.forEach((p,i)=>{const q=xy(p);ctx.fillStyle=i===0?"#edc77f":"#7be7d4";ctx.beginPath();ctx.arc(q.x,q.y,7,0,Math.PI*2);ctx.fill();ctx.fillStyle="#d9e9ed";ctx.font="13px Vazirmatn";ctx.fillText(i===0?"شروع":"نقطه "+fa(i),q.x+10,q.y-12)});
 const q=xy(pointAt(progress));ctx.font="34px sans-serif";ctx.textAlign="center";ctx.fillText("🧑‍🔬",q.x,q.y-8);ctx.textAlign="start";
 ctx.fillStyle="#9db7c4";ctx.font="13px Vazirmatn";ctx.fillText("حرکت مرحله‌ای پژوهشگر",20,25);
}
function clock(){ $("routeClock").textContent=fmt(elapsed);const p=pointAt(progress);$("routePosition").textContent="مکان: ("+fa(p.x)+", "+fa(p.y)+") متر";}
function setButtons(){$("routeStart").disabled=!segments.length||running||progress>0;$("routePause").disabled=!running;$("routeResume").disabled=running||progress<=0||progress>=total;$("routeStep").disabled=running||progress>=total||!segments.length;}
function stop(status){running=false;if(raf)cancelAnimationFrame(raf);raf=0;$("routeStatus").textContent=status;setButtons();}
function animate(ts){if(!running)return;if(!lastFrame)lastFrame=ts;const dt=Math.min(.05,(ts-lastFrame)/1000);lastFrame=ts;const before=progress;progress=Math.min(target,progress+speed*dt);elapsed+=(progress-before)/speed;clock();draw();if(progress>=target-.0001){stop(target>=total?"مسیر به پایان رسید · زمان‌سنج متوقف شد":"به نقطهٔ بعدی رسیدی");if(progress>=total){showMission();$("routeHint").textContent="مسیر کامل شد؛ حالا به پرسش علمی تصادفی پاسخ بده."}}else raf=requestAnimationFrame(animate);}
function begin(to){if(!segments.length||running)return;if(progress>=total)return;target=Math.min(total,to);running=true;lastFrame=0;$("routeStatus").textContent="پژوهشگر در حال حرکت است";$("routeHint").textContent="هر لحظه می‌توانی «توقف زمان» را انتخاب کنی.";setButtons();raf=requestAnimationFrame(animate);}
function start(){if(progress===0)begin(total);else if(progress<total)begin(total);}
function pause(){if(!running)return;stop("زمان متوقف شد · حرکت در همین نقطه نگه داشته شد");$("routeHint").textContent="زمان متوقف است. برای ادامه، دکمهٔ «ادامه حرکت» را بزن.";}
function nextPoint(){if(running||progress>=total)return;const next=segments.find(s=>s.end>progress+.0001);if(next)begin(next.end);}
function reset(){stop("آمادهٔ اجرا");progress=0;elapsed=0;lastFrame=0;$("routeMission").hidden=true;$("routeHint").textContent="مسیر را می‌توانی نقطه‌به‌نقطه بسازی و هر زمان خواستی متوقف کنی.";clock();draw();setButtons();}
function clear(){stop("آمادهٔ طراحی مسیر");points=[{x:0,y:0,label:"مبدأ"}];segments=[];total=0;reset();renderList();}
function showMission(){const end=points[points.length-1],dx=end.x,dy=end.y,disp=Math.hypot(dx,dy),time=total/speed,items=[
 {q:"طول کل مسیر طی‌شده چند متر است؟",unit:"m",value:total,hint:"طول تمام قطعه‌های مسیر را با هم جمع کن."},
 {q:"اندازهٔ جابه‌جایی از مبدأ تا نقطهٔ پایانی چند متر است؟",unit:"m",value:disp,hint:"از مختصات نهایی و رابطهٔ فیثاغورس استفاده کن."},
 {q:"مختصات افقی نقطهٔ پایانی نسبت به مبدأ چند متر است؟",unit:"m",value:dx,hint:"حرکت‌های راست و چپ را با علامت مثبت و منفی جمع کن."},
 {q:"مختصات عمودی نقطهٔ پایانی نسبت به مبدأ چند متر است؟",unit:"m",value:dy,hint:"حرکت‌های بالا و پایین را با علامت مثبت و منفی جمع کن."},
 {q:"تندی متوسط در کل مسیر چند متر بر ثانیه است؟",unit:"m/s",value:total/time,hint:"مسافت کل را بر زمان کل تقسیم کن."},
 {q:"اندازهٔ سرعت متوسط چند متر بر ثانیه است؟",unit:"m/s",value:disp/time,hint:"اندازهٔ جابه‌جایی را بر زمان کل تقسیم کن."}
 ];mission=items[Math.floor(Math.random()*items.length)];$("routeQuestion").textContent=mission.q;$("routeQuestionHint").textContent=mission.hint;$("routeUnit").textContent=mission.unit;$("routeAnswer").value="";$("routeFeedback").textContent="";$("routeFeedback").className="";$("routeMission").hidden=false;}
function parse(s){return Number(String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/,/g,".").trim());}
$("routeAnswerForm").addEventListener("submit",e=>{e.preventDefault();if(!mission)return;const v=parse($("routeAnswer").value),ok=Number.isFinite(v)&&Math.abs(v-mission.value)<=Math.max(.08,Math.abs(mission.value)*.025);$("routeFeedback").textContent=ok?"آفرین! پاسخ درست است: "+fa(mission.value)+" "+mission.unit:"هنوز دقیق نیست؛ راهنمای محاسبه را بخوان و دوباره تلاش کن.";$("routeFeedback").className=ok?"":"error";});
$("addRoutePoint").addEventListener("click",addPoint);$("clearRoute").addEventListener("click",clear);$("routeStart").addEventListener("click",start);$("routePause").addEventListener("click",pause);$("routeResume").addEventListener("click",start);$("routeStep").addEventListener("click",nextPoint);$("routeReset").addEventListener("click",reset);
try{const p=JSON.parse(sessionStorage.getItem("frahooshStudent")||"null");if(p&&p.name){const n=document.createElement("span");n.className="student-greeting";n.textContent="پژوهشگر: "+p.name+" · "+p.grade+" / کلاس "+p.className;document.querySelector(".games-topbar").appendChild(n)}}catch(_){}
renderList();clock();draw();setButtons();
})();
