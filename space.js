'use strict';
const $=id=>document.getElementById(id), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const month=['Jul','Aug','Sep','Oct','Nov','Dec'];
const full=['July','August','September','October','November','December'];
const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const data=[
 {in:5000,out:5600,saved:480,gro:594,shop:[222,250,122],bills:[2400,950,152,168],cut:[70,100,30]},
 {in:5000,out:5900,saved:850,gro:631,shop:[238,257,136],bills:[2400,950,163,188],cut:[90,120,35]},
 {in:5000,out:5520,saved:510,gro:562,shop:[204,232,126],bills:[2400,950,140,170],cut:[80,120,35]},
 {in:5000,out:6100,saved:940,gro:712,shop:[296,275,141],bills:[2400,950,135,186],cut:[85,145,50]},
 {in:5000,out:5800,saved:740,gro:685,shop:[285,248,152],bills:[2400,950,148,196],cut:[90,125,65]},
 {in:5100,out:6230,saved:1050,gro:758,shop:[328,251,179],bills:[2400,950,181,220],cut:[110,125,50]}
];
const areas={
 overview:{name:'Overview',label:'The month at a glance.',icon:'M3 12h7V4H3v8zm11 8h7v-9h-7v9zM14 4h7v3h-7V4zM3 20h7v-4H3v4z'},
 expenses:{name:'Expenses',label:'See what you spent, and where.',icon:'M4 5h16v14H4z M4 9h16 M8 14h4'},
 planning:{name:'Planning',label:'Look ahead and test where to cut.',icon:'M3 18l5-5 4 3 7-10 M15 6h4v4'},
 mine:{name:'My Space',label:'The cards you chose, together in one view.',icon:'M4 4h16v16H4z M8 12h8 M12 8v8'}
};
const defs={
 balance:{area:'overview',title:'Income vs. spending',tag:'Cash flow',type:'bars'},
 savings:{area:'overview',title:'Net from savings',tag:'3-month trend',type:'line'},
 groceries:{area:'expenses',title:'Groceries over time',tag:'3-month trend',type:'line'},
 retailers:{area:'expenses',title:'Groceries by store',tag:'Merchant breakdown',type:'table'},
 plan:{area:'planning',title:'Monthly scenario',tag:'Baseline vs. adjusted',type:'measures'},
 bills:{area:'planning',title:'Household bills',tag:'Monthly breakdown',type:'table'}
};
let area='overview',period=5, queue=[],board=[],inspected=null,trayOpen=false;
const trayGlyph='M4 12v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6l-3-6H7l-3 6Z M4 12h5l1 3h4l1-3h5 M12 3v7 M9.5 7.5 12 10l2.5-2.5';
const check=k=>/^(balance|savings|groceries|retailers|plan|bills):[345]$/.test(k);
const carry=createCarryState({key:'carry-my-space-v2',isValid:check});
function sync(){queue=carry.queue;board=carry.board;}
sync();
const parse=k=>{const [id,p]=k.split(':');return {id,p:Number(p),d:defs[id]};};
function glyph(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';}
function paintNav(){
 $('nav').innerHTML='<p class="mono">Workspace</p>'+Object.entries(areas).map(([id,a])=>(id==='mine'?'<div class="navrule" aria-hidden="true"></div>':'')+'<button class="navlink '+(id==='mine'?'mylink':'')+'" type="button" data-area="'+id+'" '+(area===id?'aria-current="page"':'')+'>'+glyph(a.icon)+a.name+(id==='mine'?'<span class="navcount">'+(board.length||'')+'</span>':'')+'</button>').join('')+'<button type="button" id="trayToggle" class="trayToggle" title="Carry tray" aria-label="Carry tray'+(queue.length?', '+queue.length+' saved':'')+'" aria-expanded="'+trayOpen+'" aria-controls="dock">'+glyph(trayGlyph)+'<span>Carry Tray</span><span class="tray-badge" aria-hidden="true">'+(queue.length||'')+'</span></button>';
}
function monthRange(p){return month[p-2]+'–'+month[p]+' 2026';}
function line(p,field,color){
 const values=data.slice(p-2,p+1).map(d=>d[field]),max=field==='gro'?900:1200;
 const xy=values.map((n,i)=>[45+i*99,110-n/max*77]);
 return '<svg class="chart" viewBox="0 0 290 144" role="img" aria-label="'+values.map((n,i)=>full[p-2+i]+': '+usd(n)).join(', ')+'"><path class="grid" d="M17 31H274M17 71H274M17 111H274"/><polygon fill="'+color+'" opacity=".12" points="45,110 '+xy.map(q=>q.join(',')).join(' ')+' 243,110"/><polyline fill="none" stroke="'+color+'" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" points="'+xy.map(q=>q.join(',')).join(' ')+'"/>'+xy.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4.4" fill="'+color+'"/><text x="'+x+'" y="'+(y-10)+'" class="value" text-anchor="middle">'+usd(values[i])+'</text><text x="'+x+'" y="131" text-anchor="middle">'+month[p-2+i]+'</text>').join('')+'</svg>';
}
function bars(a,b){
 const values=[a,b],labels=['Income','Spending'];
 return '<svg class="chart" viewBox="0 0 290 144" role="img" aria-label="Income '+usd(a)+', spending '+usd(b)+'"><path class="grid" d="M15 44H275M15 77H275M15 111H275"/>'+values.map((n,i)=>{const x=50+i*118,h=n/7200*78;return '<rect x="'+x+'" y="'+(111-h)+'" width="63" height="'+h+'" rx="6" fill="'+(i?'#7962ba':'#6264ae')+'"/><text class="value" x="'+(x+32)+'" y="'+(103-h)+'" text-anchor="middle">'+usd(n)+'</text><text x="'+(x+32)+'" y="132" text-anchor="middle">'+labels[i]+'</text>';}).join('')+'</svg>';
}
function table(rows,head){return '<table class="tabular"><thead><tr><th scope="col">'+head+'</th><th scope="col">Amount</th></tr></thead><tbody>'+rows.map(([a,n])=>'<tr><td>'+a+'</td><td>'+usd(n)+'</td></tr>').join('')+'</tbody></table>';}
function measure(label,n,max,alt){return '<div><div class="measure"><span>'+label+'</span><strong>'+usd(n)+'</strong></div><div class="track '+(alt?'alt':'')+'"><b style="width:'+Math.min(100,n/max*100)+'%"></b></div></div>';}
function renderData(id,p){
 const x=data[p];let n,sub,detail;
 if(id==='balance'){n=x.out-x.in;sub='Spending above income';detail=bars(x.in,x.out);}
 if(id==='savings'){n=x.saved;sub='Withdrawal minus returns';detail=line(p,'saved','#7962ba');}
 if(id==='groceries'){n=x.gro;sub='Groceries in '+full[p];detail=line(p,'gro','#6264ae');}
 if(id==='retailers'){n=x.gro;sub='Total across three stores';detail=table(['Co-op Market','Trader Joe’s','Aldi'].map((a,i)=>[a,x.shop[i]]),'Store');}
 if(id==='bills'){n=x.bills.reduce((a,b)=>a+b,0);sub='Rent, school, utilities and insurance';detail=table(['Rent','School','Utilities','Insurance'].map((a,i)=>[a,x.bills[i]]),'Bill');}
 if(id==='plan'){const baseline=x.out-x.in, cut=x.cut.reduce((a,b)=>a+b,0);n=baseline-cut;sub='Estimated gap after '+usd(cut)+' in cuts';detail='<div class="breakdown">'+measure('Current gap',baseline,baseline,true)+measure('After cuts',n,baseline,false)+'</div>';}
 return '<p class="metric">'+usd(n)+'</p><p class="units">'+sub+'</p>'+detail;
}
function card(k,j){
 const {id,p,d}=parse(k), assembling=area==='mine', packed=queue.includes(k), onBoard=board.includes(k);
 const label=(d.type==='line'?monthRange(p):full[p]+' 2026')+' · '+d.tag;
 return '<article class="card '+(inspected===k?'inspected':'')+'" data-card="'+k+'" data-packed="'+packed+'"><div class="card-top"><div><h2>'+d.title+'</h2><p class="meta">'+label+'</p></div>'+
 (!assembling?'<button type="button" class="inspect" data-inspect="'+k+'" title="Show card actions" aria-label="Actions for '+d.title+'" aria-expanded="'+(inspected===k)+'" aria-controls="actions-'+id+'"></button><div class="card-action" id="actions-'+id+'" '+(inspected!==k?'hidden':'')+'><button type="button" class="pick" data-pick="'+k+'" aria-pressed="'+(packed||onBoard)+'" aria-label="'+(onBoard?'Open in My Space: ':packed?'Remove from tray: ':'Save: ')+d.title+'">'+(onBoard?'In My Space':packed?'✓ Saved':'+ Save to Carry')+'</button></div>':'')+
 '</div>'+renderData(id,p)+(assembling?'<div class="card-foot"><button type="button" class="source" data-source="'+k+'" aria-label="View source: '+d.title+'">View source</button><div class="card-actions"><button type="button" class="small" data-order="-1" data-pos="'+j+'" aria-label="Move '+d.title+' earlier" '+(!j?'disabled':'')+'>↑</button><button type="button" class="small" data-order="1" data-pos="'+j+'" aria-label="Move '+d.title+' later" '+(j===board.length-1?'disabled':'')+'>↓</button><button type="button" class="small" data-remove-card="'+k+'" aria-label="Remove '+d.title+' from My Space">×</button></div></div>':'')+'</article>';
}
function renderCards(animate){
 $('kicker').textContent=area==='mine'?'Your custom dashboard':'Sample finance dashboard';
 $('title').textContent=areas[area].name;$('sub').textContent=areas[area].label;
 $('periodGroup').hidden=area==='mine';$('period').value=period;$('resetDemo').hidden=area!=='mine'||(!board.length&&!queue.length);
 $('guide').textContent=area==='mine'?'Each card keeps the period you picked. Use View source to go back to its original view.':'Click a chart or table to reveal its actions. Save what you need, then open Carry in the sidebar.';
 const html=area==='mine'?(board.map(card).join('')||'<div class="empty"><h2>Make this space yours</h2><p>Save a chart or table from any section, then choose Build My Space.</p></div>'):Object.keys(defs).filter(id=>defs[id].area===area).map((id,j)=>card(id+':'+period,j)).join('');
 $('cards').innerHTML=html;
 if(animate&&!reduced.matches)$('cards').animate([{opacity:.52,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:230,easing:'ease-out'});
}
function renderDock(){
 $('count').textContent=queue.length;const toggle=$('trayToggle');if(toggle){toggle.querySelector('.tray-badge').textContent=queue.length||'';toggle.setAttribute('aria-label','Carry tray'+(queue.length?', '+queue.length+' saved':''));}
 $('queue').innerHTML=queue.map(k=>{const {p,d}=parse(k);return '<div class="dock-item"><span>'+d.title+'<i>'+areas[d.area].name+' · '+full[p]+' 2026</i></span><button type="button" class="remove" data-discard="'+k+'" aria-label="Remove '+d.title+' for '+full[p]+' from tray">×</button></div>';}).join('');
 $('deck').innerHTML=queue.slice(-4).map((k,i,a)=>{const {p,d}=parse(k),rot=i-(a.length-1)/2;return '<div class="tile" data-tile="'+k+'" style="--x:'+rot*25+'px;--r:'+rot*11+'deg">'+d.title+'<i>'+month[p]+' 2026</i></div>';}).join('');
 $('build').disabled=!queue.length;$('build').textContent=board.length?'Add to My Space':'Build My Space';
}
function status(text){$('announce').textContent=text;}
function toggleTray(open,restore){
 trayOpen=open;$('dock').hidden=!open;$('trayToggle').setAttribute('aria-expanded',String(open));
 if(open){$('dock').style.setProperty('--tray-top',Math.round($('trayToggle').getBoundingClientRect().top)+'px');$('dock').style.setProperty('--tray-left',Math.round(Math.min(innerWidth-292,document.querySelector('nav').getBoundingClientRect().right+9))+'px');$('closeTray').focus({preventScroll:true});}else if(restore)$('trayToggle').focus({preventScroll:true});
}
function go(id,focus){inspected=null;area=id;paintNav();renderCards(true);if(focus)$('title').focus({preventScroll:true});}
function flash(k){const el=$('cards').querySelector('[data-card="'+k+'"]');if(!el)return;el.classList.add('highlight');el.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});const focus=el.querySelector('.inspect')||el.querySelector('.source');focus?.focus({preventScroll:true});}
function fly(k,a){
 if(reduced.matches||!a?.width)return;
 const tile=$('deck').querySelector('[data-tile="'+k+'"]');
 const b=(tile?.getClientRects().length?tile:$('trayToggle')).getBoundingClientRect();
 if(!b.width)return;
 const g=document.createElement('div'),w=Math.min(a.width,160),h=53,x=a.left+(a.width-w)/2,y=a.top+10;
 g.className='ghost';g.setAttribute('aria-hidden','true');g.textContent=parse(k).d.title;
 Object.assign(g.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});document.body.append(g);
 const dx=b.left+b.width/2-x-w/2,dy=b.top+b.height/2-y-h/2;
 const anim=g.animate([{transform:'translate(0,0) scale(1)'},{transform:'translate('+dx*.62+'px,'+(dy*.57-20)+'px) rotate(-5deg) scale(.77)',offset:.62},{transform:'translate('+dx+'px,'+dy+'px) scale(.48)',opacity:.1}],{duration:420,easing:'cubic-bezier(.2,.75,.3,1)'});
 anim.finished.catch(()=>{}).then(()=>g.remove());
}
$('nav').addEventListener('click',e=>{if(e.target.closest('#trayToggle')){toggleTray(!trayOpen,true);return;}const b=e.target.closest('[data-area]');if(b){if(trayOpen)toggleTray(false,false);go(b.dataset.area,true);}});
$('period').addEventListener('change',e=>{period=Number(e.target.value);inspected=null;renderCards(true);});
$('cards').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const peek=b.dataset.inspect;
 if(peek){inspected=inspected===peek?null:peek;renderCards(false);$('cards').querySelector('[data-inspect="'+peek+'"]').focus({preventScroll:true});return;}
 const k=b.dataset.pick, src=b.dataset.source, rem=b.dataset.removeCard;
 if(k){
  if(board.includes(k)){go('mine',true);flash(k);return;}
  const select=!queue.includes(k), rect=b.closest('article').getBoundingClientRect();
  carry.toggle(k);
  inspected=null;sync();renderCards(false);renderDock();
  $('cards').querySelector('[data-inspect="'+k+'"]').focus({preventScroll:true});
  if(select){fly(k,rect);const t=$('trayToggle');t.classList.remove('tapped');void t.offsetWidth;t.classList.add('tapped');}
  status(parse(k).d.title+(select?' saved. ':' removed. ')+queue.length+' in your tray.');return;
 }
 if(src){const {p,d}=parse(src);period=p;go(d.area,false);flash(src);return;}
 if(rem){carry.remove(rem);sync();paintNav();renderCards(false);renderDock();$('title').focus({preventScroll:true});status(parse(rem).d.title+' removed from My Space.');return;}
 if(b.dataset.order){const j=Number(b.dataset.pos),j2=j+Number(b.dataset.order);if(j2<0||j2>=board.length)return;carry.move(j,Number(b.dataset.order));sync();renderCards(false);const n=$('cards').querySelector('[data-pos="'+j2+'"][data-order="'+b.dataset.order+'"]');(n&&!n.disabled?n:$('cards').querySelector('[data-pos="'+j2+'"]:not([disabled])'))?.focus({preventScroll:true});status('Card moved to position '+(j2+1)+'.');}
});
$('queue').addEventListener('click',e=>{const b=e.target.closest('[data-discard]');if(!b)return;const k=b.dataset.discard, next=b.parentElement.nextElementSibling?.querySelector('button')?.dataset.discard||b.parentElement.previousElementSibling?.querySelector('button')?.dataset.discard;carry.discard(k);sync();renderCards(false);renderDock();const dest=next&&$('queue').querySelector('[data-discard="'+next+'"]');(dest||$('cards').querySelector('[data-inspect="'+k+'"]')||$('title')).focus({preventScroll:true});status(parse(k).d.title+' removed from tray.');});
$('build').addEventListener('click',()=>{if(!queue.length)return;
 const n=carry.build();sync();toggleTray(false,false);renderDock();go('mine',true);
 window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});status(n+' cards added to My Space.');
});
$('resetDemo').addEventListener('click',()=>{
 carry.reset();sync();period=5;if(trayOpen)toggleTray(false,false);go('mine',true);renderDock();status('Demo reset. My Space and the Carry tray are empty.');
});
$('closeTray').addEventListener('click',()=>toggleTray(false,true));
document.addEventListener('pointerdown',e=>{
 if(trayOpen&&!e.target.closest('#dock,#trayToggle'))toggleTray(false,false);
 if(inspected&&!e.target.closest('#cards')){inspected=null;renderCards(false);}
});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;
 if(trayOpen){toggleTray(false,true);return;}
 if(inspected){const k=inspected;inspected=null;renderCards(false);$('cards').querySelector('[data-inspect="'+k+'"]')?.focus({preventScroll:true});}
});
paintNav();renderCards(false);renderDock();
