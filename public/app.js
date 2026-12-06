(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// révélation au scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.feat,.plan,.steps li,.shots figure,.faq details,.strip div').forEach(e=>{e.classList.add('rv');io.observe(e)});
// vidéos de démo
const caps={tri:'<strong>Tri automatique.</strong> Les photos importées sont analysées, chaque dossard est lu et les photos rejoignent le bon dossier.',
liens:'<strong>Liens d\'accès.</strong> Choisissez par dossard, par personne ou accès complet, fixez le tarif, puis envoyez le lien au client.',
vente:'<strong>Vente à un coureur.</strong> Le coureur saisit son dossard, retrouve ses photos, les sélectionne et paie par carte.'};
const v=$('#demoVideo');
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>{
  $$('.tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  const k=b.dataset.v;v.poster=`/media/video/demo-${k}.jpg`;v.querySelector('source').src=`/media/video/demo-${k}.mp4`;v.load();v.play().catch(()=>{});
  $('#demoCap').innerHTML=caps[k];}));
// lightbox
const lb=$('#lb');
$$('.shots button').forEach(b=>b.addEventListener('click',()=>{lb.querySelector('img').src=b.dataset.src;lb.hidden=false}));
lb.addEventListener('click',()=>lb.hidden=true);addEventListener('keydown',e=>{if(e.key==='Escape')lb.hidden=true});
// choix de formule
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>{$('#lead select[name=plan]').value=a.dataset.pick}));
// menu mobile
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
