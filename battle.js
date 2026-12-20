'use strict'
const $=id=>document.getElementById(id),app=$('app')
function read(k){try{return localStorage.getItem('battle.'+k)}catch{}}
function save(k,v){try{localStorage.setItem('battle.'+k,v)}catch{}}
let language=read('language')||navigator.language.slice(0,2),light=read('theme')==='light'
let clan=read('clan')==='PRIME'?'PRIME':'P3AK',names,m,n,me,stats,order,tab=0,def=0,filter=0,metric=0,query='',picked=-1,x,y,zoom=1,labels=false
if(!['en','pt','nl'].includes(language))language='en'
const locale=()=>({en:'en-US',pt:'pt-BR',nl:'nl-NL'})[language]
const tr=values=>values[['en','pt','nl'].indexOf(language)]
const t=(...values)=>tr(values),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pct=w=>(w/20).toLocaleString(locale(),{maximumFractionDigits:2})+'%'
const win=(i,j,d)=>d?2000-m[j][i][0]-m[j][i][1]:m[i][j][0]
const byName=(i,j)=>names[i].localeCompare(names[j])
function load(){
 ;({names,m}=rates[clan]);n=names.length
 me=Math.max(0,names.indexOf(read(clan)))
 stats=names.map((_,i)=>{
  let a=0,b=0,c=0,h=0
  names.forEach((_,j)=>{if(i!==j){let w=win(i,j,0);a+=w;b+=win(i,j,1);c+=w>=400&&w<=1600;h+=w>=1900}})
  return [(a+b)/(2*n-2),a/(n-1),b/(n-1),c,h]
 })
 order=names.map((_,i)=>i).sort((i,j)=>stats[j][0]-stats[i][0]||byName(i,j))
 for(const btn of $('clan').children)btn.setAttribute('aria-pressed',String(btn.value===clan))
 $('player').innerHTML=names.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('')
 choose(me)
}
function choose(i){me=i;$('player').value=i;save(clan,names[i]);picked=-1;query='';x=i;y=order.find(j=>j!==i);render()}
const icons=['M3 3l4 1 13 13-3 3L4 7zM14 20l6-6M4 20l6-6M14 9l6-6-1 4-3 4M4 14l6 6','M3 20V10h6v10zm6 0V4h6v16zm6 0V13h6v7z','M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18']
icons.push('M4 4h16v16H4zM7 8h10M7 12h6M7 16h8')
function stamp(iso){return new Date(iso).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'medium'})}
function render(){
 $('stamp').textContent=t('Collected','Coleta','Verzameld')+' · '+stamp(Object.values(profiles[clan]).map(p=>p.time).sort().pop())+' · '+t('local time','hora local','lokale tijd')
 $('lang').ariaLabel=t('Language','Idioma','Taal')
 $('clan').ariaLabel=t('Clan','Clã','Clan')

 document.documentElement.lang=locale()
 document.documentElement.dataset.theme=light?'light':'dark'
 document.body.classList.toggle('wide',tab===2&&labels)
 $('lang').value=language;$('theme').textContent=light?'☾':'☀'
 $('theme').ariaLabel=t('Switch theme','Trocar tema','Thema wisselen');$('player').ariaLabel=t('Member','Membro','Lid')
 $('tag').textContent='FORGE MASTER · '+clan+' · '+n+' '+t('MEMBERS','MEMBROS','LEDEN')
 $('nav').innerHTML=[t('Duel','Duelo','Duel'),t('Rankings','Classificação','Ranglijst'),t('Heatmap','Mapa','Heatmap'),t('Stats','Atributos','Stats')].map((l,i)=>'<button class="'+(i===tab?'on':'')+'" onclick="go('+i+')"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="'+icons[i]+'"/></svg>'+l+'</button>').join('')
 if(tab===0)duel();else if(tab===1)ranking();else if(tab===2)heat();else profile()
 app.insertAdjacentHTML('beforeend','<small class="note">'+t('Arena estimates · 2,000 fights per direction','Estimativas da arena · 2.000 lutas por direção','Arena · 2.000 gevechten per richting')+'<br>'+t('Simulated results can differ from the game.','Os resultados simulados podem diferir do jogo.','Simulaties kunnen afwijken van het spel.')+'</small>')
}
function go(i){tab=i;render();scrollTo(0,0)}
function bars(i,j,d){
 let w=win(i,j,d),r=(d?m[j][i]:m[i][j])[1],l=2000-w-r
 return '<small>'+esc(names[d?j:i])+t(' attacks',' ataca',' valt aan')+'</small><div class="stack">'+[w,r,l].map((q,k)=>'<i style="width:'+q/20+'%;background:var(--'+['blue','sub','gold'][k]+')"></i>').join('')+'</div><div class="flex"><b class="win">'+t('Win','Vitória','Winst')+' '+pct(w)+'</b><span class="tie">'+t('Draw','Empate','Gelijk')+' '+pct(r)+'</span><span class="lose">'+t('Loss','Derrota','Verlies')+' '+pct(l)+'</span></div>'
}
function card(i,j,close=false){
 return '<article>'+(close?'<button class="close" onclick="pick(-1)">×</button>':'')+'<h2>'+esc(names[i])+' vs '+esc(names[j])+'</h2><small>'+t('Results for ','Resultados de ','Resultaten voor ')+esc(names[i])+'</small>'+bars(i,j,0)+(i===j?'':bars(i,j,1))+'</article>'
}
function duel(){
 app.innerHTML='<div class="flex seg">'+[t('Attacking','Atacando','Aanval'),t('Defending','Defendendo','Verdediging')].map((s,i)=>'<button class="'+(i===def?'on':'')+'" onclick="def='+i+';render()">'+s+'</button>').join('')+'</div><p>'+t('Win chance for ','Chance de vitória de ','Winkans voor ')+esc(names[me])+(def?t(' when the opponent attacks.',' quando o adversário ataca.',' bij een aanval van de tegenstander.'):t(' when initiating the duel.',' ao iniciar o duelo.',' bij een eigen aanval.'))+'</p><input type="search" id="search" placeholder="'+t('Find an opponent','Buscar adversário','Zoek een tegenstander')+'"><div class="flex chips">'+[t('All','Todos','Alle'),t('Even','Equilibrados','Gelijkwaardig'),t('Favored','Favoráveis','Favoriet'),t('Unlikely','Difíceis','Kleine kans')].map((s,i)=>'<button class="'+(i===filter?'on':'')+'" onclick="filter='+i+';picked=-1;render()">'+s+'</button>').join('')+'</div><p><small>'+['',t('40–60% · closest to 50% first','40–60% · mais próximos de 50% primeiro','40–60% · dichtst bij 50% eerst'),t('Above 60%','Acima de 60%','Boven 60%'),t('Below 40%','Abaixo de 40%','Onder 40%')][filter]+'</small></p><div id="list"></div>'
 $('search').value=query;$('search').oninput=e=>{query=e.target.value;picked=-1;list()};list()
}
function pick(j){picked=picked===j?-1:j;list();if(picked>=0)$('list').querySelector('article').scrollIntoView({block:'center'})}
function item(j,w,rank=''){
 return '<button class="item '+(rank&&j===me?'selected':'')+'" onclick="'+(rank?'choose('+j+');go(0)':'pick('+j+')')+'">'+(rank?'<em>'+rank+'</em>':'')+'<span>'+esc(names[j])+'</span>'+(rank&&metric>2?'<b>'+w+' / '+(n-1)+'</b>':'<div class="track"><i style="width:'+w/20+'%"></i></div><b>'+pct(w)+'</b>')+'</button>'
}
function list(){
 let w=j=>win(me,j,def),val=j=>filter===1?Math.abs(w(j)-1000):-w(j)
 $('list').innerHTML=order.filter(j=>j!==me&&names[j].toLowerCase().includes(query.trim().toLowerCase())&&[true,w(j)>=800&&w(j)<=1200,w(j)>1200,w(j)<800][filter]).sort((i,j)=>val(i)-val(j)||byName(i,j)).map(j=>item(j,w(j))+(picked===j?card(me,j,true):'')).join('')||'<p>'+t('No opponents found.','Nenhum adversário encontrado.','Geen tegenstanders gevonden.')+'</p>'
}
function ranking(){
 const metrics=[t('Overall','Geral','Totaal'),t('Attacking','Ataque','Aanval'),t('Defending','Defesa','Verdediging'),t('Competitive · 20–80%','Competitivos · 20–80%','Competitief · 20–80%'),t('Dominant · ≥95%','Dominantes · ≥95%','Dominant · ≥95%')]
 app.innerHTML='<select id="metric">'+metrics.map(s=>'<option>'+s+'</option>').join('')+'</select><p>'+[t('Mean of attack and defense win rates.','Média das taxas de vitória no ataque e na defesa.','Gemiddelde winkans in aanval en verdediging.'),t('Mean win rate when attacking.','Média de vitórias ao atacar.','Gemiddelde winkans bij een aanval.'),t('Mean win rate when defending.','Média de vitórias ao defender.','Gemiddelde winkans bij verdediging.'),t('Opponents with a 20–80% attack win rate.','Adversários com chance de vitória no ataque entre 20% e 80%.','Tegenstanders met een aanvalswinkans van 20–80%.'),t('Opponents with at least a 95% attack win rate.','Adversários com chance de vitória no ataque de pelo menos 95%.','Tegenstanders met een aanvalswinkans van minstens 95%.')][metric]+' '+t('Self-duels excluded.','Duelos contra si mesmo excluídos.','Duels tegen jezelf tellen niet mee.')+'</p>'+order.slice().sort((i,j)=>stats[j][metric]-stats[i][metric]||byName(i,j)).map((j,k)=>item(j,stats[j][metric],k+1)).join('')
 $('metric').selectedIndex=metric;$('metric').onchange=e=>{metric=e.target.selectedIndex;render()}
}
function rgb(w){
 const colors=[[222,133,78],[68,73,99],[64,215,205]],k=+(w>=1000),f=w/1000-k
 return 'rgb('+colors[k].map((c,i)=>Math.round(c+(colors[k+1][i]-c)*f)).join(',')+')'
}
function heat(){
 app.innerHTML='<div class="flex"><h2>'+t('Win rates','Vitórias','Winkansen')+'</h2><div class="zoom"><button id="labels" onclick="labels=!labels;render()">'+(labels?t('Compact','Compacto','Compact'):t('Show names','Mostrar nomes','Namen tonen'))+'</button> '+(labels?'':'<button onclick="scaleBy(.5);focusRow()">−</button> <button onclick="scaleBy(2);focusRow()">+</button>')+'</div></div><p>'+t('Rows attack columns. Both axes run strongest to weakest overall. Tap a cell to inspect it.','As linhas atacam as colunas. Os dois eixos seguem a classificação geral. Toque em uma célula para ver os detalhes.','Rijen vallen kolommen aan. Beide assen lopen van sterk naar zwak. Tik op een vakje voor details.')+'</p><div class="flex">0%<div class="legend"></div>100%</div><div class="pin">◆ '+t('Pinned row','Linha fixa','Vaste rij')+' · '+esc(names[me])+'</div><div id="viewport"></div><div id="duel"></div>'
 const view=$('viewport')
 if(labels){
  view.innerHTML='<div class="grid" style="grid-template-columns: max-content repeat('+n+',65px)"><b class="corner">'+t('Attacker ↓','Atacante ↓','Aanvaller ↓')+'</b>'+order.map(j=>'<b class="col" id="c'+j+'">'+esc(names[j])+'</b>').join('')+order.map(i=>'<b class="'+(i===me?'pinned':'')+'" id="r'+i+'">'+esc(names[i])+'</b>'+order.map(j=>'<button class="'+(i===me?'pinned':'')+'" id="p'+i+'_'+j+'" style="background:'+rgb(m[i][j][0])+';color:'+(Math.abs(m[i][j][0]-1000)>580?'#09172a':'white')+'" onclick="inspect('+i+','+j+')">'+pct(m[i][j][0])+'</button>').join('')).join('')+'</div>'
 }else{
  view.innerHTML='<canvas id="map" aria-label="'+t('Arena win rates','Vitórias na arena','Winkansen in de arena')+'"></canvas>'
  const el=$('map');el.width=el.height=n*32;el.style.width=zoom*100+'%'
  el.onclick=e=>{let r=el.getBoundingClientRect();inspect(order[Math.min(n-1,Math.floor(n*(e.clientY-r.top)/r.height))],order[Math.min(n-1,Math.floor(n*(e.clientX-r.left)/r.width))])}
  let dist=0
  el.ontouchmove=e=>{if(e.touches.length===2){e.preventDefault();const [a,b]=e.touches,l=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(dist)scaleBy(l/dist);dist=l}}
  el.ontouchend=()=>dist=0
 }
 inspect(x,y)
 if(labels){
  const r=$('r'+me)
  view.scrollTop=r.getBoundingClientRect().top-view.getBoundingClientRect().top-view.clientHeight*.55
 }else focusRow()
}
function focusRow(){
 const v=$('viewport')
 v.scrollTop=(order.indexOf(me)+.5)/n*$('map').clientHeight-v.clientHeight/2
}
function scaleBy(f){
 const v=$('viewport'),a=v.scrollLeft+v.clientWidth/2,b=v.scrollTop+v.clientHeight/2,z=zoom
 zoom=Math.min(6,Math.max(1,zoom*f));$('map').style.width=zoom*100+'%'
 v.scrollLeft=a*zoom/z-v.clientWidth/2;v.scrollTop=b*zoom/z-v.clientHeight/2
}
function inspect(i,j){
 x=i;y=j
 if(labels){
 document.querySelectorAll('.grid .active').forEach(e=>e.classList.remove('active'))
 for(const id of ['p'+i+'_'+j,'r'+i,'c'+j])$(id).classList.add('active')
 }else{
 const ctx=$('map').getContext('2d')
 order.forEach((u,r)=>order.forEach((v,c)=>{
 ctx.fillStyle=rgb(m[u][v][0]);ctx.fillRect(c*32,r*32,32,32)
 if(u===i||v===j){ctx.fillStyle='#ffffff42';ctx.fillRect(c*32,r*32,32,32)}
 }))
 const row=order.indexOf(me)*32
 ctx.strokeStyle='#122134';ctx.lineWidth=12;ctx.strokeRect(0,row+3,n*32,26)
 ctx.strokeStyle='#ffcf78';ctx.lineWidth=6;ctx.strokeRect(0,row+3,n*32,26)
 const a=order.indexOf(j)*32,b=order.indexOf(i)*32
 ctx.lineWidth=10;ctx.strokeStyle='#102033';ctx.strokeRect(a,b,32,32);ctx.lineWidth=5;ctx.strokeStyle='white';ctx.strokeRect(a,b,32,32)
 }
 $('duel').innerHTML=card(i,j)
}
for(const btn of $('clan').children)btn.onclick=()=>{if(btn.value===clan)return;clan=btn.value;save('clan',clan);filter=0;zoom=1;load()}
$('player').onchange=e=>choose(+e.target.value)
$('lang').onchange=e=>{language=e.target.value;save('language',language);render()}
$('theme').onclick=()=>{light=!light;save('theme',light?'light':'dark');render()}
const attributes={
 CriticalChance:['Critical chance','Chance de crítico','Kritieke kans'],
 CriticalMulti:['Critical damage','Dano crítico','Kritieke schade'],
 LifeSteal:['Lifesteal','Roubo de vida','Levensroof'],
 DoubleDamageChance:['Double attack chance','Chance de ataque duplo','Kans op dubbele aanval'],
 DamageMulti:['Damage','Dano','Schade'],
 MeleeDamageMulti:['Melee damage','Dano corpo a corpo','Meleeschade'],
 RangedDamageMulti:['Ranged damage','Dano à distância','Afstandsschade'],
 AttackSpeed:['Attack speed','Velocidade de ataque','Aanvalssnelheid'],
 HealthMulti:['Health','Vida','Gezondheid'],
 HealthRegen:['Health regeneration','Regeneração de vida','Gezondheidsherstel'],
 BlockChance:['Block chance','Chance de bloqueio','Blokkeerkans'],
 MoveSpeed:['Movement speed','Velocidade de movimento','Bewegingssnelheid'],
 AttackRange:['Attack range','Alcance de ataque','Aanvalsbereik'],
 SkillCooldownMulti:['Skill cooldown reduction','Redução de recarga das habilidades','Kortere afkoeltijd'],
 SkillDamageMulti:['Skill damage','Dano de habilidade','Vaardigheidsschade'],
 NthAttackDamageMulti:['Every 5th attack','A cada 5º ataque','Elke 5e aanval']
}
// Keep three leading digits without rounding across a suffix boundary.
function compact(value){
 const digits=BigInt(value).toString()
 const suffix=['','k','m','b','t','q','A']
 const tier=Math.min(suffix.length-1,Math.floor((digits.length-1)/3))
 const places=Math.max(0,3-(digits.length-3*tier))
 const scale=10n**BigInt(Math.max(0,3*tier-places))
 const display=tier?Number(BigInt(value)/scale)/10**places:Number(value)
 return display.toLocaleString(locale(),{useGrouping:false,maximumFractionDigits:2})+suffix[tier]
}
function bonus(value){
 const places=value>=100?0:value>=10?1:2
 return value.toLocaleString(locale(),{maximumFractionDigits:places})
}
function profile(){
 const p=profiles[clan][names[me]]
 const pair=(title,value)=>'<div class="pair"><span>'+esc(title)+'</span><b>'+esc(value)+'</b></div>'
 const big=(title,key)=>pair(title,compact(p[key]))
 const equipment=(title,items)=>'<article><h2>'+title+'</h2>'+(items.length?items.map(([id,level])=>pair(tr(equipmentNames[id]),t('Lv. ','Nv. ','Lvl. ')+level)).join(''):'<small>'+t('None equipped','Nenhum equipado','Niets uitgerust')+'</small>')+'</article>'
 const sub=Object.keys(attributes).filter(k=>p.sub[k]>0).map(k=>pair(tr(attributes[k]),'+'+bonus(p.sub[k])+(k==='AttackRange'?'':'%'))).join('')
 app.innerHTML='<article class="totals"><h2>'+esc(names[me])+'</h2>'+
 big(t('Power','Poder','Kracht'),'power')+big(t('Total damage','Dano total','Totale schade'),'damage')+big(t('Total health','Vida total','Totale gezondheid'),'health')+
 '<small>'+t('Profile captured','Perfil registrado','Profiel vastgelegd')+' · '+stamp(p.time)+'</small></article>'+
 '<div class="statsGrid"><article><h2>'+t('Substats','Atributos secundários','Secundaire stats')+'</h2>'+sub+'<small>'+t('Rounding may cause small differences from the substats shown in the game.','Os valores podem variar um pouco em relação ao jogo devido ao arredondamento.','Door afronding kunnen deze waarden iets afwijken van de waarden in het spel.')+'</small></article><div>'+
 equipment(t('Mount','Montaria','Rijdier'),p.mount)+equipment(t('Pets','Mascotes','Huisdieren'),p.pets)+equipment(t('Skills','Habilidades','Vaardigheden'),p.skills)+'</div></div>'
}
load()
