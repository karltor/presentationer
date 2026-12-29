function ramp(a,b,t){let r=Math.min(1,Math.max(0,(t-a)/(b-a)));return r*r*(3-2*r)}
function charge(){
 const data=[['Gem','1 g','7 × 10²⁰ J','0,007',.048],['Tennisboll','57 g','1,4 × 10²⁴ J','14',.164],['Elsparkcykel','15 kg','5,6 × 10²⁷ J','56 000',.464]];
 stage('<select aria-label="Föremål" id="object">'+data.map((a,i)=>'<option value="'+i+'">'+a[0]+' · '+a[1]+'</option>').join('')+'</select><button class="primary" id="strip">Ta bort elektronerna</button><button id="pause" disabled>Pausa</button><button id="detail" disabled>Närbild</button><button id="paths" disabled>Visa banor</button><button id="compare">Jämför</button><button id="restart">Återställ</button>');
 const root=$('stage'),txt=$('caption'),seek=document.createElement('div');
 root.classList.add('impact');
 seek.innerHTML='<div id="phase"></div><input id="seek" aria-label="Tid i tankeexperimentet" type="range" min="0" max="40" step=".01" value="0">';
 seek.id='scrub';root.after(seek);
 let kit;
 try{kit=studio(0xe4f0f3)}catch{
   txt.textContent='3D kräver WebGL. Välj föremål för att visa energin.';
   $('strip').onclick=()=>{txt.textContent=data[+$('object').value][2]};
   $('restart').onclick=()=>render();return
 }
 let seed=460533;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const {scene,camera,renderer,T,run}=kit;
 renderer.setPixelRatio(Math.min(1.35,devicePixelRatio));
 const clock={magma:{value:0},t:{value:0},radius:{value:0},excavate:{value:0},blast:{value:0}};
 const objects=models(kit),atoms=atomicInterior(kit,objects,rand);
 const noise=plasmaNoise(T,rand),earth=earthScene(kit,noise,clock),fire=eruption(kit,earth.surface,noise,clock,rand);
 const fly=ejecta(kit,earth.surface,rand);
 const starPos=[],starColors=[];
 for(let i=0;i<1760;i++){
   let x=rand(),s=.16+.72*x**6;
   starPos.push((rand()-.5)*122,(rand()-.5)*53,-46-rand()*12);starColors.push(s*.86,s*.92,s)
 }
 const sg=new T.BufferGeometry();
 sg.setAttribute('position',new T.Float32BufferAttribute(starPos,3));sg.setAttribute('color',new T.Float32BufferAttribute(starColors,3));
 const stars=new T.Points(sg,new T.PointsMaterial({vertexColors:true,transparent:true,size:.068,depthWrite:false}));
 scene.add(stars);
 const atlas=swedishMap(kit,noise,root);
 const foot=document.createElement('div');foot.id='warning';root.append(foot);
 let beforeCompare;
 let highlight=false,demo=0,compare=false,elapsed=0,wheel=0,target=0;
 function zoomReset(){wheel=target=0}
 function compareMode(on){
   compare=on;root.classList.toggle('compare',on);
   $('seek').min=on?7.4:0;$('seek').max=on?24:40;
   $('object').disabled=on;$('compare').textContent=on?'Tillbaka':'Jämför';
 }
 let t=0,playing=false,selected=1,now=0,near=false,zoom=0,pan=0,tilt=0,drag=null;
 function control(){
   $('pause').disabled=elapsed===0&&!playing||compare&&elapsed>=24;
   $('pause').textContent=playing||elapsed===0?'Pausa':'Fortsätt';
   $('strip').textContent=playing||elapsed>0?'Spela igen':'Ta bort elektronerna';
   $('paths').textContent=highlight?'Till utbrottet':'Visa banor';
   $('detail').textContent=near?'Hela jorden':'Närbild';
 }
 function reset(){
   selected=+$('object').value;zoomReset();compareMode(false);elapsed=t=0;playing=false;highlight=false;pan=tilt=zoom=0;near=false;
   $('seek').value=0;control()
 }
 $('object').value=1;$('object').onchange=reset;$('restart').onclick=reset;
 $('strip').onclick=()=>{if(compare){elapsed=7.4}else reset();playing=true;control()};
 $('compare').onclick=()=>{
   if(compare){
     compareMode(false);
     ({elapsed,pan,tilt,near,zoom,highlight,demo,wheel,target,playing}=beforeCompare);
     $('seek').value=Math.min(40,elapsed);
   }else{
     beforeCompare={elapsed,pan,tilt,near,zoom,highlight,demo,wheel,target,playing};
     reset();compareMode(true);elapsed=7.4;playing=true;
   }
   control()
 };
 $('pause').onclick=()=>{playing=!playing;control()};
 $('seek').oninput=e=>{elapsed=+e.target.value;playing=false;highlight=false;if(elapsed<28.42){near=false;pan=tilt=zoom=0;zoomReset()}control()};
 $('paths').onclick=()=>{zoomReset();highlight=!highlight;near=false;pan=tilt=zoom=0;demo=0;playing=true;control()};
 $('detail').onclick=()=>{zoomReset();near=!near;pan=tilt=0;control()};
 root.addEventListener('wheel',e=>{
   if(elapsed<28.42||compare||e.ctrlKey)return;
   e.preventDefault();
   const amount=e.deltaY*(e.deltaMode===1?22:e.deltaMode===2?400:1);
   const h=highlight?3.94:near?data[selected][4]*4.7:2.96+selected*.14;
   target=Math.max(Math.log(.105/h),Math.min(Math.log(7/h),target+Math.max(-.34,Math.min(.34,amount*.00165))));
 },{passive:false});
 root.onpointerdown=e=>{if(elapsed<28.42)return;drag=[e.clientX,e.clientY,pan,tilt];root.setPointerCapture(e.pointerId)};
 root.onpointermove=e=>{if(drag){pan=drag[2]+(e.clientX-drag[0])*.005;tilt=drag[3]+(e.clientY-drag[1])*.005}};
 root.onpointerup=root.onpointercancel=()=>{drag=null};
 reset();
 const light=new T.Color(0xe1eff3),dark=new T.Color(0x040d20);
 const stop=run(dt=>{
   if(playing||t===0||elapsed>=39)now+=dt;
   if(playing){
     if(highlight)demo=(demo+dt*.43)%6.8;
     else elapsed+=dt;
     if(compare&&elapsed>=24){elapsed=24;playing=false;control()}
   }
   t=elapsed<5.3?elapsed:elapsed<24.5?5.3:elapsed<40?5.3+(elapsed-24.5)*10.7/15.5:16+elapsed-40;
   clock.magma.value=now;
   wheel+=(target-wheel)*(1-Math.exp(-dt*11));
   const [name,mass,energy,ratio,r]=data[selected];
   const galaxy=elapsed>=24.5,unfold=ramp(5.5,10.65,t),impact=t-5.3;
   clock.t.value=t;clock.radius.value=r;
   clock.excavate.value=ramp(5.3,6.65,t);
   clock.blast.value=.24*ramp(0,.35,impact)*(1-ramp(.55,3.8,impact));
   scene.background.copy(light).lerp(dark,ramp(3.96,5.25,t));
   $('seek').value=compare?elapsed:Math.min(elapsed,40);
   $('detail').disabled=t<8||highlight;$('paths').disabled=t<8;
   root.classList.toggle('draggable',t>=8);
   stars.visible=earth.system.visible=galaxy;
   stars.material.opacity=.46*unfold;
   const phase=compare?'Samma skala':elapsed>=4.96&&elapsed<25.5?(elapsed<8.8?'Linköping':name+' · slowmotion'):highlight?'Tre exempel på banor':t===0?'':t<1.46?'Inuti materialet':t<3.96?'Elektronerna lämnar föremålet':t<4.64?'Bara positiva laddningar kvar':t<5.3?'Kärnorna stöter bort varandra':t<7.7?'Material kastas ut':t<10.7?'Flykthastighet vid jordytan ≈ 11,2 km/s':t<13?'En del faller tillbaka':'Efteråt';
   if($('phase').textContent!==phase)$('phase').textContent=phase;
   let cap=highlight?'<div class="key"><div>Faller tillbaka</div><div>Flyr · 13,1 km/s vid start</div><div>Omlopp efter extra knuff</div></div>':t>=10.7?name+' · '+energy+'<br><b>≈ '+ratio+' × Chicxulub</b>':'';
   if(txt.dataset.html!==cap){txt.innerHTML=cap;txt.dataset.html=cap}
   let note=elapsed>5.1&&elapsed<26.5?'Illustration · inte realtid':galaxy?'Illustration · överdrivna storlekar':t>0?'Förstorade laddningar':'';
   if(foot.textContent!==note)foot.textContent=note;
   atlas.draw(elapsed,selected,compare);
   let turn=.32*Math.sin((now-t)*.63+t*.67);
   atoms(elapsed,selected,turn);
   if(!galaxy){
     camera.position.set(0,.12,4.52-.41*ramp(0,1.3,t)+.53*ramp(4.4,5.2,t));
     camera.lookAt(0,0,0);return
   }
   zoom+=((near?1:0)-zoom)*(1-Math.exp(-dt*5.2));
   let retreat=ramp(5.31,7.36,t),pull=ramp(6.18,10.7,t);
   let dist=1.27+(r*4.2+.22)*retreat;
   let wide=3.96+selected*.14;
   let distance=dist*(1-pull)+wide*pull;
   let close=1+r*4.7;
   distance+=(close-distance)*zoom;
   camera.position.set(0,0,distance);
   camera.lookAt(0,0,0);
   let drift=.09*Math.sin(Math.max(t-12,0)*.24);
   // As the camera closes in, keep the crater in view. User rotation stays additive.
   const focus=Math.max(zoom,ramp(.06,1.56,-wheel));
   earth.system.rotation.set((.31+drift)*pull*(1-focus)+.13*r*zoom*(1-focus*.65)+tilt,
      (-1.33+.68*ramp(10.65,15.6,t)+drift)*pull*(1-focus)-.32*r*zoom+pan,-.18*unfold);
   if(highlight){
      camera.position.z=4.94;earth.system.rotation.set(.16+tilt,-.49+pan,-.18);
      clock.excavate.value=1;clock.blast.value=0;clock.t.value=16
   }
   camera.position.z=1+Math.max(.105,Math.min(7,(camera.position.z-1)*Math.exp(wheel)));
   fire(highlight?16:t,r);fly(t,r,highlight,demo)
 });
 return ()=>{stop();atlas.dispose();earth.dispose();noise.dispose()}
}
