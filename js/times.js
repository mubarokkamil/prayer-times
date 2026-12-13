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

/* ---------- schedule list ---------- */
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
const TAG={fajr:'Sehri ends',maghrib:'Iftar'};
function strip(v,w,cls=''){const c=clip(v,w)||[0,0];return`<div class="strip ${cls}"><i style="left:${(c[0]/24*100).toFixed(2)}%;width:${Math.max(.6,(c[1]-c[0])/24*100).toFixed(2)}%"></i></div>`}
function drawList(){
  const v=V,order=['fajr','sunrise','duha','zawal','dhuhr','asr','ghurub','maghrib','isha'];
  const list=[v.L.find(w=>w.k==='tahajjud'&&w.day===-1),...order.map(k=>v.L.find(w=>w.k===k&&w.day===0))];
  $('rows').innerHTML=list.map(w=>`<div class="row k-${w.kind}" data-k="${w.k}${w.day}" style="--c:${w.c}" title="${NOTE[w.k](w)}"><span class="rn"><b>${w.k==='ghurub'?'Before sunset':w.n}</b><span class="ar">${w.a}</span>${TAG[w.k]?`<em>${TAG[w.k]}</em>`:''}</span><span class="rt">${tf(w.s)} – ${tf(w.e)}</span>${strip(v,w)}</div>`).join('');
  const aa=v.L.find(w=>w.k==='afterAsr'&&w.day===0);
  $('nafl').textContent=`Red rows are forbidden for any salah. Voluntary (nafl) prayer is also disliked after the Fajr prayer until sunrise, and after the Asr prayer until ${tf(aa.e)}.`;
  $('dlabel').textContent=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(Date.UTC(v.p.y,v.p.m-1,v.p.d));
}

/* ---------- live ---------- */
function live(){
  const now=Date.now(),today=ymdAt(now),k=skey()+'|'+today.y+'-'+today.m+'-'+today.d;
  if(k!==liveKey){liveKey=k;LV=build(today);if(viewOff===0)render()}
  const L=LV.L,inn=w=>now>=w.s&&now<w.e;
  const cur=L.find(w=>w.kind==='fard'&&inn(w)),ban=L.find(w=>w.kind==='ban'&&inn(w)),nf=L.find(w=>w.kind==='nafl'&&inn(w)),mk=L.find(w=>w.kind==='makruh'&&inn(w));
  const next=L.filter(w=>w.kind==='fard'&&w.s>now).sort((a,b)=>a.s-b.s)[0],nb=L.filter(w=>w.kind==='ban'&&w.s>now).sort((a,b)=>a.s-b.s)[0];
  const B=$('ban');
  if(ban){B.className='ban on';B.innerHTML=`<b>Forbidden time now: ${ban.n==='Sunset'?'before sunset':ban.n.toLowerCase()}</b><p>Don't start a salah until ${tf(ban.e)}. Ends in ${clock(ban.e-now)}.</p>`}
  else{B.className='ban';B.innerHTML=`<b>Not a forbidden time</b><p>${nb?`Next: ${nb.n==='Sunset'?'before sunset':nb.n.toLowerCase()} ${tf(nb.s)} – ${tf(nb.e)}, in ${dur(nb.s-now)}.`:''}</p>${mk?`<p class="mk">Voluntary prayers are disliked now, until ${tf(mk.e)}.</p>`:''}`}
  const show=cur||nf;
  if(show){
    $('curName').innerHTML=`${show.n}<span class="ar">${show.a}</span>`;
    $('curRange').textContent=`${tf(show.s)} – ${tf(show.e)}${cur&&nf?` · ${nf.n} time too`:''}`;
    $('curBar').style.width=((now-show.s)/(show.e-show.s)*100).toFixed(2)+'%';$('curBar').style.background=show.c;
    $('curLeft').textContent=`${dur(show.e-now)} left${cur&&cur.k==='isha'&&now<cur.mid?` · best before ${tf(cur.mid)}`:''}`;
  }else{
    $('curName').textContent=ban?'Forbidden time':'Between prayers';$('curRange').textContent=ban?`${tf(ban.s)} – ${tf(ban.e)}`:'';$('curBar').style.width='0';$('curLeft').textContent='No obligatory prayer is due now.';
  }
  if(next){$('nextName').innerHTML=`${next.n}<span class="ar">${next.a}</span>`;$('nextCount').textContent=clock(next.s-now);$('nextAt').textContent=`Starts at ${tf(next.s)}`}
  document.querySelectorAll('.row.cur').forEach(c=>c.classList.remove('cur'));
  if(viewOff===0&&V&&(cur||nf||ban)){const w=ban||cur||nf,el=document.querySelector(`.row[data-k="${w.k}${w.day}"]`);if(el)el.classList.add('cur')}
  const nd=$('needle');
  if(V&&now>=V.ds&&now<V.de){nd.style.display='';nd.setAttribute('transform',`rotate(${deg(hr(V,now))} ${C} ${C})`)}else if(nd)nd.style.display='none';
  if($('c1')){
    if(viewOff===0&&next){$('c1').textContent=`${next.n} in`;$('c2').textContent=clock(next.s-now);$('c3').textContent=`at ${tf(next.s)}`}
    else{const d=V.D[1];$('c1').textContent=$('dlabel').textContent.replace(/, \d{4}$/,'');$('c2').textContent=dur(d.sunset-d.sunrise);$('c3').textContent='of daylight'}
  }
}
function render(){
  V=viewOff===0&&LV?LV:build(viewDate());
  drawDial();drawList();
}
window.onSettings=()=>{live();render();live();sky()};
$('prev').addEventListener('click',()=>{viewOff--;render();live()});
$('next').addEventListener('click',()=>{viewOff++;render();live()});
$('today').addEventListener('click',()=>{viewOff=0;render();live()});
document.addEventListener('keydown',e=>{if(e.target.matches('input,select,dialog *'))return;if(e.key==='ArrowLeft')$('prev').click();if(e.key==='ArrowRight')$('next').click()});
live();render();live();sky();
setInterval(live,1000);
setInterval(sky,60000);
}
