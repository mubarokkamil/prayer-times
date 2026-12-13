/* Surahs page */
{
$('surahs').innerHTML=SU.map(([n,en,bn,ar,ay],i)=>`<details class="panel sc"${i===0?' open':''}><summary><span class="num">${n}</span><span><b class="bn nm">সূরা ${bn}</b><small>${en} · ${ay.length} ayah</small></span><span class="aq an2" lang="ar">${ar}</span></summary><div class="sb">${n===1?'':trio('ay bsm',BSM,0)}${ay.map((a,j)=>trio('ay',a,j+1)).join('')}</div></details>`).join('');
sky();setInterval(sky,60000);
}
