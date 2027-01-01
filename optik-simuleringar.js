const optikBilder=/*BILDER*/{};
const optikLab=(()=>{
 const orange='#cb490f',teal='#00797c',navy='#123851',grey='#74919f',red='#aa3655';
 const rad=Math.PI/180,clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
 const fmt=(n,d=0)=>n.toFixed(d).replace('.',',');
 const path=(d,c=navy,w=2,fill='none',attr='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" ${attr}/>`;
 const line=(x,y,X,Y,c=grey,w=2,dash='')=>path(`M${x} ${y}L${X} ${Y}`,c,w,'none',dash?'stroke-dasharray="'+dash+'"':'');
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const label=(x,y,t,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
 const handle=(k,x,y,t,n,min,max)=>`<g data-drag="${k}" tabindex="0" role="slider" aria-label="${t}" aria-valuenow="${n}" aria-valuemin="${min}" aria-valuemax="${max}">${dot(x,y,27,'transparent')}${dot(x,y,17,'#04868b29')}${dot(x,y,10,'white')}${dot(x,y,7,teal)}</g>`;
 function ray(x,y,X,Y,c=orange,t=.5,delay=0){
  const u=x+t*(X-x),v=y+t*(Y-y),a=Math.atan2(Y-y,X-x)/rad;
  return path(`M${x} ${y}L${X} ${Y}`,c,3,'none',`class="beam" pathLength="1" style="animation-delay:${delay}s"`)+
    path('M-8 -5L6 0L-8 5Z',c,1,c,`class="direction" style="animation-delay:${delay+.40*t}s" transform="translate(${u} ${v}) rotate(${a})"`);
 }
 function lens(x,y,height,plus,w=30){
  const edge=plus?4:w,mid=plus?w*2:6-w;
  return path(`M${x-edge} ${y-height} Q${x-mid} ${y} ${x-edge} ${y+height} H${x+edge} Q${x+mid} ${y} ${x+edge} ${y-height}Z`,teal,2.4,'#c9efefaa')
 }
 function boundary(m){
  const mirror=m.mode==='plan',media={Luft:1,Vatten:1.333,Glas:1.5};
  const [a,b]=m.pair.split('–'),n=media[a],p=media[b],i=m.angle*rad,s=n*Math.sin(i)/p;
  const x=500,y=mirror?329:210,r=mirror?270:173;
  const X=x-r*Math.sin(i),Y=y-r*Math.cos(i),R=2*x-X;
  let g=mirror?path('M68 329H932',navy,7)+path('M68 339H932',grey,5)+label(500,382,'Plan spegel'):
   path('M0 210H1000V420H0Z','none',0,b==='Luft'?'#f7fafb':'#d9f0f9')+path('M0 0H1000V210H0Z','none',0,a==='Luft'?'#f7fafb':'#d9f0f9')+line(0,y,1000,y,teal,3)+label(30,174,a,'start')+label(30,256,b,'start');
  g+=line(x,40,x,mirror?y:410,grey,2,'8 7')+label(500,24,'Normal');
  const arc=(start,end,r,c)=>path(`M${x+Math.sin(start)*r} ${y-Math.cos(start)*r} A${r} ${r} 0 0 1 ${x+Math.sin(end)*r} ${y-Math.cos(end)*r}`,c,2.5);
  g+=arc(-i,0,66,orange)+arc(0,i,76,teal)+ray(X,Y,x,y)+ray(x,y,R,Y,teal,.68,.28);
  if(!mirror&&s<=1){
   const j=Math.asin(s);
   g+=arc(Math.PI-j,Math.PI,60,red)+ray(x,y,x+350*Math.sin(j),y+350*Math.cos(j),red,.42,.28);
   g+=label(960,382,'Brytningsvinkel '+fmt(j/rad,1)+'°','end');
  }
  g+=label(37,65,'Infallsvinkel '+m.angle+'°','start')+label(963,65,'Reflektionsvinkel '+m.angle+'°','end');
  g+=handle('angle',X,Y,'Infallsvinkel i grader',m.angle,0,85);
  m.status=mirror?'Dra i ljuskällan':s>1?'Totalreflektion': 'Röd stråle passerar gränsytan';
  return g
 }
 function focus(m){
  const mirror=m.mode==='spegel',screen=m.mode==='skarm',plus=m.positive;
  const x=mirror?(plus?790:620):screen?300:500,y=204;
  const f=m.f*10,dir=(mirror?-1:1)*(plus?1:-1),F=x+dir*f;
  let g=line(24,y,976,y,grey,1.6,'9 8');
  if(mirror){
   // Parabeln har fokus i F. Spegelytan och strålträffarna använder samma ekvation.
   const end=x+dir*150**2/(4*f);
   g+=path(`M${end} 54 Q${2*x-end} 204 ${end} 354`,grey,13)+path(`M${end-5} 54 Q${2*x-end-5} 204 ${end-5} 354`,navy,3);
  }else g+=lens(x,y,148,plus,10+3200/f);
  for(const h of [-110,-55,0,55,110]){
   const u=mirror?x+dir*h*h/(4*f):x;
   g+=ray(35,y+h,u,y+h,orange,.35);
   const v=screen?x+m.d*10:mirror?25:975;
   const Y=y+h*(1-(v-u)/(F-u));
   g+=ray(u,y+h,v,Y,teal,mirror?.18:.16,.28);
   if(!plus)g+=line(u,y+h,F,y,grey,2,'7 7');
  }
  if(screen){
   const X=x+10*m.d,r=Math.abs(110*(1-m.d/m.f));
   g+=line(x,365,820,365,navy);
   for(let j=0;j<=50;j+=2)g+=line(x+j*10,365,x+j*10,j%10?372:380,navy)+(j%10?'':label(x+j*10,406,j));
   g+=label(850,396,'cm')+line(X,45,X,352,navy,6)+line(X,y-r,X,y+r,orange,8);
   g+=handle('d',X,47,'Avstånd till skärmen i centimeter',m.d,6,48);
   g+=label(905,66,'Ljusfläck')+dot(905,204,82,'#e1ebee')+dot(905,204,Math.max(4,Math.min(79,r*.55)),orange);
   m.status=`Skärmavstånd ${fmt(m.d,1)} cm`;
  }else{
   g+=line(x,376,F,376,navy)+line(x,367,x,385,navy)+line(F,367,F,385,navy);
   g+=label((x+F)/2,408,`${m.f} cm`)+label(F,174,'F')+handle('f',F,y,'Brännviddens belopp i centimeter',m.f,10,32);
   m.status=plus?'Dra i F för att flytta brännpunkten':'Streckade linjer visar förlängningar';
  }
  return g
 }
 function imageAt(m){
  const x=500,y=205,h=54,u=m.u*10,f=m.f*10*(m.positive?1:-1),v=u===f?Infinity:f*u/(u-f);
  const arrow=(x,h,c)=>line(x,y,x,y-h,c,6)+path(`M${x-10} ${y-h+Math.sign(h)*15}l10 ${-Math.sign(h)*18}l10 ${Math.sign(h)*18}Z`,c,1,c);
  let g=line(15,y,985,y,grey,2,'9 6')+lens(x,y,165,m.positive,25);
  for(const b of [0,h]){
   const slope=(h-b)/u+b/f;
   g+=ray(x-u,y-h,x,y-b)+ray(x,y-b,982,y-b+482*slope,teal,.3,.2);
   if(v<0)g+=line(x,y-b,x+v,y-b+v*slope,grey,2,'7 6')
  }
  g+=arrow(x-u,h,orange)+label(x-u,82,'Föremål')+line(x-u,y+7,x-u,300,orange,1.5,'5 5')+handle('u',x-u,300,'Föremålsavstånd i centimeter',m.u,5,43);
  const visible=Math.abs(v)<465&&Math.abs(v*h/u)<163;
  if(visible)g+=arrow(x+v,-h*v/u,red)+label(clamp(x+v,30,970),v>0?133:255,'Bild');
  const fx=x+f;
  if(f>0)g+=dot(x-f,y,5,grey)+label(x-f,233,'F');
  g+=label(250,401,'Föremålsavstånd '+m.u+' cm')+label(750,401,'Brännvidd '+(m.positive?'+':'−')+m.f+' cm');
  g+=handle('f',fx,y,'Brännviddens belopp i centimeter',m.f,8,24)+label(fx,y+32,'F');
  m.status=!Number.isFinite(v)?'Parallella strålar. Ingen bild på en skärm.':
   `${v<0?'Virtuell, rättvänd':'Verklig, uppochnedvänd'} bild${visible?'':' utanför bildfältet'} · ${fmt(Math.abs(v/u),2)}×`;
  return g
 }

 // Sfäriska ytor. Vinklarna mäts från x-axeln med positiv riktning nedåt.
 function glass(m){
  const R=m.radius,h=m.height,y=210,a=335,b=415;
  const H=Math.sqrt(80*R-1600),x1=a+R-Math.sqrt(R*R-h*h),y1=y-h;
  const normal1=Math.asin(h/R),inside=normal1-Math.asin(Math.sin(normal1)/1.5);
  const dx=Math.cos(inside),dy=Math.sin(inside);
  // Skärning med andra ytan. Välj skärningspunkten längs ljusets väg.
  const u=x1-(b-R),v=y1-y,t=u*dx+v*dy;
  const distance=Math.sqrt(t*t+R*R-u*u-v*v)-t;
  const x2=x1+dx*distance,y2=y1+dy*distance;
  const normal2=Math.asin((y2-y)/R),exit=normal2+Math.asin(1.5*Math.sin(inside-normal2));
  const F=b+R*(1-80/(3*R))/(1-80/(6*R));
  let g=line(30,y,975,y,grey,1.7,'8 7');
  g+=path('M375 '+(y-H)+'a'+R+' '+R+' 0 0 0 0 '+2*H+'a'+R+' '+R+' 0 0 0 0 '+(-2*H)+'Z',teal,2.4,'#deeff4');
  for(const [x,Y,n] of [[x1,y1,normal1],[x2,y2,normal2]]){
   const X=64*Math.cos(n),Z=64*Math.sin(n);
   g+=line(x-X,Y-Z,x+X,Y+Z,grey,1.5,'5 5')
  }
  const reflected=Math.PI+2*normal1;
  g+=ray(70,y1,x1,y1,orange)+ray(x1,y1,x1+330*Math.cos(reflected),y1+330*Math.sin(reflected),red,.25,.3);
  g+=ray(x1,y1,x2,y2,teal,.5,.3)+ray(x2,y2,970,y2+(970-x2)*Math.tan(exit),teal,.47,.6);
  g+=handle('height',70,y1,'Strålens höjd över axeln',h,0,88)+label(F,y+37,'F')+handle('radius',F,y,'Linsytornas krökningsradie',R,195,420);
  for(const [x,c,text] of [[25,orange,'Infallande ljus'],[326,red,'Reflekterat ljus'],[660,teal,'Transmitterat ljus']]){
   g+=line(x,401,x+46,401,c,4)+label(x+59,408,text,'start')
  }
  m.status='Dra ljuskällan uppåt eller nedåt. Flytta F i sidled.';
  return g
 }
 function eye(m){
  const fault=m.mode==='narsyn'?326:500,retina=840,x=440,y=207,q=250;
  // Tunn korrektionslins framför ett reducerat öga. Välj styrkan så att strålarna möts på näthinnan.
  const power=m.glasses?(1/400-1/fault)/(1+(x-q)*(1/400-1/fault)):0;
  let g=path('M398 67 C520 -43 840 12 840 207 S530 461 398 347 Q307 207 398 67Z',grey,4,'#f1faf9')+path('M816 115 Q862 207 816 299',red,9)+lens(x,y,122,true,41)+label(831,373,'Näthinna')+label(438,47,'Ögats lins');
  if(m.glasses)g+=lens(q,y,132,power>0,20);
  for(const h of [-85,-43,0,43,85]){
   const H=h*(1-(x-q)*power),slope=-h*power-H/fault;
   g+=ray(25,y+h,q,y+h)+line(q,y+h,x,y+H,orange,3)+ray(x,y+H,retina,y+H+400*slope,teal,.48,.28);
   if(!m.glasses&&fault>400)g+=line(retina,y+H+400*slope,x+fault,y,grey,2,'6 5');
  }
  g+=dot(m.glasses?840:x+fault,y,6,red);
  m.status=m.glasses?'Fokus på näthinnan':fault>400?'Fokus bakom näthinnan':'Fokus framför näthinnan';
  return g
 }
 function spectrum(m){
  let g='',nm=m.wave;
  const color=n=>`hsl(${Math.max(0,275-(n-400)*.99)} 94% 41%)`;
  for(let n=400;n<700;n++)g+=path(`M${50+3*(700-n)} 332v34`,color(n),4);
  const pts=Array.from({length:501},(_,n)=>[2*n,162+94*Math.sin(2*n*2*Math.PI/(nm*.4))]);
  const x=50+(700-nm)*3;
  g+=path('M'+pts.join(' L'),color(nm),5)+label(50,401,'700 nm','start')+label(950,401,'400 nm','end');
  g+=handle('wave',x,349,'Våglängd i nanometer',nm,400,700);
  m.status=`Våglängd ${nm} nm`;
  return g
 }
 function atom(m){
  const n=m.level;
  let g=line(130,318,830,318,grey,4)+line(130,89,830,89,grey,4)+label(130,57,'Högre energinivå','start')+label(130,362,'Lägre energinivå','start');
  g+=dot(452,n===1?89:318,19,teal)+label(490,n===1?71:300,'Elektron','start');
  if(n)g+=ray(452,n===1?285:122,452,n===1?122:285,orange);
  if(n===2){
   const pts=Array.from({length:321},(_,i)=>[510+i,210+Math.sin(i/9)*22]);
   g+=path('M'+pts.join(' L'),red,4,'none','class="beam" pathLength="1"')+label(693,170,'En foton');
  }
  m.status=['Grundtillstånd','Exciterat tillstånd','Atomen sänder ut ljus'][n];
  return g
 }
 const types={glas:glass,plan:boundary,bryt:boundary,total:boundary,spegel:focus,lins:focus,sprid:focus,skarm:focus,bild:imageAt,narsyn:eye,oversyn:eye,farg:spectrum,atom};
 return function mount(root,mode){
  const m={mode,positive:mode!=='sprid',angle:mode==='total'?43:40,pair:mode==='total'?'Vatten–Luft':'Luft–Glas',f:mode==='skarm'?24:mode==='bild'?14:20,u:36,d:15,level:0,wave:530,glasses:false};
  m.radius=300;m.height=68;
  const media=['Luft–Glas','Glas–Luft','Luft–Vatten','Vatten–Luft','Vatten–Glas','Glas–Vatten'];
  const select=options=>'<select aria-label="Material i ljusets riktning">'+options.map(k=>`<option ${k===m.pair?'selected':''}>${k}</option>`).join('')+'</select>';
  const switchable=['spegel','lins','sprid','bild'].includes(mode);
  root.innerHTML=`<svg viewBox="0 0 1000 420" aria-label="${esc(root.parentElement.parentElement.querySelector('h2').textContent)}"></svg><div class="controls">${['bryt','total'].includes(mode)?select(media):switchable||types[mode]===eye||mode==='atom'?'<button></button>':''}<output></output></div>`;
  const svg=root.querySelector('svg'),btn=root.querySelector('button'),sel=root.querySelector('select');
  const getHandle=k=>svg.querySelector('[data-drag="'+k+'"]');
  function paint(){
   const key=document.activeElement?.dataset.drag;
   svg.innerHTML=types[mode](m);
   if(key)getHandle(key)?.focus({preventScroll:true});
   root.querySelector('output').textContent=m.status;
   if(btn)btn.textContent=mode==='atom'?['Tillför energi','Släpp ut en foton','Börja om'][m.level]:types[mode]===eye?(m.glasses?'Ta av glasögonen':'Sätt på glasögonen'):
    (mode==='spegel'?(m.positive?'Konkav':'Konvex')+' spegel':(m.positive?'Konvex':'Konkav')+' lins')+' ⇄';
  }
  if(btn)btn.onclick=()=>{if(mode==='atom')m.level=(m.level+1)%3;else if(types[mode]===eye)m.glasses=!m.glasses;else m.positive=!m.positive;paint();btn.blur()};
  if(sel)sel.onchange=()=>{m.pair=sel.value;paint();sel.blur()};
  let key=null;
  function set(k,value){
   const el=getHandle(k),step=k==='d'?10:1;
   m[k]=clamp(Math.round(value*step)/step,+el.getAttribute('aria-valuemin'),+el.getAttribute('aria-valuemax'));paint()
  }
  svg.onpointerdown=e=>{
   key=e.target.closest('[data-drag]')?.dataset.drag;
   if(!key)return;
   e.preventDefault();root.classList.add('moving');svg.setPointerCapture(e.pointerId)
  };
  svg.onpointermove=e=>{
   if(!key||!svg.hasPointerCapture(e.pointerId))return;
   const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
   const origin=mode==='spegel'?(m.positive?790:620):500;
   const B=Math.max(150,x-415),s=B+80/3;
   set(key,{height:210-y,radius:(s+Math.sqrt(s*s-4*B*80/6))/2,angle:Math.atan2(500-x,(mode==='plan'?329:210)-y)/rad,
    f:Math.abs(x-origin)/10,u:(500-x)/10,d:(x-300)/10,wave:700-(x-50)/3}[key]);
  };
  svg.onlostpointercapture=()=>{key=null};
  // Behåll statiska strålar efter ett drag, även om CSS-klassen tas bort.
  const finish=()=>{for(const r of svg.querySelectorAll('.beam,.direction'))r.style.animation='none';root.classList.remove('moving')};
  svg.addEventListener('lostpointercapture',finish);
  svg.onkeydown=e=>{
   const k=e.target.dataset.drag;if(!k||!e.key.startsWith('Arrow'))return;
   e.preventDefault();e.stopPropagation();
   let dir=['ArrowLeft','ArrowDown'].includes(e.key)?-1:1;
   if(['ArrowLeft','ArrowRight'].includes(e.key)&&(['wave','u','angle'].includes(k)||(k==='f'&&(mode==='spegel')===m.positive)))dir=-dir;
   root.classList.add('moving');set(k,m[k]+dir*(k==='d'?.1:1));finish()
  };
  root.onclick=e=>e.stopPropagation();paint();
 };
})();
