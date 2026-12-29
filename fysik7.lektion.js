const slides=[
{id:'start',kind:'poster',title:'Fysik',sub:'Världens Äldsta Vetenskap',note:'Ta närvaro. Vad kunde människor undersöka långt innan det fanns laboratorier?',mount(s){$('body').innerHTML='<div class="cover"><h1>'+esc(s.title)+'</h1><span>'+esc(s.sub)+'</span></div>'}},
{id:'himmel',note:'Följ Merak genom Dubhe mot Polstjärnan. Följ sedan lodlinjen till horisonten. Hur kan vi kontrollera det på riktigt?',mount:sky},
{id:'bok',title:'Bokutdelning',text:'',note:'Dela ut böckerna.'},
{id:'vad',title:'Vad är fysik?',idea:'Vi försöker förstå hur naturen fungerar.',test:'Vi prövar våra idéer genom att mäta och observera.',note:'Hur kan vi testa om Polstjärnan står kvar? Låt eleverna föreslå sätt.',mount(s){
 let n=0;function show(){$('body').innerHTML=[s.idea,s.test].slice(0,n).map(t=>'<div class="idea">'+esc(t)+'</div>').join('')}
 action=()=>{if(n===2)return false;n++;show();return true};undo=()=>{if(!n)return false;n--;show();return true}
}},
{id:'av',title:'Vad händer om vi stänger av fysiken?',text:'',note:'Vilken naturlag skulle ni helst slippa i fem minuter?'},
{id:'mane',title:'Vart tar månen vägen?',note:'Pausa. Låt alla peka. Stäng av gravitationen och fortsätt. En modell visar vad vi räknar med. Hur kan vi pröva den? Storlekarna är överdrivna.',mount:orbit},
{id:'is',title:'Kan vi stanna i tid?',note:'Bromsen börjar verka vid flaggan. Prova sedan utan friktion. Jämför samma startfart. I modellen försummar vi luftmotstånd och antar konstant bromskraft när friktionen är på.',mount:sled},
{id:'class',title:'Classroom',text:'Öppna arbetsplanen',url:'https://classroom.google.com/',note:'Tryck E och klistra in kursens eller arbetsplanens länk. Visa var materialet finns.',mount(s){const a=document.createElement('a');a.textContent=s.text;a.className='launch primary';a.href=s.url.startsWith('https://')?s.url:'https://classroom.google.com/';a.target='_blank';a.rel='noopener';$('body').append(a)}},
{id:'plan',title:'Första terminen',one:'Ellära',two:'Värmelära',three:'Akustik',note:'Vad vill ni testa själva?',mount(s){$('body').innerHTML='<div class="labs">'+[s.one,s.two,s.three].map(t=>'<figure><div></div><figcaption>'+esc(t)+'</figcaption></figure>').join('')+'</div>'}},
{id:'spel',title:'På rätt spår',text:'Starta Vardagsfysik',note:'Lobbyn öppnas i en ny flik. Gå tillbaka hit efter spelet.',mount(s){
 $('body').innerHTML='<button class="launch primary" id="launch">'+esc(s.text)+'</button>';
 $('launch').onclick=()=>{const tab=window.open('about:blank','_blank');if(!tab){$('launch').textContent='Tillåt popupfönster och försök igen';return}
 try{tab.sessionStorage.setItem('fysik7-start',Date.now())}catch{}
 tab.opener=null;tab.location.replace('https://karltor.github.io/On-Track/fysik7.html')}
}},
{id:'slut',title:'Tack för lektion 1!',text:'Nästa lektion börjar vi med ellära.',note:'Avsluta lektionen.'}
];
decks.push({id:'fysik7',subject:'Fysik',grade:'7',title:'Fysik - Världens Äldsta Vetenskap',duration:'Lektion 1',info:'Stjärnhimlen, månens bana, friktion och På rätt spår.',slides,final:9});
