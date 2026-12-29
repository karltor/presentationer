# Presentationer

[Öppna lektionsbiblioteket](https://karltor.github.io/Administrativa-Verktyg/Presentationer.html)

Öppna index.html direkt i en webbläsare. Piltangenter och Page Up och Page Down bläddrar. Lärarstödet visas på samma skärm som presentationen.

## Fysik i sjuan

Ta fram två böcker, två A4 och likadana mynt eller brickor. Avsätt cirka 35 till 45 minuter efter utdelningen. Låt eleverna först förutsäga, sedan pröva och till sist förklara. Be dem skilja på det de såg vid bron och det programmeraren antog i idrottshallen.

Classroom öppnas i en ny flik. Välj rätt kurs och visa arbetsplanen. Finalen kan köras direkt i presentationen eller importeras via Klistra in JSON i På rätt spår. Använd vardagsfysik.json.

## Fler presentationer

Lägg en ny fil med ändelsen .lektion.js i roten. Varje fil körs i ett eget block och registrerar en presentation. Exempel:

```js
decks.push({
  subject: 'Teknik', grade: '9', duration: '10 min',
  title: 'Tekniska system', info: 'Från kran till avlopp',
  slides: [{tag:'Start', title:'Vart tar vattnet vägen?', html:'<aside>Rita din idé.</aside>', note:'Jämför två skisser.'}]
})
```

En bild kan ha en mount-funktion som lägger till interaktivitet och returnerar en funktion för att stoppa ljud och animation när bilden lämnas. Se idrottshall.js.

Kör `node bygg.cjs` och checka in index.html tillsammans med källorna. Uppdatera även Presentationer.html i karltor/Administrativa-Verktyg med samma innehåll. Testa med `node test.cjs` om Playwright och Chrome finns.
