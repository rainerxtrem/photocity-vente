function rnd(s){let x=s*9301+49297;return()=>{x=(x*9301+49297)%233280;return x/233280}}
const PAL=[['#f6b26b','#c2410c','#1f2937'],['#9ad0ec','#2c5d7c','#0f1c2b'],['#e9c46a','#7a4e1d','#1b1410'],['#b8d8c0','#2f6b4f','#0d1f17'],['#f4a6a0','#8a2f4a','#1d1020'],['#cbd5e1','#475569','#0b1220']];
function photo(seed,o={}){
  const r=rnd(seed+3),p=PAL[seed%PAL.length],id='g'+seed+Math.floor(r()*1e5);
  const hy=110+r()*25,kind=o.kind||'run';
  let figs='';
  const n=kind==='run'?1+Math.floor(r()*2):2;
  for(let i=0;i<n;i++){
    const x=70+r()*160+i*40,s=.8+r()*.5,y=hy+20+i*8,c=p[2];
    if(kind==='run'){
      figs+=`<g transform="translate(${x},${y}) scale(${s})" fill="${c}" stroke="${c}" stroke-linecap="round">
      <circle cx="0" cy="-58" r="6" stroke="none"/><path d="M0 -50 L-3 -22" stroke-width="9"/>
      <path d="M-3 -22 L-14 0 M-3 -22 L10 -6 L6 14" fill="none" stroke-width="5"/><path d="M0 -46 L-14 -34 L-8 -22 M0 -46 L12 -38 L18 -48" fill="none" stroke-width="4"/>
      ${o.bib&&i===0?`<rect x="-8" y="-46" width="14" height="10" fill="#fff" stroke="none" rx="1"/><text x="-1" y="-38.2" font-size="6.5" font-family="Inter,Arial" font-weight="700" text-anchor="middle" fill="#111" stroke="none">${o.bib}</text>`:''}</g>`;
    } else {
      figs+=`<g transform="translate(${x},${y}) scale(${s})" fill="${c}"><circle cx="0" cy="-62" r="9"/><path d="M-17 0 C-17 -34 -10 -48 0 -48 C10 -48 17 -34 17 0Z"/></g>`;
    }
  }
  return `<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".62" stop-color="${p[1]}"/></linearGradient>
  <filter id="b${id}"><feGaussianBlur stdDeviation="10"/></filter></defs>
  <rect width="300" height="200" fill="url(#${id})"/>
  <circle cx="${60+r()*180}" cy="${40+r()*30}" r="${18+r()*14}" fill="#fff" opacity=".55" filter="url(#b${id})"/>
  <path d="M0 ${hy-30} Q60 ${hy-55} 120 ${hy-25} T300 ${hy-35} V200 H0Z" fill="${p[1]}" opacity=".55"/>
  <path d="M0 ${hy} Q90 ${hy-20} 170 ${hy} T300 ${hy-6} V200 H0Z" fill="${p[2]}" opacity=".92"/>${figs}
  <rect width="300" height="200" fill="#000" opacity=".06"/></svg>`;
}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-photo]').forEach(e=>{e.innerHTML=photo(+e.dataset.photo,{bib:e.dataset.bib,kind:e.dataset.kind})});
});
const LOGO=`<svg viewBox="0 0 64 64" width="1em" height="1em" fill="none"><path d="M16 56V12" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><circle cx="36" cy="26" r="17" stroke="currentColor" stroke-width="7"/><circle cx="36" cy="26" r="6" fill="currentColor" opacity=".25"/><circle cx="40" cy="22" r="3.4" fill="#d6a64f"/></svg>`;
