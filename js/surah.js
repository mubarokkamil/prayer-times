/* Surahs page: opening a card closes the previous one */
{
const box=$('surahs');
box.innerHTML=SU.map(([n,en,bn,ar,ay])=>`<details class="panel sc"><summary><span class="num">${n}</span><span><b class="bn nm">সূরা ${bn}</b><small>${en} · ${ay.length} ayah</small></span><span class="aq an2" lang="ar">${ar}</span></summary><div class="sb">${n===1?'':trio('ay bsm',BSM,0)}${ay.map((a,j)=>trio('ay',a,j+1)).join('')}</div></details>`).join('');
box.addEventListener('toggle',e=>{
  const d=e.target;if(!d.open)return;
  box.querySelectorAll('details[open]').forEach(o=>{if(o!==d)o.open=false});
  requestAnimationFrame(()=>d.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'}));
},true);
sky();setInterval(sky,60000);
}
