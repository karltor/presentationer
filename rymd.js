function sky(){
 $('body').innerHTML=`<svg id="sky" viewBox="0 0 1100 490" aria-label="Stjärnkarta med Karlavagnen och Polstjärnan">
 <defs><radialGradient id="halo"><stop stop-color="#f8a542"/><stop offset="1" stop-color="#f8a542" stop-opacity="0"/></radialGradient></defs>
 <g fill="none" stroke="#ccdae1" stroke-dasharray="4 7">${[130,260,390,520].map(r=>'<circle cx="260" cy="256" r="'+r+'"/>').join('')}</g>
 <g id="stars"></g><text x="114" y="185" font-size="32" fill="#133956">Polstjärnan</text>
 <text x="692" y="478" font-size="32" fill="#133956">Karlavagnen</text></svg>
 <div class="row"><button id="point">Visa vägen</button><button id="turn">Spola fram tiden</button></div>`;
 const catalog=[[11.03,56.38],[11.06,61.75],[12.257,57.03],[11.897,53.69],[12.9,55.96],[13.398,54.925],[13.792,49.31],[2.53,89.26]];
 let angle=0,lines=false,frame,prev=0;
 function draw(){
 const pts=catalog.map(([ra,dec])=>{let a=(11.03-ra)*Math.PI/12+.42+angle,r=(90-dec)*12;return [260+r*Math.cos(a),256+r*Math.sin(a)]});
 const path=ids=>ids.map(k=>pts[k].join(',')).join(' ');
 $('stars').innerHTML='<polyline fill="none" stroke="#336680" stroke-width="4" points="'+path([0,1,2,3,0])+'"/><polyline fill="none" stroke="#336680" stroke-width="4" points="'+path([2,4,5,6])+'"/>'+(lines?'<polyline fill="none" stroke="#b3490b" stroke-dasharray="11 9" stroke-width="5" points="'+path([0,1,7])+'"/>':'')+pts.map(([x,y],k)=>`<g transform="translate(${x} ${y})">${k===7?'<circle r="49" fill="url(#halo)"/>':''}<circle r="12" fill="#fffcf5"/><path d="M0 -19 Q2 -2 17 0 Q2 2 0 19 Q-2 2 -17 0 Q-2 -2 0 -19" fill="${k===7?'#953d09':'#0a3857'}"/><circle r="7" fill="#10273c"/></g>`).join('')
 }
 $('point').onclick=()=>{lines=!lines;$('point').textContent=lines?'Dölj vägen':'Visa vägen';draw()};
 $('turn').onclick=()=>{cancelAnimationFrame(frame);prev=0;const target=angle===0?-.145:0,from=angle;
 function tick(t){prev||=t;const u=Math.min(1,(t-prev)/2300);angle=from+(target-from)*(.5-.5*Math.cos(Math.PI*u));draw();if(u<1)frame=requestAnimationFrame(tick);else{$('turn').textContent=target?'Spola tillbaka':'Spola fram tiden';angle=target}}
 frame=requestAnimationFrame(tick)};
 draw();return ()=>cancelAnimationFrame(frame)
}
