/* Shared sidebar, location picker and settings popup */
(()=>{
const page=document.body.dataset.page,useLoc=document.body.dataset.loc==='1';
const svg=p=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={
  times:svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  sun:svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  surah:svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>'),
  dhikr:svg('<circle cx="6" cy="8" r="2.2"/><circle cx="18" cy="8" r="2.2"/><circle cx="12" cy="15" r="2.2"/><path d="M7.6 9.6l2.8 3.8M16.4 9.6l-2.8 3.8"/>'),
  set:svg('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
  gps:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/></svg>'
};
const PAGES=[['index.html','times','Prayer times'],['sun.html','sun','Sun chart'],['surah.html','surah','Surahs'],['dhikr.html','dhikr','Dhikr']];
$('side').innerHTML=`<a class="sbrand" href="index.html"><span class="ar">مواقيت الصلاة</span><b>Prayer times</b></a>
<nav class="snav" aria-label="Pages">${PAGES.map(([f,i,n])=>`<a class="navitem" href="${f}"${f===page?' aria-current="page"':''}>${IC[i]}<span>${n}</span></a>`).join('')}</nav>
<div class="sbot"><div id="locslot"></div>${useLoc?`<button class="navitem" id="setbtn" type="button">${IC.set}<span>Settings</span></button>`:''}</div>`;
if(!useLoc)return;

$('locslot').innerHTML=`<div id="locblock"><button class="btn pri" id="gps" type="button">${IC.gps}Use my location</button><select id="city" aria-label="Choose a city"></select><p class="lmsg" id="locmsg" role="status"></p></div>`;
document.body.insertAdjacentHTML('beforeend',`<dialog id="setdlg" aria-label="Settings"><div class="dbody">
  <div class="dh"><h2>Settings</h2><button class="btn" id="setx" type="button" aria-label="Close">✕</button></div>
  <div id="dlocslot"></div>
  <label for="method">Calculation method</label><select id="method"></select><p id="mnote"></p>
  <label>Asr calculation</label>
  <div class="seg" id="asrseg"><button type="button" data-v="hanafi">Hanafi (2× shadow)</button><button type="button" data-v="std">Standard (1× shadow)</button></div>
  <p>Hanafi is the norm in Bangladesh, India and Pakistan.</p>
  <label for="banlen">Forbidden time at sunrise and sunset</label>
  <select id="banlen"><option value="15">15 minutes</option><option value="20">20 minutes</option><option value="23">23 minutes</option></select>
  <p>Zawal is 5 minutes before the sun's highest point until Dhuhr.</p>
  <label for="lat">Exact coordinates</label>
  <div class="xy"><input id="lat" inputmode="decimal" placeholder="Latitude" aria-label="Latitude"><input id="lng" inputmode="decimal" placeholder="Longitude" aria-label="Longitude"><button class="btn" id="setxy" type="button">Set</button></div>
  <p>Uses your device's time zone. Choose a city instead for another time zone.</p>
  <p>Times are calculated in your browser; nothing is sent anywhere. They can differ by a minute or two from your local mosque, so follow your mosque where they differ. Settings are saved in this browser.</p>
</div></dialog>`);
const dlg=$('setdlg'),mq=matchMedia('(max-width:760px)');
const place=()=>(mq.matches?$('dlocslot'):$('locslot')).appendChild($('locblock'));
place();mq.addEventListener('change',place);
$('setbtn').addEventListener('click',()=>dlg.showModal());
$('setx').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

function fillCity(){
  const gpsOpt=S.loc.src!=='city'?`<option value="me" selected>${S.loc.name}</option>`:'';
  $('city').innerHTML=gpsOpt+CITIES.map(([g,list])=>`<optgroup label="${g}">${list.map(c=>{const sel=S.loc.src==='city'&&S.loc.name===c[0]?' selected':'';return`<option value="${c[0]}"${sel}>${c[0]}</option>`}).join('')}</optgroup>`).join('');
}
function fillMethod(){
  const a=autoMethod(S.loc.lat,S.loc.lng);
  $('method').innerHTML=`<option value="auto">Auto for this location (${M[a].n})</option>`+Object.entries(M).map(([k,m])=>`<option value="${k}">${m.n}</option>`).join('');
  $('method').value=S.method;
  const m=M[methodKey()];$('mnote').textContent=`Fajr at ${m.f}° below the horizon; Isha ${m.im?m.im+' minutes after Maghrib':'at '+m.i+'°'}${m.mg?'; Maghrib at '+m.mg+'°':''}.`;
  document.querySelectorAll('#asrseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.asr));
  $('banlen').value=String(S.ban);$('lat').value=S.loc.lat.toFixed(4);$('lng').value=S.loc.lng.toFixed(4);
}
const changed=()=>{liveKey='';fillMethod();if(window.onSettings)window.onSettings()};
function setLoc(l,msg){S.loc=l;save();viewOff=0;fillCity();changed();sky();if(msg!=null)$('locmsg').textContent=msg}
const km=(a,b,c,d)=>{const x=dsin((c-a)/2)**2+dcos(a)*dcos(c)*dsin((d-b)/2)**2;return 12742*Math.asin(Math.sqrt(x))};
function gps(auto){
  const fail=()=>{$('locmsg').textContent=`Location unavailable${auto?'':' (blocked or timed out)'}. Showing ${S.loc.name}.`};
  if(!('geolocation' in navigator))return fail();
  $('locmsg').textContent='Finding your location…';
  let done=false;const to=setTimeout(()=>{if(!done){done=true;fail()}},12000);
  try{navigator.geolocation.getCurrentPosition(p=>{if(done)return;done=true;clearTimeout(to);const lat=p.coords.latitude,lng=p.coords.longitude;let best=null,bd=1e9;for(const c of ALL){const d=km(lat,lng,c.lat,c.lng);if(d<bd){bd=d;best=c}}const name=bd<40?`Near ${best.name}`:'My location';setLoc({name,lat,lng,tz:BROWSER_TZ,src:'gps'},`Using your device location (about ${Math.round(p.coords.accuracy)} m).`)},()=>{if(done)return;done=true;clearTimeout(to);fail()},{timeout:10000,maximumAge:6e5})}catch(e){done=true;clearTimeout(to);fail()}
}
$('gps').addEventListener('click',()=>gps(false));
$('city').addEventListener('change',e=>{const c=ALL.find(x=>x.name===e.target.value);if(c)setLoc({...c},`Showing ${c.name}.`)});
$('method').addEventListener('change',e=>{S.method=e.target.value;save();changed()});
$('asrseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.asr=b.dataset.v;save();changed()});
$('banlen').addEventListener('change',e=>{S.ban=+e.target.value;save();changed()});
$('setxy').addEventListener('click',()=>{const lat=parseFloat($('lat').value),lng=parseFloat($('lng').value);if(!(Math.abs(lat)<=90&&Math.abs(lng)<=180)){$('locmsg').textContent='Latitude must be −90 to 90 and longitude −180 to 180.';return}setLoc({name:`${lat.toFixed(3)}, ${lng.toFixed(3)}`,lat,lng,tz:BROWSER_TZ,src:'manual'},'Using the coordinates you entered.');dlg.close()});
fillCity();fillMethod();$('locmsg').textContent=`Showing ${S.loc.name}.`;
if(!hadSaved||S.loc.src==='gps')gps(true);
})();
