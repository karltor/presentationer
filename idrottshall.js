function hall(type,slide){
 const sound=type===2;
 $('body').innerHTML=`<svg viewBox="0 0 1120 310" role="img" aria-label="Idrottshall med boll, glidande puck, klocka och resultattavla">
 <defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#324775"/><stop offset="1" stop-color="#54749b"/></linearGradient>
 <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#d89962"/><stop offset="1" stop-color="#ffce88"/></linearGradient>
 <pattern id="bars" width="32" height="210" patternUnits="userSpaceOnUse"><path d="M1 0V210" stroke="#799abb" opacity=".27"/></pattern></defs>
 <g id="room"><rect width="1120" height="310" rx="18" fill="url(#wall)"/><path fill="url(#bars)" d="M0 0H1120V210H0Z"/>
 <path fill="url(#floor)" d="M0 210H1120V296Q1120 310 1106 310H14Q0 310 0 296Z"/>
 <path d="M0 210H1120M0 240H1120M0 282H1120M130 210L0 310M350 210L283 310M770 210L837 310M990 210L1120 310" stroke="#ab6849" opacity=".5" fill="none"/>
 <g stroke="#fff4cc" stroke-width="4" fill="none"><ellipse cx="560" cy="260" rx="146" ry="33"/><path d="M560 210V310M0 225H1120"/></g>
 <path d="M0 204H1120" stroke="#18284e" stroke-width="12"/>
 <g fill="#bee1f4" stroke="#1b2c52" stroke-width="7"><path d="M53 40H248V156H53Z M150 40V156 M53 98H248"/><path d="M872 40H1067V156H872Z M970 40V156 M872 98H1067"/></g>
 <path d="M56 126L135 75L216 153H56ZM876 154L1002 68L1063 117V154Z" fill="#699bab"/>
 <rect x="441" y="39" width="238" height="100" rx="10" fill="#15203e" stroke="#8293bf" stroke-width="4"/>
 <g id="power"><path d="M90 10H350M430 10H690M770 10H1030" stroke="#fffbcf" stroke-width="12"/>
 <text x="560" y="110" text-anchor="middle" fill="#c5f96c" font-family="monospace" font-size="63" font-weight="bold">07:00</text></g>
 <g transform="translate(769 96)"><circle r="33" fill="#162745"/><circle r="27" fill="#f35f54"/><circle r="6" fill="#fff1cd"/><g id="waves" stroke="#ffe998" stroke-width="5" fill="none"><path d="M39 -22Q55 0 39 22M51 -32Q75 0 51 32"/></g></g>
 <g id="ball"><circle r="21" fill="#ff793d" stroke="#512e32" stroke-width="3"/><path d="M0 -21V21M-21 0H21M-14 -15Q0 0 -14 15M14 -15Q0 0 14 15" stroke="#512e32" stroke-width="2.5" fill="none"/></g>
 <g id="puck"><rect x="-32" y="-13" width="64" height="17" rx="7" fill="#111a33"/><ellipse cy="-12" rx="32" ry="7" fill="#435271"/><ellipse cy="-12" rx="18" ry="4" fill="#c5f96c"/></g></g></svg>
 <div class="row"><button id="switch" class="primary"></button><button id="play" ${type===4?"hidden":""}>${['Knuffa pucken','Släpp bollen','Ring i klockan','Testa tavlan','Titta igen'][type]}</button>
 ${type===0?'<label>Fart <input id="speed" type="range" min="0.5" max="1.5" step="0.25" value="1"></label>':''}</div><p id="result" aria-live="polite"></p>`;
 let off=false,frame,ctx;
 function reset(){
 cancelAnimationFrame(frame);$('ball').setAttribute('transform',type===1?'translate(334 47)':'translate(334 211)');
 $('puck').setAttribute('transform','translate(76 273)');$('waves').style.opacity=0;
 $('power').style.opacity=off&&type===3?0:1;$('room').style.opacity=off&&type===4?0:1;
 $('switch').textContent=(off?'Slå på ':'Stäng av ')+slide[0];
 $('result').textContent=off?slide[3]:slide[2]
 }
 function run(){
 reset();const start=performance.now(),v=Number($('speed')?.value||1);
 if(sound&&!off&&(window.AudioContext||window.webkitAudioContext)){
 ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();
 for(const freq of [830,1290,1920]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;g.gain.value=.045;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+1);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+1)}
 }
 function draw(now){
 let t=(now-start)/1000;
 if(type===0){const u=Math.min(t,off?10:320*v/140),x=76+320*v*u-(off?0:70*u*u);$('puck').setAttribute('transform','translate('+x+' 273)');if(x>1155||t>u)return}
 else if(type===1){const y=Math.min(232,47+(off?0:185*t*t*v*v));$('ball').setAttribute('transform','translate(334 '+y+')');if(y>=232||off)return}
 else if(type===2){$('waves').style.opacity=off?0:Math.max(0,1-t);if(t>=1)return}
 else if(type===3){$('power').querySelector('text').textContent=t<1?'07:01':'07:00';if(t>=1)return}
 else return;
 frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
 }
 $('switch').onclick=()=>{off=!off;run()};$('play').onclick=run;reset();
 return ()=>{cancelAnimationFrame(frame);ctx?.close()}
}


