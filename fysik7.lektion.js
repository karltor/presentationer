let classroomTab, classroomUrl;
const slides=[
{id:'start',kind:'poster',title:'Fysik',sub:'Världens Äldsta Vetenskap',note:'Ta närvaro. Vad kunde människor undersöka långt innan det fanns laboratorier?',mount(s){$('body').innerHTML='<div class="cover"><h1>'+esc(s.title)+'</h1><span>'+esc(s.sub)+'</span></div>'}},
{id:'himmel',label:'Karlavagnen och Polstjärnan',note:'Följ Merak genom Dubhe mot Polstjärnan. Följ sedan lodlinjen till horisonten. Hur kan vi kontrollera det på riktigt?',mount:sky},
{id:'bok',title:'Bokutdelning',text:'',note:'Dela ut böckerna.'},
{id:'vad',title:'Vad är fysik?',idea:'Vi försöker förstå hur naturen fungerar.',test:'Vi prövar våra idéer genom att mäta och observera.',note:'Hur kan vi testa om Polstjärnan står kvar? Låt eleverna föreslå sätt.',mount(s){
 let n=0;function show(){$('body').innerHTML=[s.idea,s.test].slice(0,n).map(t=>'<div class="idea">'+esc(t)+'</div>').join('')}
 action=()=>{if(n===2)return false;n++;show();return true};undo=()=>{if(!n)return false;n--;show();return true}
}},
{id:'av',title:'Vad händer om vi stänger av fysiken?',text:'',note:'Vilken naturlag skulle ni helst slippa i fem minuter?'},
{id:'mane',title:'Vart tar månen vägen?',note:'Pausa. Låt alla peka. Stäng av gravitationen och fortsätt. En modell visar vad vi räknar med. Hur kan vi pröva den? Storlekarna är överdrivna.',mount:orbit},
{id:'is',title:'Kan vi stanna i tid?',note:'Bromsen börjar verka vid den röda linjen. Prova sedan utan friktion. Jämför samma startfart. I modellen försummar vi luftmotstånd och antar konstant bromskraft när friktionen är på.',mount:slope},
{id:'elektron',title:'Vad händer om alla elektroner försvinner?',note:'Låt klassen välja föremål. Vem tror att det knappt skulle märkas? Pausa när bara plusladdningarna är kvar. Varifrån kommer energin?\n\nAtt skilja laddningarna åt kräver enormt arbete. Vi tänker oss att elektronerna flyttas oändligt långt bort. Klassisk modell av ett jämnt laddat klot, U = 3kQ²/(5R). Gem 1 g, radie 1,5 cm. Boll 57 g, 3,35 cm. Elsparkcykel 15 kg, 50 cm. Antagen andel protoner bland nukleonerna är 0,465, 0,54 och 0,50. Form och sammansättning är grovt förenklade.\n\nChicxulub ≈ 10²³ J enligt Morgan m.fl., Nature Reviews Earth & Environment (2022), doi 10.1038/s43017-022-00283-y. Vid så extrema fält brister den klassiska modellen. Laddning skulle neutraliseras. Krater och mängd utkastat material är illustrativa. På kartan har vi saktat ner förloppet. Glöden och den ljusa ringen visar en tänkt utveckling. Ljus, het gas och en tryckvåg når inte fram samtidigt. Varken tider eller gränser på kartan är beräknade.\n\nPausa när ni ser Linköping. Vad tror ni händer härnäst? Dra i tidsreglaget för att stanna upp. Vrid jorden med musen och zooma med scrollhjulet. Flykthastigheten vid jordytan är cirka 11,2 km/s.',mount:charge},
{id:'class',title:'Classroom',text:'Öppna Classroom',url:'https://classroom.google.com/',note:'Visa flödet, hur du lägger upp uppgifter och var arbetsplanen finns. Tryck E för att ändra kurslänken.',mount(s){const a=document.createElement('a');a.textContent=s.text==='Öppna arbetsplanen'?'Öppna Classroom':s.text;a.className='launch primary';a.href=s.url.startsWith('https://')?s.url:'https://classroom.google.com/';a.target='_blank';a.rel='noopener';
 if(a.origin==='https://classroom.google.com'){
   a.id='classroom';
   a.onclick=e=>{
     if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey)return;
     if(classroomUrl===a.href&&classroomTab&&!classroomTab.closed){e.preventDefault();classroomTab.focus();return}
     const win=window.open('about:blank','_blank');
     if(win){e.preventDefault();win.opener=null;win.location.replace(a.href);classroomTab=win;classroomUrl=a.href}
   }
 }
 $('body').append(a)}},
{id:'plan',title:'Första terminen',one:'Ellära',two:'Värmelära',three:'Akustik',note:'Vad vill ni testa själva?',mount(s){$('body').innerHTML='<div class="labs">'+[s.one,s.two,s.three].map(t=>'<figure><div></div><figcaption>'+esc(t)+'</figcaption></figure>').join('')+'</div>'}},
{id:'spel',title:'På rätt spår',text:'Starta Vardagsfysik',note:'Lobbyn öppnas i en ny flik. Gå tillbaka hit efter spelet.',mount(s){
 $('body').innerHTML='<button class="launch primary" id="launch">'+esc(s.text)+'</button>';
 $('launch').onclick=()=>{const tab=window.open('about:blank','_blank');if(!tab){$('launch').textContent='Tillåt popupfönster och försök igen';return}
 try{tab.sessionStorage.setItem('fysik7-start',Date.now())}catch{}
 tab.opener=null;tab.location.replace('https://karltor.github.io/On-Track/fysik7.html')}
}},
{id:'slut',title:'Tack för lektion 1!',text:'Nästa lektion börjar vi med ellära.',note:'Avsluta lektionen.'}
];
decks.push({id:'fysik7',subject:'Fysik',grade:'7',title:'Fysik - Världens Äldsta Vetenskap',duration:'Lektion 1',info:'Stjärnhimlen, månens bana, friktion och På rätt spår.',slides,final:10});
