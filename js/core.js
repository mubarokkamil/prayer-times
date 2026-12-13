/* Shared: calculation engine, saved settings, time-zone helpers, sky background */
const $=id=>document.getElementById(id);
const R=Math.PI/180,dsin=x=>Math.sin(x*R),dcos=x=>Math.cos(x*R),dtan=x=>Math.tan(x*R),dasin=x=>Math.asin(x)/R,dacos=x=>Math.acos(x)/R,datan2=(y,x)=>Math.atan2(y,x)/R,dacot=x=>Math.atan(1/x)/R;
const fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};

const M={
  karachi:{n:'University of Islamic Sciences, Karachi',f:18,i:18},
  mwl:{n:'Muslim World League',f:18,i:17},
  isna:{n:'ISNA (North America)',f:15,i:15},
  egypt:{n:'Egyptian General Authority of Survey',f:19.5,i:17.5},
  makkah:{n:'Umm al-Qura, Makkah',f:18.5,im:90},
  dubai:{n:'Dubai (UAE)',f:18.2,i:18.2},
  qatar:{n:'Qatar',f:18,im:90},
  kuwait:{n:'Kuwait',f:18,i:17.5},
  singapore:{n:'Singapore, Malaysia, Indonesia',f:20,i:18},
  turkey:{n:'Diyanet, Turkey',f:18,i:17},
  tehran:{n:'Institute of Geophysics, Tehran',f:17.7,i:14,mg:4.5}
};
const inB=(lat,lng,a,b,c,d)=>lat>=a&&lat<=b&&lng>=c&&lng<=d;
function autoMethod(lat,lng){
  if(inB(lat,lng,5,37.5,60.5,97.5))return'karachi';
  if(inB(lat,lng,22.5,26.5,51.5,56.5))return'dubai';
  if(inB(lat,lng,24.4,26.3,50.7,51.7))return'qatar';
  if(inB(lat,lng,28.5,30.1,46.5,48.5))return'kuwait';
  if(inB(lat,lng,12,32,34.5,56))return'makkah';
  if(inB(lat,lng,35.8,42.2,26,45))return'turkey';
  if(inB(lat,lng,-11,8,95,141))return'singapore';
  if(inB(lat,lng,14,72,-170,-50))return'isna';
  if(inB(lat,lng,-35,37,-20,52))return'egypt';
  return'mwl';
}

const CITIES=[
 ['Bangladesh',[['Sylhet',24.8949,91.8687],['Dhaka',23.8103,90.4125],['Chattogram',22.3569,91.7832],['Rajshahi',24.3745,88.6042],['Khulna',22.8456,89.5403],['Barishal',22.701,90.3535],['Rangpur',25.7439,89.2752],['Mymensingh',24.7471,90.4203],['Cumilla',23.4607,91.1809],['Moulvibazar',24.4829,91.7774],['Habiganj',24.3749,91.4155],['Sunamganj',25.0658,91.395],['Cox’s Bazar',21.4272,92.0058]],'Asia/Dhaka'],
 ['World',[['Makkah',21.4225,39.8262,'Asia/Riyadh'],['Madinah',24.4672,39.6111,'Asia/Riyadh'],['Riyadh',24.7136,46.6753,'Asia/Riyadh'],['Dubai',25.2048,55.2708,'Asia/Dubai'],['Doha',25.2854,51.531,'Asia/Qatar'],['Kolkata',22.5726,88.3639,'Asia/Kolkata'],['Delhi',28.6139,77.209,'Asia/Kolkata'],['Karachi',24.8607,67.0011,'Asia/Karachi'],['Lahore',31.5204,74.3587,'Asia/Karachi'],['Kuala Lumpur',3.139,101.6869,'Asia/Kuala_Lumpur'],['Singapore',1.3521,103.8198,'Asia/Singapore'],['Jakarta',-6.2088,106.8456,'Asia/Jakarta'],['Istanbul',41.0082,28.9784,'Europe/Istanbul'],['Cairo',30.0444,31.2357,'Africa/Cairo'],['London',51.5074,-0.1278,'Europe/London'],['Birmingham',52.4862,-1.8904,'Europe/London'],['Paris',48.8566,2.3522,'Europe/Paris'],['New York',40.7128,-74.006,'America/New_York'],['Toronto',43.6532,-79.3832,'America/Toronto'],['Sydney',-33.8688,151.2093,'Australia/Sydney']]]
];
const ALL=[];CITIES.forEach(([g,list,tz])=>list.forEach(c=>ALL.push({name:c[0],lat:c[1],lng:c[2],tz:c[3]||tz,src:'city'})));
const BROWSER_TZ=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'}catch(e){return'UTC'}})();

