// Length unit = Earth's radius. Time unit = sqrt(R^3/GM) = 805.5 s.
// Orbital speed at r=1 is 1, escape speed sqrt(2). No atmosphere or self-gravity.
function ejecta(kit,surface,rand){
 const {T,mesh,group,v}=kit, swarm=group(surface);
 const step=.012,steps=510,tracks=[];
 // Planar leapfrog integration. Fragments in the example orbit receive a
 // hypothetical tangential collision impulse after they have left the surface.
 for(let i=0;i<186;i++){
   let type=i%3, a=rand(),b=rand();
   let speed=type===0?.19+.91*a:type===1?1.435+.73*a:.82+.28*a;
   let elev=type===2?.55+.54*b:.16+1.23*b;
   if(i<3){speed=[.94,1.66,1.018][i];elev=[.88,1.11,.75][i]}
   let x=0,z=1,vx=speed*Math.cos(elev),vz=speed*Math.sin(elev);
   let path=new Float32Array(2*(steps+1)),hit=steps,bend=-1;
   let at=i===2?1.32:1.085+.58*b;
   for(let j=0;j<=steps;j++){
     let r=Math.hypot(x,z);
     if(r<.99999){hit=j;break}
     path[2*j]=x;path[2*j+1]=z;
     if(type===2&&r>at&&bend<0){bend=j;vx=z/r**1.5;vz=-x/r**1.5}
     let k=.5*step/r**3;vx-=x*k;vz-=z*k;
     x+=vx*step;z+=vz*step;
     k=.5*step/Math.hypot(x,z)**3;vx-=x*k;vz-=z*k
   }
   tracks.push({type,path,hit,bend,r:Math.hypot(x,z),theta:Math.atan2(x,z)})
 }
 const n=12500,nRock=1150,nTail=2600;
 const pos=new Float32Array(3*n),tint=new Float32Array(n*3);
 const tail=new Float32Array(nTail*6),shine=new Float32Array(nTail*6);
 const pointsGeo=new T.BufferGeometry(),linesGeo=new T.BufferGeometry();
 function attr(g,key,data){const a=new T.BufferAttribute(data,3);a.setUsage(T.DynamicDrawUsage);g.setAttribute(key,a);return a}
 const bufs=[attr(pointsGeo,'position',pos),attr(pointsGeo,'color',tint),attr(linesGeo,'position',tail),attr(linesGeo,'color',shine)];
 const spark=new T.Points(pointsGeo,new T.PointsMaterial({vertexColors:true,transparent:true,size:.007,depthWrite:false,blending:T.AdditiveBlending}));
 const halo=document.createElement('canvas');halo.width=halo.height=32;
 const c=halo.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);
 for(const [x,a] of [[0,1],[.31,.91],[.58,.46],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,32,32);spark.material.map=new T.CanvasTexture(halo);
 const streak=new T.LineSegments(linesGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending}));
 swarm.add(spark,streak);spark.renderOrder=8;streak.renderOrder=7;
 spark.frustumCulled=streak.frustumCulled=false;
 const rockGeo=new T.IcosahedronGeometry(1,1);
 const xyz=rockGeo.attributes.position;
 for(let i=0;i<xyz.count;i++){
   let x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i),h=.84+.19*Math.sin(13*x+9*y+6*z)+.08*Math.sin(5*x-13*z);
   xyz.setXYZ(i,x*h,y*h,z*h)
 }
 rockGeo.computeVertexNormals();
 const stones=new T.InstancedMesh(rockGeo,new T.MeshStandardMaterial({roughness:.97,flatShading:true}),nRock);
 stones.frustumCulled=false;swarm.add(stones);
 const block=new T.Object3D(),color=new T.Color(),body=[];
 for(let i=0;i<n;i++){
   let r=rand(),type=r<.51?0:r<.81?1:2;
   let track=tracks[(Math.floor(rand()*62)*3)+type];
   let phi=type===2?(rand()<.46?Math.PI:0)+.34+(rand()-.5)*.24:Math.floor(rand()*33)*.1904+(rand()-.5)*.162;
   let size=.005+.023*Math.pow(rand(),2.45);
   body.push({track,co:Math.cos(phi),si:Math.sin(phi),late:.007+rand()**2*.125,offset:rand(),size,speed:.88+.21*rand()})
 }
 function locate(track,tau){
   const f=tau/step;
   if(f>=track.hit){
     if(track.type!==2||track.bend<0)return null;
     const a=track.theta+(tau-steps*step)/(track.r**1.5);
     return [track.r*Math.sin(a),track.r*Math.cos(a)]
   }
   let j=f|0,u=f-j,a=track.path;
   return [a[2*j]*(1-u)+a[2*j+2]*u,a[2*j+1]*(1-u)+a[2*j+3]*u]
 }
 // Three highlighted example trajectories. One path needs a second impulse.
 const highlights=group(swarm),examples=[];
 for(let id=0;id<3;id++){
   const tr=tracks[id],phi=[1.62,3.54,.31][id],co=Math.cos(phi),si=Math.sin(phi);
   let points=[];
   for(let j=0;j<=640;j++){
     let a=j*.012;
     const p=locate(tr,a);
     if(!p||Math.hypot(...p)>4.4)break;
     points.push(v(co*p[0],si*p[0],p[1]));
     if(tr.bend>0&&a>tr.bend*step+Math.PI*2*tr.r**1.5)break
   }
   const col=[0xffbf4b,0x4ff8e9,0xfc94f3][id];
   const trail=mesh(highlights,new T.TubeGeometry(new T.CatmullRomCurve3(points),200,.008,6,false),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.91}));
   trail.renderOrder=10;
   let dot=kit.ball(highlights,.044,new T.MeshBasicMaterial({color:col}),0,0,0);
   kit.ball(dot,.054,new T.MeshBasicMaterial({color:0x101727,side:T.BackSide}),0,0,0);
   examples.push({dot,co,si,tr,end:points.length*step})
 }
 function traces(a,visible){
   highlights.visible=visible;
   stones.visible=streak.visible=spark.visible=!visible;
   if(!visible)return;
   for(const {dot,co,si,tr,end} of examples){
     const p=locate(tr,a);dot.visible=!!p&&(tr.bend>0||a<end);
     if(dot.visible)dot.position.set(p[0]*co,p[0]*si,p[1])
   }
 }
 return function update(t,radius,highlight,demo){
   traces(demo,highlight);if(highlight){swarm.visible=true;return}
   swarm.visible=t>5.34;if(!swarm.visible)return;
   let u=t-5.34;
   // Progressively compress the first hour into the camera pullback.
   const tau=u<6?.103*u+.086*u*u:3.714+Math.min(u-6,4.66)*1.05+Math.max(0,u-10.66)*.27;
   let count=0,line=0,rock=0;
   let sz=(.91+radius)*(.12+radius*.69+(.88-radius*.69)*ramp(6.7,8.75,t));
   streak.material.opacity=.24+.36*ramp(6.3,7.85,t);
   for(let i=0;i<n;i++){
     let {co,si,late,offset,size,speed,track}=body[i];
     let a=tau-late;if(a<0)continue;
     if(track.type===2&&offset>Math.min(.99,.48+radius*1.52))continue;
     let p=locate(track,a);
     if(!p||Math.abs(p[0])+Math.abs(p[1])>9)continue;
     let x=co*p[0],y=si*p[0],z=p[1],j=count*3;
     let heat=Math.exp(-a*1.55),f=(.38+.62*offset),orbit=track.type===2;
     pos[j]=x;pos[j+1]=y;pos[j+2]=z;
     tint[j]=f*(heat*1.1+.78);tint[j+1]=f*(.61+.19*heat);tint[j+2]=f*(.097+.49*(1-heat));
     count++;
     if(i<nTail&&a<3.1){
       let old=locate(track,Math.max(0,a-.021-.066*offset));
       if(old){
         let b=line*6;tail[b]=x;tail[b+1]=y;tail[b+2]=z;tail[b+3]=old[0]*co;tail[b+4]=old[0]*si;tail[b+5]=old[1];
         let lum=f*(orbit?Math.exp(-a*2.7):Math.min(1,3.1-a));
         shine[b]=lum;shine[b+1]=lum*(.41+.24*offset);shine[b+2]=lum*.19;
         line++
       }
     }
     if(i<nRock){
       block.position.set(x,y,z);block.scale.set(1,.58+offset*.42,.63).multiplyScalar(size*sz*(.27+.73*ramp(.09,.84,a)));
       block.rotation.set(a*speed*5+offset*9,a*4+si,a*8*speed);block.updateMatrix();
       stones.setMatrixAt(rock,block.matrix);
       color.setRGB(.235+offset*.28+.26*heat,.17+offset*.24+.085*heat,.14+offset*.24);
       stones.setColorAt(rock++,color)
     }
   }
   stones.count=rock;stones.instanceMatrix.needsUpdate=true;
   if(stones.instanceColor)stones.instanceColor.needsUpdate=true;
   pointsGeo.setDrawRange(0,count);linesGeo.setDrawRange(0,line*2);
   spark.material.size=.011*sz; spark.material.opacity=.96-.23*ramp(7.5,10,t);
   for(const a of bufs)a.needsUpdate=true
 }
}
