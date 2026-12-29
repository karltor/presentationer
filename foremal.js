function models(k){
 const {T,group,mesh,tube,box,ball}=k;
 const metal=new T.MeshStandardMaterial({color:0x91a7bc,metalness:.48,roughness:.31}),rubber=0x192b44;
 const clip=group(),tennis=group(),scoot=group();
 let path=[];function arc(x,y,r,a,b){for(let i=0;i<=26;i++){let t=a+(b-a)*i/26;path.push([x+r*Math.cos(t),y+r*Math.sin(t),0])}}
 path.push([.33,-.77,0]);arc(.01,.77,.32,0,Math.PI);arc(.09,-.85,.4,Math.PI,2*Math.PI);arc(.01,.84,.48,0,Math.PI);path.push([-.47,-.6,0]);
 tube(clip,path,.052,metal);clip.rotation.z=-.42;
 const skin=new T.MeshStandardMaterial({color:0xc2ec18,roughness:1});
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
function planet(k){
 const {T,group,ball}=k,g=group();let canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
 let c=canvas.getContext('2d');c.fillStyle='#135184';c.fillRect(0,0,2048,1024);
 c.lineWidth=2;c.strokeStyle='#57a5ae';c.fillStyle='#63aa89';
 for(let shape of coast){c.beginPath();for(let [x,y] of shape)c.lineTo((180+x)*2048/360,(90-y)*1024/180);c.closePath();c.stroke();c.fill()}
 c.strokeStyle='#ecffff21';c.lineWidth=1;
 for(let x=0;x<2048;x+=2048/24){c.beginPath();c.moveTo(x,0);c.lineTo(x,1024);c.stroke();c.beginPath();c.moveTo(0,x);c.lineTo(2048,x);c.stroke()}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const globe=ball(g,1,new T.MeshStandardMaterial({map,roughness:1}),0,0,0);
 globe.rotation.order='YXZ';globe.rotation.y=-Math.PI/2-15.6*Math.PI/180;
 const axis=group(g);axis.add(globe);axis.rotation.x=58.4*Math.PI/180;
 ball(g,1.023,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n; varying vec3 d; void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;d=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n; varying vec3 d; void main(){float a=1.-abs(dot(normalize(n),normalize(d)));gl_FragColor=vec4(.31,.82,1.,pow(a,3.)*.8);}'}),0,0,0);
 return g
}
