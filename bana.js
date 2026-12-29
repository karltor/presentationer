function orbit(){
 $('body').innerHTML=`<svg viewBox="0 0 1100 420" aria-label="Månens bana sedd ovanifrån">
 <defs>
 <radialGradient id="ocean" cx=".28" cy=".2" r=".79"><stop stop-color="#7ed9f3"/><stop offset=".7" stop-color="#1677ae"/><stop offset="1" stop-color="#102c57"/></radialGradient>
 <radialGradient id="rock" cx=".28" cy=".2" r=".78"><stop stop-color="#fff5c8"/><stop offset=".55" stop-color="#c5b194"/><stop offset="1" stop-color="#5a514f"/></radialGradient>
 <clipPath id="earthclip"><circle r="56"/></clipPath></defs>
 <g transform="translate(550 210)" id="world">
 <circle r="172" stroke="#7993a5" fill="none" stroke-width="2.5" stroke-dasharray="7 7"/>
 <path id="trail" fill="none" stroke="#c34e10" stroke-width="4" stroke-linecap="round"/>
 <circle r="61" fill="#b9e8ef"/><circle r="56" fill="url(#ocean)"/>
 <g clip-path="url(#earthclip)" fill="#90be76"><path d="M-50 -40L-23 -50 -17 -31 -32 -27 -22 -12 -38 1 -58 -4ZM-31 6L-16 0 1 11 -9 24 -14 42 -27 29ZM10 -51L58 -20 36 -8 19 -17 9 -3 -5 -12 7 -26ZM8 -5L32 2 22 26 10 34 8 15 -2 6Z"/><path d="M-55 -17Q-30 -29 18 -15 M-48 24Q-20 13 54 28" fill="none" stroke="white" opacity=".53" stroke-width="5"/></g>
 <g id="moon"><circle r="20" fill="url(#rock)"/><g fill="#635446" opacity=".4"><circle cx="-6" cy="-7" r="5"/><circle cx="7" cy="3" r="4"/><circle cx="-6" cy="10" r="3"/></g></g></g>
 <text x="30" y="52" font-size="29" fill="#0b5056" id="status"></text>
 </svg><div class="row"><button id="run">Starta</button><button class="primary" id="gravity">Stäng av gravitationen</button><button id="reset">Börja om</button><label>Tempo <input id="tempo" type="range" min="0.15" max="2" step=".05" value="1"></label></div>`;
 let x,y,vx,vy,on,running,last,frame,trail,time;
 function draw(){
 const scale=Math.min(1,510/(Math.abs(x)+22),205/(Math.abs(y)+22));
 $('world').setAttribute('transform','translate(550 210) scale('+scale+')');
 $('moon').setAttribute('transform','translate('+x+' '+y+')');
 $('trail').setAttribute('d',trail.join(' '));
 $('run').textContent=running?'Pausa':'Starta';
 $('gravity').textContent=on?'Stäng av gravitationen':'Slå på gravitationen';
 $('status').textContent=on?'Gravitation på':'Gravitation av'
 }
 function reset(){cancelAnimationFrame(frame);x=0;y=-172;vx=172;vy=0;on=true;running=false;last=time=0;trail=['M0 -172'];draw()}
 function tick(t){
 let dt=Math.min(.05,(t-last)/1000)*Number($('tempo').value)*.64;last=t;
 while(dt>0){const h=Math.min(.003,dt),a=on?172**3/Math.hypot(x,y)**3:0;vx-=x*a*h;vy-=y*a*h;x+=vx*h;y+=vy*h;dt-=h;time+=h}
 if(time>.024){trail.push('L'+x.toFixed(2)+' '+y.toFixed(2));time=0;if(trail.length>450){trail.shift();trail[0]=trail[0].replace('L','M')}}
 if(Math.hypot(x,y)>1050)running=false;
 draw();if(running)frame=requestAnimationFrame(tick)
 }
 function toggle(){if(Math.hypot(x,y)>1050)reset();running=!running;cancelAnimationFrame(frame);last=performance.now();if(running)frame=requestAnimationFrame(tick);draw()}
 $('run').onclick=toggle;$('reset').onclick=reset;$('gravity').onclick=()=>{on=!on;draw()};reset();return ()=>cancelAnimationFrame(frame)
}
