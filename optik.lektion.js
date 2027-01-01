// En rad per klick. **...** är det eleverna ska anteckna.
const slides=[];
const refs={
 optik:'https://openstax.org/books/physics/pages/16-key-equations',
 syn:'https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/refractive-errors/types-refractive-errors',
 risk:'https://www.fda.gov/radiation-emitting-products/laser-products-and-instruments/frequently-asked-questions-about-lasers'
};
const alt={
 1:'Det synliga området i det elektromagnetiska spektrumet',3:'Ljuspuls mellan jorden och månen i realtid',5:'Ett prisma delar upp ljus i färger',6:'En tänd lampa',8:'Ljusets väg böjs nära solen',9:'Överblick över en butik i en välvd spegel',10:'Den ljusa ringen runt ett svart håls skugga',14:'Rött ljus från äpplet och grönt ljus från bladet når ögat',16:'Sugrör i ett vattenglas',17:'En välvd trafikspegel vid en väg',18:'Strålar från en lampa under vattenytan',19:'Ljusets hastighet i vakuum, luft, vatten och glas',20:'Ljuset på väg mellan jorden, månen och Mars',21:'Ljus reflekteras inuti en böjd optisk fiber',23:'En stjärnhimmel',25:'En parabolantenn samlar radiovågor',26:'Två samlingslinser i följd',27:'Vattenytan sedd underifrån av en dykare',28:'Galaxer i ett litet område på himlen',29:'Utsikt genom ett dörröga',30:'En samlingslins följd av en spridningslins',31:'Laserkristall mellan två speglar',33:'Film om laser och brandrisk',34:'En lysande urladdningslampa',35:'Film om ljus',36:'Lasergravering i metall',37:'Ett förstorat björndjur i elektronmikroskop',38:'En ficklampa med en ljuskägla',39:'Översynt öga före och efter korrektion',41:'Ögats lins vid seende på nära och långt håll',42:'Stjärnkikare och mikroskop',43:'Konvex och konkav lins bredvid varandra',45:'Närsynt öga före och efter korrektion',46:'Laserbehandling av ett öga',48:'Förenklad skalmodell av en kolatom',49:'Ett öga förstorat genom ett förstoringsglas',51:'Sugrörets verkliga och skenbara läge',52:'Film om laser som tar bort rost',54:'Ögats delar i genomskärning'
};
function chapter(id,title,note){add(id,title,null,'',note,{layout:'chapter',chapter:true})}
function lab(id,title,mode,text,note){add(id,title,null,text,note,{mode,layout:'lab'})}
function wide(id,title,pic,text,note,extra){add(id,title,pic,text,note,{layout:'wide',...extra})}
function data(id,title,rows,text,note){add(id,title,null,text,note,{rows,tableText:rows.map(r=>r.join(' | ')).join('\n'),layout:'data'})}
function add(id,title,pic,text,note,extra={}){
 slides.push({id,title,pic,text,note,kind:'optik '+(extra.layout||(pic?'split':'plain')),mount:show,...extra})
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
 const root=$('body'),remove=menu();
 if(s.layout==='chapter')return remove;
 const lines=s.text.split('\n').filter(Boolean);
 let step=Math.min(s.first||0,Math.max(0,lines.length-1));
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
  const table=document.createElement('table');table.className='results';
  const rows=s.tableText.split('\n').filter(Boolean).map(r=>r.split('|').map(v=>v.trim()));
  for(const [j,row] of rows.entries()){
   const tr=table.insertRow();
   for(const v of row){const cell=document.createElement(j?'td':'th');cell.textContent=v;tr.append(cell)}
  }
  root.append(table)
 }
 if(s.mode){
  const box=document.createElement('div');box.className='experiment';root.append(box);optikLab(box,s.mode)
 }
 if(lines.length||s.url){
  const words=document.createElement('div');words.className='words';root.append(words);
  for(const t of lines){const d=document.createElement('div');d.innerHTML=html(t);words.append(d)}
  if(s.url&&/^https?:\/\//.test(s.url)){
   const a=document.createElement('a');a.textContent=s.sub;a.href=s.url;a.target='_blank';a.rel='noopener';words.append(a)
  }
  const visible=()=>[...words.querySelectorAll('div')].forEach((el,k)=>{
   const hide=k>step;el.classList.toggle('wait',hide);el.setAttribute('aria-hidden',hide);el.classList.toggle('shown',!hide)
  });
  action=()=>{if(step>=lines.length-1)return false;step++;visible();return true};
  undo=()=>{if(step<=(s.first||0))return false;step--;visible();return true};
  visible()
 }
 return remove
}
add('start','Optik',49,'Fysik åk 9','Vad händer med ögat bakom förstoringsglaset? Fråga vad eleverna tror att linsen gör med ljuset. Använd Avsnitt i överkanten för att hoppa mellan lektioner. Pil höger visar nästa rad. Med E kan du redigera texten. Lägg ** runt det som ska antecknas.',{layout:'split opening',chapter:true});
add('arbetssatt','Hur arbetar vi med optik?',6,'Skriv av det som står i fetstil.\nPå det digitala labbprovet förklarar du experiment skriftligt.','Låt klassen förutsäga vad som händer före varje demonstration. Praktiska övningar är träning. Provet är helt teoretiskt och eleverna behöver inte utföra någon laboration för bedömning.');
add('ljus','Vad är ljus?',5,'**Ljus är elektromagnetisk strålning.**\nLjus kan beskrivas som vågor och som partiklar, fotoner.','Låt eleverna följa en färg genom prismat. Vågor förklarar bland annat interferens. Fotoner hjälper oss att beskriva hur materia tar upp och avger energi. Ljus kan också överföra rörelsemängd.');
wide('manen','Hur snabbt når ljuset månen?',3,'**I vakuum färdas ljus ungefär 300 000 km/s.**','Följ pulsen från yta till yta. I animationen tar det ungefär 1,25 sekunder enkel väg. Hur lång tid tar en tur och retur?');
wide('mars','Hur länge får vi vänta på svar från Mars?',20,'I exemplet tar ljuset 3 minuter och 2 sekunder till Mars.\nEtt svar kan komma tidigast efter 6 minuter och 4 sekunder.','Animationen visar början av resan när planeterna är nära varandra. Filen är en kort slinga. Ett svar tar minst dubbla restiden. Avståndet mellan planeterna varierar.');
add('gravitation','Går ljus alltid rakt fram?',8,'I ett enhetligt material går ljuset rakt fram.\nGravitation kan böja ljusets väg.','Jämför med en linjal. Böjningen i teckningen är kraftigt överdriven. I modellen för geometrisk optik beskriver vi ljus med strålar.');
add('svart-hal','Hur kan vi se ett svart hål?',10,'Vad är det som lyser?\nVi ser ljus från het materia runt hålet.','Den mörka delen är det svarta hålets skugga. Ljus som passerar nära kan böjas kraftigt. Ljus inifrån händelsehorisonten når oss inte.');
add('apple','Varför är äpplet rött?',14,'**Vitt ljus innehåller många färger.**\nÄpplet reflekterar mest rött ljus.\n**Att absorbera är att ta upp energi.**','Följ ljuset från solen via skalet till ögat. Fråga först vilken färg som når ögat från bladet. Vad skulle förändras om bara blått ljus träffade äpplet?');
add('svart-vitt','Vitt och svart',6,'**En vit yta reflekterar det mesta av det synliga ljuset.**\n**En svart yta absorberar det mesta.**','Använd lampan mot den svarta bakgrunden för att skilja en ljuskälla från en belyst yta. Be eleverna jämföra vita och svarta plagg i solsken.');
lab('vaglangd','Vad skiljer rött ljus från blått?','farg','**Rött ljus har längre våglängd än blått ljus.**','Dra punkten längs färgbandet. Räkna hur många vågtoppar som ryms. En nanometer är en miljarddels meter. Färgbandet är ungefärligt och visar bara en del av det synliga området.');
wide('spektrum','Vilket ljus kan vi se?',1,'**Synligt ljus är en liten del av det elektromagnetiska spektrumet.**','Peka ut UV och infrarött. På vilken sida ligger kortast våglängder? Jämför en fjärrkontroll och solljus.');
add('las-ljus','Ljus och färg',null,'Läs s. 182–183.\nTesta dig själv på s. 186, uppgift 1–4.','Extrauppgifter finns i Classroom enligt det ursprungliga upplägget.',{first:1});

