// En rad per klick. **...** är det eleverna ska anteckna.
const slides=[];
const refs={
 optik:'https://openstax.org/books/physics/pages/16-key-equations',
 syn:'https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/refractive-errors/types-refractive-errors',
 risk:'https://www.fda.gov/radiation-emitting-products/laser-products-and-instruments/frequently-asked-questions-about-lasers'
};
const alt={
 56:'Ett solsegel fångar upp ljus från solen',
 6:'En tänd lampa',
 8:'Ljusets väg böjs nära solen',
 9:'Överblick över en butik i en välvd spegel',
 10:'Den ljusa ringen runt ett svart håls skugga',
 14:'Rött ljus från äpplet och grönt ljus från bladet når ögat',
 16:'Sugrör i ett vattenglas',
 17:'En välvd trafikspegel vid en väg',
 18:'Strålar från en lampa under vattenytan',
 23:'En stjärnhimmel',
 27:'Vattenytan sedd underifrån av en dykare',
 28:'Galaxer i ett litet område på himlen',
 29:'Utsikt genom ett dörröga',
 33:'Film om laser och brandrisk',
 34:'En lysande urladdningslampa',
 35:'Film om ljus',
 36:'Lasergravering i metall',
 37:'Ett förstorat björndjur i elektronmikroskop',
 38:'En ficklampa med en ljuskägla',
 42:'Stjärnkikare och mikroskop',
 43:'Konvex och konkav lins bredvid varandra',
 46:'Laserbehandling av ett öga',
 48:'Förenklad skalmodell av en kolatom',
 49:'Ett öga förstorat genom ett förstoringsglas',
 51:'Sugrörets verkliga och skenbara läge',
 52:'Film om laser som tar bort rost'
};
function chapter(id,title,note){add(id,title,null,'',note,{layout:'chapter',chapter:true})}
function lab(id,title,mode,text,note){add(id,title,null,text,note,{mode,layout:'lab'})}
function wide(id,title,pic,text,note,extra){add(id,title,pic,text,note,{layout:'wide',...extra})}
function data(id,title,rows,text,note){add(id,title,null,text,note,{rows,tableText:rows.map(r=>r.join(' | ')).join('\n'),layout:'data'})}
function add(id,title,pic,text,note,extra={}){
 slides.push({id,title,pic,text,note,kind:'optik '+(id==='fiber'?'cable ':id==='sammanfattning'?'recap ':'')+(extra.rows?'evidence ':'')+(['plan','laser','atom','manen','mars','parabol','hastighet','fiber','stall','narsyn','oversyn'].includes(extra.mode)?'sequence ':'')+(extra.layout||(pic?'split':'plain')),mount:show,single:!!extra.mode&&extra.mode!=='samman',...extra})
}
function menu(){
 if(reading)return ()=>{};
 const button=document.createElement('button'),dialog=document.createElement('dialog');
 button.id='op-jump';button.textContent='Avsnitt';dialog.id='op-menu';
 dialog.setAttribute('aria-label','Optik, välj avsnitt');
 $('copy').before(button);document.body.append(dialog);
 const chapters=slides.map((s,n)=>s.chapter?n:-1).filter(n=>n>=0);
 for(const n of chapters){
  const b=document.createElement('button');b.textContent=(n+1)+'. '+slides[n].title;
  if(n===chapters.filter(x=>x<=i).at(-1))b.setAttribute('aria-current','true');
  b.onclick=()=>{dialog.close();i=n;render()};dialog.append(b)
 }
 button.onclick=()=>dialog.showModal();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 return ()=>{button.remove();dialog.remove()}
}
function show(s){
 const root=$('body'),closeMenu=menu();
 let demo,table;
 const remove=()=>{demo?.dispose?.();closeMenu()};
 if(s.layout==='chapter')return remove;
 const lines=s.text.split('\n').filter(Boolean);
 const preview=s.rows&&s.id!=='reflektionsdata';
 let step=preview?-1:Math.min(s.first||0,Math.max(0,lines.length-1));
 const html=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
 if(s.pic){
  const media=document.createElement('div');media.className='media';
  for(const id of [s.pic].flat()){
   const img=new Image();img.src=optikBilder[id];img.alt=alt[id];if(id===6)img.className='bulb';
   if(s.video){const a=document.createElement('a');a.target='_blank';a.rel='noopener';a.href=s.url;a.append(img);media.append(a)}
   else media.append(img)
  }
  root.append(media)
 }
 if(s.rows){
  table=document.createElement('table');table.className='results';
  const rows=s.tableText.split('\n').filter(Boolean).map(r=>r.split('|').map(v=>v.trim()));
  for(const [j,row] of rows.entries()){
   const tr=table.insertRow();
   for(const v of row){const cell=document.createElement(j?'td':'th');cell.textContent=v;tr.append(cell)}
  }
  root.append(table)
 }
 if(s.mode||preview){
  const box=document.createElement('div');box.className='experiment';root.append(box);demo=optikLab(box,s.mode||s.id)
 }
 if(lines.length||s.url){
  const words=document.createElement('div');words.className='words';root.append(words);
  for(const t of lines){const d=document.createElement('div');
   if(s.id==='termin'){
    const [week,...rest]=t.split('|');const stamp=document.createElement('span');stamp.textContent=week;
    d.append(stamp,rest.join(' '));
   }else d.innerHTML=html(t);
   words.append(d)}
  if(s.url&&/^https?:\/\//.test(s.url)){
   const a=document.createElement('a');a.textContent=s.sub;a.href=s.url;a.target='_blank';a.rel='noopener';words.append(a)
  }
  const visible=()=>{
   if(preview){
    table.hidden=step<0;
    root.querySelector('.experiment').hidden=step>=0;
   }
   demo?.step?.(step);
   [...words.querySelectorAll('div')].forEach((el,k)=>{
   const hide=(s.single||s.id==='slutsats')?k!==step:k>Math.max(0,step);el.classList.toggle('wait',hide);el.setAttribute('aria-hidden',hide);el.classList.toggle('shown',!hide)
   });
  };
  action=()=>{if(step>=lines.length-1)return false;step++;visible();return true};
  undo=()=>{if(step<=(preview?-1:(s.first||0)))return false;step--;visible();return true};
  visible()
 }
 return remove
}
add('start','Optik',49,'Fysik åk 9','Vad händer med ögat bakom förstoringsglaset? Fråga vad eleverna tror att linsen gör med ljuset. Använd Avsnitt i överkanten för att hoppa mellan lektioner. Pil höger visar nästa rad. Med E kan du redigera texten. Lägg ** runt det som ska antecknas.',{layout:'split opening',chapter:true});
add('termin','Terminens upplägg',null,'v. 2–5|Optik och skriftligt digitalt labbprov\nv. 6–12|Kärnfysik med delprov i källkritik och resonemang\nv. 8|Sportlov 22–26 februari\nv. 13|Påsklov 29 mars–2 april\nv. 14–15|Astronomi och repetition inför NO-provet\nv. 16|Nationellt prov i NO tisdag 20 april kl. 9.00\nv. 17–23|Astronomi med prov om vi inte får fysik i NP\nv. 23|Skolavslutning torsdag 10 juni','Vårterminen 2027. Arbetsområdenas veckor är preliminära. Kärnfysikprovet gäller dels informationssökning och källkritik, dels begrepp och resonemang. Enligt den ursprungliga planen blir det astronomiprov om skolan inte får fysik i NP. Studiedagar 7–8 januari och 7 april. Ledigt även 26 mars och 6–7 maj.\nhttps://www.nyamunken.se/vardnadshavare/lasarsplanering/\nhttps://www.skolverket.se/prov-och-bedomning/nationella-prov/provdatum/provdatum-for-grundskola-sameskola-specialskola',{layout:'term'});
add('ljus','Vad är ljus?',56,'Vad får seglet att röra sig i rymden?\n**Ljus kan bete sig som både vågor och partiklar.**\nLjusets partiklar kallas fotoner.\nFotoner har ingen massa men kan ändå knuffa på seglet.\nI vakuum går ljuset ungefär 300 000 km på en sekund.','Börja med seglet. Vad skulle kunna driva en farkost där det inte blåser? Låt eleverna föreslå idéer innan du visar nästa rad. När fotoner reflekteras överför de rörelsemängd. Fotoner har ingen vilomassa. Bilden av solseglet är en illustration.',{layout:'split sail'});
lab('manen','Hur snabbt når ljuset månen?','manen','**I vakuum färdas ljus ungefär 300 000 km/s.**','Skicka en ljuspuls och räkna högt. Tur och retur tar ungefär 2,51 sekunder. Avståndet mellan jordens och månens ytor är här cirka 376 300 km, med cirka 384 400 km mellan centrum. Storlekarna är överdrivna. Klicka på Realtid för slow motion.');
lab('mars','Hur länge får vi vänta på svar från Mars?','mars','Hur lång tid tar resan dit och tillbaka?','Exempel vid kort avstånd, 54,6 miljoner km. Ungefär 3 min 2 s enkel väg och 6 min 4 s tur och retur vid direkt svar. Avståndet varierar. Klockan visar sekunderna som skulle gå i verkligheten. Visningen startar 30 gånger snabbare. Klicka på hastigheten för realtid. Planeterna är förstorade.');
add('gravitation','Går ljus alltid rakt fram?',8,'I luft går ljuset oftast rakt fram.\nGravitation kan böja ljusets väg.','Jämför med en linjal. Böjningen i teckningen är kraftigt överdriven. I modellen för geometrisk optik beskriver vi ljus med strålar.');
add('svart-hal','Hur kan vi se ett svart hål?',10,'Vad är det som lyser?\nVi ser ljus från het materia runt hålet.','Den mörka delen är det svarta hålets skugga. Ljus som passerar nära kan böjas kraftigt. Ljus inifrån händelsehorisonten når oss inte.');
add('apple','Varför är äpplet rött?',14,'**Vitt ljus innehåller många färger.**\nÄpplet reflekterar mest rött ljus.\n**Att absorbera är att ta upp energi.**','Följ ljuset från solen via skalet till ögat. Fråga först vilken färg som når ögat från bladet. Vad skulle förändras om bara blått ljus träffade äpplet?');
add('svart-vitt','Vitt och svart',6,'**En vit yta reflekterar det mesta av det synliga ljuset.**\n**En svart yta absorberar det mesta.**','Använd lampan mot den svarta bakgrunden för att skilja en ljuskälla från en belyst yta. Be eleverna jämföra vita och svarta plagg i solsken.');
lab('vaglangd','Vad skiljer rött ljus från blått?','farg','**Rött ljus har längre våglängd än blått ljus.**','Dra vågen i sidled eller dra punkten längs färgbandet. Räkna hur många vågtoppar som ryms. En nanometer är en miljarddels meter. Färgbandet är ungefärligt och visar bara en del av det synliga området.');
lab('spektrum','Vilket ljus kan vi se?','spektrum','**Synligt ljus är en liten del av det elektromagnetiska spektrumet.**','Den smala färgremsan förstoras nedanför. Röda och violetta nyanser ligger innanför gränserna. Infrarött och ultraviolett ligger utanför. Gränserna är ungefärliga och bredden på områdena är inte skalenlig.');
add('las-ljus','Ljus och färg',null,'Läs s. 182–183.\nTesta dig själv på s. 186, uppgift 1–4.','Extrauppgifter finns i Classroom enligt det ursprungliga upplägget.',{first:1});

