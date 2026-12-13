/* Dhikr page */
{
const PR=['fajr','dhuhr','asr','maghrib','isha'];
let tab='fajr',userTab=false,dayKey='';
const dkH=d=>`<article class="panel dk"><span class="x">×${d[0]}</span><p class="a aq" dir="rtl" lang="ar">${d[1]}</p><p class="t bn" lang="bn">${d[2]}</p><p class="m bs" lang="bn">${d[3]}</p></article>`;
function drawTabs(){
  $('ptabs').innerHTML=PR.map(k=>{const w=V.L.find(x=>x.k===k&&x.day===0);return`<button role="tab" type="button" id="tab-${k}" data-k="${k}" aria-selected="${k===tab}" aria-controls="tpanel" tabindex="${k===tab?0:-1}" style="--c:${INFO[k].c}"><b>${INFO[k].n}</b><span class="ar">${INFO[k].a}</span><small>${tf(w.s)}</small></button>`}).join('');
  drawPanel();
}
function drawPanel(){
  const k=tab,w=V.L.find(x=>x.k===k&&x.day===0),now=Date.now(),on=now>=w.s&&now<w.e;
  $('tpanel').setAttribute('aria-labelledby','tab-'+k);
  $('tpanel').innerHTML=`<div class="ph"><h3>Dhikr after ${INFO[k].n} <span class="ar" style="color:${INFO[k].c}">${INFO[k].a}</span></h3><p>${tf(w.s)} – ${tf(w.e)}${on?' · this prayer is on now':''} · 33 + 33 + 34 = 100</p></div><div class="dgrid">${DH.map(dkH).join('')}</div>`+
  (k==='isha'?`<article class="panel qn"><h4>Witr and Dua Qunut <span class="ar" style="color:#9d8cff">دعاء القنوت</span></h4><p class="how">Witr is 3 rak'ah (wajib in the Hanafi school, the usual practice in Bangladesh). In the 3rd rak'ah, after the surah, say Allahu Akbar, raise your hands, recite Dua Qunut, then go into ruku. Other schools recite a different Qunut.</p><p class="how bs" lang="bn">তৃতীয় রাকাআতে সূরা পড়ার পর “আল্লাহু আকবার” বলে দুই হাত তুলে হাত বেঁধে দুআ কুনূত পড়ুন, তারপর রুকূতে যান।</p>${QN.map(a=>trio('ay',a,0)).join('')}</article>`:'');
}
function refresh(){
  const now=Date.now(),t=ymdAt(now),key=skey()+'|'+t.y+'-'+t.m+'-'+t.d;
  if(key!==dayKey){dayKey=key;LV=build(t);V=LV;$('dloc').textContent=`Times for ${S.loc.name} · ${S.loc.tz}. Change the location on the Prayer times page.`;drawTabs()}
  const cur=LV.L.find(w=>w.kind==='fard'&&now>=w.s&&now<w.e),next=LV.L.filter(w=>w.kind==='fard'&&w.s>now).sort((a,b)=>a.s-b.s)[0];
  const nowK=cur&&PR.includes(cur.k)?cur.k:null;
  if(!userTab){const k=nowK||(next&&PR.includes(next.k)?next.k:null);if(k&&k!==tab){tab=k;drawTabs()}}
  document.querySelectorAll('#ptabs button').forEach(b=>b.toggleAttribute('data-now',b.dataset.k===nowK));
}
$('ptabs').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;tab=b.dataset.k;userTab=true;drawTabs();refresh();$('tab-'+tab).focus()});
$('ptabs').addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();tab=PR[(PR.indexOf(tab)+d+PR.length)%PR.length];userTab=true;drawTabs();refresh();$('tab-'+tab).focus()});
refresh();sky();
if(!hadSaved&&'geolocation' in navigator){try{navigator.geolocation.getCurrentPosition(p=>{S.loc={name:'My location',lat:p.coords.latitude,lng:p.coords.longitude,tz:BROWSER_TZ,src:'gps'};save();refresh()},()=>{},{timeout:8000,maximumAge:6e5})}catch(e){}}
setInterval(refresh,15000);setInterval(sky,60000);
}
