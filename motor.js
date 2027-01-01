let current,i=0,cleanup=()=>{},action,undo;
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const key=()=> 'lektion:v2:'+current.id+':'+current.slides[i].id;
const saved=()=>{try{return JSON.parse(localStorage.getItem(key()))||{}}catch{return {}}};
function start(k,n=0,reader=false){current=decks[k];reading=reader;document.body.classList.toggle("reader",reading);if(reading)drawRail();i=n;document.body.classList.add('present');render()}
function render(){
 cleanup();cleanup=()=>{};action=undo=null;
 const slides=current.slides,base=slides[i],s={...base,...saved()};
 $('nav').hidden=false;$('nav').style.display='flex';$('notes').hidden=false;
 $('back').disabled=i===0;$('count').textContent=(i+1)+' / '+slides.length;
 $('next').textContent=i===slides.length-1?'Avsluta':'Nästa →';
 $('screen').innerHTML='<section class="'+(base.kind||'')+'"><h2>'+esc(s.title)+'</h2><div id="body"></div></section>';
 $('help').textContent=s.note||'';
 if(base.mount)cleanup=base.mount(s)||cleanup;
 else if(s.text)$('body').innerHTML='<aside>'+esc(s.text)+'</aside>';
 updateView();hideBars()
}
function forward(){if(!current||action?.())return;if(++i>=current.slides.length)library();else render()}
function previous(){if(current&&!undo?.()&&i>0){i--;render()}}
function edit(){
 const base=current.slides[i],s={...base,...saved()};
 const labels={title:'Rubrik',text:'Text',note:'Lärarstöd',url:'Länk',one:'Första området',two:'Andra området',three:'Tredje området',sub:'Underrubrik',idea:'Första tanken',test:'Andra tanken'};
 if(base.rows)labels.tableText='Tabell (avskilj kolumner med |)';
 if(current.id==='optik')labels.text='Text (ny rad för nästa klick, **fetstil** för anteckningar)';
 $('fields').replaceChildren();
 for(const [k,name] of Object.entries(labels)){
 if(!(k in base))continue;
 const l=document.createElement('label'),el=document.createElement(k==='url'?'input':'textarea');
 l.textContent=name;el.name=k;el.value=s[k];el.rows=k==='note'?4:2;
 if(k==='url'){el.type='url';el.required=true;el.pattern='https://.+'}
 l.append(el);$('fields').append(l)
 }
 $('editor').showModal()
}
$('form').onsubmit=e=>{e.preventDefault();localStorage.setItem(key(),JSON.stringify(Object.fromEntries(new FormData(e.target))));$('editor').close();render()};
$('restore').onclick=()=>{localStorage.removeItem(key());$('editor').close();render()};
$('cancel').onclick=()=>$('editor').close();
$('edit').onclick=edit;
$('home').onclick=library;$('back').onclick=previous;$('next').onclick=forward;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('notes').onclick=()=>$('guide').showModal();
for(const d of document.querySelectorAll('dialog'))d.onclick=e=>{if(e.target!==d)return;const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()};
const topbar=document.querySelector('header');
let timer;
function hideBars(){for(const el of [topbar,$('nav')])el.classList.remove('show')}
document.addEventListener('pointermove',e=>{
 if(!current)return;
 clearTimeout(timer);
 for(const [bar,dist] of [[topbar,e.clientY],[$('nav'),innerHeight-e.clientY]])bar.classList.toggle('show',dist<(bar.classList.contains('show')?84:34));
 timer=setTimeout(hideBars,2700)
});
$('screen').onclick=e=>{if(!current||e.target.closest('button,input,select,a,label,textarea'))return;
 if(e.pointerType==='touch'&&(e.clientY<45||innerHeight-e.clientY<45)){(e.clientY<45?topbar:$('nav')).classList.add('show');return}
 if(!window.getSelection().toString())forward()
};
document.onkeydown=e=>{
 if(!current||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 if(current.id==='optik' && e.target.closest('.experiment, #op-jump') &&
    ([' ','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)))return;
 if(reading&&['e','l'].includes(e.key))return;
 if(e.target.matches('input,select')&&e.key.startsWith('Arrow'))return;
 const fn=({ArrowRight:forward,PageDown:forward,' ':forward,ArrowLeft:previous,PageUp:previous,f:$('full').onclick,e:edit,l:$('notes').onclick})[e.key];
 if(typeof fn==='function'){e.preventDefault();fn()}
};
const previews=/*PREVIEWS*/{};
let reading=false;
const hashFor=n=>'#'+current.id+'/'+current.slides[n].id;
const linkTo=n=>location.href.split('#')[0]+hashFor(n);
const rail=$('slides');
function drawRail(){
 rail.replaceChildren();
 current.slides.forEach((s,n)=>{
  const a=document.createElement('a'),name=s.title||s.label||'Bild '+(n+1);
  a.href=hashFor(n);a.title=name;a.setAttribute('aria-label',(n+1)+'. '+name);
  const img=previews[current.id]?.[s.id];
  a.innerHTML='<span>'+(n+1)+'</span>'+(img?'<img alt="" src="data:image/webp;base64,'+img+'">':'<span>'+esc(name)+'</span>');
  a.onclick=e=>{
   if(e.ctrlKey||e.shiftKey||e.metaKey)return;
   e.preventDefault();i=n;render()
  };
  rail.append(a)
 })
}
function updateView(){
 $('copy').textContent='Kopiera bildlänk';
 if(!reading)return;
 history.replaceState(null,'',hashFor(i));
 for(const a of rail.children)a.removeAttribute('aria-current');
 const active=rail.children[i];active.setAttribute('aria-current','page');
 active.scrollIntoView({block:'nearest'});
 $('progressText').textContent=(i+1)+' / '+current.slides.length;
 fitReader()
}
function fitReader(){
 if(!reading)return;
 const box=$('screen');
 const scale=Math.min(box.clientWidth/innerWidth,box.clientHeight/innerHeight);
 box.style.setProperty('--fit',scale)
}
window.addEventListener('resize',()=>{
 fitReader();
 if(reading)rail.children[i]?.scrollIntoView({block:'nearest',inline:'nearest'})
});
$('copy').onclick=async()=>{
 const url=linkTo(i);
 try{await navigator.clipboard.writeText(url);$('copy').textContent='Länk kopierad'}
 catch{prompt('Kopiera bildlänken',url)}
};
function openLocation(){
 const [id,page]=location.hash.slice(1).split('/');
 const k=decks.findIndex(d=>d.id===id);
 if(k<0)return library();
 const slides=decks[k].slides;
 let n=slides.findIndex(s=>s.id===page);
 if(n<0&&/^\d+$/.test(page)&&+page<=slides.length)n=+page-1;
 start(k,Math.max(0,n),n>=0)
}
window.addEventListener('hashchange',openLocation);
openLocation()
