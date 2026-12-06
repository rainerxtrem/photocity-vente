(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fr=n=>n.toLocaleString('fr-FR');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// révélation au scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.feat,.plan,.steps li,.shots figure,.faq details,.strip div,.persona,.trust article').forEach(e=>{e.classList.add('rv');io.observe(e)});

// ---- démo interactive : recherche par dossard ----
const SETS={245:6,112:5,87:4,301:6},PRICE=2;
const gal=$('#gal'),payb=$('#payb'),payTxt=$('#payTxt'),bibIn=$('#bib');
let picked=new Set();
function updatePay(){
  if(!picked.size){payb.hidden=true;return}
  payb.hidden=false;payTxt.textContent=picked.size+(picked.size>1?' photos · ':' photo · ')+fr(picked.size*PRICE)+',00 €';
}
function search(b){
  b=String(b||'').trim().replace(/^0+/,'');picked=new Set();updatePay();gal.innerHTML='';
  if(!b){gal.innerHTML='<p class="empty">Saisissez un numéro de dossard.</p>';return}
  const n=SETS[b];
  if(!n){gal.innerHTML='<p class="empty">Aucune photo pour le dossard '+b.replace(/[^0-9a-z]/gi,'')+' dans cette démo. Essayez 245, 112, 87 ou 301.</p>';return}
  const frag=document.createDocumentFragment();
  for(let i=0;i<n;i++){
    const t=document.createElement('button');t.type='button';t.className='tile';t.setAttribute('aria-pressed','false');t.style.animationDelay=(i*70)+'ms';
    t.innerHTML=demoPhoto(+b*7+i,{bib:b})+'<span class="wm">PHOTOCITY · APERÇU</span><span class="chk">✓</span>';
    t.addEventListener('click',()=>{const on=!picked.has(i);on?picked.add(i):picked.delete(i);t.classList.toggle('sel',on);t.setAttribute('aria-pressed',on);updatePay()});
    frag.appendChild(t);
  }
  gal.appendChild(frag);
}
$('#bibForm').addEventListener('submit',e=>{e.preventDefault();stopAuto();search(bibIn.value)});
$$('.hint button').forEach(b=>b.addEventListener('click',()=>{stopAuto();bibIn.value=b.dataset.bib;search(b.dataset.bib)}));
$('#payBtn').addEventListener('click',()=>{payTxt.textContent='Dans l\'appli, le paiement se fait par carte via Stripe.';});
let auto=true,timers=[];
function stopAuto(){auto=false;timers.forEach(clearTimeout)}
bibIn.addEventListener('focus',stopAuto);
gal.innerHTML='<p class="empty">Les photos du dossard apparaissent ici.</p>';
if(!reduce){
  '245'.split('').forEach((c,i)=>timers.push(setTimeout(()=>{if(auto)bibIn.value+=c},1200+i*320)));
  timers.push(setTimeout(()=>{if(auto)search('245')},2400));
  timers.push(setTimeout(()=>{if(auto){const t=gal.querySelectorAll('.tile');[1,3].forEach((k,j)=>setTimeout(()=>auto&&t[k]&&t[k].click(),j*500))}},3600));
}else{bibIn.value='245';search('245')}

// ---- bandeau de séries ----
const REEL=[['Trail',1,'run','245'],['Marathon',2,'run','1032'],['Mariage',3,'portrait',''],['Triathlon',4,'run','87'],['Portrait',5,'portrait',''],['Cyclisme',6,'run','301'],['Course sur route',7,'run','56'],['Entreprise',8,'portrait',''],['Natation',9,'run','12'],['Anniversaire',10,'portrait','']];
const reel=$('#reel');
function tile(r){return '<figure class="rt"><div>'+demoPhoto(r[1]*11,{bib:r[3],kind:r[2]})+(r[3]?'<span class="chip">n° '+r[3]+' · lu</span>':'<span class="chip alt">galerie privée</span>')+'</div><figcaption>'+r[0]+'</figcaption></figure>'}
reel.innerHTML=REEL.map(tile).join('')+REEL.map(tile).join('');

// ---- calculateur ----
const g=id=>+$('#'+id).value;
function calc(){
  const N=g('rN'),T=g('rT'),P=g('rP'),C=g('rC'),S=g('rS');
  $('#oN').textContent=fr(N);$('#oT').textContent=T+' %';$('#oP').textContent=P;$('#oC').textContent=C+' €';$('#oS').textContent=fr(S);
  const buyers=Math.round(N*T/100),rev=buyers*P*C;
  $('#outRev').textContent=fr(rev)+' €';
  $('#outBuy').textContent=fr(buyers)+' acheteurs · '+fr(buyers*P)+' photos vendues';
  const h=S*4/3600;$('#outTime').textContent=h>=1?'≈ '+(h<10?h.toFixed(1).replace('.',','):Math.round(h))+' h':'≈ '+Math.round(h*60)+' min';
}
['rN','rT','rP','rC','rS'].forEach(i=>$('#'+i).addEventListener('input',calc));calc();

// ---- vidéos de démo ----
const caps={vente:'<strong>Vente à un coureur.</strong> Il saisit son dossard, retrouve ses photos, les sélectionne et paie par carte.',
tri:'<strong>Tri automatique.</strong> Les photos importées sont analysées, chaque dossard est lu et les photos sont rangées par numéro.',
liens:'<strong>Liens d\'accès.</strong> Choisissez par dossard, par personne ou accès complet, fixez le tarif, puis envoyez le lien.'};
const v=$('#demoVideo');$('#demoCap').innerHTML=caps.vente;
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>{
  $$('.tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  const k=b.dataset.v;v.poster='/media/video/demo-'+k+'.jpg';v.querySelector('source').src='/media/video/demo-'+k+'.mp4';v.load();v.play().catch(()=>{});
  $('#demoCap').innerHTML=caps[k];}));
// lecture auto quand la démo est visible
if(!reduce&&'IntersectionObserver' in window){new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){v.play().catch(()=>{});}else v.pause()}),{threshold:.4}).observe(v)}

// lightbox
const lb=$('#lb');
$$('.shots button').forEach(b=>b.addEventListener('click',()=>{lb.querySelector('img').src=b.dataset.src;lb.hidden=false}));
lb.addEventListener('click',()=>lb.hidden=true);addEventListener('keydown',e=>{if(e.key==='Escape')lb.hidden=true});
// choix de formule + menu mobile
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>{$('#lead select[name=plan]').value=a.dataset.pick}));
$$('#menu a').forEach(a=>a.addEventListener('click',()=>$('#menu').classList.remove('open')));
// formulaire
const f=$('#lead'),st=$('#status');
f.addEventListener('submit',async e=>{
  e.preventDefault();st.className='status';
  const d=Object.fromEntries(new FormData(f));
  if(!d.name.trim()||!/^\S+@\S+\.\S+$/.test(d.email)){st.textContent='Indiquez votre nom et un e-mail valide.';st.classList.add('err');return}
  st.textContent='Envoi…';
  try{const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});
    if(!r.ok)throw 0;st.textContent='Merci ! Votre demande est bien reçue, nous revenons vers vous très vite.';st.classList.add('ok');f.reset();
  }catch{st.textContent='Une erreur est survenue. Réessayez dans un instant.';st.classList.add('err')}
});
})();

;(function(){var m=document.getElementById('mbar'),c=document.getElementById('contact');if(!m)return;
function u(){var y=window.scrollY>520,end=c&&c.getBoundingClientRect().top<innerHeight*.8;m.classList.toggle('show',y&&!end)}
addEventListener('scroll',u,{passive:true});u()})();
