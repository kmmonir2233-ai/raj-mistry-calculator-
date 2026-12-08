const $=id=>document.getElementById(id);
let currentType="footing", lastResult=null, deferredPrompt=null;
const names={footing:"ফুটিং",column:"পিলার",beam:"বিম",slab:"ছাদ",masonry:"ইটের গাঁথুনি",plaster:"প্লাস্টার"};
const notes={footing:"ফুটিংয়ের দৈর্ঘ্য, প্রস্থ ও পুরুত্ব দিন।",column:"পিলারের প্রস্থ, দৈর্ঘ্য ও উচ্চতা দিন।",beam:"বিমের দৈর্ঘ্য, প্রস্থ ও গভীরতা দিন।",slab:"ছাদের দৈর্ঘ্য, প্রস্থ ও পুরুত্ব দিন।",masonry:"দেয়ালের দৈর্ঘ্য, উচ্চতা ও পুরুত্ব দিন।",plaster:"প্লাস্টারের দেয়ালের দৈর্ঘ্য, উচ্চতা ও পুরুত্ব দিন।"};
const toM=(v,u)=>Number(v||0)*(u==="ft"?0.3048:1);
const fmt=(n,d=3)=>Number.isFinite(n)?n.toLocaleString("en-US",{maximumFractionDigits:d}):"—";
function readDims(){return {L:toM($("length").value,$("lengthUnit").value),W:toM($("width").value,$("widthUnit").value),H:toM($("height").value,$("heightUnit").value),count:Math.max(1,Number($("count").value)||1)}}
function metric(label,value,unit){return `<div class="metric"><span>${label}</span><b>${fmt(value)} ${unit||""}</b></div>`}
function calculate(){
 const d=readDims(), type=currentType;
 if(!d.L||!d.W||!d.H||[d.L,d.W,d.H].some(v=>v<0)){toast("দৈর্ঘ্য, প্রস্থ ও উচ্চতা সঠিকভাবে দিন।");return}
 const isMortar=type==="masonry"||type==="plaster";
 const gross=d.L*d.W*d.H*d.count;
 const waste=Math.max(0,Number($("waste").value)||0)/100;
 // Dry-volume conversion is an estimate: concrete 1.54, mortar 1.33.
 const dry=gross*(isMortar?1.33:1.54)*(1+waste);
 let c=Number($("cementRatio").value)||0,s=Number($("sandRatio").value)||0,st=$("useStone").checked&&!isMortar?(Number($("stoneRatio").value)||0):0;
 if(c+s+st<=0){toast("রেশিও সঠিকভাবে দিন।");return}
 const sum=c+s+st, cementVol=dry*c/sum, sandVol=dry*s/sum, stoneVol=dry*st/sum;
 const bagVol=0.0347, bags=cementVol/bagVol;
 const kg=Number($("dia").value)||0, spacingIn=Number($("spacing").value)||0, cover=Number($("cover").value)||0;
 let bars=0, barLength=0, barWeight=0, rodHtml="";
 if(kg>0&&spacingIn>0){
   const sp=spacingIn*0.0254, clearL=Math.max(0,d.L-2*cover/1000), clearW=Math.max(0,d.W-2*cover/1000);
   // Two perpendicular mats for slab-like elements; beam/column are only indicative.
   const n1=Math.floor(clearW/sp)+1, n2=Math.floor(clearL/sp)+1;
   const len1=n1*clearL, len2=n2*clearW;
   bars=(n1+n2)*d.count; barLength=(len1+len2)*d.count;
   barWeight=barLength*(kg*kg/162);
   rodHtml=metric("আনুমানিক রডের সংখ্যা",bars,"টি")+metric("মোট রডের দৈর্ঘ্য",barLength,"মিটার")+metric("রডের ওজন",barWeight,"কেজি");
 }
 const title=names[type], ratio=`${c}:${s}:${st}`;
 const result={title,dimensions:d,gross,dry,bags,sandVol,stoneVol,barHtml:rodHtml,barWeight,ratio,type,stamp:new Date().toLocaleString("bn-BD")};
 lastResult=result;
 $("results").innerHTML=`<h2>${title} — হিসাবের ফলাফল</h2><div class="result-grid">
 ${metric("মোট আয়তন",gross,"ঘনমিটার")}
 ${metric("শুকনা উপকরণের আয়তন",dry,"ঘনমিটার")}
 ${metric("সিমেন্ট",bags,"ব্যাগ (প্রায়)")}
 ${metric("বালু",sandVol,"ঘনমিটার")}
 ${st?metric("পাথর / খোয়া",stoneVol,"ঘনমিটার"):""}
 ${rodHtml}
 </div><p class="assumption">অনুপাত: ${ratio}। ${isMortar?"মর্টারের শুকনা আয়তন গুণক ১.৩৩":"কংক্রিটের শুকনা আয়তন গুণক ১.৫৪"} এবং অপচয় ${fmt(waste*100,1)}% ধরা হয়েছে। সিমেন্টের ১ ব্যাগ = ০.০৩৪৭ ঘনমিটার ধরা হয়েছে। রডের অংশটি শুধু প্রাথমিক আনুমানিক দুই-দিকের গ্রিড; বিম/পিলারের প্রকৃত মেইন বার, রিং, হুক, ল্যাপ ও ডিটেইলিংয়ের বিকল্প নয়।</p>`;
}
function clearAll(){
 ["length","width","height"].forEach((id,i)=>$(id).value=["6","6","1"][i]);
 $("count").value=1;$("cementRatio").value=1;$("sandRatio").value=2;$("stoneRatio").value=4;
 $("dia").value=12;$("spacing").value=6;$("cover").value=50;$("waste").value=5;$("useStone").checked=true;
 $("results").innerHTML='<h2>হিসাবের ফলাফল</h2><p class="empty">মাপ দিয়ে “হিসাব করুন” চাপুন।</p>';lastResult=null;
}
function toast(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2200)}
function loadProjects(){
 const arr=JSON.parse(localStorage.getItem("rajProjects")||"[]");
 $("projects").innerHTML=arr.length?arr.map((p,i)=>`<div class="project"><div class="project-head"><b>${p.title}</b><button data-del="${i}">মুছুন</button></div><small>${p.stamp} · আয়তন ${fmt(p.gross)} ঘনমিটার · সিমেন্ট ${fmt(p.bags)} ব্যাগ</small></div>`).join(""):'<p class="empty">এখনো কোনো হিসাব সংরক্ষণ করা হয়নি।</p>';
 $("projects").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{let a=JSON.parse(localStorage.getItem("rajProjects")||"[]");a.splice(Number(b.dataset.del),1);localStorage.setItem("rajProjects",JSON.stringify(a));loadProjects()});
}
$("tabs").addEventListener("click",e=>{const b=e.target.closest("[data-type]");if(!b)return;currentType=b.dataset.type;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));$("typeNote").textContent=notes[currentType];$("useStone").checked=!["masonry","plaster"].includes(currentType);});
$("calculate").onclick=calculate;$("clear").onclick=clearAll;
$("save").onclick=()=>{if(!lastResult){toast("আগে হিসাব করুন।");return}let a=JSON.parse(localStorage.getItem("rajProjects")||"[]");a.unshift(lastResult);localStorage.setItem("rajProjects",JSON.stringify(a));loadProjects();toast("প্রজেক্ট ফাইলে সংরক্ষণ হয়েছে।")};
window.addEventListener("online",()=>{$("connection").textContent="● অনলাইন";$("connection").style.color="#24834b"});
window.addEventListener("offline",()=>{$("connection").textContent="● অফলাইন";$("connection").style.color="#b36b18"});
$("connection").textContent=navigator.onLine?"● অনলাইন":"● অফলাইন";
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").classList.remove("hidden")});
$("installBtn").onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").classList.add("hidden")};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
loadProjects();
// Google sign-in intentionally awaits the owner's Firebase project configuration.
$("googleBtn").onclick=()=>toast("Google লগইন চালু করতে Firebase কনফিগারেশন যোগ করতে হবে।");
