const {chromium}=require('playwright'),assert=require('node:assert');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{
 const p=await b.newPage({viewport:{width:1366,height:768}});p.setDefaultTimeout(4000);p.on('pageerror',e=>{throw e});
 await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href+'#fysik7');
 async function snap(n){await p.waitForTimeout(300);if(process.env.SHOTS)await require('sharp')(await p.screenshot()).resize(620).png().toFile('../work/lab'+n+'.png')}
 await p.evaluate(()=>start(0,6));await snap('start');await p.click('#view');await p.waitForTimeout(1100);await snap('chase');
 await p.evaluate(()=>start(0,7));
 for(let n of [1,0,2]){await p.selectOption('#object',''+n);await snap('item'+n);await p.click('#strip');await p.waitForFunction(()=>document.querySelector('#caption b'),null,{timeout:25000});await p.waitForFunction(()=>document.querySelector("#pause").disabled);await snap('globe'+n);console.log(await p.innerText('#caption'))}
}finally{await b.close()}})()
