function page(title,note,html='',mount){return {title,tag:'',note,html,mount}}
const slides=[
 page('','Ta närvaro. Låt bilden ligga kvar medan gruppen landar. Fråga vad människor kunde undersöka långt innan det fanns skolor eller laboratorier.','<div class="cover"><h1>Fysik</h1><span>Världens Äldsta Vetenskap</span></div>'),
 page('','Känner någon igen mönstret? Visa linjen från Merak genom Dubhe mot Polstjärnan. Spola fram tiden. Vad verkar stå nästan still? Hur kan vi kolla det på riktigt? Förslag: titta från samma plats med ett tak som riktmärke vid två olika tidpunkter. Kartan visar en förenklad vy mot norr.','',sky),
 page('Bokutdelning','Dela ut böckerna.'),
 page('Vad är fysik?','Återvänd till himlen. Hur kan vi veta om en förklaring stämmer? Låt två elever resonera. Fysik handlar om att förstå hur naturen fungerar genom idéer som vi kan pröva.'),
 page('Kan du flytta tummen utan att röra den?','Visa själv. Håll tummen på armlängds avstånd framför ett märke på väggen. Blunda med ett öga i taget. Håll huvudet och handen stilla. Låt den som vill bara observera eller lyssna.'),
 page('Vad händer om tummen är närmare?','Låt alla förutsäga först. Flytta tummen närmare ansiktet. Växla öga igen med samma riktmärke. Vad ändrade vi? Vad höll vi lika? Den närmare tummen ser ut att hoppa längre mot bakgrunden.'),
 page('Vad såg vi?','Skilj på ”tummen såg ut att flytta sig” och ”tummen flyttade sig”. Två olika platser att titta från ger olika vyer. Astronomer kan på liknande sätt jämföra stjärnors lägen från två platser längs jordens bana.','<aside>Vad tror vi att det beror på?</aside>'),
 page('Vad händer om vi stänger av fysiken?','Vi kan inte stänga av jordens dragningskraft i verkligheten. Men vi kan programmera en värld där det går. Be klassen visa med armen hur de tror att månen rör sig.'),
 page('Vart tar månen vägen?','Starta. Pausa vid valfri punkt. Be alla peka. Stäng av gravitationen och starta igen. Jämför den orangea banan med den streckade. Utan kraft fortsätter månen rakt fram med samma hastighet. Testa från ett annat läge. Modellen har en stilla jord, en cirkulär startbana och inga andra himlakroppar. Storlekarna är överdrivna. Kameran zoomar ut.','',orbit),
 page('Bevisade vi det nu?','Jag hade kunnat programmera månen att göra en volt. Vad skiljer detta från tumförsöket? En modell visar vad som följer av våra antaganden. För att pröva modellen jämför vi dess förutsägelser med verkliga observationer, till exempel månens position nästa natt.'),
 page('Vad är fysik?','Knyt ihop himlen, tummen och månen. Be en elev ge ett exempel på varje steg. Att byta förklaring när man hittar nya belägg är en styrka.','<aside>Förutsäg. Undersök. Ompröva.</aside>'),
 page('Classroom','Öppna klassens kurs. Visa arbetsplanen, första uppgiften och hur eleverna hittar tillbaka. Låt dem öppna planen själva.','<a class="primary" href="https://classroom.google.com/" target="_blank" rel="noopener">Öppna arbetsplanen via Classroom ↗</a>'),
 page('Första terminen','Visa ordningen i arbetsplanen. Fråga vad eleverna själva vill veta om el, värme och ljud.','<aside>1 &nbsp; Ellära<br>2 &nbsp; Värmelära<br>3 &nbsp; Akustik</aside>')
];
const final=slides.length;

slides.push({tag:'På rätt spår  /  Vardagsfysik',title:'Vilken pryl söker vi?',html:'<aside>Gissa i par.</aside><div class="row"><details><summary>Spelpaket</summary><button id="copy">Kopiera JSON</button><a href="https://karltor.github.io/On-Track/" target="_blank" rel="noopener">Öppna På rätt spår ↗</a><button id="save">Hämta JSON</button></details></div>',next:'Spela på tavlan →',note:'Välj antingen projektorn med Nästa eller kopiera paketet och välj Klistra in JSON i På rätt spår. Kör så många frågor ni hinner. På tavlan kan ni hoppa till avslutningen efter varje fråga.',mount(){
 const data=JSON.stringify(game,null,2);$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(data);$('copy').textContent='Kopierat!'}catch{$('copy').textContent='Hämta JSON i stället'}};
 $('save').onclick=()=>{const a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(data);a.download='vardagsfysik.json';a.click()}
}});
game.boards.forEach((q,n)=>slides.push({tag:'På rätt spår  /  '+(n+1)+' av '+game.boards.length,title:'Vad är jag?',note:'Låt paren låsa sin gissning på papper. Efter svaret får de förklara en ledtråd med egna ord.',mount(){
 let step=0;
 function show(){
 $('body').innerHTML=(step===5?'<strong class="clue">'+q.answer+'</strong><aside>Vilken ledtråd avslöjade det?</aside>':'<b>'+(10-step*2)+' poäng</b><p class="clue">'+q.clues[step]+'</p>')+'<div class="row">'+(step<5?'<button id="answer">Visa svar</button>':'')+'<button id="end">Till avslutningen</button></div>';
 $('next').textContent=step===5?(n===game.boards.length-1?'Avsluta spelet':'Nästa pryl →'):step===4?'Visa svar':'Ny ledtråd →';
 if(step<5)$('answer').onclick=()=>{step=5;show()};$('end').onclick=()=>{i=slides.length-1;render()}
 }
 action=()=>{if(step===5)return false;step++;show();return true};undo=()=>{if(!step)return false;step--;show();return true};show()
}}));

slides.push(page('Hur skulle vi kunna ta reda på det?','Låt någon formulera en fråga om naturen. Be en kamrat föreslå hur man skulle kunna undersöka den.'));
decks.push({subject:'Fysik',grade:'7',title:'Fysik - Världens Äldsta Vetenskap',duration:'30 till 40 min',info:'Stjärnhimlen, månens bana och På rätt spår.',slides,final});
