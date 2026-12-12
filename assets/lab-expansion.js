/* Frahoosh Unified Science Labs — additive extension; keeps the original physics workspace intact. */
(()=>{
 const $=id=>document.getElementById(id);
 const modes={
  physics:{title:"آزمایشگاه فیزیک",sub:"مکانیک، الکتریسیته و نور",experiments:[["ohm","قانون اهم و مدار الکتریکی"],["motion","حرکت یکنواخت"],["spring","قانون هوک و فنر"]]},
  chemistry:{title:"آزمایشگاه شیمی",sub:"محلول‌ها، غلظت و سنجش",experiments:[["ph","محاسبهٔ آموزشی pH محلول اسیدی"],["dilution","رقیق‌سازی و رابطهٔ غلظت و حجم"]]},
  biology:{title:"آزمایشگاه زیست‌شناسی",sub:"میکروسکوپی و ساختارهای زیستی",experiments:[["microscope","میکروسکوپ و بزرگ‌نمایی"],["cell","اندازهٔ سلول و میدان دید"]]}
 };
 let mode="physics", lastPhysicsArt=art;
 const extras=[
  ["beaker","بشر مدرج","chemistry","ظرف آموزشی برای مشاهده و اندازه‌گیری حجم","beaker","۱۰۰ میلی‌لیتر"],
  ["flask","ارلن","chemistry","ظرف مخروطی آزمایشگاهی","flask","۲۵۰ میلی‌لیتر"],
  ["testtube","لولهٔ آزمایش","chemistry","ظرف نمونهٔ آموزشی","testtube","۲۰ میلی‌لیتر"],
  ["pipette","پیپت مدرج","chemistry","انتقال حجم مشخص مایع","pipette","۱۰ میلی‌لیتر"],
  ["balance","ترازوی دیجیتال","chemistry","اندازه‌گیری جرم نمونه","balance","۰٫۰۱ گرم"],
  ["thermometer","دماسنج","chemistry","اندازه‌گیری دمای محلول","thermometer","۰ تا ۱۰۰ °C"],
  ["phmeter","pH سنج","chemistry","نمایش اسیدیتهٔ محلول","phmeter","۰ تا ۱۴"],
  ["microscope","میکروسکوپ","biology","مشاهدهٔ نمونه در بزرگ‌نمایی","microscope","۴۰ تا ۱۰۰۰ برابر"],
  ["slide","لام و لامل","biology","قرارگیری نمونه برای مشاهده","slide","اسلاید شیشه‌ای"],
  ["cell","مدل سلول","biology","بررسی اجزای اصلی سلول","cell","مدل آموزشی"],
  ["dna","مدل DNA","biology","مطالعهٔ ساختار مارپیچی DNA","dna","مدل مولکولی"],
  ["leaf","نمونهٔ برگ","biology","مطالعهٔ ساختار گیاه","leaf","نمونهٔ آموزشی"],
  ["organ","مدل اندام","biology","بررسی ساختار اندام‌ها","organ","مدل آموزشی"]
 ];
 catalog.push(...extras);
 const glyph={beaker:"⚗️",flask:"⚗",testtube:"🧪",pipette:"🧫",balance:"⚖️",thermometer:"🌡️",phmeter:"pH",microscope:"🔬",slide:"▱",cell:"🦠",dna:"🧬",leaf:"🍃",organ:"🫀"};
 art=function(k){if(!glyph[k])return lastPhysicsArt(k);return '<svg viewBox="0 0 140 100" role="img" aria-label="'+k+'"><rect x="10" y="8" width="120" height="84" rx="14" fill="#203d50" stroke="#6b9a9c"/><text class="lab-glyph" x="70" y="68" text-anchor="middle" font-size="48" fill="#e0f5e9">'+glyph[k]+'</text></svg>'};
 const nav=document.createElement("nav");nav.className="discipline-nav";nav.setAttribute("aria-label","انتخاب رشتهٔ آزمایشگاه");
 nav.innerHTML='<button data-mode="physics" class="active">⚡ فیزیک</button><button data-mode="chemistry">⚗️ شیمی</button><button data-mode="biology">🔬 زیست‌شناسی</button><span class="nav-caption">آزمایشگاه جامع علوم فراهوش نوین</span>';
 document.querySelector(".topbar").insertAdjacentElement("afterend",nav);
 const note=document.createElement("div");note.className="lab-mode-note";note.textContent="فضای فیزیک: ابزارها را روی میز بچینید و پارامترهای آزمایش را تغییر دهید.";document.querySelector(".work-toolbar").insertAdjacentElement("afterend",note);
 const originalRenderShelf=renderShelf;
 renderShelf=function(){
  const q=$("equipmentSearch").value.trim();
  const arr=catalog.filter(x=>(mode==="physics"?["electric","measure","mechanic","optics"].includes(x[2]):x[2]===mode)&&(category==="all"||mode!=="physics"||x[2]===category)&&x[1].includes(q));
  $("equipmentCount").textContent=fa(arr.length)+" وسیله";
  $("equipmentGrid").innerHTML=arr.map(x=>'<div class="equipment-card" draggable="true" data-id="'+x[0]+'"><div class="thumb">'+art(x[4])+'</div><b>'+x[1]+'</b><small>'+x[5]+'</small></div>').join("");
  document.querySelectorAll(".equipment-card").forEach(el=>{el.ondragstart=e=>e.dataTransfer.setData("equipment",el.dataset.id);el.onclick=()=>add(el.dataset.id)});
 };
 const expSelect=$("experimentSelect");
 function loadExperiments(){
  expSelect.innerHTML=modes[mode].experiments.map(x=>'<option value="'+x[0]+'">'+x[1]+'</option>').join("");
  exp=expSelect.value; graph=[];draw();
  $("labTitle")?.remove();
  document.querySelector(".lab-title strong").textContent=modes[mode].title;
  document.querySelector(".lab-title small").textContent=modes[mode].sub;
  note.textContent="فضای "+(mode==="physics"?"فیزیک":mode==="chemistry"?"شیمی":"زیست‌شناسی")+"؛ "+modes[mode].sub+" · ابزارها را روی میز بچینید و پارامترهای آزمایش را تغییر دهید.";
  document.querySelectorAll("[data-category]").forEach(b=>b.classList.toggle("active",b.dataset.category==="all"));
  category="all";
  $("unitOne").textContent=mode==="chemistry"?"pH":mode==="biology"?"×":"V";
  $("unitTwo").textContent=mode==="chemistry"?"mL":mode==="biology"?"µm":"A";
  $("unitThree").textContent=mode==="chemistry"?"mol/L":mode==="biology"?"µm":"Ω";
  $("graphCaption").textContent="نقاط با ثبت هر اندازه‌گیری به نمودار افزوده می‌شوند.";
  buildControls();renderShelf();update(false);
 }
 function buildControls(){
  let html="";
  if(exp==="ohm"){html='<div class="parameter"><label>ولتاژ</label><input id="pv" type="range" min="1" max="12" step=".5" value="6"><output id="pvo">۶ V</output></div><div class="parameter"><label>مقاومت</label><input id="pr" type="range" min="10" max="1000" step="10" value="100"><output id="pro">۱۰۰ Ω</output></div>'}
  else if(exp==="motion"){html='<div class="parameter"><label>سرعت</label><input id="ps" type="range" min=".2" max="10" step=".2" value="2"><output id="pso">۲ m/s</output></div><div class="parameter"><label>زمان</label><input id="pt" type="range" min="1" max="20" value="5"><output id="pto">۵ s</output></div>'}
  else if(exp==="spring"){html='<div class="parameter"><label>ثابت فنر</label><input id="pk" type="range" min="5" max="100" value="20"><output id="pko">۲۰ N/m</output></div><div class="parameter"><label>نیرو</label><input id="pf" type="range" min=".1" max="10" step=".1" value="2"><output id="pfo">۲ N</output></div>'}
  else if(exp==="ph"){html='<div class="parameter"><label>غلظت H⁺</label><input id="acidC" type="range" min="1" max="4" step=".1" value="2"><output id="acidCo">۰٫۰۱ mol/L</output></div><div class="science-readout-note">مدل آموزشی: محلول اسید قویِ تک‌پروتونی و رقیق، با فرض تفکیک کامل؛ pH = −log₁₀[H⁺].</div>'}
  else if(exp==="dilution"){html='<div class="parameter"><label>غلظت اولیه</label><input id="c1" type="range" min="1" max="10" value="5"><output id="c1o">۵ mol/L</output></div><div class="parameter"><label>حجم اولیه</label><input id="v1" type="range" min="5" max="50" value="20"><output id="v1o">۲۰ mL</output></div><div class="parameter"><label>حجم نهایی</label><input id="v2" type="range" min="10" max="100" value="50"><output id="v2o">۵۰ mL</output></div><div class="science-readout-note">مدل آموزشی رقیق‌سازی بدون واکنش یا اتلاف ماده: C₁V₁ = C₂V₂.</div>'}
  else if(exp==="microscope"){html='<div class="parameter"><label>عدسی چشمی</label><input id="ocular" type="range" min="5" max="20" step="5" value="10"><output id="ocularo">۱۰×</output></div><div class="parameter"><label>عدسی شیئی</label><input id="objective" type="range" min="4" max="100" step="4" value="40"><output id="objectiveo">۴۰×</output></div><div class="science-readout-note">بزرگ‌نمایی کل = بزرگ‌نمایی چشمی × بزرگ‌نمایی شیئی.</div>'}
  else {html='<div class="parameter"><label>قطر میدان</label><input id="field" type="range" min="100" max="2000" step="50" value="500"><output id="fieldo">۵۰۰ µm</output></div><div class="parameter"><label>قطر نمونه</label><input id="sample" type="range" min="5" max="200" step="5" value="50"><output id="sampleo">۵۰ µm</output></div><div class="science-readout-note">تعداد تقریبی نمونه‌های هم‌اندازه در قطر میدان دید محاسبه می‌شود.</div>'}
  $("parameterControls").innerHTML=html;
  $("parameterControls").querySelectorAll("input").forEach(el=>el.oninput=()=>{let suffix=el.id==="acidC"?" mol/L":el.id==="c1"?" mol/L":el.id==="v1"||el.id==="v2"||el.id==="field"||el.id==="sample"?" µm":el.id==="ocular"||el.id==="objective"?"×":"";let v=+el.value;if(el.id==="acidC")v=Math.pow(10,-v);if(el.id==="v1"||el.id==="v2")suffix=" mL";$(el.id+"o").textContent=fa(v)+suffix;update(false)});
 }
 function read(id,d){return +($(id)?.value??d)}
 const originalCalc=calc;
 calc=function(){
  if(exp==="ph"){let p=read("acidC",2);return [p,Math.pow(10,-p),Math.pow(10,-p)]}
  if(exp==="dilution"){let c=read("c1",5),v1=read("v1",20),v2=read("v2",50);return [c*v1/v2,v2,c]}
  if(exp==="microscope"){let m=read("ocular",10)*read("objective",40);return [m,read("ocular",10),read("objective",40)]}
  if(exp==="cell"){let f=read("field",500),s=read("sample",50);return [f/s,f,s]}
  return originalCalc();
 };
 const originalUpdate=update;
 update=function(record){
  let z=calc();$("voltageValue").textContent=fa(z[0]);$("currentValue").textContent=fa(z[1]);$("resistanceValue").textContent=fa(z[2]);
  if(record){graph.push({x:z[0],y:z[1]});draw()}
 };
 function switchMode(next){mode=next;document.querySelectorAll(".discipline-nav button").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));placed=[];selected=null;renderBench();select(null);loadExperiments();$("benchStatus").textContent="فضای آزمایشگاه تغییر کرد";$("runStatus").textContent="آزمایش آمادهٔ اجراست";$("runLed").classList.remove("running")}
 nav.querySelectorAll("button").forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
 expSelect.onchange=()=>{exp=expSelect.value;graph=[];draw();buildControls();update(false);$("runStatus").textContent="آزمایش آمادهٔ اجراست"};
 $("runExperiment").onclick=()=>{update(true);$("runLed").classList.add("running");$("runStatus").textContent="یک اندازه‌گیری ثبت شد";toast("اندازه‌گیری علمی به نمودار افزوده شد")};
 $("resetExperiment").onclick=()=>{graph=[];draw();buildControls();update(false);$("runLed").classList.remove("running");$("runStatus").textContent="آزمایش بازنشانی شد"};
 $("clearGraph").onclick=()=>{graph=[];draw()};
 loadExperiments();
})();
