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

Three.js r160 (MIT) ligger i three.min.js och måste ligga bredvid HTML-filen i båda repona. Kustlinjerna i karta.js bygger på Natural Earth 1:110m Land (public domain). Kör node simtest.cjs för de tre föremålen. Energin är en klassisk uppskattning av fältenergi för ett jämnt laddat klot. Utbrottets utseende, rörelser och kameravinklar är pedagogiska illustrationer. Ingen skadeberäkning eller prognos för omloppsbanor görs.