const INFO={
 tahajjud:{n:'Tahajjud',a:'التهجد',c:'#c9a8ff'},
 fajr:{n:'Fajr',a:'الفجر',c:'#7fb4ff'},
 sunrise:{n:'Sunrise',a:'الشروق',c:'#ff4d5e'},
 duha:{n:'Ishraq & Duha',a:'الضحى',c:'#6fe0b0'},
 zawal:{n:'Zawal',a:'الزوال',c:'#ff4d5e'},
 dhuhr:{n:'Dhuhr',a:'الظهر',c:'#ffd36b'},
 asr:{n:'Asr',a:'العصر',c:'#ffa95a'},
 ghurub:{n:'Sunset',a:'الغروب',c:'#ff4d5e'},
 maghrib:{n:'Maghrib',a:'المغرب',c:'#ff7f9a'},
 isha:{n:'Isha',a:'العشاء',c:'#9d8cff'},
 afterFajr:{n:'After Fajr prayer',a:'',c:'#ff9aa5'},
 afterAsr:{n:'After Asr prayer',a:'',c:'#ff9aa5'}
};

/* ---------- state ---------- */
const DEF={loc:ALL[0],method:'auto',asr:'hanafi',ban:15};
let S=DEF,hadSaved=false;
try{const s=JSON.parse(localStorage.getItem('salah.v1'));if(s&&s.loc&&isFinite(s.loc.lat)){S={...DEF,...s};hadSaved=true}}catch(e){}
const save=()=>{try{localStorage.setItem('salah.v1',JSON.stringify(S))}catch(e){}};
let viewOff=0;

/* ---------- time zone helpers ---------- */
const FC={};
function parts(ms){const tz=S.loc.tz;const f=FC[tz]||(FC[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}));const o={};for(const p of f.formatToParts(ms))o[p.type]=+p.value;return o}
function tzOff(ms){const o=parts(ms);return(Date.UTC(o.year,o.month-1,o.day,o.hour%24,o.minute,o.second)-Math.floor(ms/1000)*1000)/6e4}
function ymdAt(ms){const o=parts(ms);return{y:o.year,m:o.month,d:o.day}}
function addD(p,k){const t=new Date(Date.UTC(p.y,p.m-1,p.d+k));return{y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()}}
function dayStart(p){const u=Date.UTC(p.y,p.m-1,p.d);let s=u-tzOff(u)*6e4;return u-tzOff(s)*6e4}
const TF={};
const tf=ms=>{if(!isFinite(ms))return'—';const tz=S.loc.tz;return(TF[tz]||(TF[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'numeric',minute:'2-digit'}))).format(ms)};
const dur=ms=>{const m=Math.max(0,Math.round(ms/6e4)),h=Math.floor(m/60);return h?`${h}h ${m%60}m`:`${m}m`};
const clock=ms=>{const s=Math.max(0,Math.floor(ms/1000)),p=n=>String(n).padStart(2,'0');return`${p(Math.floor(s/3600))}:${p(Math.floor(s%3600/60))}:${p(s%60)}`};

/* ---------- astronomy ---------- */
function julian(y,m,d){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sun(jd){const D=jd-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*dsin(g)+.02*dsin(2*g),360),e=23.439-.00000036*D,RA=fix(datan2(dcos(e)*dsin(L),dcos(L))/15,24);return{decl:dasin(dsin(e)*dsin(L)),eqt:q/15-RA}}
const methodKey=()=>S.method==='auto'?autoMethod(S.loc.lat,S.loc.lng):S.method;
function computeDay(p){
  const lat=S.loc.lat,lng=S.loc.lng,mt=M[methodKey()],jd=julian(p.y,p.m,p.d)-lng/360;
  const sp=t=>sun(jd+t/24),mid=t=>fix(12-sp(t).eqt,24);
  const at=(a,t,ccw)=>{const dc=sp(t).decl,v=(-dsin(a)-dsin(dc)*dsin(lat))/(dcos(dc)*dcos(lat));if(v>1||v<-1)return NaN;const T=dacos(v)/15,n=mid(t);return ccw?n-T:n+T};
  const asr=(f,t)=>{const dc=sp(t).decl;return at(-dacot(f+dtan(Math.abs(lat-dc))),t)};
  const g=x=>isFinite(x)?x:12;
  let h={fajr:5,sunrise:6,transit:12,asrS:13,asrH:13,sunset:18,maghrib:18,isha:18};
  for(let k=0;k<2;k++)h={fajr:at(mt.f,g(h.fajr),1),sunrise:at(.833,g(h.sunrise),1),transit:mid(g(h.transit)),asrS:asr(1,g(h.asrS)),asrH:asr(2,g(h.asrH)),sunset:at(.833,g(h.sunset)),maghrib:mt.mg?at(mt.mg,g(h.maghrib)):NaN,isha:mt.i?at(mt.i,g(h.isha)):NaN};
  if(!mt.mg)h.maghrib=h.sunset;
  if(mt.im)h.isha=h.maghrib+mt.im/60;
  if(isFinite(h.sunrise)&&isFinite(h.sunset)){
    const night=24-(h.sunset-h.sunrise),fp=mt.f/60*night;
    if(!isFinite(h.fajr)||h.sunrise-h.fajr>fp)h.fajr=h.sunrise-fp;
    if(mt.i){const ip=mt.i/60*night;if(!isFinite(h.isha)||h.isha-h.sunset>ip)h.isha=h.sunset+ip}
  }
  const base=Date.UTC(p.y,p.m-1,p.d),o={};
  for(const k in h)o[k]=isFinite(h[k])?base+(h[k]-lng/15)*36e5:NaN;
  o.dhuhr=o.transit+6e4;
  return o;
}
function altAt(ms){const s=sun(ms/864e5+2440587.5),utc=fix(ms/36e5,24),H=15*(utc+S.loc.lng/15-fix(12-s.eqt,24)),lat=S.loc.lat;return dasin(dsin(lat)*dsin(s.decl)+dcos(lat)*dcos(s.decl)*dcos(H))}

