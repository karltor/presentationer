function charge(){
 const data=[['Gem','1 g','7 × 10²⁰ J','0,007',.062,1.4],['Tennisboll','57 g','1,4 × 10²⁴ J','14',.31,2.38],['Elsparkcykel','15 kg','5,6 × 10²⁷ J','56 000',.96,4.35]];
 stage('<select aria-label="Föremål" id="object">'+data.map((a,i)=>'<option value="'+i+'">'+a[0]+' · '+a[1]+'</option>').join('')+'</select><button class="primary" id="strip">Ta bort elektronerna</button><button id="pause" disabled>Pausa</button><button id="restart">Återställ</button>');
 let k;try{k=studio(0xe5f2f6)}catch{
 $('caption').textContent='3D kräver WebGL. Välj föremål och visa energin.';
 $('strip').onclick=()=>{$('caption').textContent=data[+$('object').value][2]};$('restart').onclick=()=>charge();return
 }
 const {T,scene,camera,mesh,group,ball,run,v}=k;
 const items=models(k),world=planet(k),boom=group(world,0,0,1.003);
 const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
 const heat=document.createElement('canvas');heat.width=heat.height=256;
 const cx=heat.getContext('2d'),glow=cx.createRadialGradient(128,128,0,128,128,128);
 ['#fffefa','#ffffbe','#ffb52dc9','#ff540066','#ff320000'].forEach((col,i)=>glow.addColorStop([0,.15,.37,.61,1][i],col));
 cx.fillStyle=glow;cx.fillRect(0,0,256,256);
 const fire=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(heat),blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false}));
 fire.renderOrder=10;boom.add(fire);
 let rings=[0,1,2].map(()=>mesh(boom,new T.RingGeometry(.98,1,128),basic(0xffb335),0,0,0));
 const flash=ball(boom,1,basic(0xff6022),0,0,0),core=ball(boom,1,basic(0xffef99),0,0,0);
 const points=(n,size,color,parent)=>{
 let a=new Float32Array(n*3),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(a,3));
 let obj=new T.Points(geo,new T.PointsMaterial({color,size,transparent:true,depthWrite:false}));obj.frustumCulled=false;parent.add(obj);return obj};
 const ions=points(540,.037,0xe73909,scene),jets=points(1200,.016,0xffae33,boom);
 const clouds=group(),blue=new T.MeshBasicMaterial({color:0x0071c4}),minus=new T.MeshBasicMaterial({color:0xffffff});
 const dots=Array.from({length:42},()=>{let q=group(clouds);ball(q,.061,blue,0,0,0);k.box(q,.076,.014,.006,minus,0,0,.061);return q});
 const pluses=group();
 for(let i=0;i<12;i++){
 const a=i*2.4,h=(i+.5)/6-1,r=1.09*Math.sqrt(1-h*h);
 const q=group(pluses,r*Math.sin(a),1.09*h,r*Math.cos(a));
 ball(q,.083,new T.MeshBasicMaterial({color:0xc2380e}),0,0,0);
 for(let j=0;j<2;j++)k.box(q,.10,.018,.01,minus,0,0,.082).rotation.z=j*Math.PI/2
 }
 let index=1,t=0,active=false,paused=false,angle=0;
 const stageText=$('caption'),scale=document.createElement('div');scale.id='scale';$('stage').append(scale);
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 function reset(){index=+$('object').value;t=0;active=paused=false;$('pause').disabled=true;$('pause').textContent='Pausa';$('strip').textContent='Ta bort elektronerna';stageText.innerHTML='';stageText.dataset.last='';scale.textContent='';angle=0}
 $('object').value=1;$('object').onchange=reset;$('restart').onclick=reset;
 $('strip').onclick=()=>{reset();active=true;$('pause').disabled=false;$('strip').textContent='Spela igen'};
 $('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Fortsätt':'Pausa'};
 reset();
 function caption(html){if(stageText.dataset.last!==html){stageText.innerHTML=html;stageText.dataset.last=html}}
 return run(dt=>{
 if(!paused){if(active)t+=dt;angle+=dt*.51}
 const [name,mass,energy,ratio,radius,end]=data[index];
 const out=smooth((t-.35)/1.9),burst=smooth((t-2.16)/.88),zoom=smooth((t-2.58)/3.3),p=clamp((t-3.18)/3.8);
 items.forEach((item,i)=>{item.visible=i===index&&t<2.48;item.rotation.y=Math.sin(angle)*.76;item.scale.setScalar(1-burst)});
 pluses.visible=t>1.3&&t<2.6;pluses.scale.setScalar(.9+burst*4);clouds.visible=t<2.35;ions.visible=t>.5&&t<3.12;world.visible=t>=2.62;
 if(!world.visible){
 scene.background.set(0xe5f2f6);camera.position.set(0,.15,4.8);camera.lookAt(0,0,0);
 caption(!active?'':t<1.6?'Elektronerna lämnar föremålet':t<2.25?'Positiva laddningar blir kvar':'Kärnorna stöter bort varandra');
 dots.forEach((d,i)=>{let h=(i+.5)/dots.length*2-1,a=i*2.4+angle+jitter(i)*out,r=(1.34+.3*jitter(i))*(1+out*(2+jitter(i)));d.position.set(r*Math.sqrt(1-h*h)*Math.cos(a),r*h,r*Math.sqrt(1-h*h)*Math.sin(a));d.scale.setScalar(.87+.25*out)});
 const pos=ions.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
 let h=(i+.5)/pos.count*2-1,a=i*2.4+angle,r=(.58+.58*jitter(i))*(1+burst*4),d=r*Math.sqrt(1-h*h);
 pos.setXYZ(i,d*Math.sin(a),h*r,d*Math.cos(a))
 }pos.needsUpdate=true;ions.material.opacity=out;return
 }
 ions.visible=false;
 scene.background.copy(new T.Color(0xe5f2f6)).lerp(new T.Color(0x102641),smooth((t-2.62)/.7));
 camera.position.set(0,0,1.11+(end-1.11)*zoom);camera.lookAt(0,0,0);
 world.rotation.x=.044*(end-1)*zoom;world.rotation.y=.076*(end-1)*zoom;
 const r=radius*(.035+.965*(1-(1-p)**3));
 fire.scale.setScalar(r*(2.3-.9*p));fire.material.opacity=1-.18*p;flash.scale.setScalar(r*.64);flash.material.opacity=.85-.61*p;
 core.scale.setScalar(r*.42);core.material.opacity=.96-.46*p;
 rings.forEach((a,i)=>{const u=(.75+.16*i)*r;a.position.z=Math.sqrt(1-Math.min(.99,u*u))-1;a.scale.setScalar(u);a.material.opacity=.94-.32*p});
 const pos=jets.geometry.attributes.position;
 jets.material.size=.026*radius;
 for(let i=0;i<pos.count;i++){let a=i*2.4,j=jitter(i),d=r*(.25+j)*(.92+.4*jitter(i+3));pos.setXYZ(i,d*Math.sin(a),d*Math.cos(a),r*(.15+jitter(i+1))*(1-.5*j)-d*d*.27)}
 pos.needsUpdate=true;
 caption(t<5.4?'Energin i det elektriska fältet':name+' · '+energy+'<br><b>≈ '+ratio+' × Chicxulub</b>');
 scale.textContent='Illustration • ingen beräknad skaderadie';
 if(t>7){$('pause').disabled=true;paused=true}
 })
 function jitter(i){return .5+.5*Math.sin(i*173.37)}
}