chapter('reflektion','Ljusets reflektion','Varför ser vi oss själva i en spegel men inte i en vit vägg?');
lab('reflektionslagen','Reflektionslagen','plan','Vad händer när ljus träffar spegeln?\nDen infallande strålen träffar spegeln.\n**Normalen står vinkelrätt mot spegeln.**\nInfallsvinkeln mäts från normalen.\nÅt vilket håll går strålen nu?\nÄven reflektionsvinkeln mäts från normalen.\n**Infallsvinkeln är lika stor som reflektionsvinkeln.**','Gå fram med högerpil eller knappen. Be klassen förutsäga riktningen innan du visar den reflekterade strålen. Dra i ljuskällan och jämför 20°, 45° och 70°. Börja om för att upprepa stegen.');
add('undersokning','Undersökning av reflektionslagen',null,'Läs instruktionen. Vad tror du händer när vinkeln ökar?\nSkriv en hypotes och motivera den.\nRikta ljuset mot spegeln och mät båda vinklarna.\nSamla mätvärdena i en tabell.\nSkriv en slutsats. Fick du det resultat du väntade dig?','Praktisk träning i par. Använd strållåda, plan spegel, papper och gradskiva. Markera träffpunkten och rita normalen. Ändra bara infallsvinkeln, gör minst tre mätningar. Övningen bedöms inte som praktiskt prov.',{layout:'task'});
data('reflektionsdata','Vad visar mätningarna?',[['Infallsvinkel','20°','40°','60°'],['Reflektionsvinkel','19°','41°','60°']],'Stöder mätningarna reflektionslagen?\nSkillnaden är högst 1°. Det stämmer väl med lagen.','Övningsdata. Låt eleverna formulera en hypotes först. Hur skulle en felplacerad gradskiva påverka värdena? Pröva på nytt med samma spegel och en ändrad infallsvinkel.');
lab('sammanfattning','Reflektionslagen i korthet','samman','**Normalen står vinkelrätt mot spegeln.**\n**Båda vinklarna mäts från normalen.**\n**Infallsvinkeln är lika stor som reflektionsvinkeln.**','Peka ut infallande och reflekterad stråle. Låt eleverna beskriva hur de placerade gradskivan. Skriv i = r. Jämför med era resultat.');

