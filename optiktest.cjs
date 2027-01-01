const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[];
  p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(e.message));
  const file=require('url').pathToFileURL(__dirname+'/index.html').href;
  await p.goto(file+'#optik');
  const ids=await p.evaluate(()=>current.slides.map(s=>s.id));
  assert.equal(new Set(ids).size,ids.length);
  const go=id=>p.evaluate(id=>start(decks.indexOf(current),current.slides.findIndex(s=>s.id===id)),id);
  const output=()=>p.innerText('.controls output');
  async function drag(k,x,y){
   const el=p.locator('[data-drag="'+k+'"]'),v=await p.locator('.experiment svg').boundingBox();
   const a=await el.boundingBox();
   await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();
   await p.mouse.move(v.x+x*v.width/1000,v.y+y*v.height/420,{steps:10});await p.mouse.up()
  }
  await p.mouse.move(380,3);await p.click('#op-jump');await p.locator('#op-menu button').last().click();
  assert.match(await p.innerText('h2'),/digitala labbprovet/);
  await go('reflektionslagen');assert.equal(await p.locator('.wait').count(),1);
  await p.keyboard.press('ArrowRight');assert.equal(await p.locator('.wait').count(),0);
  await p.keyboard.press('ArrowLeft');assert.equal(await p.locator('.wait').count(),1);
  await drag('angle',365,95);assert.match(await p.textContent('svg'),/Infallsvinkel 30°.*Reflektionsvinkel 30°/s);
  await go('totalreflektion');await drag('angle',365,100);assert.equal(await output(),'Totalreflektion');
  await p.selectOption('.controls select','Luft–Glas');assert.match(await output(),/passerar/);
  await go('glaslins');await drag('height',70,122);await drag('radius',600,210);
  assert.equal(await p.getAttribute('[data-drag="height"]','aria-valuenow'),'88');
  assert.doesNotMatch(await p.innerHTML('.experiment'),/NaN|Infinity/);
  await go('brannvidd');await drag('f',650,204);assert.match(await p.textContent('svg'),/15 cm/);
  await p.click('.controls button');assert.match(await output(),/förlängningar/);
  await go('bojda-speglar');await drag('f',540,204);assert.match(await p.textContent('svg'),/25 cm/);
  await p.click('.controls button');assert.match(await p.innerText('.controls button'),/Konvex/);
  await go('avbildning');await drag('u',360,300);assert.match(await output(),/Parallella/);
  await drag('u',420,300);assert.match(await output(),/Virtuell.*2,33/);
  await drag('u',220,300);assert.match(await output(),/Verklig.*1,00/);
  await go('matning');await drag('d',540,47);assert.match(await output(),/24,0 cm/);
  for(const id of ['narsynt','oversynt']){await go(id);await p.click('.controls button');assert.equal(await output(),'Fokus på näthinnan')}
  await go('excitation');await p.click('.controls button');await p.click('.controls button');assert.match(await output(),/sänder ut/);
  await go('vaglangd');await drag('wave',350,350);assert.match(await output(),/600 nm/);
  await p.keyboard.press('e');await p.fill('[name=text]','**Provtext**');await p.click('#form .primary');
  assert.equal(await p.innerText('.words strong'),'Provtext');await p.keyboard.press('e');await p.click('#restore');
  await p.goto(file+'#optik/konvex');await p.waitForSelector('.reader #slides img');
  assert.equal(await p.locator('#slides img').count(),ids.length);
  await drag('f',740,204);assert.match(await p.textContent('svg'),/24 cm/);
  const overflow=[];
  for(const [width,height] of [[1280,720],[1024,768],[1920,1080],[390,844],[844,390]]){
   await p.setViewportSize({width,height});
   const issues=await p.evaluate(async()=>{
    const bad=[];
    for(const [n,s] of current.slides.entries()){
     start(decks.indexOf(current),n);while(action?.());
     const a=document.querySelector('section');
     if(a.scrollWidth>a.clientWidth+2||a.scrollHeight>a.clientHeight+2)bad.push([s.id,a.scrollWidth-a.clientWidth,a.scrollHeight-a.clientHeight]);
     if(document.querySelector('svg')&&/NaN|Infinity/.test(document.querySelector('svg').innerHTML))bad.push(s.id);
     await Promise.all([...a.querySelectorAll('img')].map(img=>img.decode()));
    }return bad
   });
   if(issues.length)overflow.push([width,issues])
  }
  assert.deepEqual(errors,[]);assert.deepEqual(overflow,[]);
  console.log('Optik OK',ids.length)
 }finally{await browser.close()}
})()
