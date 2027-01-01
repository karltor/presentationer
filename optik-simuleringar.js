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
  const mirror=m.mode==='plan'||m.mode==='samman',media={Luft:1,Vatten:1.333,Glas:1.5};
  const [a,b]=m.pair.split('–'),n=media[a],p=media[b],i=m.angle*rad,s=n*Math.sin(i)/p;
  const fromBelow=!mirror&&(a==='Vatten'||a==='Glas'&&b==='Luft'),sign=fromBelow?-1:1;
  const x=500,y=mirror?339:210,r=mirror?273:160;
  const X=x-r*Math.sin(i),Y=y-sign*r*Math.cos(i),R=2*x-X;
  const step=m.mode==='plan'?m.step:6;
  const bg={Luft:'#f8fbfc',Vatten:'#d6eefc',Glas:'#d9efe8'};
  const top=fromBelow?b:a,bottom=fromBelow?a:b;
  let g=mirror?path('M90 339H910V359H90Z',navy,2,'#b9ccd7')+label(500,397,'Plan spegel'):
   path('M0 210H1000V420H0Z','none',0,bg[bottom])+path('M0 0H1000V210H0Z','none',0,bg[top])+line(0,y,1000,y,teal,3)+label(37,175,top,'start')+label(37,258,bottom,'start');
  const arc=(start,end,r,c)=>path('M'+(x+Math.sin(start)*r)+' '+(y-sign*Math.cos(start)*r)+' A'+r+' '+r+' 0 0 '+(fromBelow?0:1)+' '+(x+Math.sin(end)*r)+' '+(y-sign*Math.cos(end)*r),c,3);
  const deg=fmt(m.angle,Number.isInteger(m.angle)?0:1)+'°';
  if(step>=2)g+=line(x,42,x,mirror?y:384,grey,2.4,'9 7')+label(500,27,'Normal');
  if(step===2)g+=path('M473 339v-27h27',navy,2.5)+label(441,317,'90°');
  if(step>=1)g+=ray(X,Y,x,y)+handle('angle',X,Y,'Infallsvinkel i grader',m.angle,0,89.9);
  if(step>=3)g+=arc(-i,0,80,orange)+label(30,fromBelow?387:55,'Infallsvinkel '+deg,'start');
  if(step>=4)g+=ray(x,y,R,Y,teal,.68,mirror?0:.28);
  if(step>=5)g+=arc(0,i,80,teal)+label(970,fromBelow?387:55,'Reflektionsvinkel '+deg,'end');
  if(!mirror&&s<=1){
   const j=Math.asin(s);
   g+=arc(Math.PI-j,Math.PI,62,red)+ray(x,y,x+314*Math.sin(j),y+sign*314*Math.cos(j),red,.44,.28);
   g+=label(970,fromBelow?55:390,'Brytningsvinkel '+fmt(j/rad,1)+'°','end');
  }
  g+=dot(x,y,5,navy);
  m.status=mirror?(step===6?'Dra ljuskällan och jämför vinklarna.':''):s>1?'Totalreflektion':'Den röda strålen går igenom.';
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
 function spectrum(m){
  let g='',nm=m.wave;
  const color=n=>`hsl(${Math.max(0,275-(n-400)*.99)} 94% 41%)`;
  for(let n=400;n<700;n++)g+=path(`M${50+3*(700-n)} 332v34`,color(n),4);
  const pts=Array.from({length:501},(_,n)=>[2*n,162+94*Math.sin(2*n*2*Math.PI/(nm*.4))]);
  const x=50+(700-nm)*3;
  g+='<g data-drag="wave" data-wave="yes">'+path('M'+pts.join(' L'),color(nm),5)+path('M'+pts.join(' L'),'transparent',35)+'</g>'+label(50,401,'700 nm','start')+label(950,401,'400 nm','end');
  g+=handle('wave',x,349,'Våglängd i nanometer',nm,400,700);
  m.status=`Dra i vågen. Våglängd ${nm} nm`;
  return g
 }
 /*DEMONSTRATIONER*/
 const types={glas:glass,plan:boundary,samman:boundary,bryt:boundary,total:boundary,spegel:focus,lins:focus,sprid:focus,skarm:focus,farg:spectrum};
 return function mount(root,mode){
  const m={mode,positive:mode!=='sprid',step:0,angle:mode==='total'?43:mode==='plan'?45:40,pair:mode==='total'?'Vatten–Luft':'Luft–Glas',f:mode==='skarm'?24:20,d:15,wave:530};
  m.radius=300;m.height=68;
  const media=['Luft–Glas','Glas–Luft','Luft–Vatten','Vatten–Luft','Vatten–Glas','Glas–Vatten'];
  const select=options=>'<select aria-label="Material i ljusets riktning">'+options.map(k=>`<option ${k===m.pair?'selected':''}>${k}</option>`).join('')+'</select>';
  const switchable=['spegel','lins','sprid'].includes(mode);
  root.innerHTML=`<svg viewBox="0 0 1000 420" aria-label="${esc(root.parentElement.parentElement.querySelector('h2').textContent)}"></svg><div class="controls">${['bryt','total'].includes(mode)?select(media):switchable||mode==='plan'?'<button></button>':''}<output></output></div>`;
  const svg=root.querySelector('svg'),btn=root.querySelector('button'),sel=root.querySelector('select');
  root.onclick=e=>e.stopPropagation();
  if(!types[mode])return demonstration(root,mode);
  const getHandle=k=>svg.querySelector('[role=slider][data-drag="'+k+'"]');
  function paint(){
   const key=document.activeElement?.dataset.drag;
   svg.innerHTML=types[mode](m);
   if(key)getHandle(key)?.focus({preventScroll:true});
   root.querySelector('output').textContent=m.status;
   if(mode==='plan')btn.textContent=['Starta genomgång','Visa normalen','Visa infallsvinkeln','Visa reflektionen','Visa reflektionsvinkeln','Jämför vinklarna','Börja om'][m.step]||'Börja om';
   else if(btn)btn.textContent=(mode==='spegel'?(m.positive?'Konkav':'Konvex')+' spegel':(m.positive?'Konvex':'Konkav')+' lins')+' ⇄';
  }
  if(btn)btn.onclick=()=>{
   if(mode==='plan'){if(m.step<6)action?.();else while(undo?.());}
   else{m.positive=!m.positive;paint()}
   btn.blur()
  };
  if(sel)sel.onchange=()=>{m.pair=sel.value;paint();sel.blur()};
  let key=null,anchor;
  function set(k,value){
   const el=getHandle(k),step=['d','angle'].includes(k)?10:1;
   m[k]=clamp(Math.round(value*step)/step,+el.getAttribute('aria-valuemin'),+el.getAttribute('aria-valuemax'));paint()
  }
  svg.onpointerdown=e=>{
   key=e.target.closest('[data-drag]')?.dataset.drag;
   if(!key)return;
   if(e.target.closest('[data-wave]')){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    anchor={x:p.x,y:p.y,wave:m.wave};
   }else anchor=null;
   e.preventDefault();root.classList.add('moving');svg.setPointerCapture(e.pointerId)
  };
  svg.onpointermove=e=>{
   if(!key||!svg.hasPointerCapture(e.pointerId))return;
   const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
   const origin=mode==='spegel'?(m.positive?790:620):500;
   const B=Math.max(150,x-415),s=B+80/3;
   set(key,{height:210-y,radius:(s+Math.sqrt(s*s-4*B*80/6))/2,angle:Math.atan2(Math.max(0,500-x),['plan','samman'].includes(mode)?339-y:(['Vatten–Luft','Glas–Luft','Vatten–Glas'].includes(m.pair)?y-210:210-y))/rad,
    f:Math.abs(x-origin)/10,d:(x-300)/10,wave:anchor?anchor.wave+(x-anchor.x)*.8+(anchor.y-y)*.5:700-(x-50)/3}[key]);
  };
  svg.onlostpointercapture=()=>{key=null};
  // Behåll statiska strålar efter ett drag, även om CSS-klassen tas bort.
  const finish=()=>{for(const r of svg.querySelectorAll('.beam,.direction'))r.style.animation='none';root.classList.remove('moving')};
  svg.addEventListener('lostpointercapture',finish);
  svg.onkeydown=e=>{
   const k=e.target.dataset.drag;if(!k||!e.key.startsWith('Arrow'))return;
   e.preventDefault();e.stopPropagation();
   let dir=['ArrowLeft','ArrowDown'].includes(e.key)?-1:1;
   if(['ArrowLeft','ArrowRight'].includes(e.key)&&(['wave','angle'].includes(k)||(k==='f'&&(mode==='spegel')===m.positive)))dir=-dir;
   root.classList.add('moving');set(k,m[k]+dir*(['d','angle'].includes(k)?(e.shiftKey?1:.1):1));finish()
  };
  paint();
  return {step(n){if(mode==='plan'){m.step=n;paint()}else if(mode==='spegel'&&m.positive!==(n===0)){m.positive=n===0;paint()}}};
 };
})();
