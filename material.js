// Sample the solid part of each actual mesh in its own local coordinates.
// The ball is hollow. We draw points only in the rubber/felt shell.
function atomicInterior(kit,objects,rand){
 const {T,scene,v}=kit, clouds=[];
 const uniforms={t:{value:0},resolution:{value:1}};
 function sample(obj,n,index){
   const parts=[];let total=0;
   obj.traverse(m=>{
     if(!m.isMesh)return;
     m.updateMatrix();
     const g=m.geometry,p=g.parameters;
     let draw,weight;
     const a=()=>rand()*Math.PI*2;
     if(g.type==='SphereGeometry'){
       const r=p.radius;weight=r*r*r*m.scale.z;
       draw=()=>{const z=rand()*2-1,w=Math.sqrt(1-z*z),phi=a();
         return v(w*Math.cos(phi),w*Math.sin(phi),z).multiplyScalar(r*(index===1?.83+rand()*.16:Math.cbrt(rand())*.965))};
     }else if(g.type==='TubeGeometry'){
       const r=p.radius;
       if(index===1)return;
       weight=r*r*p.path.getLength();
       draw=()=>{const u=rand(),axis=p.path.getTangentAt(u),pt=p.path.getPointAt(u);
         const side=axis.clone().cross(Math.abs(axis.z)<.88?v(0,0,1):v(0,1,0)).normalize().applyAxisAngle(axis,a());
         return pt.addScaledVector(side,r*.82*Math.sqrt(rand()))}
     }else if(g.type==='TorusGeometry'){
       weight=p.radius*p.tube*p.tube*6.28;
       draw=()=>{const phi=a(),theta=a(),r=p.tube*.96*Math.sqrt(rand()),d=p.radius+Math.cos(phi)*r;
         return v(Math.cos(theta)*d,Math.sin(theta)*d,Math.sin(phi)*r)}
     }else if(g.type==='BoxGeometry'){
       weight=p.width*p.height*p.depth/Math.PI;
       draw=()=>v((rand()-.5)*p.width,(rand()-.5)*p.height,(rand()-.5)*p.depth).multiplyScalar(.96)
     }else return;
     total+=weight;parts.push({limit:total,at:()=>draw().applyMatrix4(m.matrix)})
   });
   const pos=[],seed=[];
   for(let j=0;j<n;j++){
     let r=rand()*total;
     let pt=parts.find(e=>e.limit>=r).at();
     pos.push(...pt.toArray());seed.push(rand(),rand(),rand(),j<(index===1?41:22)?1:0)
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('seed',new T.Float32BufferAttribute(seed,4));
   return geo
 }
 const vertexShader=`
 attribute vec4 seed;
 uniform float t,resolution,charge;
 varying float alpha,signum,large,heat;
 void main(){
   float d=t-1.42-seed.x*1.35;
   float e=max(0.,d);
   float b=max(0.,t-4.48-.2*seed.y);
   float pos=step(.0,charge);
   vec3 dir=normalize(position+.56*vec3(seed.y-.5,seed.z-.5,seed.x-.5));
   vec3 xyz=position;
   if(pos<.5){
     float f=pow(e,2.)*(.92+1.15*seed.y);
     xyz+=dir*f+vec3(-dir.y,dir.x,seed.x-.5)*.24*e;
     alpha=smoothstep(.04,1.,t)*(1.-smoothstep(.85,1.48,e));
   }else{
     xyz+=dir*(.9+seed.y*2.)*pow(b,2.)*2.;
     alpha=smoothstep(.08,.58,d)*(1.-smoothstep(.65,1.05,b));
   }
   vec4 mv=modelViewMatrix*vec4(xyz,1.);
   gl_Position=projectionMatrix*mv;
   heat=smoothstep(4.35,5.23,t);
   gl_PointSize=clamp(mix(2.5+seed.x*1.7,21.,seed.w)*resolution*4./max(.7,-mv.z),1.,48.);
   large=seed.w;signum=charge;
 }`;
 const fragmentShader=`
 varying float alpha,signum,large,heat;
 void main(){
   vec2 p=gl_PointCoord*2.-1.;float r=length(p);
   if(r>1.||alpha<.005)discard;
   vec3 col=signum<0.?vec3(.015,.39,.86):mix(vec3(1.,.24,.04),vec3(1.,.91,.24),heat);
   if(large>.5){
     float line=max(step(abs(p.y),.08)*step(abs(p.x),.56),step(0.,signum)*step(abs(p.x),.08)*step(abs(p.y),.56));
     col=mix(col*.88,vec3(1.),max(line,smoothstep(.82,.94,r)));
   }else col+=.25*(1.-r);
   gl_FragColor=vec4(col,alpha*(1.-smoothstep(large*.8,1.,r))*mix(.89,1.,large));
 }`;
 objects.forEach((obj,i)=>{
   const geo=sample(obj,[2600,7200,5200][i],i),layer=kit.group();
   obj.traverse(m=>{if(m.isMesh){m.material.transparent=true;m.material.depthWrite=true}});
   const dots=[];
   for(const charge of [-1,1]){
     let m=new T.ShaderMaterial({uniforms:{...uniforms,charge:{value:charge}},vertexShader,fragmentShader,depthTest:false,transparent:true,depthWrite:false});
     let points=new T.Points(geo,m);points.frustumCulled=false;points.renderOrder=charge<0?5:3;layer.add(points);dots.push(points)
   }
   // Draw a sparse set of larger symbols on top of the fine particles.
   for(const p of dots){
     const large=geo.clone();large.setDrawRange(0,i===1?41:22);
     let feature=new T.Points(large,p.material);feature.renderOrder=7;feature.frustumCulled=false;layer.add(feature)
   }
   clouds.push(layer)
 });
 return (time,index,turn)=>{
   uniforms.t.value=time;uniforms.resolution.value=kit.renderer.domElement.height/520;
   objects.forEach((obj,i)=>{
     let on=index===i&&time<5.55;
     clouds[i].visible=on;obj.visible=on&&time<4.64;
     if(!on)return;
     obj.rotation.y=turn;
     clouds[i].quaternion.copy(obj.quaternion);
     obj.traverse(o=>{if(o.isMesh)o.material.opacity=(1-.66*ramp(.05,1.2,time))*(1-ramp(3.9,4.59,time))})
   })
 }
}
