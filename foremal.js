function models(k){
 const {T,group,mesh,tube,box,ball}=k;
 const metal=new T.MeshStandardMaterial({color:0x91a7bc,metalness:.48,roughness:.31}),rubber=0x192b44;
 const clip=group(),tennis=group(),scoot=group();
 let path=[];function arc(x,y,r,a,b){for(let i=0;i<=26;i++){let t=a+(b-a)*i/26;path.push([x+r*Math.cos(t),y+r*Math.sin(t),0])}}
 path.push([.33,-.77,0]);arc(.01,.77,.32,0,Math.PI);arc(.09,-.85,.4,Math.PI,2*Math.PI);arc(.01,.84,.48,0,Math.PI);path.push([-.47,-.6,0]);
 tube(clip,path,.052,metal);clip.rotation.z=-.42;
 const felt=new Uint8Array(512*256*4);
 for(let i=0;i<felt.length;i+=4){
   let a=179+75*(.5+.5*Math.sin(i*i*16.457+i*7.32));
   felt[i]=felt[i+1]=felt[i+2]=a;felt[i+3]=255
 }
 const fiber=new T.DataTexture(felt,512,256);
 fiber.wrapS=fiber.wrapT=T.RepeatWrapping;fiber.repeat.set(3,3);
 fiber.minFilter=T.LinearMipmapLinearFilter;fiber.magFilter=T.LinearFilter;fiber.generateMipmaps=true;fiber.needsUpdate=true;
 const skin=new T.MeshStandardMaterial({color:0xc2ec18,roughness:1,map:fiber,bumpMap:fiber,bumpScale:.0018});
 ball(tennis,1,skin,0,0,0);
 let curve=[];for(let i=0;i<160;i++){let t=i*Math.PI/80,a=.72*Math.cos(2*t);curve.push([Math.cos(a)*Math.cos(t),Math.sin(a),Math.cos(a)*Math.sin(t)])}
 tube(tennis,curve,.032,0xfffcdb,true);tennis.rotation.z=.65;
 for(let a of [-1,1]){
 mesh(scoot,new T.TorusGeometry(.194,.063,12,48),rubber,a*.95,-.89,0);
 ball(scoot,.15,metal,a*.95,-.89,0).scale.z=.3;ball(scoot,.08,0xff5726,a*.95,-.89,.04).scale.z=.38;
 }
 box(scoot,1.58,.125,.32,rubber,-.12,-.75,0);box(scoot,1.48,.04,.325,0xff6025,-.13,-.72,0);
 tube(scoot,[[.95,-.9,0],[.88,-.39,0],[.68,1.06,0]],.064,rubber);
 tube(scoot,[[.52,-.72,0],[.71,-.53,0],[.88,-.45,0]],.092,metal);
 tube(scoot,[[.68,1.06,-.57],[.68,1.06,.57]],.059,rubber);
 box(scoot,.17,.18,.23,0xff5921,.68,.99,0);
 return [clip,tennis,scoot]
}