chapter('brytning','Ljusets brytning','Be eleverna rita hur ett sugrör i vatten ser ut från sidan.');
add('sugror','Är sugröret av?',16,'Var ser du att det ändrar riktning?','Peka ut vattenytan. Låt eleverna förutsäga hur det ser ut rakt uppifrån.');
lab('hastighet','Var går ljuset snabbast?','hastighet','**Ju högre brytningsindex, desto långsammare går ljuset.**','Starta samtidigt och jämför när strålarna når mållinjen. Rörelsen visas i slow motion. Skillnaden mellan vakuum och luft är så liten att ögat knappt ser den. För glas används ett exempel med brytningsindex 1,50.');
lab('brytningsindex','Hur bryts ljuset på väg in i glaset?','bryt','**Ljus bryts mot normalen när hastigheten minskar.**','Dra ljuskällan. Jämför med luft till vatten. Visa också rakt infall där hastigheten ändras men riktningen förblir densamma. Den turkosa strålen reflekteras och den röda transmitteras. Stråltjockleken visar inte intensitet. '+refs.optik);
lab('fran-vatten','Hur bryts ljuset på väg upp ur vattnet?','total','**Ljus bryts från normalen när hastigheten ökar.**','Börja under gränsvinkeln. Visa hur den brutna strålen lägger sig längs ytan. Byt riktning i listan. Vid vinkelrätt infall fortsätter strålen rakt fram.');
add('skenbild','Varför ser sugröret böjt ut?',51,'Ljuset ändrar riktning vid vattenytan.\nÖgat uppfattar ljuset som om det kom rakt framifrån.','Följ en stråle från sugröret mot ögat. Förläng strålen bakåt i vattnet och jämför det skenbara läget med det verkliga.');
lab('totalreflektion','När försvinner den brutna strålen?','total','Öka vinkeln från 43° till 50°.\n**Vid totalreflektion går allt ljus tillbaka in i materialet.**','Vid vatten till luft är gränsvinkeln ungefär 48,6°. För glas till luft är den cirka 41,8°. Gränsen passeras när ljus går mot lägre brytningsindex och infallsvinkeln blir tillräckligt stor. Modellen antar förlustfria material. '+refs.optik);
wide('fonster','Varför är det mörkt längs kanterna?',27,'','Peka först på det ljusa området. Inom cirkeln når ljuset ovanifrån dykaren. Utanför cirkeln ser dykaren en spegling av det som finns under vattnet. Det behöver inte alltid vara mörkt där. Fenomenet kallas Snells fönster.');
add('under-ytan','Vilka strålar kommer ut?',18,'Var är infallsvinkeln störst?','Utgå från lampan. Rita en egen normal vid varje träffpunkt. Jämför med dykarens utsikt.');
lab('fiber','Hur kan ljus följa en böjd kabel?','fiber','**I en optisk fiber leds ljuset med totalreflektion.**','Dra i de två punkterna. Knäck sedan fibern. I en tillräckligt skarp böj kan ljus läcka ut och signalen bli för svag. Modellen följer en enda stråle. En verklig kabel kan skadas permanent. Karta över sjökablar https://www.submarinecablemap.com/');

