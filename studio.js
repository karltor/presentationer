function studio(bg){
 const T=THREE,root=$('stage'),scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.04,850);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));root.prepend(renderer.domElement);
 scene.background=new T.Color(bg);
 const v=(...p)=>new T.Vector3(...p);
 const group=(parent=scene,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);parent.add(a);return a};
 const mesh=(p,g,c,x=0,y=0,z=0)=>{const a=new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.7}));a.position.set(x,y,z);p.add(a);return a};
 const ball=(p,r,c,x,y,z)=>mesh(p,new T.SphereGeometry(r,36,24),c,x,y,z);
 const box=(p,w,h,d,c,x,y,z)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z);
 const tube=(p,pts,r,c,loop=false)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a)),loop),Math.max(32,pts.length*5),r,10,loop),c);
 function label(p,s,w,x,y,z,color='#114156'){
 let can=document.createElement('canvas');can.width=512;can.height=128;
 let c=can.getContext('2d');c.fillStyle=color;c.fillRect(0,0,512,128);c.fillStyle='white';c.font='bold 80px Arial';c.textAlign='center';c.fillText(s,256,93,460);
 const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;
 return mesh(p,new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),x,y,z)
 }
 scene.add(new T.HemisphereLight(0xfffaff,0xadc4e1,1.9));let sun=new T.DirectionalLight(0xffedd5,2.25);sun.position.set(-5,9,4);scene.add(sun);
 const ro=new ResizeObserver(()=>{camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight)});ro.observe(root);
 let id,last,fn=()=>{};function frame(t){let dt=last?Math.min(.1,(t-last)/1000):0;last=t;fn(dt,t/1000);renderer.render(scene,camera);id=requestAnimationFrame(frame)}
 function run(f){fn=f;id=requestAnimationFrame(frame);return ()=>{cancelAnimationFrame(id);ro.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});renderer.dispose();renderer.forceContextLoss()}}
 return {T,scene,camera,renderer,group,mesh,v,ball,box,tube,label,run}
}
function stage(controls){
 $('body').innerHTML='<div id="stage"><div id="caption"></div></div><div class="row sim">'+controls+'</div>';
 $('body').onclick=e=>e.stopPropagation()
}
