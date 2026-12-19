(()=> {
const $=id=>document.getElementById(id),canvas=$("routeCanvas");
if(!canvas)return;
const ctx=canvas.getContext("2d"),fa=n=>new Intl.NumberFormat("fa-IR",{maximumFractionDigits:2}).format(n);
const speed=4;
const routes={
 straight:{title:"حرکت مستقیم",text:"پژوهشگر از نقطهٔ شروع در یک راستا حرکت می‌کند و جهت خود را تغییر نمی‌دهد. هنگام مشاهده، تفاوت مسافت و جابه‌جایی را بررسی کن.",learning:"نکتهٔ علمی: در حرکت مستقیم و بدون تغییر جهت، اندازهٔ جابه‌جایی با مسافت برابر است.",points:[{x:0,z:0},{x:0,z:80}]},
 corner:{title:"حرکت دو مرحله‌ای (شکل L)",text:"پژوهشگر ابتدا ۳۵ متر به جلو می‌رود و سپس ۳۰ متر به سمت راست می‌پیچد. مسیر شکسته است؛ اما جابه‌جایی کوتاه‌ترین فاصلهٔ مستقیم بین آغاز و پایان است.",learning:"نکتهٔ علمی: در مسیر شکسته، معمولاً مسافت از اندازهٔ جابه‌جایی بیشتر است.",points:[{x:0,z:0},{x:0,z:35},{x:30,z:35}]},
 zigzag:{title:"حرکت زیگزاگی",text:"پژوهشگر در سه قطعهٔ مورب حرکت می‌کند و در هر قطعه جهت جانبی خود را عوض می‌کند. مسیر را دنبال کن و محل نهایی را نسبت به نقطهٔ شروع بسنج.",learning:"نکتهٔ علمی: تغییر جهت، بردار جابه‌جایی را تغییر می‌دهد؛ حتی اگر حرکت پیوسته باشد.",points:[{x:0,z:0},{x:-18,z:30},{x:18,z:60},{x:0,z:90}]},
 return:{title:"رفت و برگشت",text:"پژوهشگر ۳۰ متر به جلو حرکت می‌کند و سپس در همان مسیر به نقطهٔ آغاز بازمی‌گردد. با وجود طی شدن مسیر، نقطهٔ پایانی با نقطهٔ آغاز یکسان است.",learning:"نکتهٔ علمی: در یک رفت‌وبرگشت کامل، جابه‌جایی صفر است؛ اما مسافت صفر نیست.",points:[{x:0,z:0},{x:0,z:30},{x:0,z:0}]}
};
let route=routes.straight,total=80,progress=0,elapsed=0,running=false,raf=0,last=0,mission=null;
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
function measure(r){return r.points.slice(1).reduce((s,p,i)=>s+distance(r.points[i],p),0)}
function pointAt(d){let left=Math.max(0,Math.min(total,d));for(let i=1;i<route.points.length;i++){const a=route.points[i-1],b=route.points[i],len=distance(a,b);if(left<=len||i===route.points.length-1){const f=len?left/len:0;return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,segment:i}}left-=len}return{...route.points[0],segment:0}}
function project(p){const maxZ=Math.max(30,...route.points.map(v=>v.z)),depth=Math.max(.48,1-p.z/(maxZ*1.35)),scale=4.8*depth;return{x:500+p.x*scale,y:390-p.z*2.35*depth,scale,depth}}
function drawGround(){
 const w=canvas.width,h=canvas.height;ctx.fillStyle="#071724";ctx.fillRect(0,0,w,h);
 const sky=ctx.createLinearGradient(0,0,0,220);sky.addColorStop(0,"#102d43");sky.addColorStop(1,"#183c50");ctx.fillStyle=sky;ctx.fillRect(0,0,w,220);
 ctx.fillStyle="#102a39";ctx.beginPath();ctx.moveTo(0,175);ctx.lineTo(500,100);ctx.lineTo(1000,175);ctx.lineTo(1000,460);ctx.lineTo(0,460);ctx.closePath();ctx.fill();
 ctx.strokeStyle="#294b5c";ctx.lineWidth=1;
 for(let i=-12;i<=12;i++){ctx.beginPath();ctx.moveTo(500+i*8,105);ctx.lineTo(500+i*48,460);ctx.stroke()}
 for(let j=0;j<9;j++){const t=j/8,y=110+t*t*350;ctx.beginPath();ctx.moveTo(500-(80+t*650),y);ctx.lineTo(500+(80+t*650),y);ctx.stroke()}
 ctx.fillStyle="#d0e7e6";ctx.globalAlpha=.72;ctx.font="14px Vazirmatn, sans-serif";ctx.fillText("نمای پرسپکتیو · عمق مسیر",24,30);ctx.globalAlpha=1;
}
function draw(){
 drawGround();
 const pts=route.points.map(project);
 ctx.lineCap="round";ctx.lineJoin="round";
 ctx.strokeStyle="#0a1119";ctx.lineWidth=20;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
 ctx.strokeStyle="#35bcae";ctx.lineWidth=11;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
 ctx.strokeStyle="#b4fff0";ctx.lineWidth=2;ctx.setLineDash([9,10]);ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.setLineDash([]);
 pts.forEach((p,i)=>{ctx.fillStyle=i===0?"#f1c778":"#75dfd0";ctx.beginPath();ctx.arc(p.x,p.y,Math.max(4,8*p.depth),0,Math.PI*2);ctx.fill()});
 const pos=project(pointAt(progress));
 ctx.fillStyle="#0008";ctx.beginPath();ctx.ellipse(pos.x,pos.y+9*pos.scale,17*pos.scale,6*pos.scale,0,0,Math.PI*2);ctx.fill();
 const size=22*pos.depth;
 ctx.font=size+"px sans-serif";ctx.textAlign="center";ctx.fillText("🧑‍🔬",pos.x,pos.y);ctx.textAlign="start";
 ctx.fillStyle="#effafa";ctx.font="13px Vazirmatn, sans-serif";ctx.fillText("شروع",pts[0].x+12,pts[0].y-12);
 const lastPoint=pts[pts.length-1];ctx.fillText("پایان",lastPoint.x+12,lastPoint.y-12);
}
function fmt(t){const m=Math.floor(t/60),s=(t%60).toFixed(1);return fa(m).padStart(2,"۰")+":"+fa(Number(s)).padStart(4,"۰").replace(".","٫")}
function updateReadout(){const p=pointAt(progress);$("routeClock").textContent=fmt(elapsed);$("routePosition").textContent="موقعیت: ("+fa(p.x)+", "+fa(p.z)+") متر";}
function setBrief(){route=routes[$("routePreset").value];total=measure(route);$("routeBriefTitle").textContent=route.title;$("routeBriefText").textContent=route.text;$("routeLearning").textContent=route.learning;$("routeDistanceFact").textContent=fa(total)+" متر";$("routeDurationFact").textContent=fa(total/speed)+" ثانیه";reset(false)}
function reset(showHint=true){if(raf)cancelAnimationFrame(raf);raf=0;running=false;progress=0;elapsed=0;last=0;$("routeMission").hidden=true;$("routeStart").hidden=false;$("routeStart").disabled=false;$("routeAgain").hidden=true;$("routeStatus").textContent="منتظر شروع آزمایش";$("routeHint").textContent=showHint?"مسیر را بخوان و برای اجرای کامل آزمایش، دکمهٔ شروع را بزن.":"مسیر انتخاب شد؛ توضیحات را بخوان و آمادهٔ شروع شو." ;updateReadout();draw()}
function start(){if(running||progress>0)return;running=true;$("routeStart").disabled=true;$("routeStatus").textContent="پژوهشگر در حال حرکت است";$("routeHint").textContent="حرکت و زمان‌سنج به‌صورت خودکار تا پایان مسیر ادامه دارند.";last=0;raf=requestAnimationFrame(frame)}
function frame(ts){if(!running)return;if(!last)last=ts;const dt=Math.min(.05,(ts-last)/1000);last=ts;const before=progress;progress=Math.min(total,progress+speed*dt);elapsed+=(progress-before)/speed;updateReadout();draw();if(progress>=total-.0001){running=false;raf=0;elapsed=total/speed;updateReadout();$("routeStatus").textContent="آزمایش به پایان رسید";$("routeHint").textContent="حرکت کامل شد؛ حالا داده‌های مسیر را تحلیل کن و به پرسش پاسخ بده.";$("routeStart").hidden=true;$("routeAgain").hidden=false;showMission()}else raf=requestAnimationFrame(frame)}
function showMission(){const end=route.points[route.points.length-1],disp=distance(route.points[0],end),time=total/speed,items=[
 {q:"طول کل مسیر طی‌شده چند متر است؟",unit:"m",value:total,hint:"طول تمام قطعه‌های مسیر را با هم جمع کن."},
 {q:"اندازهٔ جابه‌جایی از نقطهٔ شروع تا پایان چند متر است؟",unit:"m",value:disp,hint:"فاصلهٔ مستقیم میان نقطهٔ شروع و پایان را حساب کن."},
 {q:"تندی متوسط پژوهشگر چند متر بر ثانیه است؟",unit:"m/s",value:total/time,hint:"مسافت کل را بر زمان کل تقسیم کن."},
 {q:"اندازهٔ سرعت متوسط پژوهشگر چند متر بر ثانیه است؟",unit:"m/s",value:disp/time,hint:"اندازهٔ جابه‌جایی را بر زمان کل تقسیم کن."},
 {q:"پژوهشگر در پایان چند متر از نقطهٔ شروع فاصله دارد؟",unit:"m",value:disp,hint:"به نقطهٔ پایانی مسیر در نمای سه‌بعدی توجه کن."}
 ];mission=items[Math.floor(Math.random()*items.length)];$("routeQuestion").textContent=mission.q;$("routeQuestionHint").textContent=mission.hint;$("routeUnit").textContent=mission.unit;$("routeAnswer").value="";$("routeFeedback").textContent="";$("routeFeedback").className="";$("routeMission").hidden=false}
function parse(s){return Number(String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/٫/g,".").replace(/,/g,".").trim())}
$("routePreset").addEventListener("change",()=>{if(running)return;setBrief()});
$("routeStart").addEventListener("click",start);
$("routeAgain").addEventListener("click",()=>reset());
$("routeAnswerForm").addEventListener("submit",e=>{e.preventDefault();if(!mission)return;const v=parse($("routeAnswer").value),ok=Number.isFinite(v)&&Math.abs(v-mission.value)<=Math.max(.08,Math.abs(mission.value)*.025);$("routeFeedback").textContent=ok?"آفرین! پاسخ درست است: "+fa(mission.value)+" "+mission.unit:"پاسخ دقیق نیست؛ راهنمای محاسبه را بخوان و دوباره تلاش کن.";$("routeFeedback").className=ok?"":"error"});
try{const p=JSON.parse(sessionStorage.getItem("frahooshStudent")||"null");if(p&&p.name){const n=document.createElement("span");n.className="student-greeting";n.textContent="پژوهشگر: "+p.name+" · "+p.grade+" / کلاس "+p.className;document.querySelector(".games-topbar").appendChild(n)}}catch(_){}
setBrief();window.addEventListener("resize",draw);
})();