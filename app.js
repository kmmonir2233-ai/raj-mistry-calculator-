const $=id=>document.getElementById(id);
let currentType='footing',lastResult=null,deferredPrompt=null;
const pages={
 footing:{name:'ফুটিং',note:'ফুটিংয়ের দৈর্ঘ্য, প্রস্থ ও পুরুত্ব দিন।',count:'ফুটিংয়ের সংখ্যা',stone:true,mortar:false},
 column:{name:'পিলার',note:'পিলারের দৈর্ঘ্য, প্রস্থ ও উচ্চতা দিন। পিলারের সংখ্যা লিখুন।',count:'পিলারের সংখ্যা',stone:true,mortar:false},
 gradeBeam:{name:'গ্রেড বিম',note:'গ্রেড বিমের মোট দৈর্ঘ্য, প্রস্থ ও গভীরতা দিন।',count:'গ্রেড বিমের সংখ্যা',stone:true,mortar:false},
 roofBeam:{name:'ছাদ বিম',note:'ছাদ বিমের মোট দৈর্ঘ্য, প্রস্থ ও গভীরতা দিন।',count:'ছাদ বিমের সংখ্যা',stone:true,mortar:false},
 slab:{name:'ছাদ',note:'ছাদের দৈর্ঘ্য, প্রস্থ ও পুরুত্ব দিন।',count:'ছাদের সংখ্যা',stone:true,mortar:false},
 masonry:{name:'গাঁথুনি',note:'দেয়ালের দৈর্ঘ্য, উচ্চতা ও পুরুত্ব দিন।',count:'দেয়াল / গাঁথুনির সংখ্যা',stone:false,mortar:true},
 plaster:{name:'প্লাস্টার',note:'প্লাস্টারের দৈর্ঘ্য, উচ্চতা ও আনুমানিক পুরুত্ব দিন।',count:'প্লাস্টারের পৃষ্ঠ / অংশের সংখ্যা',stone:false,mortar:true}
};
const unitToM={ft:0.3048,in:0.0254,m:1,mm:0.001};
const toM=(v,u)=>Number(v||0)*(unitToM[u]||1),m3ToCft=v=>v*35.3146667;
const fmt=(n,d=3)=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
const volume=(m3,u)=>u==='cft'?m3ToCft(m3):m3;
const volUnit=u=>u==='cft'?'ঘনফুট (CFT)':'ঘনমিটার (m³)';
function readDims(){return {L:toM($('length').value,$('lengthUnit').value),W:toM($('width').value,$('widthUnit').value),H:toM($('height').value,$('heightUnit').value),count:Math.max(1,Math.floor(Number($('count').value)||1))}}
function metric(label,value,unit){return `<div class="metric"><span>${label}</span><b>${fmt(value)} ${unit||''}</b></div>`}
function updatePage(type){currentType=type;const p=pages[type];document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.type===type));$('pageTitle').textContent=p.name+' হিসাব';$('typeNote').textContent=p.note;$('countLabel').childNodes[0].textContent=p.count+' ';$('useStone').checked=p.stone;clearAll(false);window.scrollTo({top:0,behavior:'smooth'});}
function calculate(){
 const d=readDims(),type=currentType,p=pages[type],outUnit=$('resultUnit').value;
 if([d.L,d.W,d.H].some(v=>!Number.isFinite(v)||v<=0)){toast('দৈর্ঘ্য, প্রস্থ ও উচ্চতা সঠিকভাবে দিন।');return}
 const isMortar=p.mortar,gross=d.L*d.W*d.H*d.count,waste=Math.max(0,Number($('waste').value)||0)/100;
 const dry=gross*(isMortar?1.33:1.54)*(1+waste);
 const c=Math.max(0,Number($('cementRatio').value)||0),s=Math.max(0,Number($('sandRatio').value)||0),st=p.stone&&$('useStone').checked?Math.max(0,Number($('stoneRatio').value)||0):0;
 if(c+s+st<=0){toast('রেশিও সঠিকভাবে দিন।');return}
 const sum=c+s+st,cementVol=dry*c/sum,sandVol=dry*s/sum,stoneVol=dry*st/sum,bags=cementVol/0.0347;
 const dia=Math.max(0,Number($('dia').value)||0),spacing=Math.max(0,Number($('spacing').value)||0),coverM=toM($('cover').value,$('coverUnit').value);
 let rodHtml='',barCount=0,barLengthM=0,barWeight=0;
 if(dia>0&&spacing>0){const sp=spacing*0.0254,cl=Math.max(0,d.L-2*coverM),cw=Math.max(0,d.W-2*coverM);const nL=Math.floor(cw/sp)+1,nW=Math.floor(cl/sp)+1;barCount=(nL+nW)*d.count;barLengthM=(nL*cl+nW*cw)*d.count;barWeight=barLengthM*(dia*dia/162);rodHtml=metric('আনুমানিক রডের সংখ্যা',barCount,'টি')+metric('মোট রডের দৈর্ঘ্য',barLengthM,'মিটার')+metric('রডের ওজন',barWeight,'কেজি')}
 const ratio=`${c}:${s}:${st}`,vGross=volume(gross,outUnit),vDry=volume(dry,outUnit),vCement=volume(cementVol,outUnit),vSand=volume(sandVol,outUnit),vStone=volume(stoneVol,outUnit),vu=volUnit(outUnit);
 lastResult={title:p.name,dimensions:d,count:d.count,gross,dry,grossDisplay:vGross,dryDisplay:vDry,bags,sandVol,stoneVol,sandDisplay:vSand,stoneDisplay:vStone,barWeight,barCount,ratio,type,unit:outUnit,stamp:new Date().toLocaleString('bn-BD')};
 $('results').innerHTML=`<h2>${p.name} — হিসাবের ফলাফল</h2><div class="result-grid">${metric('মোট আয়তন',vGross,vu)}${metric('শুকনা উপকরণের আয়তন',vDry,vu)}${metric('সিমেন্ট',bags,'ব্যাগ (প্রায়)')}${metric('বালু',vSand,vu)}${st?metric('পাথর / খোয়া',vStone,vu):''}${rodHtml}</div><p class="assumption">${p.name} সংখ্যা: ${d.count}টি। অনুপাত: ${ratio}। ${isMortar?'মর্টারের শুকনা আয়তন গুণক ১.৩৩':'কংক্রিটের শুকনা আয়তন গুণক ১.৫৪'} এবং অপচয় ${fmt(waste*100,1)}% ধরা হয়েছে। সিমেন্টের ১ ব্যাগ = ০.০৩৪৭ ঘনমিটার ধরা হয়েছে। রডের হিসাবটি প্রাথমিক দুই-দিকের গ্রিড অনুমান; পিলার/বিমের প্রকৃত মেইন বার, রিং, হুক, ল্যাপ ও ডিটেইলিংয়ের বিকল্প নয়।</p>`;
}
function clearAll(showToast=true){$('length').value='6';$('width').value='6';$('height').value=currentType==='plaster'?'0.5':'1';$('lengthUnit').value='ft';$('widthUnit').value='ft';$('heightUnit').value='ft';$('count').value='1';$('cementRatio').value='1';$('sandRatio').value='2';$('stoneRatio').value='4';$('dia').value='12';$('spacing').value='6';$('cover').value='50';$('coverUnit').value='mm';$('waste').value='5';$('useStone').checked=pages[currentType].stone;$('results').innerHTML='<h2>হিসাবের ফলাফল</h2><p class="empty">মাপ দিয়ে “হিসাব করুন” চাপুন।</p>';lastResult=null;if(showToast)toast('এই পেজের সব ইনপুট ও ফলাফল ক্লিয়ার হয়েছে।')}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2400)}
function loadProjects(){const a=JSON.parse(localStorage.getItem('rajProjects')||'[]');$('projects').innerHTML=a.length?a.map((p,i)=>`<div class="project"><div class="project-head"><b>${p.title}</b><button data-del="${i}">মুছুন</button></div><small>${p.stamp} · সংখ্যা ${p.count||1} · আয়তন ${fmt(p.grossDisplay??p.gross)} ${p.unit==='m3'?'ঘনমিটার':'ঘনফুট (CFT)'} · সিমেন্ট ${fmt(p.bags)} ব্যাগ</small></div>`).join(''):'<p class="empty">এখনো কোনো হিসাব সংরক্ষণ করা হয়নি।</p>'; $('projects').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const x=JSON.parse(localStorage.getItem('rajProjects')||'[]');x.splice(Number(b.dataset.del),1);localStorage.setItem('rajProjects',JSON.stringify(x));loadProjects()})}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-type]');if(b)updatePage(b.dataset.type)});
$('calculate').onclick=calculate;$('clear').onclick=()=>clearAll(true);
$('save').onclick=()=>{if(!lastResult){toast('আগে হিসাব করুন।');return}const a=JSON.parse(localStorage.getItem('rajProjects')||'[]');a.unshift(lastResult);localStorage.setItem('rajProjects',JSON.stringify(a));loadProjects();toast('প্রজেক্ট ফাইলে সংরক্ষণ হয়েছে।')};
window.addEventListener('online',()=>{$('connection').textContent='● অনলাইন';$('connection').style.color='#24834b'});window.addEventListener('offline',()=>{$('connection').textContent='● অফলাইন';$('connection').style.color='#b36b18'});$('connection').textContent=navigator.onLine?'● অনলাইন':'● অফলাইন';
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').classList.remove('hidden')});$('installBtn').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').classList.add('hidden')};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
loadProjects();$('googleBtn').onclick=()=>toast('Google লগইন চালু করতে অ্যাপ-মালিকের Firebase কনফিগারেশন প্রয়োজন।');