chapter('reflektion','Ljusets reflektion','Varför ser vi oss själva i en spegel men inte i en vit vägg?');
add('spegelyta','Vad ser föraren i spegeln?',17,'Hur mycket av vägen syns?\nVad händer med bilarnas storlek?','Låt eleverna lägga märke till den välvda ytan. Återkom till bilden efter strålgången i en konvex spegel.');
lab('normal','Varifrån mäter vi vinkeln?','plan','**Normalen står vinkelrätt mot spegeln.**\n**Vi mäter båda vinklarna från normalen.**','Dra ljuskällan ända till normalen. Vilken vinkel får vi då? Låt någon visa vad det skulle innebära att mäta från spegelytan.');
lab('reflektionslagen','Reflektionslagen','plan','Förutsäg vad som händer när infallsvinkeln ökar.\n**Infallsvinkeln är lika stor som reflektionsvinkeln.**','Pröva 20°, 45° och 70°. Skriv i = r. Be eleverna rita pilar, normal och båda vinklarna. Vid 0° går ljuset tillbaka samma väg.');
data('undersokning','Vad visar mätningarna?',[['Infallsvinkel','20°','40°','60°'],['Reflektionsvinkel','19°','41°','60°']],'Stöder mätningarna reflektionslagen?\nSkillnaden är högst 1°. Det stämmer väl med lagen.','Övningsdata. Låt eleverna formulera en hypotes först. Hur skulle en felplacerad gradskiva påverka värdena? Pröva på nytt med samma spegel och en ändrad infallsvinkel.');
lab('bojda-speglar','Vad gör en böjd spegel?','spegel','**En konkav spegel samlar parallella strålar.**\n**En konvex spegel sprider dem.**','Dra F för att ändra spegelns krökning. Växla spegel med knappen. Sträckorna bakom den konvexa spegeln är förlängningar. Ingen stråle går genom spegeln. Här visas paraboliska speglar.');
add('butik','Varför är butiksspegeln välvd?',9,'**En konvex spegel ger en förminskad bild.**\nDå syns mer av butiken.','Jämför trafikspegeln. En konkav sminkspegel kan i stället förstora ansiktet när det är nära spegeln.');
wide('parabol','Var ska mottagaren sitta?',25,'Parabolen samlar radiovågorna i fokus.','Följ de parallella strålarna. Jämför med den konkava spegeln och påminn om att radiovågor också är elektromagnetisk strålning.');