chapter('speglar','Böjda speglar','Knyt tillbaka till reflektion. I en spegel vänder ljuset tillbaka. Vid brytning passerar det in i ett annat material.');
add('spegelyta','Hur mycket av vägen syns?',17,'','Vad gör spegeln användbar just här? Återkom till frågan efter jämförelsen av böjda speglar.');
lab('bojda-speglar','Vad gör en böjd spegel?','spegel','**En konkav spegel samlar parallella strålar.**\n**En konvex spegel sprider dem.**','Dra F för att ändra spegelns krökning. Växla spegel med knappen. Sträckorna bakom den konvexa spegeln är förlängningar. Ingen stråle går genom spegeln. Här visas paraboliska speglar.');
lab('parabol','Var ska mottagaren sitta?','parabol','Var samlas radiovågorna?','Låt en elev placera mottagaren utan att se de reflekterade strålarna. Visa sedan strålgången och flytta mottagaren tills vågorna samlas där. Parabolen fungerar som en konkav spegel.');
add('spegeluppgift','Vilken spegel passar bäst?',9,'Du vill se så mycket som möjligt av en butik.\nDu vill samla ljus på en liten yta.\nFörklara dina val med en skiss.','Kan göras som en kort uppgift eller som en undersökning med två speglar. Butiksspegeln är konvex. Den konkava spegeln samlar parallella strålar. Låt eleverna motivera båda valen.');

