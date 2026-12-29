// View from space. Positive local Z points through Linköping.
function earthScene(kit,noise,clock){
 const {T,group,mesh,v,scene}=kit;
 const system=group(),surface=group(system),loader=new T.TextureLoader();
 const maps=[earthMaps[0],earthMaps[2]].map(uri=>{
   const tex=loader.load(uri);tex.wrapS=T.RepeatWrapping;tex.minFilter=T.LinearFilter;tex.anisotropy=1;return tex
 });
 let lat=58.409813*Math.PI/180,lon=15.624525*Math.PI/180;
 const geoToView=new T.Matrix4().makeRotationX(lat).multiply(new T.Matrix4().makeRotationY(-Math.PI/2-lon));
 const u={...clock,land:{value:maps[0]},water:{value:maps[1]},
    earthBasis:{value:new T.Matrix3().setFromMatrix4(geoToView).transpose()},grain:{value:noise}};
 // Polar mesh with extra resolution near the impact point. The crater displaces
 // the actual surface inwards, so that the rim occludes the floor at grazing angles.
 const vs=`
 uniform mat3 earthBasis;
 uniform float radius,excavate;
 uniform sampler2D grain;
 varying vec3 vNormalWorld,local,eyePos,world,rock;
 varying float range,level;
 void main(){
   float a=uv.x*6.28318530718;
   float f=1.-uv.y;
   float an=3.14159265*f*f;
   local=vec3(cos(a)*sin(an),sin(a)*sin(an),cos(an));
   vec2 xy=local.xy/radius;
   vec2 ring=vec2(cos(a),sin(a));
   float n=texture2D(grain,xy*.135+.37).r;
   float rough=texture2D(grain,ring*.57+.12).r;
   float r=an/radius;
   range=r*(1.+.26*(rough-.5)+.22*(n-.5));
   float lip=exp(-pow(abs(range-1.02)*8.,2.));
   float fracture=texture2D(grain,xy*.66).g-.5;
   float bowl=smoothstep(.53,1.005,range)-1.;
   level=excavate*(bowl*.49+lip*.054+(n-.5)*.135+fracture*.082)*(1.-smoothstep(1.,1.6,r));
   vec3 pp=local*(1.+radius*level);
   world=(modelMatrix*vec4(pp,1.)).xyz;
   vNormalWorld=mat3(modelMatrix)*local;
   rock=earthBasis*local;
   vec4 view=modelViewMatrix*vec4(pp,1.);
   eyePos=view.xyz;gl_Position=projectionMatrix*view;
 }`;
 const fs=`
 uniform sampler2D land,water,grain;
 uniform float radius,excavate,t,blast,magma;
 varying vec3 vNormalWorld,local,eyePos,world,rock;
 varying float range,level;
 float f(vec2 p){return texture2D(grain,p).r;}
 void main(){
   vec3 norm=normalize(vNormalWorld),L=normalize(vec3(-.84,.54,.39)),V=normalize(cameraPosition-world);
   vec3 np=normalize(rock);
   vec2 st=vec2(atan(-np.z,np.x)/6.2831853+.5,asin(clamp(np.y,-1.,1.))/3.141593+.5);
   vec2 xy=local.xy/radius;
   float rough=f(xy*.17);
   float rim=pow(1.-clamp(dot(norm,V),0.,1.),3.);
   float sun=dot(norm,L);
   float light=smoothstep(-.17,.54,sun);
   float day=.09+.91*light;
   float sea=texture2D(water,st).r;
   vec3 rgb=texture2D(land,st).rgb;
   vec3 albedo=mix(rgb*vec3(1.02,1.14,1.13),vec3(.025,.205,.38)+rgb*.52,sea*.83);
   float gleam=pow(max(0.,dot(reflect(-L,norm),V)),47.);
   albedo+=sea*gleam*vec3(.47,.46,.39);
   float detail=f(st*290.)-.5;
   albedo+=vec3(.08,.095,.064)*detail*(1.-sea);
   vec3 col=albedo*day+vec3(.008,.022,.054);
   col+=vec3(.04,.16,.29)*(.13+.65*light)*pow(1.-max(0.,dot(norm,V)),1.6);
   col+=vec3(.21,.6,1.)*rim*(.19+light);
   float age=max(t-5.3,0.);
   if(range<4.2&&excavate>0.){
     float d=range+.23*(rough-.5);
     float time=magma;
     float flow=1.-smoothstep(.48,1.08,range);
     vec2 eddy=vec2(f(xy*.57+vec2(.036*time,.015*time)),f(xy*.42-vec2(.02*time,.032*time)))-.5;
     vec2 melt=xy+flow*(.145*eddy+.058*vec2(sin(time*1.35+xy.y*6.),cos(.97*time+xy.x*8.)));
     float n1=f(melt*.36+vec2(.035*time,-.025*time)),n2=f(melt*1.27+.11*n1+eddy*.095),n3=f(melt*3.2+.22*n2);
     float upwelling=smoothstep(.57,.84,f(melt*.42+vec2(-.04*time,.014*time)));
     vec3 face=normalize(cross(dFdx(eyePos),dFdy(eyePos)));
     float slope=.2+.8*max(0.,dot(face,mat3(viewMatrix)*L));
     float faults=abs(n2-.5+.13*(n3-.5));
     float cracks=1.-smoothstep(.0,.053,faults);
     float rad=length(xy);
     float channel=f(xy/max(.01,rad)*.8+n1*.067);
     float lava=(1.-smoothstep(.26,.65,d))*(.15+.72*n1+.35*n3)+cracks*.55+smoothstep(.67,.89,n2)*.31;
     lava=(lava*.77+.5*upwelling)*(1.-smoothstep(.59,.83,d));
     lava+=exp(-abs(range-1.02)*21.)*(.16+.75*n3+.12*sin(time*2.7+xy.y*19.));
     lava+=smoothstep(.66,.93,channel)*.51*(1.-smoothstep(.75,1.55,d));
     vec3 basalt=vec3(.20,.176,.178)*(.8+n1+n3)*slope*(.32+.68*smoothstep(-.4,.01,level));
     float floorLight=1.-smoothstep(.62,.95,range);
     basalt+=vec3(.45,.072,.013)*floorLight*floorLight+vec3(.26,.07,.012)*cracks*floorLight;
     vec3 molten=vec3(1.,.12,.007)*smoothstep(.06,.47,lava)+vec3(.3,.72,.15)*smoothstep(.42,.91,lava)+vec3(.34,.32,.7)*smoothstep(.91,1.35,lava);
     float reach=1.-smoothstep(1.05,1.5+channel*.62,d);
     float dust=exp(-max(0.,range-.8)*1.95);
     col=mix(col,basalt+molten+.045*vec3(1.,.19,.01)*dust,excavate*reach);
     col+=vec3(.68,.104,.012)*dust*(.17+blast*1.7);
     float wave=age*2.35;
     float front=exp(-abs(range-wave)*14.)*(1.-smoothstep(1.,3.8,wave));
     col+=front*vec3(.81,.8,.67);
   }
   gl_FragColor=vec4(col,1.);
 }`;
 const mat=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs});
 const g=mesh(surface,new T.PlaneGeometry(1,1,320,208),mat);
 // Parametric normals are defined by the grid, not the original plane.
 mat.side=T.DoubleSide;g.frustumCulled=false;
 const atm=mesh(surface,new T.SphereGeometry(1.05,96,60),new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,side:T.BackSide,depthWrite:false,
   vertexShader:`varying vec3 N,P;void main(){N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*p;}`,
   fragmentShader:`varying vec3 N,P;void main(){
    float d=abs(dot(normalize(N),normalize(P)));
    float a=smoothstep(.03,.31,d);
    float sun=clamp(dot(normalize(N),vec3(-.85,.56,.05))+.37,.11,1.);
    gl_FragColor=vec4(vec3(.16,.53,1.0)*a*a*sun,.87);
   }`
 }));atm.renderOrder=1;
 return {system,surface,dispose:()=>maps.forEach(m=>m.dispose())}
}