chapter('brytning','Ljusets brytning','Be eleverna rita hur ett sugrör i vatten ser ut från sidan.');
add('sugror','Är sugröret av?',16,'Var ser du att det ändrar riktning?','Peka ut vattenytan. Låt eleverna förutsäga hur det ser ut rakt uppifrån.');
wide('hastighet','Var går ljuset snabbast?',19,'**Ju högre brytningsindex, desto lägre ljushastighet.**','Jämför luft, vatten och glas. Med tätare menas här optiskt tätare. Massans densitet avgör inte ensam brytningsindex. I modellen har luft index 1,00, vatten 1,333 och glas 1,50.');
lab('brytningsindex','När ljus går från luft till glas','bryt','**Ljus bryts mot normalen när hastigheten minskar.**','Dra ljuskällan. Jämför med luft till vatten. Visa också rakt infall där hastigheten ändras men riktningen förblir densamma. Den turkosa strålen reflekteras och den röda transmitteras. Stråltjockleken visar inte intensitet. '+refs.optik);
lab('fran-vatten','När ljus går från vatten till luft','total','**Ljus bryts från normalen när hastigheten ökar.**','Börja under gränsvinkeln. Visa hur den brutna strålen lägger sig längs ytan. Byt riktning i listan. Vid vinkelrätt infall fortsätter strålen rakt fram.');
add('skenbild','Varför ser sugröret böjt ut?',51,'Ljuset ändrar riktning vid vattenytan.\nÖgat uppfattar ljuset som om det kom rakt framifrån.','Följ en stråle från sugröret mot ögat. Förläng strålen bakåt i vattnet och jämför det skenbara läget med det verkliga.');
lab('totalreflektion','När försvinner den brutna strålen?','total','Öka vinkeln från 43° till 50°.\n**Vid totalreflektion går allt ljus tillbaka in i materialet.**','Vid vatten till luft är gränsvinkeln ungefär 48,6°. För glas till luft är den cirka 41,8°. Gränsen passeras när ljus går mot lägre brytningsindex och infallsvinkeln blir tillräckligt stor. Modellen antar förlustfria material. '+refs.optik);
wide('fonster','Varför syns himlen i en cirkel?',27,'','Snells fönster. Utanför den ljusa öppningen ser dykaren vattenytan som en spegel. Låt eleverna rita vad som händer där.');
add('under-ytan','Vilka strålar kommer ut?',18,'Var är infallsvinkeln störst?','Utgå från lampan. Rita en egen normal vid varje träffpunkt. Jämför med dykarens utsikt.');
add('fiber','Hur kan ljus följa en böjd kabel?',21,'**I en optisk fiber leds ljuset med totalreflektion.**','Kärnan har högre brytningsindex än manteln. Följ en puls genom fibern. Länken öppnar den externa kartan över sjökablar.',{url:'https://www.submarinecablemap.com/',sub:'Karta över sjökablar'});

