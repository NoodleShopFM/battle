'use strict'
const $=id=>document.getElementById(id),app=$('app')
function read(k){try{return localStorage.getItem('battle.'+k)}catch{}}
function save(k,v){try{localStorage.setItem('battle.'+k,v)}catch{}}
let pt=read('language')?read('language')==='pt':navigator.language.startsWith('pt'),light=read('theme')==='light'
let clan=read('clan')==='PRIME'?'PRIME':'P3AK',names,m,n,me,stats,order,tab=0,def=0,filter=0,metric=0,query='',picked=-1,x,y,zoom=1,labels=false
const t=(en,br)=>pt?br:en,esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pct=w=>(w/20).toLocaleString(pt?'pt-BR':'en',{maximumFractionDigits:2})+'%'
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
 $('clan').value=clan
 $('player').innerHTML=names.map((s,i)=>'<option value="'+i+'">'+esc(s)+'</option>').join('')
 choose(me)
}
function choose(i){me=i;$('player').value=i;save(clan,names[i]);picked=-1;query='';x=i;y=order.find(j=>j!==i);render()}
const icons=['M3 3l4 1 13 13-3 3L4 7zM14 20l6-6M4 20l6-6M14 9l6-6-1 4-3 4M4 14l6 6','M3 20V10h6v10zm6 0V4h6v16zm6 0V13h6v7z','M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18']
function render(){
 document.documentElement.lang=pt?'pt-BR':'en'
 document.documentElement.dataset.theme=light?'light':'dark'
 document.body.classList.toggle('wide',tab===2&&labels)
 $('lang').textContent=pt?'EN':'PT';$('theme').textContent=light?'☾':'☀'
 $('theme').ariaLabel=t('Switch theme','Trocar tema');$('player').ariaLabel=t('Member','Membro')
 $('tag').textContent='FORGE MASTER · '+clan+' · '+n+' '+t('MEMBERS','MEMBROS')
 $('nav').innerHTML=[t('Duel','Duelo'),t('Rankings','Classificação'),t('Heatmap','Mapa')].map((l,i)=>'<button class="'+(i===tab?'on':'')+'" onclick="go('+i+')"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="'+icons[i]+'"/></svg>'+l+'</button>').join('')
 if(tab===0)duel();else if(tab===1)ranking();else heat()
 app.insertAdjacentHTML('beforeend','<small class="note">'+t('Arena estimates · 2,000 fights per direction · Dec 20, 2026 UTC','Estimativas da arena · 2.000 lutas por direção · 20 dez 2026 UTC')+'<br>'+t('Simulated results can differ from the game.','Os resultados simulados podem diferir do jogo.')+'</small>')
}
function go(i){tab=i;render();scrollTo(0,0)}
function bars(i,j,d){
 let w=win(i,j,d),r=(d?m[j][i]:m[i][j])[1],l=2000-w-r
 return '<small>'+esc(names[d?j:i])+t(' attacks',' ataca')+'</small><div class="stack">'+[w,r,l].map((q,k)=>'<i style="width:'+q/20+'%;background:var(--'+['blue','sub','gold'][k]+')"></i>').join('')+'</div><div class="flex"><b class="win">'+t('Win','Vitória')+' '+pct(w)+'</b><span class="tie">'+t('Draw','Empate')+' '+pct(r)+'</span><span class="lose">'+t('Loss','Derrota')+' '+pct(l)+'</span></div>'
}
function card(i,j,close=false){
 return '<article>'+(close?'<button class="close" onclick="pick(-1)">×</button>':'')+'<h2>'+esc(names[i])+' vs '+esc(names[j])+'</h2><small>'+t('Results for ','Resultados de ')+esc(names[i])+'</small>'+bars(i,j,0)+(i===j?'':bars(i,j,1))+'</article>'
}
function duel(){
 app.innerHTML='<div class="flex seg">'+[t('Attacking','Atacando'),t('Defending','Defendendo')].map((s,i)=>'<button class="'+(i===def?'on':'')+'" onclick="def='+i+';render()">'+s+'</button>').join('')+'</div><p>'+t('Win chance for ','Chance de vitória de ')+esc(names[me])+(def?t(' when the opponent attacks.',' quando o adversário ataca.'):t(' when initiating the duel.',' ao iniciar o duelo.'))+'</p><input type="search" id="search" placeholder="'+t('Find an opponent','Buscar adversário')+'"><div class="flex chips">'+[t('All','Todos'),t('Even','Equilibrados'),t('Favored','Favoráveis'),t('Unlikely','Difíceis')].map((s,i)=>'<button class="'+(i===filter?'on':'')+'" onclick="filter='+i+';picked=-1;render()">'+s+'</button>').join('')+'</div><p><small>'+['',t('40–60% · closest to 50% first','40–60% · mais próximos de 50% primeiro'),t('Above 60%','Acima de 60%'),t('Below 40%','Abaixo de 40%')][filter]+'</small></p><div id="list"></div>'
 $('search').value=query;$('search').oninput=e=>{query=e.target.value;picked=-1;list()};list()
}
function pick(j){picked=picked===j?-1:j;list();if(picked>=0)$('list').querySelector('article').scrollIntoView({block:'center'})}
function item(j,w,rank=''){
 return '<button class="item '+(rank&&j===me?'selected':'')+'" onclick="'+(rank?'choose('+j+');go(0)':'pick('+j+')')+'">'+(rank?'<em>'+rank+'</em>':'')+'<span>'+esc(names[j])+'</span>'+(rank&&metric>2?'<b>'+w+' / '+(n-1)+'</b>':'<div class="track"><i style="width:'+w/20+'%"></i></div><b>'+pct(w)+'</b>')+'</button>'
}
function list(){
 let w=j=>win(me,j,def),val=j=>filter===1?Math.abs(w(j)-1000):-w(j)
 $('list').innerHTML=order.filter(j=>j!==me&&names[j].toLowerCase().includes(query.trim().toLowerCase())&&[true,w(j)>=800&&w(j)<=1200,w(j)>1200,w(j)<800][filter]).sort((i,j)=>val(i)-val(j)||byName(i,j)).map(j=>item(j,w(j))+(picked===j?card(me,j,true):'')).join('')||'<p>'+t('No opponents found.','Nenhum adversário encontrado.')+'</p>'
}
function ranking(){
 const metrics=[t('Overall','Geral'),t('Attacking','Ataque'),t('Defending','Defesa'),t('Competitive · 20–80%','Competitivos · 20–80%'),t('Dominant · ≥95%','Dominantes · ≥95%')]
 app.innerHTML='<select id="metric">'+metrics.map(s=>'<option>'+s+'</option>').join('')+'</select><p>'+[t('Mean of attack and defense win rates.','Média das taxas de vitória no ataque e na defesa.'),t('Mean win rate when attacking.','Média de vitórias ao atacar.'),t('Mean win rate when defending.','Média de vitórias ao defender.'),t('Opponents with a 20–80% attack win rate.','Adversários com chance de vitória no ataque entre 20% e 80%.'),t('Opponents with at least a 95% attack win rate.','Adversários com chance de vitória no ataque de pelo menos 95%.')][metric]+' '+t('Self-duels excluded.','Duelos contra si mesmo excluídos.')+'</p>'+order.slice().sort((i,j)=>stats[j][metric]-stats[i][metric]||byName(i,j)).map((j,k)=>item(j,stats[j][metric],k+1)).join('')
 $('metric').selectedIndex=metric;$('metric').onchange=e=>{metric=e.target.selectedIndex;render()}
}
function rgb(w){
 const colors=[[222,133,78],[68,73,99],[64,215,205]],k=+(w>=1000),f=w/1000-k
 return 'rgb('+colors[k].map((c,i)=>Math.round(c+(colors[k+1][i]-c)*f)).join(',')+')'
}
function heat(){
 app.innerHTML='<div class="flex"><h2>'+t('Win rates','Vitórias')+'</h2><div class="zoom"><button id="labels" onclick="labels=!labels;render()">'+(labels?t('Compact','Compacto'):t('Show names','Mostrar nomes'))+'</button> '+(labels?'':'<button onclick="scaleBy(.5)">−</button> <button onclick="scaleBy(2)">+</button>')+'</div></div><p>'+t('Rows attack columns. Both axes run strongest to weakest overall. Tap a cell to inspect it.','As linhas atacam as colunas. Os dois eixos seguem a classificação geral. Toque em uma célula para ver os detalhes.')+'</p><div class="flex">0%<div class="legend"></div>100%</div><div id="viewport"></div><div id="duel"></div>'
 const view=$('viewport')
 if(labels){
  view.innerHTML='<div class="grid" style="grid-template-columns: max-content repeat('+n+',65px)"><b class="corner">'+t('Attacker ↓','Atacante ↓')+'</b>'+order.map(j=>'<b class="col" id="c'+j+'">'+esc(names[j])+'</b>').join('')+order.map(i=>'<b id="r'+i+'">'+esc(names[i])+'</b>'+order.map(j=>'<button id="p'+i+'_'+j+'" style="background:'+rgb(m[i][j][0])+';color:'+(Math.abs(m[i][j][0]-1000)>580?'#09172a':'white')+'" onclick="inspect('+i+','+j+')">'+pct(m[i][j][0])+'</button>').join('')).join('')+'</div>'
 }else{
  view.innerHTML='<canvas id="map" aria-label="'+t('Arena win rates','Vitórias na arena')+'"></canvas>'
  const el=$('map');el.width=el.height=n*32;el.style.width=zoom*100+'%'
  el.onclick=e=>{let r=el.getBoundingClientRect();inspect(order[Math.min(n-1,Math.floor(n*(e.clientY-r.top)/r.height))],order[Math.min(n-1,Math.floor(n*(e.clientX-r.left)/r.width))])}
  let dist=0
  el.ontouchmove=e=>{if(e.touches.length===2){e.preventDefault();const [a,b]=e.touches,l=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(dist)scaleBy(l/dist);dist=l}}
  el.ontouchend=()=>dist=0
 }
 inspect(x,y)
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
 const a=order.indexOf(j)*32,b=order.indexOf(i)*32
 ctx.lineWidth=10;ctx.strokeStyle='#102033';ctx.strokeRect(a,b,32,32);ctx.lineWidth=5;ctx.strokeStyle='white';ctx.strokeRect(a,b,32,32)
 }
 $('duel').innerHTML=card(i,j)
}
$('clan').onchange=e=>{clan=e.target.value;save('clan',clan);filter=0;zoom=1;load()}
$('player').onchange=e=>choose(+e.target.value)
$('lang').onclick=()=>{pt=!pt;save('language',pt?'pt':'en');render()}
$('theme').onclick=()=>{light=!light;save('theme',light?'light':'dark');render()}
load()
