// The front is an illustrative, time-stretched animation, not an arrival-time model.
function swedishMap(kit,noise,root){
 const {T,scene,mesh}=kit;
 const size=4096,atlas=document.createElement('canvas');atlas.width=size;atlas.height=size/2;
 const pen=atlas.getContext('2d');pen.fillStyle='#061d34';pen.fillRect(0,0,size,size);
 pen.setTransform(size/52000,0,0,-size/52000,size/2,size/4);
 for(let layer=0;layer<2;layer++){
   pen.fillStyle=layer?'#061d34':'#ffffff';
   for(const p of nordic[layer]){
     pen.beginPath();for(let i=0;i<p.length;i+=2)pen.lineTo(p[i],p[i+1]);pen.closePath();pen.fill()
   }
 }
 const tex=new T.CanvasTexture(atlas);
 const uniforms={mapInk:{value:tex},grain:{value:noise},scale:{value:1},opacity:{value:1},tick:{value:0},wide:{value:1},radii:{value:new T.Vector3()},split:{value:0},choice:{value:1}};
 const card=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   transparent:true,depthTest:false,depthWrite:false,uniforms,
   vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
    varying vec2 p;
    uniform sampler2D mapInk,grain;
    uniform float tick,wide,scale,opacity,split,choice;
    uniform vec3 radii;
    float f(vec2 v){return texture2D(grain,v).r;}
    void main(){
      float cells=1.+2.*split;
      float index=split>.5?floor(p.x*cells):choice;
      vec2 z=vec2((fract(p.x*cells)-.5)*wide/cells,p.y-.5);
      vec2 m=z*scale;
      float rad=index<.5?radii.x:index<1.5?radii.y:radii.z;
      vec2 s=m/vec2(5200.,2600.)+.5;
      float land=texture2D(mapInk,s).r;
      float d=length(m);
      float n=f(m*.0012),fine=f(m*.008+n*.09);
      float relief=f(m*.026+n*.072);
      vec3 forest=mix(vec3(.115,.326,.276),vec3(.69,.76,.44),n*.63+fine*.33);
      forest+=.116*(relief-.5)+.1*(f(m*.004+vec2(.01))-f(m*.004-vec2(.01)));
      float border=texture2D(mapInk,s,3.8).r;
      vec3 blue=mix(vec3(.036,.212,.375),vec3(.14,.55,.68),border*.84+fine*.27);
      vec3 col=mix(blue,forest,smoothstep(.04,.98,land));
      col+=.13*vec3(.64,.92,.76)*(1.-border)*land;
      float grid=min(abs(fract(m.x/100.+.5)-.5),abs(fract(m.y/100.+.5)-.5));
      col+=.035*(1.-smoothstep(.0,.005,grid));
      if(rad>.01){
        float r=d/rad;
        vec2 v=m/max(1.,rad);
        vec2 dir=m/max(.01,d);
        vec2 flow=v*.46-dir*(.18+.055*(tick-8.8))*smoothstep(0.,1.4,length(v))+vec2(.01,-.013)*tick;
        float a=f(flow+vec2(tick*.017,0.));
        float b=f(1.7*flow+.21*a+v*.45);
        float h=texture2D(grain,flow*2.7+.17*b).g;
        float edge=r+.10*(a-.5)+.065*(b-.5)+.022*(h-.5);
        float light=exp(-abs(edge-1.)*7.);
        float arc=exp(-abs(r-1.11)*105.);
        col+=vec3(.93,.34,.054)*light+vec3(.66,.79,.83)*arc*.7;
        float heat=clamp(.65*(1.-r)+.52*a+.31*b+.24*h,0.,1.);
        vec3 fire=mix(vec3(.46,.036,.014),vec3(1.,.28,.018),smoothstep(.21,.56,heat));
        fire=mix(fire,vec3(1.,.93,.44),smoothstep(.55,.84,heat));
        fire=mix(fire,vec3(1.,.997,.9),smoothstep(.81,1.,heat));
        fire+=vec3(.91,.42,.09)*exp(-abs(edge-.981)*55.);
        col=mix(col,fire,1.-smoothstep(.96,1.02,edge));
      }
      col*=1.-.25*dot(p-.5,p-.5);
      if(split>.5&&abs(p.x-round(p.x*3.)/3.)<.0017)col=vec3(.99,.985,.95);
      gl_FragColor=vec4(col,opacity);
    }`
 }));card.frustumCulled=false;card.renderOrder=90;
 const canvas=document.createElement('canvas');canvas.id='placeNames';root.append(canvas);
 const c=canvas.getContext('2d');
 function labels(x,y,w,h,scale,radius,compare){
   const drawn=[];
   const font=Math.min(h*.054,Math.max(14,w*(compare?.045:.021)));
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   for(let i=0;i<cities.length;i++){
     const [name,e,n]=cities[i],px=x+w/2+e*.1*h/scale,py=y+h/2-n*.1*h/scale;
     const dist=Math.hypot(e,n)*.1;
     if(radius>dist+.7||px<x+5||px>x+w-5||py<y+(compare?48:13)||py>y+h-16)continue;
     const big=i<3,fs=font*(big?1:.8);
     c.font=(big?'750 ':'550 ')+fs+'px "Segoe UI",sans-serif';
     const length=c.measureText(name).width,margin=fs*.54;
     let anchor;
     const options=i===0?[[-1,1],[1,1],[-1,-1]]:e<0?[[-1,-1],[-1,1],[1,-1],[1,1]]:[[1,-1],[1,1],[-1,-1],[-1,1]];
     for(const [a,b] of options){
       let l=px+(a<0?-length-margin:margin),t=py+(b<0?-fs*1.14:fs*.23);
       if(l<x+8||l+length>x+w-8||t<y+(compare?48:6)||t+fs>y+h-9)continue;
       if(radius>0&&Math.hypot(Math.max(l-x-w/2,x+w/2-l-length,0),Math.max(t-y-h/2,y+h/2-t-fs,0))<radius*h/scale)continue;
       if(drawn.some(([xx,yy,ww,hh])=>l<xx+ww+6&&l+length+6>xx&&t<yy+hh+7&&t+fs+7>yy))continue;
       anchor=[l,t];break
     }
     if(!anchor)continue;
     const [l,t]=anchor;
     drawn.push([Math.min(l,px)-4,Math.min(t,py)-4,length+margin+10,1.2*fs+7]);
     c.lineJoin='round';c.lineWidth=fs*.24;c.strokeStyle='#072034';c.fillStyle=i===0?'#ffe89c':'#ffffff';
     c.beginPath();c.arc(px,py,big?fs*.25:fs*.18,0,Math.PI*2);c.stroke();c.fill();
     c.textAlign='left';c.textBaseline='top';c.strokeText(name,l,t);c.fillText(name,l,t);
   }
   c.restore()
 }
 const names=['Gem','Tennisboll','Elsparkcykel'];
 function draw(t,i,compare){
   const alpha=ramp(4.56,5.24,t)*(1-ramp(24.6,26.8,t));
   card.visible=alpha>0;canvas.hidden=!card.visible;
   if(!card.visible)return;
   const w=root.clientWidth,h=root.clientHeight,dpr=Math.min(devicePixelRatio,1.6);
   if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
     canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   }
   c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);canvas.style.opacity=alpha;
   const u=Math.min(1,Math.max(0,(t-8.8)/16.5));
   const phase=Math.pow(1-Math.pow(1-u,1.23),1.27);
   const widths=[76,319,830].map(v=>v*phase);
   const framing=Math.min(2370,Math.max(1,3*h/w)*2.65*widths[2]);
   const height=compare?Math.min(2370,Math.max(540,1150*h/w,framing)):
     Math.min(5100*h/w,Math.max(2.3*widths[i],152+225*ramp(6.6,10.05,t)+194*ramp(11,17,t)+225*ramp(17,21.5,t)+410*ramp(21.3,25.9,t)));
   uniforms.opacity.value=alpha;uniforms.tick.value=t;
   uniforms.split.value=+compare;uniforms.choice.value=i;
   uniforms.wide.value=w/h;uniforms.scale.value=height;
   uniforms.radii.value.set(...widths);
   if(compare){
     for(let j=0;j<3;j++){
       labels(w*j/3,0,w/3,h,height,widths[j],true);
       c.save();c.textAlign='center';c.textBaseline='middle';
       c.font='bold '+Math.min(h*.061,w*.018)+'px "Segoe UI",sans-serif';
       c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#102039';c.fillStyle='white';
       c.strokeText(names[j],w*(j+.5)/3,26);c.fillText(names[j],w*(j+.5)/3,26);c.restore();
     }
   }else labels(0,0,w,h,height,widths[i],false)
 }
 return {draw,dispose:()=>tex.dispose()}
}