chapter('linser','Linser och brännpunkter','Visa gärna två linser för klassen. Hur skiljer man dem åt med fingrarna?');
wide('linsformer','Vilken lins är tjockast på mitten?',43,'','Minnesregel från genomgången. En konvex lins växer på mitten. En konkav är så tunn att den kan gå av.');
lab('glaslins','Vad händer vid glasets båda ytor?','glas','**En del av ljuset reflekteras. Resten går genom glaset.**','Följ den turkosa strålen. Den bryts vid båda ytorna när infallet är snett. Transmission betyder att ljuset passerar. Prova längs mittlinjen. Modellen använder Snells lag, luft och glas med brytningsindex 1,00 och 1,50. Den visar första reflexen och den genomgående strålen. Svagare reflexer och absorption utelämnas. F gäller strålar nära axeln. Strålar nära kanten kan träffa axeln närmare linsen. https://openstax.org/books/university-physics-volume-3/pages/1-3-refraction');
lab('konvex','Samlingslinsen','lins','**En konvex lins samlar parallella ljusstrålar i en brännpunkt.**','Dra i F. Vad händer med linsens form? Vi använder en tunn lins i luft och strålar parallella med huvudaxeln. Linsens ritade tjocklek är schematisk.');
lab('brannvidd','Vad är brännvidd?','lins','**Brännvidden är avståndet från linsen till brännpunkten F.**','Flytta F till 15 cm och sedan 30 cm. Vilken av linserna bryter mest? Fokus är ett annat ord för brännpunkt. Här mäter vi från en tunn lins. +15 cm anger brännvidd, inte styrka i dioptrier.');
add('stjarnor','Hur når ljuset oss från en stjärna?',23,'Strålar från en avlägsen stjärna är nästan parallella när de når linsen.','Hur skulle ni placera en skärm för att fånga ljuset från en stjärna?');
wide('galaxer','Vad finns i en liten bit av himlen?',28,'','Jämför med föregående bild. Det här är ett annat utsnitt av himlen. Förutom förstoringen spelar mängden insamlat ljus stor roll.');
lab('konkav','Spridningslinsen','sprid','**En konkav lins sprider parallella ljusstrålar.**\nStrålarna ser ut att komma från F.','Peka på de streckade förlängningarna. Här finns en virtuell brännpunkt på samma sida som ljuskällan. Visa hur −15 cm markeras genom att dra F till 15 cm på vänster sida.');
add('dorroga','Hur får hela hallen plats?',29,'Ett dörröga ger en förminskad bild med stort synfält.','Dörrögat kan innehålla flera linser. Vilken likhet finns med trafikspegeln?');
lab('avbildning','När blir bilden större?','bild','Dra punkten under föremålet förbi brännpunkten.','Dra i punkten under den orange pilen. F anger linsens fokus och går också att flytta. Jämför 36, 28, 20, 14 och 8 cm när brännvidden är 14 cm. Vid 14 cm blir strålarna parallella. Den röda pilen visar bilden när den ryms. En verklig bild kan fångas på en skärm. En virtuell bild kan bara ses genom linsen. '+refs.optik);
wide('kombination','Vad gör den andra linsen?',[26,30],'Linser kan kombineras.','Jämför de utgående strålarna. På högra bilden motverkar spridningslinsen en del av den första linsens brytning. Var hamnar fokus då?');
add('las-linser','Läsning och uppgifter',null,'Läs s. 188–192.\nTesta dig själv på s. 193.','Be eleverna rita en samlingslins och en spridningslins efter läsningen.',{first:1});
add('film-ljus','Hur färdas ljus?',35,'','Film från genomgången. Länken öppnar YouTube i en ny flik.',{video:true,url:'https://www.youtube.com/watch?v=h3dd7j-WrKg',sub:'Öppna filmen'});

