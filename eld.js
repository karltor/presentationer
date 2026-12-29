// A tileable multiscale noise field, reused by hot gas, rocks and fractured ground.
function plasmaNoise(T,rand){
 const n=512,table=new Float32Array(n*n),data=new Uint8Array(4*n*n);
 for(let i=0;i<table.length;i++)table[i]=rand();
 function sample(x,y,m){
   let i=x|0,j=y|0,h=(i+1)%m,k=(j+1)%m;
   x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
   return (1-y)*((1-x)*table[i+j*n]+x*table[h+j*n])+y*((1-x)*table[i+k*n]+x*table[h+k*n])
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let f=0,h=0;
   for(let m=8,a=.43;m<=512;m*=2,a*=.6){
     let z=sample(x*m/n,y*m/n,m)-.5;f+=a*z;if(m>=32)h+=a*z
   }
   let p=(x+n*y)*4;
   data[p]=Math.max(0,Math.min(255,128+f*334));data[p+1]=Math.max(0,Math.min(255,128+h*865));data[p+2]=rand()*255;data[p+3]=255
 }
 const tex=new T.DataTexture(data,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex
}
function eruption(kit,surface,noise,clock,rand){
 const {T,mesh,group,scene}=kit;
 const fire=group(surface,0,0,1.001);
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...clock,grain:{value:noise}},
   vertexShader:`varying vec2 coord;
    void main(){coord=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*length(modelViewMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
   fragmentShader:`
    varying vec2 coord;uniform float t,blast;uniform sampler2D grain;
    void main(){
      vec2 p=coord;float r=length(p);if(r>1.) discard;
      float age=max(0.,t-5.3);
      float n=texture2D(grain,p*.4-vec2(.01,.048)*age).r;
      float f=texture2D(grain,p*.9+.17*n-.034*age).r;
      float h=texture2D(grain,p*1.6+.1*f).g;
      float veins=texture2D(grain,p/(r+.012)*2.+.13*n).r;
      float front=r+.27*(n-.5)+.19*(f-.5)+.09*(h-.5);
      float heat=1.-smoothstep(.0,.54,front);
      float edge=pow(1.-r,3.);
      vec3 col=vec3(1.,.139,.008)*heat*1.8+vec3(1.,.85,.17)*heat*heat*2.7;
      col+=vec3(1.,.28,.046)*edge*(.5+veins*veins*7.);
      col+=vec3(1.,.94,.83)*pow(1.-r,6.)*5.;
      gl_FragColor=vec4(col,blast);
    }`
 });
 const bloom=mesh(fire,new T.PlaneGeometry(2,2),material);bloom.frustumCulled=false;bloom.renderOrder=12;
 // A cloud of billboards with a different height, expansion rate and turbulence per lobe.
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2));
 const values=[];geo.instanceCount=118;
 for(let i=0;i<geo.instanceCount;i++)values.push(rand(),rand(),rand(),rand());
 geo.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(values),4));
 const plumes=mesh(fire,geo,new T.ShaderMaterial({
   uniforms:{...clock,grain:{value:noise}},transparent:true,depthWrite:false,
   vertexShader:`
   attribute vec4 seed;
   uniform float t,radius;varying vec2 st;varying vec4 q;varying float age;
   void main(){
    q=seed;st=uv*2.-1.;age=max(0.,t-5.3-seed.y*.54);
    float a=seed.x*6.2831853;
    float h=(1.-exp(-age*1.7))*(.21+1.91*seed.z*seed.z);
    float r=(1.-exp(-age*.91))*(.2+1.86*seed.w);
    vec3 loc=vec3(r*cos(a),r*sin(a),h-.37*r*r*radius)*radius;
    vec4 p=modelViewMatrix*vec4(loc,1.);
    p.xy+=position.xy*radius*(.12+seed.x*.18+seed.w*.28)*min(1.7,age*1.7);
    gl_Position=projectionMatrix*p;
   }`,
   fragmentShader:`
   varying vec2 st;varying vec4 q;varying float age;uniform sampler2D grain;
   void main(){
     float d=length(st);if(d>1.||age<=.01)discard;
     vec2 u=st*.25+q.xy-vec2(.014,.081)*age;
     float f=texture2D(grain,u).r;
     float n=texture2D(grain,u*2.58+.14*f).r;
     float density=1.-smoothstep(.15,.83,d+.55*(f-.5)+.24*(n-.5));
     float heat=1.-smoothstep(.22,2.95,age+q.y*1.15-f*.65);
     vec3 dust=mix(vec3(.072,.048,.057),vec3(.71,.55,.42),f*f+.09*st.y);
     vec3 fire=mix(vec3(.81,.106,.007),vec3(1.,.96,.6),smoothstep(.43,1.,n*.34+f*.42+heat*.39));
     vec3 col=mix(dust,fire,heat);
     gl_FragColor=vec4(col,density*.7*(1.-smoothstep(1.6,4.7,age)));
   }`
 }));plumes.frustumCulled=false;plumes.renderOrder=6;
 return (t,r)=>{
   let a=t-5.3;
   fire.visible=a>0&&a<6.2;
   if(!fire.visible)return;
   let b=(1-Math.exp(-a*3.5));
   bloom.scale.setScalar(r*(.75+2.55*b));
   bloom.position.z=r*.46*b;
   bloom.visible=a<4;plumes.visible=a<5.4
 }
}