chapter('linser','Linser och brännpunkter','Visa gärna två linser för klassen. Hur skiljer man dem åt med fingrarna?');
wide('linsformer','Vilken lins är tjockast på mitten?',43,'','Minnesregel från genomgången. En konvex lins växer på mitten. En konkav är så tunn att den kan gå av.');
lab('glaslins','Vad händer vid glasets båda ytor?','glas','**En del av ljuset reflekteras. Resten går genom glaset.**','Följ den turkosa strålen. Den bryts vid båda ytorna när infallet är snett. Transmission betyder att ljuset passerar. Prova längs mittlinjen. Modellen använder Snells lag, luft och glas med brytningsindex 1,00 och 1,50. Den visar första reflexen och den genomgående strålen. Svagare reflexer och absorption utelämnas. F gäller strålar nära axeln. Strålar nära kanten kan träffa axeln närmare linsen. https://openstax.org/books/university-physics-volume-3/pages/1-3-refraction');
lab('konvex','Samlingslinsen','lins','**En konvex lins samlar parallella ljusstrålar i en brännpunkt.**','Dra i F. Vad händer med linsens form? Vi använder en tunn lins i luft och strålar parallella med huvudaxeln. Linsens ritade tjocklek är schematisk.');
lab('brannvidd','Vad är brännvidd?','lins','**Brännvidden är avståndet från linsen till brännpunkten F.**','Flytta F till 15 cm och sedan 30 cm. Vilken av linserna bryter mest? Fokus är ett annat ord för brännpunkt. Här mäter vi från en tunn lins. +15 cm anger brännvidd, inte styrka i dioptrier.');
add('stjarnor','Hur når ljuset oss från en stjärna?',23,'Strålar från en avlägsen stjärna är nästan parallella när de når linsen.','Hur skulle ni placera en skärm för att fånga ljuset från en stjärna?');
wide('galaxer','Vad finns i en liten bit av himlen?',28,'','Jämför med föregående bild. Det här är ett annat utsnitt av himlen. Förutom förstoringen spelar mängden insamlat ljus stor roll.');
lab('konkav','Spridningslinsen','sprid','**En konkav lins sprider parallella ljusstrålar.**\nStrålarna ser ut att komma från F.','Peka på de streckade förlängningarna. Här finns en virtuell brännpunkt på samma sida som ljuskällan. Visa varifrån strålarna verkar komma genom att dra i F.');
add('dorroga','Hur får hela hallen plats?',29,'Ett dörröga ger en förminskad bild med stort synfält.','Dörrögat kan innehålla flera linser. Vilken likhet finns med trafikspegeln?');
lab('kombination','Linser kan kombineras','kombination','Kan du få strålarna att bli parallella igen?','Välj infallande ljus och byt linser på de tre platserna. En konvex lins först och en konkav på plats två ger parallella utgående strålar om plats tre är tom. Börja med bara en konvex lins. Vad gör nästa lins? Plan motsvarar en tunn glasskiva med parallella ytor, utan ändring av strålens riktning. Modellen använder tunna linser och bortser från sidoförskjutning. En stråle som missar en lins fortsätter rakt fram.');
add('las-linser','Läsning och uppgifter',null,'Läs s. 188–192.\nTesta dig själv på s. 193.','Be eleverna rita en samlingslins och en spridningslins efter läsningen.',{first:1});
add('film-ljus','Hur färdas ljus?',35,'','Film från genomgången. Länken öppnar YouTube i en ny flik.',{video:true,url:'https://www.youtube.com/watch?v=h3dd7j-WrKg',sub:'Öppna filmen'});

