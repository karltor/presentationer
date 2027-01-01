// Delar ritverktygen med de övriga experimenten i optik-simuleringar.js.
function demonstration(root,mode){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const svg=root.querySelector('svg'),controls=root.querySelector('.controls');
 let change=()=>{},step=0,frame=0;
 const draw=g=>svg.innerHTML=g;
 const title=(x,y,t,size=27,c=navy,align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}" style="stroke:none;fill:${c};font-size:${size}px">${t}</text>`;
 const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const circle=(x,y,r,c,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
 const many=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
 const unit=x=>clamp(x,0,1),smooth=x=>unit(x)**2*(3-2*unit(x));
 function animate(seconds,paint,done=()=>{},automatic=false){
  cancelAnimationFrame(frame);
  const start=performance.now();
  function tick(now){
   const t=reduced&&automatic?1:unit((now-start)/(seconds*1000));
   paint(t);if(t<1)frame=requestAnimationFrame(tick);else done()
  }
  tick(start)
 }
 function bar(text,fn){
  controls.innerHTML='<button>'+text+'</button><output></output>';
  const b=controls.firstChild;b.onclick=()=>{fn();b.blur()};return b
 }
 function output(t){controls.querySelector('output').textContent=t}
 function drag(fn){
  let active=null;
  svg.onpointerdown=e=>{
   active=e.target.closest('[data-drag]')?.dataset.drag;if(!active)return;
   e.preventDefault();svg.setPointerCapture(e.pointerId);root.classList.add('moving')
  };
  svg.onpointermove=e=>{
   if(!active||!svg.hasPointerCapture(e.pointerId))return;
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
   fn(active,p.x,p.y)
  };
  svg.onlostpointercapture=()=>{active=null;root.classList.remove('moving')};
  svg.onkeydown=e=>{
   const k=e.target.dataset.drag;if(!k||!e.key.startsWith('Arrow'))return;
   e.preventDefault();e.stopPropagation();
   const c=e.target.querySelector('circle');
   const d=e.shiftKey?10:1;
   fn(k,+c.getAttribute('cx')+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),+c.getAttribute('cy')+d*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
   svg.querySelector('[data-drag="'+k+'"]')?.focus({preventScroll:true})
  }
 }
 function travel(mars){
  const dist=mars?54600000:376292,sec=dist/299792.458,n=mars?'Mars':'Månen',speed=mars?30:1;
  let scale=speed,t=0,last=0,playing=false;
  const btn=bar('Skicka ljuspuls',toggle);
  const speedButton=document.createElement('button');controls.append(speedButton);
  speedButton.onclick=()=>{scale=scale===1?(mars?30:.25):1;speedButton.blur();update()};
  svg.classList.add('space-scene');
  const ball=(id,x,r,c,h,details)=>`<defs><radialGradient id="${id}" cx="30%" cy="28%" r="74%"><stop stop-color="${h}"/><stop offset=".65" stop-color="${c}"/><stop offset="1" stop-color="#081322"/></radialGradient><clipPath id="cut${id}"><circle cx="${x}" cy="197" r="${r}"/></clipPath></defs>`+dot(x,197,r,'url(#'+id+')')+`<g clip-path="url(#cut${id})" opacity=".54">${details}</g>`;
  draw(rect(0,0,1000,420,'#081d30',19)+many(145,j=>dot((j*659)%991,Math.sin(j*304.35)*201+210,j%5===0?1.4:.8,'#c7e9f274'))+
   ball('jord',105,55,'#1c75bb','#99e7ff',path('M68 147L102 142L122 153L103 165L111 179L94 185L108 196L126 202L121 220L105 239L98 225L96 208L77 199L69 174Z M138 166L158 171L160 205L139 213L124 185Z','none',0,'#acd97f')+path('M40 172Q80 193 143 163 M67 212Q132 234 155 206','#fff',4))+
   ball('mal',895,mars?32:17,mars?'#bd5333':'#9bafbf',mars?'#ffc38c':'#f1f3f6',many(8,j=>dot(895+Math.cos(j*2.7)*(mars?19:11),197+Math.sin(j*2.7)*(mars?18:9),j%4+2,'#432f395e')))+
   title(105,293,'Jorden',25,'white')+title(895,293,n,25,'white')+title(500,350,'ca '+(mars?dist:376300).toLocaleString('sv-SE')+' km',25,'#bbd6df')+
   line(160,197,mars?863:878,197,'#6b92a9',1.5,'5 8')+'<g id="pulse"></g>');
  function update(){
   const q=t/sec,p=q<=1?q:2-q,end=mars?863:878,x=160+p*(end-160);
   const desc=t===0?'Redo på jorden':q>=2?'Svaret är framme':q>=1?'Svar på väg till jorden':'På väg till '+n.toLowerCase().replace('mars','Mars');
   svg.querySelector('#pulse').innerHTML=title(500,66,desc,27,'#ebfaff')+title(500,118,fmt(t,2)+' s',39,'#ffd989')+
    line(q>1?end:160,197,x,197,'#ffcb78',3)+dot(x,197,23,'#ffd57422')+dot(x,197,14,'#ffd57455')+dot(x,197,7,'#ffecb6')+dot(x,197,4,'white');
   btn.textContent=playing?'Pausa':t===0?'Skicka ljuspuls':t>=2*sec?'Skicka igen':'Fortsätt';
   speedButton.textContent=scale===1?'Realtid':scale===30?'30× hastighet':'Slow motion';
   output(q>=1?'Enkel väg '+fmt(sec,2)+' s':'')
  }
  function tick(now){
   t=Math.min(2*sec,t+(now-last)*scale/1000);last=now;
   if(t>=2*sec)playing=false;update();if(playing)frame=requestAnimationFrame(tick)
  }
  function toggle(){playing=!playing;if(t>=2*sec)t=0;last=performance.now();cancelAnimationFrame(frame);if(playing)frame=requestAnimationFrame(tick);update()}
  update()
 }
 function race(){
  const rows=[['Vakuum',1,'#f1f3f4'],['Luft',1.0003,'#ecf6fb'],['Vatten',1.333,'#cde9fa'],['Glas',1.5,'#c6e8df']];
  const b=bar('Starta samtidigt',()=>{b.disabled=true;animate(4.5,paint,()=>{b.disabled=false;b.textContent='Kör igen'})});
  function paint(t){
   draw(many(4,j=>{
    const [name,n,bg]=rows[j],y=65+j*93,x=204+735*Math.min(1,t*1.5/n);
    return rect(189,y-36,770,72,bg,9)+title(158,y+8,name,27,navy,'end')+line(204,y,x,y,orange,4)+dot(x,y,13,'#e970292e')+dot(x,y,6,orange)+(t*1.5>=n?title(920,y-7,Math.round(300000/n).toLocaleString('sv-SE')+' km/s',21,navy,'end'):'')
   })+line(939,17,939,395,grey,1.8,'6 6'));output(t===1?'Vakuum och luft är nästan lika snabba.':'Samma sträcka i slow motion')
  }
  paint(0)
 }
 function visibleBand(){
  const stops=['#cd2123','#ff7614','#ffe01a','#43be43','#0eafd4','#2551ec','#7424bb'];
  draw('<defs><linearGradient id="vis">'+stops.map((c,i)=>`<stop offset="${i/6}" stop-color="${c}"/>`).join('')+'</linearGradient></defs>'+
   rect(8,50,984,74,'#e7eef1',6)+rect(477,50,46,74,'url(#vis)')+
   [[97,'Radiovågor'],[272,'Mikrovågor'],[427,'IR'],[572,'UV'],[690,'Röntgen'],[877,'Gammastrålning']].map(([x,t])=>title(x,95,t,23)).join('')+
   line(477,124,170,269,grey)+line(523,124,830,269,grey)+title(500,226,'Synligt ljus',32)+
   rect(12,269,158,78,'#e7eef1')+rect(170,269,660,78,'url(#vis)')+rect(830,269,158,78,'#e7eef1')+
   title(91,316,'Infrarött',23)+title(910,316,'Ultraviolett',23)+title(170,388,'ca 700 nm',23)+title(830,388,'ca 400 nm',23));
  controls.hidden=true
 }
 function receiver(){
  let y=84,shown=false;
  const b=bar('Visa strålgång',()=>{shown=!shown;paint()});
  function paint(){
   const f=155,Y=352-f;
   let g=path('M425 409H575L534 345H466Z',grey,2,'#e0e9ed')+path('M170 176.35Q500 527.65 830 176.35',navy,12);
   for(const h of [-300,-225,-150,-75,75,150,225,300]){
    const x=500+h,H=352-h*h/(4*f);
    g+=ray(x,9,x,H,orange);
    if(shown)g+=ray(x,H,500,Y,teal,.58,.35)
   }
   if(shown)g+=dot(500,Y,7,teal);
   g+=line(500,33,500,329,grey,1,'4 7')+rect(466,y-17,68,34,navy,7)+handle('receiver',500,y,'Mottagarens läge',y,42,317);
   draw(g);b.textContent=shown?'Dölj strålgång':'Visa strålgång';output(shown&&Math.abs(Y-y)<10?'Mottagaren sitter i fokus.':'Dra mottagaren uppåt eller nedåt.')
  }
  drag((_,x,Y)=>{y=clamp(Math.round(Y),42,317);paint()});paint()
 }
 function bench(){
  const choices=['Konvex','Konkav','Plan','Tom'],positions=[260,510,760];
  const options=(name,values,j)=>`<select aria-label="${name}">${values.map((v,k)=>`<option ${k===j?'selected':''}>${v}</option>`).join('')}</select>`;
  controls.innerHTML=options('Inkommande ljus',['Parallellt','Spritt','Samlat'],0)+positions.map((x,j)=>options('Plats '+(j+1),choices,[0,3,3][j])).join('');
  const selects=[...controls.querySelectorAll('select')];
  function paint(){
   const [source,...slots]=selects.map(s=>s.selectedIndex);
   let g=line(14,195,988,195,grey,1.6,'6 7');
   positions.forEach((x,j)=>{
    const k=slots[j];
    g+=k<2?lens(x,195,169,!k,26):k===2?path('M'+(x-10)+' 26h20v338h-20Z',teal,2,'#d7f0f3'):line(x,26,x,364,'#c6d6de',1.5,'5 9');
    g+=title(x,400,(j+1)+'. '+(k===3?'Tom plats':choices[k]),23)
   });
   for(const h of [-2,-1,0,1,2]){
    let x=20,y=195+(source===1?0:42*h),slope=[0,.15,-.075][source]*h;
    for(const [j,X] of [...positions,990].entries()){
     const Y=y+slope*(X-x);
     g+=ray(x,y,X,Y,j?teal:orange,.48,j*.21);
     if(j<3&&Math.abs(Y-195)<169)slope-=(Y-195)*[1/500,-1/250,0,0][slots[j]];
     x=X;y=Y
    }
   }
   draw(g)
  }
  selects.forEach(s=>s.onchange=()=>{paint();s.blur()});paint()
 }

 function fiber(){
  let broken=false,heights=[-52,57];
  const b=bar('Knäck fibern',()=>{broken=!broken;paint()});
  // Reflektera mot de två samplade väggarnas lokala tangenter.
  function paint(){
   const points=[],walls=[],r=16;
   for(let j=0;j<=180;j++){
    const u=j/60,i=Math.min(2,Math.floor(u)),v=u-i,levels=[0,...heights,0];
    points.push([50+5*j,206+levels[i]+(levels[i+1]-levels[i])*(1-Math.cos(v*Math.PI))/2+(broken?98*Math.exp(-((j-90)**2)/9):0)])
   }
   for(let j=1;j<points.length;j++){
    const [x,y]=points[j-1],[X,Y]=points[j];
    for(const side of [-1,1])walls.push([x,y+side*r,X-x,Y-y])
   }
   const spine='M'+points.join(' L');
   let x=50,y=206,dx=1,dy=-.29,route=[[x,y]],escaped=false;
   for(let bounce=0;bounce<55;bounce++){
    let best=Infinity,wall;
    for(const [a,b,u,v] of walls){
     const den=dx*v-dy*u;if(Math.abs(den)<1e-8)continue;
     const t=((a-x)*v-(b-y)*u)/den,q=((a-x)*dy-(b-y)*dx)/den;
     if(t>.001&&t<best&&q>=0&&q<=1){best=t;wall=[u,v]}
    }
    if(!wall){route.push([950,y+(950-x)*dy/dx]);break}
    x+=dx*best;y+=dy*best;route.push([x,y]);
    const [u,v]=wall,angle=Math.atan2(v,u),inc=Math.atan2(dy,dx);
    if(Math.abs(Math.cos(inc-angle))<.752){escaped=true;route.push([x+100*dx,y+100*dy]);break}
    dx=Math.cos(2*angle-inc);dy=Math.sin(2*angle-inc)
   }
   let g=path(spine,'#497b91',48,'none','stroke-linejoin="round"')+path(spine,'#d7f0f7',32,'none','stroke-linejoin="round"');
   g+=path('M'+route.join(' L'),orange,3.8)+rect(18,180,32,52,navy,5)+rect(950,180,32,52,navy,5)+dot(966,206,9,escaped?'#A9B6BE':'#66f3bc');
   g+=title(65,305,'Sändare',22)+title(917,305,'Mottagare',22);
   if(escaped){const [X,Y]=route.at(-1);g+=dot(X,Y,6,orange)+title(500,49,'Ljus läcker ut',25,orange)}
   for(let j=0;j<2;j++)g+=handle('bend'+j,350+300*j,206+heights[j],'Böj kabeln',heights[j],-55,70);
   if(!reduced)g+=`<circle r="6" fill="#ffb237" stroke="#ab3b04"><animateMotion dur="2.7s" repeatCount="indefinite" path="M${route.join(' L')}"/></circle>`;
   draw(g);b.textContent=broken?'Räta ut fibern':'Knäck fibern';output(escaped?'Signalen når inte fram.':'Dra i punkterna för att böja fibern.')
  }
  drag((k,x,y)=>{heights[+k.at(-1)]=clamp(Math.round(y-206),-55,70);paint()});paint()
 }
 function photon(x,y,color=orange,w=105,offset=0){
  const pts=Array.from({length:81},(_,i)=>[x+i*w/80,y+Math.sin(i*Math.PI/10+offset)*Math.sin(i*Math.PI/80)*15]);
  return path('M'+pts.join(' L'),color,3.5)
 }
 function bohr(){
  let state=0,busy=false;
  const b=bar('Skicka in en foton',()=>{
   if(busy)return;
   if(state===2){while(undo?.());return}
   action?.()
  });
  function paint(t){
   const absorption=state===0,d=absorption?smooth((t-.52)/.48):state===1?1-smooth(t/.46):0;
   const a=absorption?Math.PI+1.35*d:Math.PI+1.35*d+2.35*(1-d),r=72+97*d;
   const x=500+r*Math.cos(state===2?Math.PI+2.35:a),y=213+r*Math.sin(state===2?Math.PI+2.35:a);
   let g=circle(500,213,72,'#95b3c0',2.4)+circle(500,213,169,'#95b3c0',2.4);
   g+=dot(500,213,25,'#f3d9bb')+many(7,j=>dot(500+13*Math.cos(j*2.35),213+13*Math.sin(j*2.35),10,j%2?orange:'#456f93'));
   g+=dot(x,y,21,'#079c9e24')+dot(x,y,12,teal)+line(x-6,y,x+6,y,'white',2.6);
   if(absorption&&t<.53)g+=photon(45+275*t/.53,213,orange,106,12*t)+title(139,162,'Foton',25,orange);
   if(state===1&&t>.46||state===2)g+=photon(550+305*(state===2?1:(t-.46)/.54),162,orange,108,14*t)+title(827,116,'Foton',25,orange);
   if(t===0)g+=title(220,317,'Elektron',23)+line(277,310,x-16,y+11,grey,1.8,'4 5');
   if(t>0&&Math.abs(t-.5)<.15)g+=circle(x,y,16+130*Math.abs(t-.5),'#efa64c',3);
   draw(g);b.textContent=['Skicka in en foton','Låt elektronen falla tillbaka','Börja om'][state];
   output(busy?(absorption?'Atomen tar upp energi.':'Atomen avger energi.'):['Fotonen är på väg mot atomen.','Elektronen har mer energi.','Atomen har sänt ut en foton.'][state])
  }
  change=n=>{
   cancelAnimationFrame(frame);busy=false;b.disabled=false;
   if(!n||n<=state){state=n;paint(0);return}
   const goal=Math.min(n,2);state=goal-1;busy=true;b.disabled=true;
   animate(2.6,paint,()=>{state=goal;busy=false;b.disabled=false;paint(0)},true)
  };change(0)
 }
 function laser(){
  const X=[216,302,388,474,560,646];
  function paint(t){
   const q=step===0?0:step-1+t;
   let g=rect(150,149,569,118,'#e5f4f4',12)+rect(112,104,14,207,navy,5)+rect(746,104,13,207,'#9bafb9',5);
   g+=title(120,352,'Spegel',23)+title(750,352,'Halvgenomskinlig spegel',22)+title(440,292,'Kristall',22);
   g+=rect(196,33,473,37,'#d7e6eb',16)+rect(204,41,457,21,q>0?'#ffbf57':'#adc6ce',10)+title(432,23,'Blixtlampa',21);
   for(const [i,x] of X.entries()){
    if(step===1)g+=line(x,73,x,73+105*unit(t*1.6), '#eea122',4);
    const charged=smooth((q-.47)/.41)*(1-smooth((q-1-(x-130)/609+.05)/.12));
    g+=circle(x,206,31,'#8eacbb')+dot(x,206,10,charged>.2?'#ea9626':'#91acb8')+dot(x,206-16-charged*14,6,teal);
   }
   if(step>=2){
    let pos=step===2?t:step===3?1+4*t:5;
    const turn=Math.floor(pos),frac=pos-turn,k=turn%2?1-frac:frac;
    const head=130+k*610,count=step===2?1+X.filter(x=>x<head).length:7;
    const x=clamp(head-61,129,620);
    g+=many(count,j=>photon(x,206+(j-(count-1)/2)*8,'#ce2e44',116,0));
    if(step>=3)g+=line(127,206,744,206,'#e22b4638',13)+line(127,206,744,206,'#cb153b',2.4);
    if(step>=4)g+=line(759,206,759+226*t,206,'#dc244636',18)+line(759,206,759+226*t,206,'#cd1536',5)+dot(759+226*t,206,5,'#ffb0aa');
   }
   draw(g)
  }
  const b=bar('Spela om steget',()=>change(step,true));
  const next=document.createElement('button');controls.prepend(next);
  next.onclick=()=>{action?.();next.blur()};
  change=(n,replay=false)=>{
   step=n;b.hidden=!step;next.hidden=n>=4;
   next.textContent=['Tänd lampan','Följ en foton','Visa speglingarna','Släpp ut ljuset'][n]||'';cancelAnimationFrame(frame);
   if(!step)paint(0);else animate([0,1.6,3.5,4,1.8][n]||1.8,paint,()=>{},!replay)
  };change(0)
 }
 function eyes(){
  const correctable=['narsyn','oversyn'].includes(mode),near=mode==='narsyn',focusMode=mode==='stall';
  let on=false;
  function paint(t){
   const fault=near?226:353,F=285,power=correctable?t*(1/F-1/fault)/(1+120*(1/F-1/fault)):0;
   const object=focusMode?930-710*t:1e6;
   const strength=correctable?1/fault:1/F+1/object;
   const x=350,y=214,retina=x+F;
   let g=path('M304 98C407 -8 635 31 635 214 S407 437 304 330Q240 214 304 98Z',grey,4,'#eff8fb')+
    path('M616 129 Q654 214 616 299',red,8)+lens(x,y,105,true,focusMode?20+24*t:30)+
    title(350,52,'Lins',24)+title(632,382,'Näthinna',24)+line(624,350,622,302,grey);
   if(correctable&&t>0)g+=`<g opacity="${t}">`+lens(230,y,123,!near,25)+title(200,62,near?'−2,00':'+2,00',26,teal)+'</g>';
   for(const h of [-75,-37.5,0,37.5,75]){
    const H=h*(1-120*power),slope=h/object-h*power-H*strength;
    if(focusMode)g+=ray(Math.max(24,x-object),y+h*(1-Math.min(326,object)/object),x,y+h);
    else g+=ray(23,y+h,230,y+h)+line(230,y+h,x,y+H,orange,3);
    const dy=H+F*slope;
    g+=ray(x,y+H,retina,y+dy,teal,.48,.2);
    if(dy*h>0.01)g+=line(retina,y+dy,x-H/slope,y,grey,1.8,'5 5');
    if(h===75)g+=dot(x-H/slope,y,6,red)
   }
   if(correctable){
    g+=path('M628 276C702 324 718 239 781 239','#cedae1',16)+path('M628 276C702 324 718 239 781 239',grey,2.4);
    g+=' <defs><clipPath id="viewPort"><rect x="775" y="115" width="209" height="198" rx="8"/></clipPath><filter id="blurView"><feGaussianBlur stdDeviation="'+(1-t)*5.5+'"/></filter></defs>';
    g+=rect(767,107,225,214,navy,12)+`<g clip-path="url(#viewPort)"><image href="${optikBilder[17]}" x="761" y="100" width="235" height="228" preserveAspectRatio="xMidYMid slice" filter="url(#blurView)"/></g>`+title(878,83,'Så ser det ut',22);
    output(t>=1?'Fokus på näthinnan':near?'Fokus framför näthinnan':'Fokus bakom näthinnan')
   }else if(focusMode){output(t===1?'Nära håll':'Långt håll')}
   draw(g)
  }
  if(correctable||focusMode){
   const b=bar(focusMode?'Titta nära':'Sätt på glasögonen',()=>{
    on=!on;b.disabled=true;root.classList.add('moving');
    animate(.75,t=>paint(on?smooth(t):1-smooth(t)),()=>{b.disabled=false;b.textContent=focusMode?(on?'Titta långt bort':'Titta nära'):(on?'Ta av glasögonen':'Sätt på glasögonen')},true)
   })
  }else{controls.hidden=true;svg.setAttribute('viewBox','-95 0 890 420')}
  paint(0)
 }

 function evidence(){
  function apparatus(x,y,d,name){
   let g=lens(x,y,70,true,19)+line(x+d,y-77,x+d,y+77,navy,6);
   for(const h of [-45,0,45])g+=ray(x-164,y+h,x,y+h)+ray(x,y+h,x+d,y,teal,.5,.2);
   return g+title(x-110,y-66,name,23)+line(x,y+81,x+d,y+81,grey)+line(x,y+75,x,y+88)+line(x+d,y+75,x+d,y+88)
  }
  let g='';
  if(mode==='matserie'){
   [20,22,24,26,28].forEach((d,j)=>{
    const x=120+190*j;g+=rect(x-80,80,160,197,'#e3edf2',7)+dot(x,178,Math.max(5,Math.abs(24-d)*12),orange)+title(x,324,d+' cm',26)
   });g+=title(500,44,'Skärmen sedd framifrån',25)
  }else if(mode==='felkalla'){
   g=apparatus(198,180,648,'')+title(198,64,'Lins')+title(846,64,'Skärm')+rect(118,286,808,82,'#f8eaca',3);
   for(let j=0;j<=28;j++){
    const x=144+27*j;g+=line(x,286,x,j%2?304:316,navy);
    if(!(j%2))g+=title(x,348,j,19)
   }
   g+=title(950,345,'cm',21)+line(198,248,198,312,red,3)+line(846,248,846,312,red,3)
  }else if(['jamforelse','slutsats'].includes(mode)){
   g=apparatus(309,94,270,'Lins A')+apparatus(309,305,450,'Lins B');
   if(mode==='slutsats')g+=title(444,202,'15 cm')+title(534,413,'25 cm')
  }else if(mode==='gransvinkel'){
   g=rect(0,200,1000,220,'#d7f0fb')+line(0,200,1000,200,teal,3)+label(60,162,'Luft')+label(68,254,'Vatten');
   [46,48,50,52].forEach((a,j)=>{
    const x=194+215*j;
    g+=line(x,62,x,365,grey,1.5,'6 7')+ray(x-100,200+100/Math.tan(a*rad),x,200)+title(x,397,a+'°',23);
    if(j<2)g+=ray(x,200,x+136,200-136/Math.tan(Math.asin(1.333*Math.sin(a*rad))),red);
    g+=ray(x,200,x+98,200+98/Math.tan(a*rad),teal)
   })
  }else{
   const a=35*rad,x=500,y=345;
   g=rect(95,345,810,20,grey)+line(x,55,x,y,grey,2,'7 7')+title(x,39,'Normal')+
    ray(x-322*Math.sin(a),y-322*Math.cos(a),x,y)+ray(x,y,x+322*Math.sin(a),y-322*Math.cos(a),teal)+
    path('M430 245 A122 122 0 0 1 500 223',orange,3)+path('M570 245 A122 122 0 0 1 622 345',red,3)+title(445,184,'35°',28,orange)+title(686,278,'55°',28,red)+title(500,400,'Spegel',23)
  }
  draw(g);controls.hidden=true
 }
 const demos={manen:()=>travel(false),mars:()=>travel(true),hastighet:race,spektrum:visibleBand,parabol:receiver,fiber,kombination:bench,atom:bohr,laser,oga:eyes,narsyn:eyes,oversyn:eyes,stall:eyes};
 (demos[mode]||evidence)();
 return {step:n=>change(n),dispose:()=>{cancelAnimationFrame(frame)}}
}
