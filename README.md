# Presentationer

[Öppna biblioteket](https://karltor.github.io/Administrativa-Verktyg/Presentationer.html)

Öppna index.html#fysik7 för lektion 1. Visa verktyg genom att föra pekaren till överkanten. E öppnar redigering, F helskärm och L lärarstöd. Ändringar sparas lokalt per bild i den aktuella webbläsaren på samma webbplats. Ange egen Classroom-länk på bilden Classroom.

På rätt spår startar Vardagsfysik i en ny flik. Spelpaketet på karltor/On-Track heter vardagsfysik.json. Vid ändringar av frågorna uppdateras även kopian här.

## Nya lektioner

Skapa en fil med ändelsen .lektion.js i roten. Ge lektion och bilder stabila unika id:n. Lägg enkel text i title, text och note. För simuleringar använder du mount(s) och returnerar en funktion för att stoppa ljud och animeringar.

```js
decks.push({id:'teknik9',subject:'Teknik',grade:'9',title:'Tekniska system',info:'Vatten',duration:'10 min',slides:[{id:'start',title:'Vart tar vattnet vägen?',text:'Rita din idé.',note:'Jämför två skisser.'}]})
```

Kör node bygg.cjs och node test.cjs med Playwright och Chrome installerade. Uppdatera index.html och samma innehåll i karltor/Administrativa-Verktyg/Presentationer.html.

## 3D

Three.js r160 (MIT) ligger i three.min.js. Både three.min.js och jorddata.js ska ligga bredvid HTML-filen i båda repona. Jordens kartor använder [Three.js r160, examples/textures/planets](https://github.com/mrdoob/three.js/tree/r160/examples/textures/planets) med earth_atmos_2048.jpg, earth_clouds_1024.png och earth_specular_2048.jpg i WebP-format.

[Öppna tankeexperimentet](https://karltor.github.io/Administrativa-Verktyg/Presentationer.html#fysik7/elektron). Kör node simtest.cjs för att testa alla tre föremålen.

Elektronerna placeras i föremålens material. Symboler, kratrar, stenarnas storlek och antal är illustrationer. Energin är en klassisk uppskattning av fältenergi för ett jämnt laddat klot. Den används för jämförelsen i bild och förutsäger ingen skaderadie.

Fragmentens banor beräknas i ett förenklat gravitationsfält utan luftmotstånd. Hastigheter och utkastvinklar är valda exempel. Rörelserna beräknas med steglängden 0,012 i enheter där jordradien och jordens gravitationsparameter är ett. Ett extra antaget hastighetsbyte ovanför jordytan ger en cirkelbana i det rosa exemplet. Utan den extra ändringen träffar ett bundet utkast från marken i regel jorden igen. Tidsskalan varierar genom förloppet.

Underlag för jordens gravitationsparameter och flykthastighet finns i [NASA Earth Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html).

## Sverigekartan

Efter laddningarna visas Linköping med omgivningar. Den animerade glöden och ringen är illustrationer med utdragen tid. De visar inga beräknade ankomsttider eller skadeområden. I rymdvyn går det att dra för att rotera och använda mushjulet för att zooma.

Kustlinjer och sjöar kommer från [Natural Earth](https://www.naturalearthdata.com/), Land 1:50m och Lakes 1:10m, public domain. Orternas koordinater kommer från [svenska-stader](https://github.com/sphrak/svenska-stader), Copyright 2019 Niclas Kron. Ett urval har projicerats med Linköping som centrum och avrundats för kartan. Se [licensen för ortsdata](LICENSE-ortsdata.txt). Kartan ligger i sverigedata.js och ritas lokalt av region.js utan nätanrop.

## Classroom

Knappen återanvänder fliken som öppnats av presentationen så länge Chrome tillåter det. För att även växla till manuellt öppnade Classroom-flikar finns ett valfritt tillägg i classroom. Packa upp [classroom.zip](https://karltor.github.io/Administrativa-Verktyg/classroom.zip). Öppna chrome://extensions, slå på utvecklarläget och välj Läs in okomprimerat. Välj mappen med manifest.json och ladda om presentationen. Tillägget prioriterar en matchande länk, sedan senast använda Classroom-flik. Det lämnar innehållet i befintliga flikar orört.

## Dela en bild

Välj Kopiera bildlänk i presentationsläget. En länk som #fysik7/av öppnar den aktuella bilden med miniatyrer och synlig navigering. Numrerade länkar som #fysik7/5 fungerar också. Länken använder bildens id för att tåla omflyttningar. Lokala ändringar följer inte med länken.

Förnya miniatyrerna när bilder ändras med node bygg.cjs, node miniatyrer.cjs och node bygg.cjs igen. Kör node bildtest.cjs för att prova elevvyn. Miniatyrerna använder Chrome, Playwright och sharp.

## Optik för årskurs 9

[Starta arbetsområdet](https://karltor.github.io/Administrativa-Verktyg/Presentationer.html#optik). Öppna Avsnitt vid överkanten för att gå direkt till en lektion. Klicka i den vita ytan eller använd högerpil för att visa nästa rad. Vänsterpil backar ett steg. Dra i de turkosa punkterna eller markera en punkt med Tab och använd piltangenterna. Sidned och Sidupp fungerar även när punkten är markerad.

E öppnar redigering. Ny rad ger ett klicksteg och **dubbla asterisker** markerar anteckningstext. Redigera mätvärden med lodrätt streck mellan kolumner. L visar lärarstöd, inklusive förklaringar och exempel på svar. Övningsvärdena är konstruerade för diskussion inför ett skriftligt digitalt labbprov.

[Glaslinsen](https://karltor.github.io/Administrativa-Verktyg/Presentationer.html#optik/glaslins) använder Snells lag vid två sfäriska ytor och visar den första reflexen. F avser strålar nära axeln. Övriga linsbilder använder tunnlinsmodellen och speglarna har parabolisk profil. Strålarnas färg och tjocklek markerar vägen, inte ljusets intensitet. Ögat är en förenklad modell med en enda brytande lins. Underlag finns i lärarstödet.

Bilderna i optik-bilder.json kommer från Optik-presentation.pptx och har samma nummer som i ppt/media. Bild 56 är en ny AI-genererad illustration av ett solsegel. Ljuspulserna till månen och Mars räknas ut i JavaScript. Himmelskropparnas storlekar är överdrivna. Mars visar ett exempel vid kort avstånd. Klockan visar ljusets restid, även när visningen är snabbspolad.

I optik-demonstrationer.js finns bland annat linsbänken, fibern och lasern. Dra direkt i vågen eller i färgbandets punkt. I brytningsmodellen ändrar piltangenterna vinkeln med 0,1° och skift tillsammans med en pil med 1°. Linsbänken utgår från en konvex lins. Sätt en konkav på andra platsen för att få parallella strålar igen. Fibern är en modell av en enskild stråle med en illustrativ gränsvinkel. En skarp böj i en verklig kabel kan ge olika stora förluster. Exempelvärden för glasögon är i dioptrier.

Bygget bäddar in bilderna och simuleringarna. Externa filmer öppnas separat. Kör node bygg.cjs och node optiktest.cjs för att prova simuleringar, klicksteg, redigering, miniatyrer och olika skärmformat.
