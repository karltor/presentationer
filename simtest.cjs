const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-800))});
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href+'#fysik7/elektron');
  await p.waitForSelector('#stage canvas');
  const setTime=t=>p.evaluate(t=>{
    const s=document.getElementById('seek');s.value=t;s.dispatchEvent(new Event('input'));
    return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  },t);
  const snap=async n=>{if(process.env.SHOTS)await require('sharp')(await p.screenshot()).resize(900).png().toFile('../work/review'+n+'.png')};
  await p.click('#strip');await p.waitForFunction(()=>+document.getElementById('seek').value>1);
  await p.click('#pause');await snap('first');await p.click('#pause');
  await p.waitForFunction(()=>+document.getElementById('seek').value===16,null,{timeout:85000});
  await snap('end');
  for(const n of [0,1,2]){
    await p.selectOption('#object',''+n);
    await setTime(1.3);await snap('inside'+n);
    await setTime(4.1);assert.match(await p.innerText('#phase'),/positiva/);
    await setTime(6.6);await snap('blast'+n);
    await setTime(16);assert.equal(await p.innerText('#phase'),'Efteråt');
    await snap('after'+n);console.log(await p.innerText('#caption'));
    await p.click('#detail');await p.waitForTimeout(1400);await snap('detail'+n);
    await p.click('#paths');await p.waitForSelector('.key');await snap('paths'+n);
    await p.click('#pause');await p.mouse.move(620,248);await p.mouse.down();await p.mouse.move(670,270);await p.mouse.up();
    await p.click('#restart');assert.equal(await p.inputValue('#seek'),'0');
  }
  assert.deepEqual(errors,[]);
  for(const [width,height] of [[1280,720],[1920,1080],[1024,768]]){
   await p.setViewportSize({width,height});await setTime(8.6);
   const fit=await p.evaluate(()=>document.querySelector('.sim').getBoundingClientRect().bottom<=innerHeight+1);
   assert(fit,'Kontrollerna ryms inte i '+width+' × '+height)
  }
  console.log('OK');
 }finally{await browser.close()}
})()