function build(p){
  const D=[-1,0,1,2].map(k=>computeDay(addD(p,k))),B=S.ban*6e4,Z=5*6e4,L=[];
  for(let i=0;i<3;i++){
    const t=D[i],n=D[i+1],day=i-1,asr=S.asr==='hanafi'?t.asrH:t.asrS,night=n.fajr-t.maghrib;
    L.push(
      {k:'fajr',kind:'fard',s:t.fajr,e:t.sunrise,day},
      {k:'sunrise',kind:'ban',s:t.sunrise,e:t.sunrise+B,day},
      {k:'duha',kind:'nafl',s:t.sunrise+B,e:t.transit-Z,day},
      {k:'zawal',kind:'ban',s:t.transit-Z,e:t.dhuhr,day},
      {k:'dhuhr',kind:'fard',s:t.dhuhr,e:asr,day},
      {k:'asr',kind:'fard',s:asr,e:t.sunset,day,alt:S.asr==='hanafi'?t.asrS:t.asrH},
      {k:'ghurub',kind:'ban',s:t.sunset-B,e:t.sunset,day},
      {k:'afterFajr',kind:'makruh',s:t.fajr,e:t.sunrise,day},
      {k:'afterAsr',kind:'makruh',s:asr,e:t.sunset-B,day},
      {k:'maghrib',kind:'fard',s:t.maghrib,e:t.isha,day},
      {k:'isha',kind:'fard',s:t.isha,e:n.fajr,day,mid:t.maghrib+night/2},
      {k:'tahajjud',kind:'nafl',s:n.fajr-night/3,e:n.fajr,day}
    );
  }
  L.forEach(w=>Object.assign(w,INFO[w.k]));
  return{p,D,L,ds:dayStart(p),de:dayStart(addD(p,1))};
}

/* ---------- caches ---------- */
let V=null,LV=null,liveKey='';
const skey=()=>[S.loc.lat,S.loc.lng,S.loc.tz,S.method,S.asr,S.ban].join('|');
function viewDate(){return addD(ymdAt(Date.now()),viewOff)}

/* ---------- sky ---------- */
const SKY=[[-90,'#04060f','#0b1026'],[-18,'#060a1d','#141a44'],[-12,'#0d1440','#2b2b66'],[-6,'#1b2864','#6a4f8e'],[-2,'#2a3d84','#d27e6d'],[2,'#3a62aa','#eca06f'],[8,'#3877c2','#f2c995'],[20,'#2f74c2','#9cc8ec'],[90,'#2867b8','#8bc0ea']];
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,f)=>'#'+hx(a).map((v,i)=>Math.round(v+(hx(b)[i]-v)*f).toString(16).padStart(2,'0')).join('');
function sky(){const a=altAt(Date.now());let i=0;while(i<SKY.length-2&&a>SKY[i+1][0])i++;const[A,B]=[SKY[i],SKY[i+1]],f=Math.min(1,Math.max(0,(a-A[0])/(B[0]-A[0])));const r=document.documentElement.style;r.setProperty('--s1',mix(A[1],B[1],f));r.setProperty('--s2',mix(A[2],B[2],f));$('stars').style.opacity=Math.min(1,Math.max(0,(-a-4)/10)).toFixed(2)}


/* ---------- text helpers (surah + dhikr pages) ---------- */
const arN=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const trio=(c,a,i)=>`<div class="${c}"><p class="a aq" dir="rtl" lang="ar">${a[0]}${i?` <span class="an">\uFD3F${arN(i)}\uFD3E</span>`:''}</p><p class="t bn" lang="bn">${a[1]}</p><p class="m bs" lang="bn">${a[2]}</p></div>`;
