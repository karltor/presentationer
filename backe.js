function slope(){
 stage('<button id="go" class="primary">Åk!</button><button id="grip">Stäng av friktionen</button><label>Fart <input id="velocity" type="range" min="7" max="18" value="12"></label><button id="view">Åk med</button><button id="again">Återställ</button>');
 let kit;try{kit=studio(0xbde6f7)}catch{return sled()}
 const {T,scene,camera,group,mesh,v,ball,box,tube,label,run}=kit;
 scene.fog=new T.FogExp2(0xdceef9,.021);
 const white=0xfaffff,red=0xe74521,dark=0x10243b,amber=0xffa014;
 box(scene,450,.4,250,0xeaf4fa,60,-.24,0);
 box(scene,250,.03,5,0xb0ddeb,98,-.02,0);
 for(let i=0;i<32;i++){
 const h=7+11*Math.sin(i*15)**2;
 mesh(scene,new T.ConeGeometry(13,h,7),i%2?0x708daa:0x9cadbc,i*6-40,h/2,-34-7*Math.cos(i));
 mesh(scene,new T.ConeGeometry(5,h*.39,7),white,i*6-40,h*.805,-34-7*Math.cos(i))
 }
 const trees=new T.InstancedMesh(new T.ConeGeometry(1,1,9),new T.MeshStandardMaterial(),720);
 const dummy=new T.Object3D();let j=0;
 for(let a=0;a<120;a++){
 const x=a*1.35-22,z=-7-Math.sin(a*41)**2*15,h=2+5*Math.sin(5*a)**2;
 if(x>23&&x<40)continue;
 for(let k=0;k<3;k++)for(let snow=0;snow<2;snow++){
 dummy.position.set(x,h*(.35+.19*k+.044*snow),z);dummy.scale.setScalar(h*(1-.18*k)*(1-.16*snow));dummy.scale.multiply(v(.23,.52,.23));dummy.updateMatrix();
 trees.setMatrixAt(j,dummy.matrix);trees.setColorAt(j++,new T.Color(snow?white:a%2?0x176362:0x204959))
 }}
 trees.count=j;scene.add(trees);
 for(let i=-1;i<=29;i++){
 let x=i*5;
 for(let z of [-2.7,2.7]){box(scene,.09,.63,.09,0x275468,x,.31,z);box(scene,.13,.2,.13,amber,x,.64,z)}
 box(scene,.13,.01,4.7,white,x,0,0)
 }
 for(let x of [16,32]){
 const col=x===16?red:0x087a65;
 box(scene,.22,.02,5,col,x,.012,0);
 box(scene,.12,3,.12,dark,x,1.5,-2.7);
 label(scene,x===16?'BROMS':'SKOLAN',4,x,3,-2.6,x===16?'#b3320a':'#006252')
 }
 const school=group(scene,32,0,-10);
 box(school,11,4,5,0xbc5034,0,2,0);
 for(let a of [-1,1])box(school,12,.3,3.8,white,0,4.65,a*1.5).rotation.x=.45*a;
 for(let x of [-4,-2,2,4])for(let y of [1,3]){box(school,1.45,1.4,.15,white,x,y,2.51);box(school,1.15,1.12,.16,0x68a1bc,x,y,2.53)}
 box(school,1.4,2.4,.15,0x16465b,0,1.2,2.6);
 const s=group(),bird=group(s,0,.4,0);
 ball(s,1,new T.MeshBasicMaterial({color:0x416c90,transparent:true,opacity:.27}),0,.04,0).scale.set(1.45,.02,.57);
 for(let z of [-.39,.39]){tube(s,[[-1,.1,z],[.82,.1,z],[1.18,.19,z],[1.26,.42,z]],.06,red);for(let x of [-.6,.6])box(s,.09,.25,.08,dark,x,.21,z)}
 for(let z of [-.35,-.12,.12,.35])box(s,1.97,.1,.21,0xc17a35,0,.36,z);
 ball(bird,.65,dark,0,.72,0).scale.y=1.27;
 ball(bird,.53,white,.22,.68,0).scale.y=1.21;
 ball(bird,.55,dark,.06,1.47,0);
 for(let a of [-1,1]){
 ball(bird,.19,white,.46,1.51,.24*a);ball(bird,.085,dark,.594,1.53,.32*a);
 ball(bird,.22,amber,.46,.13,.26*a).scale.set(1.6,.53,.76);
 ball(bird,.25,dark,-.12,.85,.58*a).scale.set(1.9,.56,.52)
 }
 mesh(bird,new T.ConeGeometry(.15,.43,14),amber,.7,1.36,0).rotation.z=-Math.PI/2;
 ball(bird,.57,red,.04,1.83,0).scale.y=.68;ball(bird,.17,white,.04,2.26,0);
 mesh(bird,new T.TorusGeometry(.53,.095,9,36),amber,.05,1.76,0).rotation.x=Math.PI/2;
 mesh(bird,new T.TorusGeometry(.52,.105,9,36),red,0,1.14,0).rotation.x=Math.PI/2;
 const scarf=box(bird,1.05,.2,.15,red,-.87,1.1,.25);
 let x,speed,moving,grip=true,chase=false,blend=0;
 function reset(){x=speed=0;moving=false;$('go').textContent='Åk!';$('caption').textContent='Bromsen slår till vid den röda linjen.'}
 reset();
 $('go').onclick=()=>{reset();moving=true;speed=+$('velocity').value;$('go').textContent='Kör igen'};
 $('grip').onclick=()=>{grip=!grip;$('grip').textContent=grip?'Stäng av friktionen':'Slå på friktionen'};
 $('view').onclick=()=>{chase=!chase;$('view').textContent=chase?'Från sidan':'Åk med'};
 $('again').onclick=()=>{if(!grip)$('grip').click();$('velocity').value=12;reset()};
 return run((dt,t)=>{
 if(moving){
 while(dt>0){const h=Math.min(.005,dt),next=Math.max(0,speed-(x>=16&&grip?4.5:0)*h);x+=(speed+next)*h/2;speed=next;dt-=h}
 $('caption').textContent=x<16?'På väg mot skolan':grip?'Bromsar …':'Ingen friktion • samma fart';
 if(!speed||x>65){moving=false;$('caption').textContent=x>65?'Nästa hållplats … Norrköping?':Math.abs(x-32)<1?'Framme i tid!':x<32?'En bit kvar att gå …':'För långt!'}
 }
 s.position.x=x;bird.rotation.z=runningLean();scarf.rotation.z=speed?Math.sin(15*t)*.13: .36;
 blend+=(+chase-blend)*.085;
 let track=Math.min(x,43);
 camera.position.set(track+3-10*blend,3.4+1.5*blend,9-7*blend);
 camera.lookAt(track+1.45+2*blend,1.3,0);
 function runningLean(){return moving&&x>16?(grip?-.24:.22):0}
 })
}
