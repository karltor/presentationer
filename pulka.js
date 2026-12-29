function sled(){
 $('body').innerHTML=`<svg viewBox="0 0 1200 425" aria-label="En pingvin åker pulka mot en hållplats">
 <defs><linearGradient id="winter" x2="0" y2="1"><stop stop-color="#b6e4f3"/><stop offset="1" stop-color="#fffdf8"/></linearGradient>
 <g id="tree"><path d="M0 0V-50" stroke="#674338" stroke-width="9"/><path d="M-36 -20L-20 -50H-29L0 -123 29 -50H20L36 -20Z" fill="#156365"/><path d="M-16 -84L0 -123 16 -84 4 -90 -4 -82Z" fill="white"/></g></defs>
 <rect width="1200" height="425" rx="26" fill="url(#winter)"/>
 <circle cx="955" cy="94" r="52" fill="#ffcf78"/>
 <path d="M0 280L237 79 366 210 521 110 750 260 980 141 1200 262V350H0Z" fill="#90b5c9"/>
 <path d="M148 154L237 79 312 155 245 126 222 159 203 134Z M445 160L521 110 599 161 536 144 519 160 500 141Z" fill="white"/>
 <path d="M0 256Q200 207 525 286T1200 213V417H0Z" fill="#ecf7fb"/>
 ${[20,96,273,319,688,1060,1166].map((x,i)=>'<use href="#tree" transform="translate('+x+' 286) scale('+(i%2?.74:1.28)+')"/>').join('')}
 <path d="M0 343H1200" stroke="#72afc4" stroke-width="5"/>
 <path d="M485 343V144" stroke="#264253" stroke-width="6"/><path d="M485 145H614L589 171 614 198H485" fill="#c13b16"/><text x="498" y="180" fill="white" font-size="24">BROMS</text>
 <path d="M920 343V141" stroke="#315265" stroke-width="8"/><rect x="801" y="92" width="238" height="57" rx="12" fill="#0c5160"/><text x="920" y="130" text-anchor="middle" fill="white" font-size="28">SKOLAN</text>
 <g id="rider"><ellipse cy="343" rx="87" ry="7" fill="#446c892e"/>
 <path d="M-72 317H65M-63 337H56Q88 336 87 310M-41 317V337M42 317V337" fill="none" stroke="#bb4520" stroke-width="9" stroke-linecap="round"/>
 <g id="bird"><ellipse cy="260" rx="47" ry="57" fill="#112d46"/><ellipse cx="13" cy="270" rx="31" ry="40" fill="#fffdf0"/>
 <circle cy="214" r="35" fill="#112d46"/><circle cx="16" cy="212" r="12" fill="white"/><circle cx="20" cy="211" r="5"/><path d="M30 212L61 222 29 228Z" fill="#f79517"/>
 <path d="M-35 235Q-75 217 -94 233M-31 235Q-11 248 31 237" stroke="#e34623" stroke-width="13" fill="none"/>
 <path d="M-34 201Q-39 155 5 163L32 196Z" fill="#df462a"/><circle cy="159" r="10" fill="white"/>
 <ellipse cx="34" cy="306" rx="23" ry="8" fill="#ffa12b"/><ellipse cx="-23" cy="262" rx="16" ry="32" transform="rotate(39 -23 262)" fill="#1e455d"/></g></g>
 <text id="verdict" x="600" y="399" text-anchor="middle" font-size="33" fill="#143a51"></text></svg>
 <div class="row"><button id="go" class="primary">Åk!</button><button id="grip">Stäng av friktionen</button><label>Fart <input id="velocity" type="range" min="180" max="450" step="10" value="300"></label><button id="again">Återställ</button></div>`;
 let grip=true,x,v,last,frame;
 function paint(){$('rider').setAttribute('transform','translate('+x+' 0)');$('bird').setAttribute('transform','rotate('+(x>=485&&v>0?(grip?14:-13):0)+' 0 316)')}
 function reset(){cancelAnimationFrame(frame);x=110;v=0;paint();$('verdict').textContent='';$('go').textContent='Åk!'}
 function tick(t){
 let dt=Math.min(.05,(t-last)/1000);last=t;
 while(dt>0){const h=Math.min(.003,dt),next=Math.max(0,v-(x>=485&&grip?104:0)*h);x+=(v+next)*h/2;v=next;dt-=h}
 paint();
 if(x>1300||v===0){$('verdict').textContent=x>1300?'Nästa hållplats … Norrköping?':Math.abs(x-920)<55?'Framme i tid!':x<920?'En bit kvar att gå.':'Oj, för långt!';return}
 frame=requestAnimationFrame(tick)
 }
 $('go').onclick=()=>{reset();v=+$('velocity').value;last=performance.now();$('go').textContent='Kör igen';frame=requestAnimationFrame(tick)};
 $('grip').onclick=()=>{grip=!grip;$('grip').textContent=grip?'Stäng av friktionen':'Slå på friktionen'};
 $('again').onclick=()=>{if(!grip)$('grip').click();$('velocity').value=300;reset()};reset();return ()=>cancelAnimationFrame(frame)
}