chapter('ljuskallor','Ljuskällor','Vilka saker här inne sänder ut eget synligt ljus? Vilka syns tack vare reflekterat ljus?');
add('lampor','Vad är en ljuskälla?',34,'**En ljuskälla sänder ut eget ljus.**\nEn glödtråd lyser när den blir het.\nI en natriumlampa lyser natriumånga gult.','Jämför solljus med månljus. Fråga vad som händer med lampan i bilden när strömmen bryts.');
add('kolatom','Varifrån kommer ljuset?',48,'En atom har en kärna och elektroner.\n**Elektroner i en atom kan ha olika energinivåer.**','Skalmodellen är förenklad. Elektronerna följer inte cirkelbanor som planeter. Nästa bild visar energi, inte avstånd från kärnan.');
lab('excitation','När sänder en atom ut ljus?','atom','**När en atom tar upp energi kan den exciteras.**\n**När energin minskar kan atomen sända ut en foton.**','Klicka på Tillför energi. Be klassen förutsäga vad som händer när elektronen går tillbaka. Energinivåernas skillnad bestämmer fotonens energi och därmed ljusets färg om det är synligt.');
wide('laser','Hur fungerar en laser?',31,'En energikälla exciterar atomer i en kristall.\nLjus får fler atomer att sända ut likadant ljus.\n**En laser ger en smal, riktad ljusstråle.**','Här visas en typ av kristallaser. Förklara stimulerad emission. Speglarna låter ljuset passera kristallen flera gånger. En del slipper ut genom ena spegeln. Andra lasrar kan bygga på gas eller halvledare.');
add('gravyr','Hur kan ljus gravera metall?',36,'När ljuset samlas på en liten yta kan metallen bli mycket varm.','Jämför med ljusfläcken i brännpunkten. Ytterligare exempel på laserskärning finns i originalets länk. https://backend.troteclaser.com/static/images/applications/architectural_model_making/architectural-model-making-polystyrol-cutting.webm',{url:'https://backend.troteclaser.com/static/images/applications/phone-and-phone-case-engraving/leather-phonecase-engraving.webm',sub:'Visa lasergravering'});
wide('operation','Varför används laser vid ögonoperationer?',46,'En laser kan ändra hornhinnans form mycket noggrant.','Koppla till ljusets brytning. Vilken skillnad kan en liten förändring i hornhinnans form göra för bilden på näthinnan?');
add('rost','Hur tar laser bort rost?',52,'Vad händer med energin som rosten absorberar?','Använd filmen som diskussionsunderlag. Extern länk till YouTube.',{video:true,url:'https://www.youtube.com/watch?v=ACGSzBXKONo',sub:'Öppna filmen'});
add('lasersakerhet','Varför kan en laser skada ögat?',33,'**Rikta aldrig en laser mot någons ögon.**\nÄven en reflekterad stråle kan skada ögat.','Ögats lins kan koncentrera ljuset på näthinnan. Starka lasrar kan även orsaka brännskador och antända material. Visa filmen i stället för att prova. '+refs.risk,{video:true,url:'https://www.youtube.com/watch?v=qGMS2wUvwVM',sub:'Film om brandrisk'});
add('arbetsblad','Laser i optiska verktyg',38,'Arbetsbladet finns i Classroom.','Jämför ficklampans ljuskägla med en smal laserstråle. I vilka verktyg är den smala strålen viktig?');

