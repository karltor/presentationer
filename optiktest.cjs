const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}),errors=[];
  p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
  const file=process.env.OPTIK_URL||require('url').pathToFileURL(__dirname+'/index.html').href;
  await p.goto(process.env.OPTIK_URL?file:file+'#optik');
  const ids=await p.evaluate(()=>current.slides.map(s=>s.id));
  assert.equal(new Set(ids).size,ids.length);
  const go=id=>p.evaluate(id=>start(decks.indexOf(current),current.slides.findIndex(s=>s.id===id)),id);
  const output=()=>p.innerText('.controls output');
  async function drag(k,x,y){
   const el=p.locator('[role=slider][data-drag="'+k+'"]'),v=await p.locator('.experiment svg').boundingBox();
   const a=await el.boundingBox();
   await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();
   await p.mouse.move(v.x+x*v.width/1000,v.y+y*v.height/420,{steps:10});await p.mouse.up()
  }
  await p.mouse.move(380,3);await p.click('#op-jump');await p.locator('#op-menu button').last().click();
  assert.match(await p.innerText('h2'),/digitala labbprovet/);

  const next=()=>p.keyboard.press('ArrowRight'),back=()=>p.keyboard.press('ArrowLeft');
  assert(!ids.some(id=>['arbetssatt','avbildning','lupp','glasogon','normal'].includes(id)));
  await go('reflektionslagen');assert.equal(await p.locator('.beam').count(),0);
  await p.click('.controls button');assert.equal(await p.locator('.beam').count(),1);
  await next();assert.match(await p.textContent('svg'),/Normal/);
  await next();await next();assert.equal(await p.locator('.beam').count(),2);
  await back();assert.equal(await p.locator('.beam').count(),1);
  await next();await next();await next();await drag('angle',365,105);
  assert.match(await p.textContent('svg'),/Infallsvinkel 30°.*Reflektionsvinkel 30°/s);
  await p.click('.controls button');assert.equal(await p.locator('.beam').count(),0);
  await go('totalreflektion');
  const angle=p.locator('[data-drag="angle"]');
  assert(+await angle.locator('circle').first().getAttribute('cy')>210);
  await drag('angle',365,320);assert.equal(await output(),'Totalreflektion');
  await angle.focus();const start=+await angle.getAttribute('aria-valuenow');
  await next();assert.equal(+await angle.getAttribute('aria-valuenow'),+(start-.1).toFixed(1));
  await p.selectOption('.controls select','Luft–Glas');assert.match(await output(),/går igenom/);
  await go('manen');await p.click('.controls button:first-child');await p.waitForTimeout(300);
  await p.click('.controls button:first-child');assert.match(await p.innerText('.controls button:first-child'),/Fortsätt/);
  await go('mars');await p.click('.controls button:last-child');assert.equal(await p.innerText('.controls button:last-child'),'Realtid');
  await go('fiber');await drag('bend0',350,166);await drag('bend1',650,234);
  assert.match(await output(),/Dra/);await p.click('.controls button');assert.match(await output(),/inte fram/);
  await p.click('.controls button');assert.match(await output(),/Dra/);
  await go('parabol');assert.equal(await p.locator('.beam').count(),8);
  await p.click('.controls button');await drag('receiver',500,197);assert.match(await output(),/i fokus/);
  await go('kombination');assert.equal(await p.locator('.controls select').count(),4);
  await p.selectOption('[aria-label="Plats 2"]','Konkav');
  const flat=await p.locator('.beam').evaluateAll(r=>r.filter((_,i)=>i%4===3).every(l=>Math.abs(l.getPointAtLength(0).y-l.getPointAtLength(l.getTotalLength()).y)<.1));assert(flat);
  await p.selectOption('[aria-label="Inkommande ljus"]','Spritt');await p.selectOption('[aria-label="Plats 3"]','Plan');
  for(const id of ['gransvinkel','vinkelfel','felkalla','matserie','jamforelse']){
   await go(id);assert(await p.isVisible('.experiment svg'));assert(!await p.isVisible('table'));
   await next();assert(await p.isVisible('table'));await next();assert.equal(await p.locator('.wait').count(),0);
   await back();await back();assert(await p.isVisible('.experiment svg'))
  }
  await go('glaslins');await drag('height',70,122);await drag('radius',600,210);
  assert.equal(await p.getAttribute('[data-drag="height"]','aria-valuenow'),'88');
  assert.doesNotMatch(await p.innerHTML('.experiment'),/NaN|Infinity/);
  await go('brannvidd');await drag('f',650,204);assert.match(await p.textContent('svg'),/15 cm/);
  await p.click('.controls button');assert.match(await output(),/förlängningar/);
  await go('bojda-speglar');await drag('f',540,204);assert.match(await p.textContent('svg'),/25 cm/);
  await p.click('.controls button');assert.match(await p.innerText('.controls button'),/Konvex/);
  await go('matning');await drag('d',540,47);assert.match(await output(),/24,0 cm/);
  for(const id of ['narsynt','oversynt']){await go(id);await p.click('.controls button');assert.equal(await output(),'Fokus på näthinnan')}
  await go('excitation');await p.click('.controls button');await p.click('.controls button');assert.match(await output(),/sänt ut/);
  await go('laser');for(let j=0;j<4;j++)await next();
  assert(await p.locator('path[stroke="#cd1536"]').count());
  await go('vaglangd');
  const v=await p.locator('svg').boundingBox();
  await p.mouse.move(v.x+v.width*.424,v.y+v.height*162/420);await p.mouse.down();
  await p.mouse.move(v.x+v.width*.54,v.y+v.height*162/420,{steps:10});await p.mouse.up();
  assert.doesNotMatch(await output(),/530 nm/);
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
     start(decks.indexOf(current),n);
     do{
      const a=document.querySelector('section');
      if(a.scrollWidth>a.clientWidth+2||a.scrollHeight>a.clientHeight+2)bad.push([s.id,a.scrollWidth-a.clientWidth,a.scrollHeight-a.clientHeight]);
     }while(action?.());
     const a=document.querySelector('section');
     if(a.scrollWidth>a.clientWidth+2||a.scrollHeight>a.clientHeight+2)bad.push([s.id,a.scrollWidth-a.clientWidth,a.scrollHeight-a.clientHeight]);
     if(document.querySelector('svg')&&/NaN|Infinity/.test(document.querySelector('svg').innerHTML))bad.push(s.id);
     await Promise.all([...a.querySelectorAll('img')].map(img=>img.decode()));
    }return bad
   });
   if(issues.length)overflow.push([width,issues])
  }
  assert.deepEqual(errors.slice(0,5),[]);assert.deepEqual(overflow,[]);
  console.log('Optik OK',ids.length)
 }finally{await browser.close()}
})()
