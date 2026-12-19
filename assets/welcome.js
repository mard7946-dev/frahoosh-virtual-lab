(()=>{
const $=id=>document.getElementById(id);
const show=id=>{["welcomeScreen","studentScreen","choiceScreen"].forEach(x=>$(x).hidden=x!==id);window.scrollTo({top:0,behavior:"smooth"});};
let profile={};
$("welcomeNext").addEventListener("click",()=>show("studentScreen"));
$("backWelcome").addEventListener("click",()=>show("welcomeScreen"));
$("backStudent").addEventListener("click",()=>show("studentScreen"));
$("studentForm").addEventListener("submit",e=>{
 e.preventDefault();profile={name:$("studentName").value.trim(),className:$("studentClass").value.trim(),grade:$("studentGrade").value,school:$("studentSchool").value.trim()};
 if(!profile.name||!profile.className||!profile.grade||!profile.school)return;
 try{sessionStorage.setItem("frahooshStudent",JSON.stringify(profile));}catch(_){}
 $("studentGreeting").textContent="خوش آمدی "+profile.name+"؛ مقصد علمی‌ات را انتخاب کن.";
 show("choiceScreen");
});
$("labChoice").addEventListener("click",()=>{$("labNotice").hidden=false;});
$("closeNotice").addEventListener("click",()=>{$("labNotice").hidden=true;});
$("labNotice").addEventListener("click",e=>{if(e.target===$("labNotice"))$("labNotice").hidden=true;});
$("gamesChoice").addEventListener("click",()=>{location.href="games.html";});
})();