chapter('instrument','Optiska instrument och ögat','Låt eleverna ge exempel på vad de använder för att se sådant som är litet eller långt borta.');
add('optiska-instrument','Vad har de gemensamt?',42,'En kikare visar något långt borta.\nEtt mikroskop visar något mycket litet.\n**Optiska instrument kan använda linser och speglar för att skapa bilder.**','Peka på objektiv och okular. Låt klassen föreslå varför man använder flera linser.');
add('bjorndjur','Vilket instrument behövs här?',37,'Ett björndjur är bara en bråkdel av en millimeter långt.','Ett ljusmikroskop kan visa björndjur. Just denna detaljrika bild är tagen med ett elektronmikroskop, som använder elektroner i stället för ljus.');
lab('lupp','Hur fungerar ett förstoringsglas?','bild','Linsen har brännvidden 14 cm. Flytta föremålet till 8 cm.\n**Innanför brännvidden ger en samlingslins en förstorad, rättvänd bild.**','Dra punkten under föremålet till 8 cm. Följ de streckade förlängningarna. Växla till konkav lins och jämför. En ensam spridningslins ger en förminskad, rättvänd bild av ett verkligt föremål.');
add('ogat','Var i ögat hamnar bilden?',54,'**Hornhinnan och linsen bryter ljuset mot näthinnan.**','Följ vägen genom hornhinnan, pupillen och linsen. Var sitter muskeln som hjälper ögat att fokusera? Vad går vidare i synnerven?');
wide('ackommodation','Hur ställer ögat in skärpan?',41,'**När vi ser på nära håll blir linsen rundare.**','Jämför bilderna. När ciliarmuskeln drar ihop sig minskar spänningen i trådarna som håller linsen. Linsen blir rundare och bryter ljuset mer. Detta kallas ackommodation.');
lab('narsynt','Närsynthet','narsyn','**En närsynt person kan få hjälp av en konkav lins.**','Utgå från ett avlägset föremål. Visa fokus framför näthinnan. Sätt på glasögonen och följ strålarna igen. Ögat kan vara för långt eller ha för stark brytning. Här representerar en lins all brytning i ögat. '+refs.syn);
lab('oversynt','Översynthet','oversyn','**En översynt person kan få hjälp av en konvex lins.**','Visa att strålarna skulle mötas bakom näthinnan när ögat är avslappnat. Den streckade linjen visar den tänkta fortsättningen. Ögat kan vara för kort eller bryta för svagt. '+refs.syn);
wide('glasogon','Vilken sorts lins hjälper i varje fall?',[45,39],'','Repetera före och efter korrektion. Be eleverna använda orden samlar, sprider, fokus och näthinna.');
add('repetition','Konkav eller konvex?',43,'Vilken lins har negativ brännvidd?\nDen konkava linsen har negativ brännvidd.','Jämför med speglarna. En konkav spegel samlar ljus medan en konkav lins i luft sprider det. Följ upp med Blooket om spelet finns tillgängligt.',{url:'https://app.binogi.se/l/konkav-och-konvex-reflektion',sub:'Film om speglar'});

