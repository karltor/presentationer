const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4500);
 const url=require('url').pathToFileURL(__dirname+'/index.html').href;
 async function snap(k){if(process.env.SHOTS)await require('sharp')(await p.screenshot()).resize(620).png().toFile('../work/read'+k+'.png')}
 await p.goto(url+'#fysik7/5');
 await p.waitForSelector('#slides [aria-current]');
 assert(p.url().endsWith('/av'));assert.equal(await p.locator('#slides img').count(),12);
 await snap(5);await p.click('#back');assert(p.url().endsWith('/vad'));
 await p.click('#slides a:nth-child(5)');await p.click('#next');await snap(6);
 assert(p.url().endsWith('/mane'));await p.reload();assert.equal(await p.innerText('#progressText'),'6 / 12');
 await p.click('#slides a:nth-child(8)');await p.waitForTimeout(600);await snap(8);
 await p.click('#slides a:nth-child(5)');await p.setViewportSize({width:390,height:844});await snap('phone');
 await p.click('#slides a:last-child');await p.click('#next');assert(await p.isVisible('#query'));
 await p.click('.entry button');await p.mouse.move(150,2);await p.waitForSelector('#copy');
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:s=>window.copied=s}}));
 await p.click('#copy');assert((await p.evaluate(()=>window.copied)).endsWith('#fysik7/start'));
 assert.deepEqual(errors,[]);console.log('OK')
}finally{await b.close()}})()
