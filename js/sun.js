/* Sun chart page */
{
function drawAlt(){
  if(!V)return;const v=V,svg=$('alt'),W=Math.max(300,svg.clientWidth||700),H=+svg.getAttribute('height')||300,pl=38,pr=10,pt0=40,pb=24;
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
  const now=Date.now();if(now>=v.ds&&now<v.de){const x=X(now),a=altAt(now);o.push(`<line x1="${x}" x2="${x}" y1="${pt0}" y2="${H-pb}" stroke="#fff" stroke-width="1.5"/><circle cx="${x}" cy="${Y(a)}" r="7" fill="#fff6d6" stroke="#ffb13b" stroke-width="2"/><text x="${x>W-90?x-6:x+6}" y="${H-pb-6}" text-anchor="${x>W-90?'end':'start'}">Now ${a.toFixed(0)}°</text>`)}
  svg.innerHTML=o.join('');
}
const ro=new ResizeObserver(()=>drawAlt());ro.observe($('alt'));
function render(){LV=build(ymdAt(Date.now()));V=LV;drawAlt()}
window.onSettings=()=>{render();sky()};
render();sky();
setInterval(()=>{render();sky()},60000);
}
