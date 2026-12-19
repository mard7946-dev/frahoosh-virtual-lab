const $=id=>document.getElementById(id);
const bank={
tools:{title:"کارآگاه ابزارها",eyebrow:"CHALLENGE 01",hint:"کاربرد هر وسیله را به خاطر بیاور.",items:[
["برای اندازه‌گیری شدت جریان الکتریکی در مدار از کدام وسیله استفاده می‌کنیم؟",["ولت‌سنج","آمپرسنج","دماسنج","نیروسنج"],1,"آمپرسنج در مدار برای اندازه‌گیری شدت جریان به کار می‌رود."],
["برای اندازه‌گیری حجم یک مایع با دقت مناسب کدام وسیله مناسب‌تر است؟",["استوانهٔ مدرج","خط‌کش","ترازو","نیروسنج"],0,"استوانهٔ مدرج برای اندازه‌گیری حجم مایعات استفاده می‌شود."],
["کدام وسیله اختلاف پتانسیل دو سر یک لامپ را اندازه می‌گیرد؟",["آمپرسنج","ترازو","ولت‌سنج","زمان‌سنج"],2,"ولت‌سنج اختلاف پتانسیل الکتریکی را اندازه می‌گیرد."],
["برای سنجش نیروی واردشده به جسم از چه وسیله‌ای استفاده می‌کنیم؟",["دماسنج","نیروسنج","بشر","ذره‌بین"],1,"نیروسنج وسیله‌ای برای اندازه‌گیری نیرو است."],
["برای مشاهدهٔ سلول‌های بسیار کوچک از چه وسیله‌ای کمک می‌گیریم؟",["تلسکوپ","قطب‌نما","میکروسکوپ","خط‌کش"],2,"میکروسکوپ اجسام بسیار ریز را بزرگ‌نمایی می‌کند."]
]},
predict:{title:"دانشمند پیش‌بین",eyebrow:"CHALLENGE 02",hint:"به رابطهٔ علمی بین کمیت‌ها توجه کن.",items:[
["اگر ولتاژ یک مقاومت ثابت بماند و مقاومت آن دو برابر شود، شدت جریان چه تغییری می‌کند؟",["دو برابر می‌شود","نصف می‌شود","تغییر نمی‌کند","چهار برابر می‌شود"],1,"طبق قانون اهم، با ولتاژ ثابت، جریان با مقاومت نسبت وارون دارد."],
["اگر به یک جسم نیروی خالص بیشتری وارد شود و جرم ثابت بماند، شتاب آن چه می‌شود؟",["بیشتر می‌شود","کمتر می‌شود","صفر می‌شود","جرم آن زیاد می‌شود"],0,"طبق قانون دوم نیوتون، شتاب با نیروی خالص نسبت مستقیم دارد."],
["با افزایش دمای بیشتر مواد، جنب‌وجوش ذره‌های آن‌ها معمولاً چه تغییری می‌کند؟",["کم می‌شود","ثابت می‌ماند","زیاد می‌شود","ذره‌ها ناپدید می‌شوند"],2,"با افزایش دما، میانگین انرژی جنبشی ذره‌ها بیشتر می‌شود."],
["اگر مساحت سطح تماس یک نیروی ثابت بیشتر شود، فشار چه تغییری می‌کند؟",["بیشتر می‌شود","کمتر می‌شود","همیشه ثابت می‌ماند","دو برابر می‌شود"],1,"فشار از تقسیم نیرو بر مساحت به دست می‌آید؛ با افزایش مساحت، فشار کم می‌شود."],
["در مدار سری، اگر یکی از لامپ‌ها قطع شود، وضعیت لامپ دیگر چیست؟",["پرنورتر می‌شود","روشن می‌ماند","خاموش می‌شود","رنگش عوض می‌شود"],2,"در مدار سری با قطع مسیر، جریان در کل مدار متوقف می‌شود."]
]},
safety:{title:"نگهبان آزمایشگاه",eyebrow:"CHALLENGE 03",hint:"ایمنی همیشه پیش از شروع آزمایش قرار دارد.",items:[
["اگر هنگام کار با مواد آزمایشگاهی، ماده‌ای روی میز ریخت، بهترین کار چیست؟",["بدون اطلاع آن را لمس کنیم","موضوع را به دبیر اطلاع دهیم و دستور ایمنی را اجرا کنیم","آن را با دستمال لباس پاک کنیم","آن را بو کنیم"],1,"اطلاع دادن به دبیر و اجرای دستورالعمل ایمنی، کار درست است."],
["هنگام گرم کردن یک لولهٔ آزمایش، دهانهٔ آن باید به کدام سمت باشد؟",["به سمت خودمان","به سمت همکلاسی","به سمت فضای خالی و دور از افراد","به سمت میز"],2,"دهانهٔ لوله نباید به سمت هیچ فردی باشد."],
["کدام رفتار در آزمایشگاه درست است؟",["چشیدن مواد برای شناسایی","دویدن بین میزها","خواندن دستور کار پیش از آزمایش","شوخی با وسایل"],2,"پیش از شروع، دستور کار و نکات ایمنی را باید خواند."],
["اگر ظرف شیشه‌ای شکست، چه باید کرد؟",["خرده‌ها را با دست جمع کنیم","به دبیر اطلاع دهیم و از ابزار مناسب استفاده شود","با کفش روی آن راه برویم","آن را زیر میز پنهان کنیم"],1,"شیشهٔ شکسته نباید با دست جمع شود؛ باید به دبیر اطلاع داد."],
["پس از پایان آزمایش چه کاری ضروری است؟",["ترک فوری آزمایشگاه","رها کردن وسایل روی میز","شستن دست‌ها و مرتب‌کردن محل کار طبق دستور","خاموش نکردن وسایل"],2,"شستن دست‌ها و مرتب‌سازی ایمن محیط، بخشی از کار آزمایشگاهی است."]
]},
mix:{title:"معمای جداسازی",eyebrow:"CHALLENGE 04",hint:"ویژگی‌های فیزیکی اجزای مخلوط را بررسی کن.",items:[
["برای جدا کردن شن از آب کدام روش مناسب‌تر است؟",["صاف کردن","تقطیر","آهن‌ربا","تصعید"],0,"ذرات شن در صافی می‌مانند و آب عبور می‌کند."],
["برای جدا کردن برادهٔ آهن از مخلوط آهن و گوگرد از چه چیزی استفاده می‌کنیم؟",["کاغذ صافی","آهن‌ربا","قیف جداکننده","دماسنج"],1,"آهن جذب آهن‌ربا می‌شود، اما گوگرد نه."],
["برای به‌دست‌آوردن نمک از آب‌نمک، کدام روش ساده مناسب است؟",["صاف کردن","ته‌نشینی","تبخیر آب","استفاده از آهن‌ربا"],2,"با تبخیر آب، نمک جامد باقی می‌ماند."],
["برای جدا کردن دو مایع مخلوط‌نشدنی مانند آب و روغن از چه وسیله‌ای می‌توان استفاده کرد؟",["قیف جداکننده","میکروسکوپ","ترازو","دماسنج"],0,"آب و روغن به علت تفاوت چگالی در دو لایه قرار می‌گیرند و با قیف جداکننده تفکیک می‌شوند."],
["برای جدا کردن آب خالص از آب‌نمک و جمع‌آوری آب چه روشی مناسب است؟",["صاف کردن","تقطیر","آهن‌ربا","الک کردن"],1,"در تقطیر، آب تبخیر و سپس سرد و مایع می‌شود."]
]}
};
let game="tools",round=0,score=0,totalScore=0,played=0,locked=false,questions=[];
const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
function start(name){game=name;round=0;score=0;locked=false;questions=shuffle(bank[game].items);document.querySelectorAll(".game-card").forEach(b=>b.classList.toggle("active",b.dataset.game===game));$("gameTitle").textContent=bank[game].title;$("gameEyebrow").textContent=bank[game].eyebrow;$("questionHint").textContent=bank[game].hint;render()}
function render(){locked=false;const q=questions[round];$("roundLabel").textContent="پرسش "+fa(round+1)+" از "+fa(questions.length);$("roundScore").textContent=fa(score);$("progressBar").style.width=(round/questions.length*100)+"%";$("questionText").textContent=q[0];$("feedback").textContent="";$("feedback").className="feedback";$("answers").innerHTML=q[1].map((a,i)=>'<button class="answer" data-answer="'+i+'"><b>'+fa(i+1)+'.</b> '+a+'</button>').join("");document.querySelectorAll(".answer").forEach(b=>b.onclick=()=>answer(+b.dataset.answer));$("nextBtn").disabled=true;$("nextBtn").textContent=round===questions.length-1?"دیدن نتیجه ←":"پرسش بعدی ←"}
function answer(i){if(locked)return;locked=true;const q=questions[round],ok=i===q[2];if(ok)score+=10;document.querySelectorAll(".answer").forEach((b,j)=>{b.disabled=true;if(j===q[2])b.classList.add("correct");else if(j===i)b.classList.add("wrong")});$("feedback").textContent=(ok?"آفرین! پاسخ درست است. ":"این بار نه؛ پاسخ درست مشخص شد. ")+q[3];$("feedback").className="feedback "+(ok?"good":"bad");$("roundScore").textContent=fa(score);$("nextBtn").disabled=false}
function next(){if(!locked)return;if(round<questions.length-1){round++;render()}else finish()}
function finish(){played++;totalScore+=score;$("totalScore").textContent=fa(totalScore);$("gamesPlayed").textContent=fa(played);$("progressBar").style.width="100%";$("questionText").textContent="چالش به پایان رسید!";$("questionHint").textContent="هر پاسخ درست ۱۰ امتیاز داشت.";let msg=score===50?"فوق‌العاده! به همهٔ پرسش‌ها درست پاسخ دادی.":score>=30?"آفرین! عملکرد خوبی داشتی؛ با تمرین بهتر هم می‌شوی.":"تلاش خوبی بود! پاسخ‌ها را مرور کن و دوباره امتحان کن.";$("answers").innerHTML='<div class="result-card"><strong>'+fa(score)+' / ۵۰</strong><h3>'+msg+'</h3><p>امتیاز این دور به امتیاز کل نشست اضافه شد.</p></div>';$("feedback").textContent="برای یادگیری بیشتر، می‌توانی یک چالش دیگر را انتخاب کنی.";$("feedback").className="feedback good";$("nextBtn").disabled=true;$("nextBtn").textContent="چالش تمام شد"}
document.querySelectorAll(".game-card").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.game==="motion"){document.querySelectorAll(".game-card").forEach(x=>x.classList.toggle("active",x===b));$("playPanel").hidden=true;$("motionPanel").hidden=false;window.dispatchEvent(new Event("motion-game-open"));}else{$("motionPanel").hidden=true;$("playPanel").hidden=false;start(b.dataset.game)}}));$("nextBtn").addEventListener("click",next);$("restartBtn").addEventListener("click",()=>start(game));start("tools");
