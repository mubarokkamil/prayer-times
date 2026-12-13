/* Prayer times page */
{
/* ---------- dial ---------- */
const C=220,RM=150,deg=h=>h*15+180;
const pt=(r,a)=>[C+r*dsin(a),C-r*dcos(a)];
function arc(r,h0,h1){if(h1-h0>=23.99)return arc(r,h0,h0+12)+arc(r,h0+12,h1);const a0=deg(h0),a1=deg(h1),[x0,y0]=pt(r,a0),[x1,y1]=pt(r,a1);return`M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`}
function hr(v,ms){return(ms-v.ds)/(v.de-v.ds)*24}
function clip(v,w){const s=Math.max(w.s,v.ds),e=Math.min(w.e,v.de);return isFinite(s)&&isFinite(e)&&e>s?[hr(v,s),hr(v,e)]:null}
function drawDial(){
  const v=V,t=v.D[1],o=[];
  o.push(`<defs><radialGradient id="dg" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset="1" stop-color="#ffb347" stop-opacity=".55"/></radialGradient><radialGradient id="ng" cx="50%" cy="70%" r="80%"><stop offset="0" stop-color="#2b3170"/><stop offset="1" stop-color="#0b0f2a"/></radialGradient><filter id="glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="6"/></filter></defs>`);
  o.push(`<circle cx="${C}" cy="${C}" r="118" fill="url(#ng)" stroke="rgba(255,255,255,.12)"/>`);
  const sr=clip(v,{s:t.sunrise,e:t.sunset});
  if(sr){const[a,b]=[deg(sr[0]),deg(sr[1])],[x0,y0]=pt(118,a),[x1,y1]=pt(118,b);o.push(`<path d="M${C} ${C}L${x0} ${y0}A118 118 0 ${b-a>180?1:0} 1 ${x1} ${y1}Z" fill="url(#dg)" opacity=".22"/>`)}
  o.push(`<circle cx="${C}" cy="${C}" r="${RM}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="30"/>`);
  for(const w of v.L){if(w.kind!=='fard')continue;const c=clip(v,w);if(c)o.push(`<path d="${arc(RM,c[0],c[1])}" fill="none" stroke="${w.c}" stroke-width="30" opacity=".92"><title>${w.n} ${tf(w.s)} – ${tf(w.e)}</title></path>`)}
  for(const w of v.L){if(w.kind!=='nafl')continue;const c=clip(v,w);if(c)o.push(`<path d="${arc(127,c[0],c[1])}" fill="none" stroke="${w.c}" stroke-width="6" stroke-linecap="round"><title>${w.n} ${tf(w.s)} – ${tf(w.e)}</title></path>`)}
  for(const w of v.L){if(w.kind!=='makruh')continue;const c=clip(v,w);if(c)o.push(`<path d="${arc(176,c[0],c[1])}" fill="none" stroke="#ff9aa5" stroke-width="5" stroke-dasharray="3 4" opacity=".8"><title>${w.n}: voluntary prayer disliked</title></path>`)}
  for(const w of v.L){if(w.kind!=='ban')continue;const c=clip(v,w);if(c){o.push(`<path d="${arc(RM,c[0],c[1])}" fill="none" stroke="#ff4d5e" stroke-width="34"><title>${w.n}: forbidden ${tf(w.s)} – ${tf(w.e)}</title></path>`);o.push(`<path d="${arc(176,c[0],c[1])}" fill="none" stroke="#ff4d5e" stroke-width="8"/>`)}}
  for(let h=0;h<24;h++){const a=deg(h),[x0,y0]=pt(h%6?112:106,a),[x1,y1]=pt(118,a);o.push(`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="rgba(255,255,255,${h%6?.25:.6})"/>`)}
  [[0,'12 AM'],[6,'6 AM'],[12,'12 PM'],[18,'6 PM']].forEach(([h,l])=>{const[x,y]=pt(94,deg(h));o.push(`<text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" fill="rgba(255,255,255,.6)">${l}</text>`)});
  const labs=v.L.filter(w=>w.day===0&&w.kind==='fard');
  labs.push({n:'Sunrise',s:t.sunrise,c:'#ffd9a0',sm:1},{n:'Sunset',s:t.sunset,c:'#ffd9a0',sm:1});
  for(const w of labs){if(!isFinite(w.s)||w.s<v.ds||w.s>=v.de)continue;if(w.sm&&w.n==='Sunset'&&Math.abs(w.s-t.maghrib)<20*6e4)continue;const a=deg(hr(v,w.s)),r=w.sm?132:200,[x,y]=pt(r,a),sa=dsin(a),anc=w.sm?'middle':sa>.25?'start':sa<-.25?'end':'middle';
    if(w.sm){const[xa,ya]=pt(RM-21,a);o.push(`<circle cx="${xa}" cy="${ya}" r="3" fill="${w.c}"/>`);continue}
    o.push(`<text x="${x}" y="${y}" text-anchor="${anc}" font-size="14" font-weight="600" fill="${w.c}">${w.n}</text><text x="${x}" y="${y+15}" text-anchor="${anc}" font-size="12" fill="rgba(255,255,255,.75)">${tf(w.s)}</text>`)}
  o.push(`<g id="needle" style="display:none"><line x1="${C}" y1="${C}" x2="${C}" y2="${C-RM-24}" stroke="#fff" stroke-width="2" opacity=".85"/><circle cx="${C}" cy="${C-RM}" r="16" fill="#ffe08a" filter="url(#glow)" opacity=".9"/><circle cx="${C}" cy="${C-RM}" r="9" fill="#fff6d6" stroke="#ffb13b" stroke-width="2"/></g>`);
  o.push(`<circle cx="${C}" cy="${C}" r="82" fill="rgba(6,9,28,.78)"/>`);
  o.push(`<text id="c1" x="${C}" y="${C-22}" text-anchor="middle" font-size="14" fill="rgba(255,255,255,.75)"></text><text id="c2" x="${C}" y="${C+10}" text-anchor="middle" font-size="30" font-weight="300" fill="#fff" style="font-variant-numeric:tabular-nums"></text><text id="c3" x="${C}" y="${C+34}" text-anchor="middle" font-size="13" fill="rgba(255,255,255,.7)"></text>`);
  $('dial').innerHTML=o.join('');
}

/* ---------- cards & bans ---------- */
const NOTE={
  tahajjud:w=>`Last third of the night. Pray Witr before Fajr ends.`,
  fajr:w=>`Sehri ends when Fajr begins. Ends at sunrise.`,
  sunrise:w=>`No salah while the sun is rising.`,
  duha:w=>`Ishraq right after the forbidden time ends; Duha (Chasht) until just before Zawal.`,
  zawal:w=>`No salah while the sun is at its highest point.`,
  dhuhr:w=>`Ends when Asr begins.`,
  asr:w=>`${S.asr==='hanafi'?'Standard (1× shadow)':'Hanafi (2× shadow)'} Asr would begin at ${tf(w.alt)}. Don't delay until the sun turns pale.`,
  ghurub:w=>`No salah, except finishing that day's own Asr if it's late (Hanafi).`,
  maghrib:w=>`Iftar time. Best prayed early.`,
  isha:w=>`Best before midnight (${tf(w.mid)}). Valid until Fajr.`
};
const KIND={fard:'Obligatory',ban:'Forbidden',nafl:'Voluntary'};
function strip(v,w,cls=''){const c=clip(v,w)||[0,0];return`<div class="strip ${cls}"><i style="left:${(c[0]/24*100).toFixed(2)}%;width:${Math.max(.6,(c[1]-c[0])/24*100).toFixed(2)}%"></i></div>`}
function drawCards(){
  const v=V,order=['fajr','sunrise','duha','zawal','dhuhr','asr','ghurub','maghrib','isha'];
  const list=[v.L.find(w=>w.k==='tahajjud'&&w.day===-1),...order.map(k=>v.L.find(w=>w.k===k&&w.day===0))];
  $('cards').innerHTML=list.map(w=>`<article class="panel card ${w.kind==='ban'?'ban':''}" data-k="${w.k}${w.day}" style="--c:${w.c}"><header><h3>${w.n}</h3><span class="ar">${w.a}</span></header><p class="tm">${tf(w.s)} <small>to</small> ${tf(w.e)}</p><span class="tag">${KIND[w.kind]} · ${dur(w.e-w.s)}</span><p class="nt">${NOTE[w.k](w)}</p>${strip(v,w)}</article>`).join('');
  const bl=['sunrise','afterFajr','zawal','afterAsr','ghurub'].map(k=>v.L.find(w=>w.k===k&&w.day===0));
  const why={sunrise:'From sunrise until the sun has fully risen',zawal:'When the sun stands at its zenith, until it starts to decline',ghurub:'From when the sun turns pale until it has fully set',afterFajr:'After praying Fajr, until sunrise: nafl disliked',afterAsr:'After praying Asr, until the sunset forbidden time: nafl disliked'};
  $('bans').innerHTML=bl.map(w=>`<div class="panel br" style="--c:${w.c}"><div><b style="color:${w.kind==='ban'?'#ff8a96':'#ffc2c9'}">${w.kind==='ban'?(w.k==='ghurub'?'Before sunset':w.n):w.n}</b><p>${why[w.k]}</p><p class="t">${tf(w.s)} – ${tf(w.e)} · ${dur(w.e-w.s)}</p></div><div>${strip(v,w,w.kind==='makruh'?'dash':'')}<div class="hrs"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>12 AM</span></div></div></div>`).join('');
  const d=v.D[1];
  $('q1').textContent=tf(d.fajr);$('q2').textContent=tf(d.maghrib);$('q3').textContent=tf(d.sunrise);$('q4').textContent=tf(d.sunset);
  $('dlabel').textContent=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(Date.UTC(v.p.y,v.p.m-1,v.p.d));
  const mk=methodKey();
  $('meta').textContent=`${M[mk].n}${S.method==='auto'?' (auto)':''} · Asr: ${S.asr==='hanafi'?'Hanafi':'Standard'} · ${S.loc.lat.toFixed(4)}, ${S.loc.lng.toFixed(4)} · ${S.loc.tz}`;
}

/* ---------- altitude chart ---------- */
function drawAlt(){
  if(!V)return;const v=V,svg=$('alt'),W=Math.max(300,svg.clientWidth||700),H=300,pl=38,pr=10,pt0=40,pb=24;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const pts=[];for(let t=v.ds;t<=v.de;t+=6e5)pts.push([t,altAt(t)]);
  const mx=Math.max(...pts.map(p=>p[1])),mn=Math.min(...pts.map(p=>p[1]));
  const y1=Math.max(30,Math.ceil((mx+5)/10)*10),y0=Math.min(-30,Math.floor((mn-5)/10)*10);
  const X=t=>pl+(t-v.ds)/(v.de-v.ds)*(W-pl-pr),Y=a=>pt0+(y1-a)/(y1-y0)*(H-pt0-pb);
  const fa=M[methodKey()].f,o=[];
  o.push(`<rect x="${pl}" y="${Y(0)}" width="${W-pl-pr}" height="${Y(y0)-Y(0)}" fill="rgba(5,7,25,.45)"/><rect x="${pl}" y="${Y(0)}" width="${W-pl-pr}" height="${Y(-fa)-Y(0)}" fill="rgba(140,120,220,.16)"/>`);
  for(let a=Math.ceil(y0/30)*30;a<=y1;a+=30)o.push(`<line x1="${pl}" x2="${W-pr}" y1="${Y(a)}" y2="${Y(a)}" stroke="rgba(255,255,255,.08)"/><text x="${pl-6}" y="${Y(a)+4}" text-anchor="end">${a}°</text>`);
  o.push(`<line x1="${pl}" x2="${W-pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="rgba(255,255,255,.55)"/><text x="${W-pr-4}" y="${Y(0)-5}" text-anchor="end">Horizon</text>`);
  o.push(`<line x1="${pl}" x2="${W-pr}" y1="${Y(-fa)}" y2="${Y(-fa)}" stroke="#7fb4ff" stroke-dasharray="4 4"/><text x="${W-pr-4}" y="${Y(-fa)+14}" text-anchor="end">Fajr angle −${fa}°</text>`);
  for(let h=0;h<=24;h+=3){const x=pl+h/24*(W-pl-pr);o.push(`<text x="${x}" y="${H-6}" text-anchor="middle">${h%24===0?'12a':h===12?'12p':h<12?h+'a':(h-12)+'p'}</text>`)}
  const path=pts.map((p,i)=>`${i?'L':'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('');
  const area=`M${X(pts[0][0])} ${Y(0)}`+pts.map(p=>`L${X(p[0]).toFixed(1)} ${Y(Math.max(0,p[1])).toFixed(1)}`).join('')+`L${X(pts[pts.length-1][0])} ${Y(0)}Z`;
  o.push(`<path d="${area}" fill="rgba(255,211,107,.22)"/><path d="${path}" fill="none" stroke="#ffd36b" stroke-width="2.5"/>`);
  const mks=v.L.filter(w=>w.day===0&&w.kind==='fard').map(w=>({n:w.n,t:w.s,c:w.c}));const d=v.D[1];
  mks.push({n:'Sunrise',t:d.sunrise,c:'#ffd9a0'});mks.sort((a,b)=>a.t-b.t);
  mks.forEach((m,i)=>{if(!isFinite(m.t)||m.t<v.ds||m.t>v.de)return;const x=X(m.t),a=altAt(m.t),ly=i%2?28:14;o.push(`<line x1="${x}" x2="${x}" y1="${ly+4}" y2="${Y(a)}" stroke="${m.c}" stroke-dasharray="2 3" opacity=".8"/><circle cx="${x}" cy="${Y(a)}" r="4.5" fill="${m.c}" stroke="#0b0f2a" stroke-width="1.5"/><text x="${x}" y="${ly}" text-anchor="middle" style="fill:${m.c};font-weight:600">${m.n}</text>`)});
  const now=Date.now();if(now>=v.ds&&now<v.de){const x=X(now),a=altAt(now);o.push(`<line x1="${x}" x2="${x}" y1="${pt0}" y2="${H-pb}" stroke="#fff" stroke-width="1.5"/><circle cx="${x}" cy="${Y(a)}" r="7" fill="#fff6d6" stroke="#ffb13b" stroke-width="2"/><text x="${x+6}" y="${H-pb-6}">Now ${a.toFixed(0)}°</text>`)}
  svg.innerHTML=o.join('');
}
const ro=new ResizeObserver(()=>drawAlt());ro.observe($('alt'));

/* ---------- live ---------- */
function live(){
  const now=Date.now(),today=ymdAt(now),k=skey()+'|'+today.y+'-'+today.m+'-'+today.d;
  if(k!==liveKey){liveKey=k;LV=build(today);if(viewOff===0)render()}
  const L=LV.L,inn=w=>now>=w.s&&now<w.e;
  const cur=L.find(w=>w.kind==='fard'&&inn(w)),ban=L.find(w=>w.kind==='ban'&&inn(w)),nf=L.find(w=>w.kind==='nafl'&&inn(w)),mk=L.find(w=>w.kind==='makruh'&&inn(w));
  const next=L.filter(w=>w.kind==='fard'&&w.s>now).sort((a,b)=>a.s-b.s)[0],nb=L.filter(w=>w.kind==='ban'&&w.s>now).sort((a,b)=>a.s-b.s)[0];
  const B=$('ban');
  if(ban){B.className='ban on';B.innerHTML=`<b>Forbidden time now: ${ban.n==='Sunset'?'before sunset':ban.n.toLowerCase()}</b><p>Don't start a salah until ${tf(ban.e)}. Ends in ${clock(ban.e-now)}.</p>`}
  else{B.className='ban';B.innerHTML=`<b>Not a forbidden time</b><p>${nb?`Next forbidden time: ${nb.n==='Sunset'?'before sunset':nb.n} ${tf(nb.s)} – ${tf(nb.e)}, in ${dur(nb.s-now)}.`:''}</p>${mk?`<p class="mk">Voluntary prayers are disliked now (${mk.n.toLowerCase()}), until ${tf(mk.e)}.</p>`:''}`}
  const show=cur||nf;
  if(show){
    $('curName').innerHTML=`${show.n}<span class="ar">${show.a}</span>`;
    $('curRange').textContent=`${tf(show.s)} – ${tf(show.e)}${cur&&nf?` · ${nf.n} time too`:''}`;
    $('curBar').style.width=((now-show.s)/(show.e-show.s)*100).toFixed(2)+'%';$('curBar').style.background=show.c;
    $('curLeft').textContent=`${dur(show.e-now)} left${cur&&cur.k==='isha'&&now<cur.mid?` · best before midnight, ${tf(cur.mid)}`:''}`;
  }else{
    $('curName').textContent=ban?'Forbidden time':'Between prayers';$('curRange').textContent=ban?`${tf(ban.s)} – ${tf(ban.e)}`:'';$('curBar').style.width='0';$('curLeft').textContent='No obligatory prayer is due right now.';
  }
  if(next){$('nextName').innerHTML=`${next.n}<span class="ar">${next.a}</span>`;$('nextCount').textContent=clock(next.s-now);$('nextAt').textContent=`Starts at ${tf(next.s)}`}
  document.querySelectorAll('.card.cur').forEach(c=>c.classList.remove('cur'));
  if(viewOff===0&&V&&(cur||nf)){const w=cur||nf,el=document.querySelector(`.card[data-k="${w.k}${w.day}"]`);if(el)el.classList.add('cur')}
  const nd=$('needle');
  if(V&&now>=V.ds&&now<V.de){nd.style.display='';nd.setAttribute('transform',`rotate(${deg(hr(V,now))} ${C} ${C})`)}else if(nd)nd.style.display='none';
  if($('c1')){
    if(viewOff===0&&next){$('c1').textContent=`${next.n} in`;$('c2').textContent=clock(next.s-now);$('c3').textContent=`at ${tf(next.s)}`}
    else{const d=V.D[1];$('c1').textContent=$('dlabel').textContent.replace(/, \d{4}$/,'');$('c2').textContent=dur(d.sunset-d.sunrise);$('c3').textContent='of daylight'}
  }
}

function render(){
  V=viewOff===0&&LV?LV:build(viewDate());
  drawDial();drawCards();drawAlt();
}

/* ---------- controls ---------- */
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
function setLoc(l,msg){S.loc=l;save();viewOff=0;liveKey='';fillCity();fillMethod();live();render();sky();if(msg!=null)$('locmsg').textContent=msg}
const km=(a,b,c,d)=>{const x=dsin((c-a)/2)**2+dcos(a)*dcos(c)*dsin((d-b)/2)**2;return 12742*Math.asin(Math.sqrt(x))};
function gps(auto){
  const fail=()=>{$('locmsg').textContent=`Couldn't read your location here${auto?'':' (the browser blocked or timed out)'}. Showing ${S.loc.name}. Choose a city or enter coordinates in Settings.`};
  if(!('geolocation' in navigator))return fail();
  $('locmsg').textContent='Finding your location…';
  let done=false;const to=setTimeout(()=>{if(!done){done=true;fail()}},12000);
  try{navigator.geolocation.getCurrentPosition(p=>{if(done)return;done=true;clearTimeout(to);const lat=p.coords.latitude,lng=p.coords.longitude;let best=null,bd=1e9;for(const c of ALL){const d=km(lat,lng,c.lat,c.lng);if(d<bd){bd=d;best=c}}const name=bd<40?`Near ${best.name}`:'My location';setLoc({name,lat,lng,tz:BROWSER_TZ,src:'gps'},`Using your device location (accurate to about ${Math.round(p.coords.accuracy)} m).`)},()=>{if(done)return;done=true;clearTimeout(to);fail()},{timeout:10000,maximumAge:6e5})}catch(e){done=true;clearTimeout(to);fail()}
}
$('gps').addEventListener('click',()=>gps(false));
$('city').addEventListener('change',e=>{const c=ALL.find(x=>x.name===e.target.value);if(c)setLoc({...c},`Showing ${c.name}.`)});
$('method').addEventListener('change',e=>{S.method=e.target.value;save();liveKey='';fillMethod();live();render()});
$('asrseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.asr=b.dataset.v;save();liveKey='';fillMethod();live();render()});
$('banlen').addEventListener('change',e=>{S.ban=+e.target.value;save();liveKey='';live();render()});
$('setxy').addEventListener('click',()=>{const lat=parseFloat($('lat').value),lng=parseFloat($('lng').value);if(!(Math.abs(lat)<=90&&Math.abs(lng)<=180)){$('locmsg').textContent='Enter a latitude between −90 and 90 and a longitude between −180 and 180.';return}setLoc({name:`${lat.toFixed(3)}, ${lng.toFixed(3)}`,lat,lng,tz:BROWSER_TZ,src:'manual'},'Using the coordinates you entered.')});
$('prev').addEventListener('click',()=>{viewOff--;render();live()});
$('next').addEventListener('click',()=>{viewOff++;render();live()});
$('today').addEventListener('click',()=>{viewOff=0;render();live()});
document.addEventListener('keydown',e=>{if(e.target.matches('input,select'))return;if(e.key==='ArrowLeft')$('prev').click();if(e.key==='ArrowRight')$('next').click()});

/* ---------- start ---------- */
fillCity();fillMethod();live();render();live();sky();
$('locmsg').textContent=`Showing ${S.loc.name}.`;
if(!hadSaved||S.loc.src==='gps')gps(true);
setInterval(live,1000);
setInterval(()=>{sky();drawAlt()},60000);
}