chapter('ljuskallor','Ljuskällor','Vilka saker här inne sänder ut eget synligt ljus? Vilka syns tack vare reflekterat ljus?');
add('lampor','Vad är en ljuskälla?',34,'**En ljuskälla sänder ut eget ljus.**\nEn glödtråd lyser när den blir het.\nI en natriumlampa lyser natriumånga gult.','Jämför solljus med månljus. Fråga vad som händer med lampan i bilden när strömmen bryts.');
add('kolatom','Varifrån kommer ljuset?',48,'En atom har en kärna och elektroner.\n**Elektroner i en atom kan ha olika energinivåer.**','Skalmodellen är förenklad. Elektronerna följer inte cirkelbanor som planeter. Nästa bild visar energi, inte avstånd från kärnan.');
lab('excitation','När sänder en atom ut ljus?','atom','Vad händer när en foton träffar atomen?\n**När atomen tar upp energi kan en elektron hoppa till ett yttre skal.**\n**När elektronen faller tillbaka kan atomen sända ut en foton.**','Skicka in en foton med rätt energi. När den har absorberats är atomen exciterad. Klicka igen för att visa hur en foton lämnar atomen. Bohrs skalmodell är förenklad. Rörelsen mellan skalen illustrerar ett energibyte, inte en uppmätt bana.');
lab('laser','Hur fungerar en laser?','laser','Här finns en kristall mellan två speglar.\nBlixtlampan ger atomerna i kristallen energi.\nEn foton får fler atomer att sända ut likadant ljus.\nLjuset studsar mellan speglarna och förstärks.\n**En del av ljuset går ut som en smal laserstråle.**','Gå fram med högerpil. Spela om ett steg med knappen under bilden. I exemplet är det en kristallaser. Vid stimulerad emission får en foton en exciterad atom att sända ut ytterligare en foton med samma frekvens, fas och riktning. Den högra spegeln släpper ut en del av ljuset vid varje träff. Förloppet är uppdelat för att visa en sak i taget.');
add('gravyr','Hur kan ljus gravera metall?',36,'När ljuset samlas på en liten yta kan metallen bli mycket varm.','Jämför med ljusfläcken i brännpunkten. Ytterligare exempel på laserskärning finns i originalets länk. https://backend.troteclaser.com/static/images/applications/architectural_model_making/architectural-model-making-polystyrol-cutting.webm',{url:'https://backend.troteclaser.com/static/images/applications/phone-and-phone-case-engraving/leather-phonecase-engraving.webm',sub:'Visa lasergravering'});
wide('operation','Varför används laser vid ögonoperationer?',46,'En laser kan ändra hur ögat bryter ljuset.','Koppla till ljusets brytning. Vilken skillnad kan en liten förändring i hornhinnans form göra för bilden på näthinnan?');
add('rost','Hur tar laser bort rost?',52,'Vad händer med energin som rosten absorberar?','Använd filmen som diskussionsunderlag. Extern länk till YouTube.',{video:true,url:'https://www.youtube.com/watch?v=ACGSzBXKONo',sub:'Öppna filmen'});
add('lasersakerhet','Varför kan en laser skada ögat?',33,'**Rikta aldrig en laser mot någons ögon.**\nÄven en reflekterad stråle kan skada ögat.','Ögats lins kan koncentrera ljuset på näthinnan. Starka lasrar kan även orsaka brännskador och antända material. Visa filmen i stället för att prova. '+refs.risk,{video:true,url:'https://www.youtube.com/watch?v=qGMS2wUvwVM',sub:'Film om brandrisk'});
add('arbetsblad','Laser i optiska verktyg',38,'Arbetsbladet finns i Classroom.','Jämför ficklampans ljuskägla med en smal laserstråle. I vilka verktyg är den smala strålen viktig?');