chapter('labbprov','Inför det digitala labbprovet','Provet är skriftligt och teoretiskt. Bilderna som följer är övningar med exempeldata, inte provfrågor. Låt eleverna svara själva före genomgången.');
add('provform','Vad ska jag kunna förklara?',null,'Du får läsa om optiska experiment och skriva dina svar digitalt.\nDu behöver inte genomföra en laboration på provet.','Träna på att förklara vad en uppställning visar, skilja mätvärden från slutsatser och föreslå förbättringar.');
lab('hypotes','Hur hittar vi brännvidden?','skarm','Vad händer med ljusfläcken när skärmen flyttas?\n**En hypotes säger vad du tror och varför.**','Visa först uppställningen utan att dra. Exempel på hypotes är att fläcken blir minst i fokus eftersom parallella strålar samlas där. Låt eleverna skriva en egen motivering innan ni går vidare.');
lab('matning','Var är ljusfläcken minst?','skarm','Dra skärmen och läs av avståndet från linsen.\n**Med parallellt ljus är fläcken minst i brännpunkten.**','Låt eleverna beskriva hur avståndet ska mätas och vad som behöver hållas konstant. Här är brännvidden 24 cm. Den runda ytan till höger visar fläcken framifrån, schematiskt. Undvik att samla solljus med en lins.');
data('matserie','Vilket värde stöder mätningarna?',[['Avstånd till skärmen','20 cm','22 cm','24 cm','26 cm','28 cm'],['Fläckens diameter','8 mm','4 mm','1 mm','4 mm','8 mm']],'Hur stor är linsens brännvidd ungefär?\nDen minsta fläcken är 1 mm vid 24 cm. Brännvidden är därför cirka 24 cm.','Exempeldata med parallellt infallande ljus. Varför säger vi cirka? Be om ett förslag på tätare mätningar mellan 22 och 26 cm.');
data('jamforelse','Vilken lins samlar ljuset mest?',[['Minsta fläcken','Försök 1','Försök 2','Försök 3'],['Lins A','15 cm','16 cm','14 cm'],['Lins B','25 cm','24 cm','26 cm']],'Båda linserna träffas av parallellt ljus.\nLins A har kortare brännvidd och bryter därför ljuset mer.','Tabellen visar avståndet när fläcken var minst. Be eleverna beräkna medelvärdena, 15 cm och 25 cm. Hur gör man jämförelsen rättvis? Behåll samma ljuskälla, strålbredd och mätmetod.');
data('felkalla','Var började mätningen?',[['Läge på linjalen','Linsens mitt','Skärm i fokus'],['Avläsning','2 cm','26 cm']],'En elev svarar 26 cm. Hur påverkar felet resultatet?\nAvståndet är 26 − 2 = 24 cm. Eleven får 2 cm för lång brännvidd.','Be eleverna föreslå en förbättring. Placera linjalen med nollan vid linsens mitt eller ta skillnaden mellan avläsningarna. Hjälper det att upprepa samma fel flera gånger?');
data('vinkelfel','Mätte eleven från rätt linje?',[['Infallsvinkel från normalen','20°','35°','60°'],['Elevens reflektionsvinkel','70°','55°','30°']],'Vilket mönster ser du?\nVarje par blir 90°. Eleven verkar ha mätt från spegelytan.','Låt eleverna rita 35° mot normalen och 55° mot spegelytan. Be dem motivera en möjlig felkälla med minst två värdepar.');
data('gransvinkel','När uppstår totalreflektion?',[['Från vatten till luft','46°','48°','50°','52°'],['Ljus går ut i luften','Ja','Ja','Nej','Nej']],'Hur noggrant kan vi ange gränsvinkeln?\nDen ligger mellan 48° och 50°. Mät med mindre steg där.','Övningsdata. Jämför med simuleringen under Ljusets brytning. Vad skulle ett försök vid 49° kunna säga oss?');
add('slutsats','Vilken slutsats håller?',null,'”Jag tror att lins A är starkare.”\n”Lins A samlade ljuset vid 15 cm och lins B vid 25 cm. Därför bryter A ljuset mer.”\n**En slutsats ska ha stöd i resultatet.**','Båda linserna belystes med parallellt ljus. Vilket av svaren går att kontrollera? Låt eleverna skriva en liknande slutsats om vinklarna eller ljusfläcken.');
decks.push({id:'optik',title:'Optik',grade:'9',subject:'Fysik',duration:'Arbetsområde',info:'Ljus färg speglar linser brytning laser ögat labbprov',slides});
