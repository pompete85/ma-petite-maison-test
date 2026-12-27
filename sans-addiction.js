'use strict';
(function(){
const P=window.PPP; if(!P) return;
const state=P.state, save=P.save, toast=P.toast;
const hiverExtra=['noelCouronne','noelGuirlande','noelBas','noelBougies','noelHoux','noelSapinTable'];
((typeof ITEMS!=='undefined'?ITEMS:[])||[]).forEach(it=>{ if(hiverExtra.includes(it.id)){it.kit='hiver';it.c=0;} if(it.g==='hiver') it.kit='hiver'; });
const items=(typeof ITEMS!=='undefined'?ITEMS:[])||[];
if(!items.some(it=>it.id==='nouvelAnLicorne')){ const base=items.find(it=>it.id==='nouvelAnChatFete')||items.find(it=>it.kit==='nouvelan'); if(base) items.push(Object.assign({},base,{id:'nouvelAnLicorne',n:'Licorne douce 🦄',g:'nouvelan',kit:'nouvelan',c:0})); }
state.kits=state.kits||{}; state.kits.nouvelan=true;
if(!state.counters) state.counters={vapotage:{start:'',perDay:0,price:0,log:{}},alcool:{start:'',perDay:0,price:0,log:{}}};
const jours=c=>{ if(!c||!c.start) return null; const d=Math.floor((Date.now()-new Date(c.start+'T00:00:00'))/864e5); return d>=0?d:null; };
const eco=c=>{ const d=jours(c); return (d==null||!c.perDay||!c.price)?null:d*c.perDay*c.price; };
const eur=v=>v.toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
function carte(){
const bar=document.getElementById('v30bar'); if(!bar||document.getElementById('saCard')) return;
const div=document.createElement('div'); div.id='saCard'; div.className='bar';
div.style.cssText='margin-top:10px;padding:12px;border-radius:16px;background:rgba(255,255,255,.75)';
const ligne=(emoji,nom,c)=>{ const d=jours(c),e=eco(c); return '<p style="margin:6px 0">'+emoji+' <b>'+nom+'</b> — '+(d==null?'à ton rythme, quand tu veux.':'jour '+(d+1)+(e!=null?' · '+eur(e)+' gardés':''))+'</p>'; };
const tabac={start:state.startDate,perDay:state.perDay,price:state.price};
div.innerHTML='<h3 style="margin:0 0 4px">🌿 Mes compteurs doux</h3>'
+ligne('🚭','Tabac',tabac)+ligne('💨','Vapotage',state.counters.vapotage)+ligne('🍷','Alcool',state.counters.alcool)
+'<p style="margin:8px 0 4px">Une oreille douce, sans jugement :</p>'
+'<p style="margin:2px 0">Tabac &amp; vapotage : <a href="tel:3989">39 89</a> · Alcool : <a href="tel:+33980980930">0 980 980 930</a></p>'
+'<details style="margin-top:8px"><summary>💨🍷 Régler vapotage et alcool</summary>'
+['vapotage','alcool'].map(k=>{const c=state.counters[k];const nom=k==='vapotage'?'Vapotage':'Alcool';return '<p style="margin:8px 0 2px"><b>'+nom+'</b></p><label>Départ <input type="date" data-sa="'+k+':start" value="'+(c.start||'')+'"></label> <label>Par jour <input type="number" min="0" max="100" step="1" data-sa="'+k+':perDay" value="'+(c.perDay||0)+'" style="width:64px"></label> <label>Prix (€) <input type="number" min="0" max="200" step="0.01" data-sa="'+k+':price" value="'+(c.price||0)+'" style="width:76px"></label>';}).join('')
+'</details><p style="margin:10px 0 0"><button type="button" id="saGift" class="pill">🎁 Mon cadeau de la semaine</button></p><p id="saGiftTxt" style="margin:6px 0 0"></p>';
bar.after(div);
div.querySelectorAll('[data-sa]').forEach(inp=>inp.addEventListener('change',()=>{ const parts=inp.dataset.sa.split(':'); const k=parts[0],f=parts[1]; state.counters[k][f]=f==='start'?inp.value:Math.max(0,+inp.value||0); save(); div.remove(); carte(); }));
const phrases=['Tu fais déjà beaucoup, un jour à la fois. 🌸','Ta maison grandit à ton rythme. 🏡','Respire : ce moment est à toi. 🍃','Chaque petit pas mérite un sourire. ☀️','Tu n’es pas seul·e, on avance ensemble. ❤️','Aujourd’hui, sois doux·ce avec toi. 🌙','Ton courage se voit, même en silence. 🌿'];
const sem=()=>{const d=new Date();const j=new Date(d.getFullYear(),0,1);return d.getFullYear()+'-'+Math.ceil(((d-j)/864e5+j.getDay()+1)/7);};
const btn=div.querySelector('#saGift'),txt=div.querySelector('#saGiftTxt');
const montrer=()=>{ const i=Math.abs(sem().split('').reduce((a,ch)=>a+ch.charCodeAt(0),0))%phrases.length; txt.textContent='🎁 '+phrases[i]; };
if(state.weeklyGift===sem()) montrer();
btn.addEventListener('click',()=>{ state.weeklyGift=sem(); save(); montrer(); toast('🎁 Cadeau de la semaine, rien que pour toi.'); });
}
carte();
const fs=document.getElementById('fsBtn');
if(fs&&!fs.dataset.sa){ fs.dataset.sa='1'; fs.addEventListener('click',()=>setTimeout(()=>toast('🌿 Plein écran doux, à ton rythme.'),350)); }
})();