chapter('instrument','Optiska instrument och ögat','Låt eleverna ge exempel på vad de använder för att se sådant som är litet eller långt borta.');
add('optiska-instrument','Vad har de gemensamt?',42,'En kikare visar något långt borta.\nEtt mikroskop visar något mycket litet.\n**Optiska instrument kan använda linser och speglar för att skapa bilder.**','Peka på objektiv och okular. Låt klassen föreslå varför man använder flera linser.');
add('bjorndjur','Vilket instrument behövs här?',37,'Ett björndjur är bara en bråkdel av en millimeter långt.','Ett ljusmikroskop kan visa björndjur. Just denna detaljrika bild är tagen med ett elektronmikroskop, som använder elektroner i stället för ljus.');
lab('ogat','Var i ögat hamnar bilden?','oga','**Bilden blir skarp när ljuset samlas på näthinnan.**','Följ strålar från en avlägsen punkt. Visa bara linsen och näthinnan. En enda lins representerar all brytning i ögat.');
lab('ackommodation','Hur ställer ögat in skärpan?','stall','**När vi tittar på nära håll blir linsen rundare.**','Växla mellan nära och långt håll. Be eleverna jämföra de inkommande strålarna och var de möts. Den rundare linsen bryter ljuset mer. I modellen stannar fokus på samma plats.');
lab('narsynt','Närsynthet','narsyn','**En konkav lins hjälper den som är närsynt.**\nMinustecknet i −2,00 betyder att glaset sprider ljuset.','Visa var ljuset samlas. Bilden till höger föreställer hur det kan se ut på långt håll. Sätt på glasögonen och jämför. −2,00 dioptrier är ett exempel på glasstyrka. Det är inte ett avstånd. Modellen är inte skalenlig. '+refs.syn);
lab('oversynt','Översynthet','oversyn','**En konvex lins hjälper den som är översynt.**\nPlustecknet i +2,00 betyder att glaset samlar ljuset.','De streckade linjerna visar var ljuset skulle samlas bakom näthinnan om ögat inte ställer om. Bilden visar ett exempel med avslappnat öga. Glasstyrkan är ett exempel i dioptrier. '+refs.syn);
add('repetition','Konkav eller konvex?',43,'Vilket glas passar om det står −2,00 på receptet?\nMinusglas sprider ljuset. Plusglas samlar det.','Be eleverna peka på glaset och förklara vad som händer med strålarna. Jämför sedan med böjda speglar.',{url:'https://app.binogi.se/l/konkav-och-konvex-reflektion',sub:'Film om speglar'});

chapter('labbprov','Inför det digitala labbprovet','Provet är skriftligt och teoretiskt. Bilderna som följer är övningar med exempeldata, inte provfrågor. Låt eleverna svara själva före genomgången.');
add('provform','Vad ska jag kunna förklara?',null,'Du får läsa om optiska experiment och skriva dina svar digitalt.\nDu behöver inte genomföra en laboration på provet.','Träna på att förklara vad en uppställning visar, skilja mätvärden från slutsatser och föreslå förbättringar.');
lab('hypotes','Hur hittar vi brännvidden?','skarm','Vad händer med ljusfläcken när skärmen flyttas?\n**En hypotes säger vad du tror och varför.**','Visa först uppställningen utan att dra. Exempel på hypotes är att fläcken blir minst i fokus eftersom parallella strålar samlas där. Låt eleverna skriva en egen motivering innan ni går vidare.');
lab('matning','Var är ljusfläcken minst?','skarm','Dra skärmen och läs av avståndet från linsen.\n**Med parallellt ljus är fläcken minst i brännpunkten.**','Låt eleverna beskriva hur avståndet ska mätas och vad som behöver hållas konstant. Här är brännvidden 24 cm. Den runda ytan till höger visar fläcken framifrån, schematiskt. Undvik att samla solljus med en lins.');
data('matserie','Vilket värde stöder mätningarna?',[['Avstånd till skärmen','20 cm','22 cm','24 cm','26 cm','28 cm'],['Fläckens diameter','8 mm','4 mm','1 mm','4 mm','8 mm']],'Vid vilket avstånd är ljusfläcken minst?\nDen minsta fläcken är 1 mm vid 24 cm. Brännvidden är därför cirka 24 cm.','Exempeldata med parallellt infallande ljus. Varför säger vi cirka? Be om ett förslag på tätare mätningar mellan 22 och 26 cm.');
data('jamforelse','Vilken lins samlar ljuset mest?',[['Avstånd till fokus','Försök 1','Försök 2','Försök 3'],['Lins A','15 cm','16 cm','14 cm'],['Lins B','25 cm','24 cm','26 cm']],'Båda linserna träffas av parallellt ljus.\nLins A har kortare brännvidd och bryter därför ljuset mer.','Tabellen visar avståndet när fläcken var minst. Be eleverna beräkna medelvärdena, 15 cm och 25 cm. Hur gör man jämförelsen rättvis? Behåll samma ljuskälla, strålbredd och mätmetod.');
data('felkalla','Var började mätningen?',[['Läge på linjalen','Linsens mitt','Skärm i fokus'],['Avläsning','2 cm','26 cm']],'En elev svarar 26 cm. Hur påverkar felet resultatet?\nAvståndet är 26 − 2 = 24 cm. Eleven får 2 cm för lång brännvidd.','Be eleverna föreslå en förbättring. Placera linjalen med nollan vid linsens mitt eller ta skillnaden mellan avläsningarna. Hjälper det att upprepa samma fel flera gånger?');
data('vinkelfel','Mätte eleven från rätt linje?',[['Infallsvinkel från normalen','20°','35°','60°'],['Elevens reflektionsvinkel','70°','55°','30°']],'Vilket mönster ser du?\nVarje par blir 90°. Eleven verkar ha mätt från spegelytan.','Låt eleverna rita 35° mot normalen och 55° mot spegelytan. Be dem motivera en möjlig felkälla med minst två värdepar.');
data('gransvinkel','När uppstår totalreflektion?',[['Från vatten till luft','46°','48°','50°','52°'],['Ljus går ut i luften','Ja','Ja','Nej','Nej']],'Hur noggrant kan vi ange gränsvinkeln?\nDen ligger mellan 48° och 50°. Mät med mindre steg där.','Övningsdata. Jämför med simuleringen under Ljusets brytning. Vad skulle ett försök vid 49° kunna säga oss?');
add('slutsats','Vilken slutsats håller?',null,'”Jag tror att lins A är starkare.”\n”Lins A samlade ljuset vid 15 cm och lins B vid 25 cm. Därför bryter A ljuset mer.”\n**En slutsats ska ha stöd i resultatet.**','Båda linserna belystes med parallellt ljus. Vilket av svaren går att kontrollera? Låt eleverna skriva en liknande slutsats om vinklarna eller ljusfläcken.',{mode:'slutsats',layout:'lab'});
decks.push({id:'optik',title:'Optik',grade:'9',subject:'Fysik',duration:'Arbetsområde',info:'Ljus färg speglar linser brytning laser ögat labbprov',slides});
