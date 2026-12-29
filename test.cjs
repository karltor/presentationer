const {chromium}=require('playwright'),assert=require('node:assert');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{
 const p=await b.newPage({viewport:{width:1366,height:768}});p.setDefaultTimeout(2000);p.on('pageerror',e=>{throw e});
 await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href+'#fysik7');
 for(let n=0;n<65;n++){
 if(await p.locator('#query').count())break;
 if(n===1){await p.click('#point');await p.click('#turn');await p.waitForTimeout(2400)}
 if(n===8){await p.click('#run');await p.waitForTimeout(600);await p.click('#run');await p.click('#gravity');await p.click('#run');await p.waitForTimeout(1500);await p.click('#run');assert((await p.textContent('#status')).includes('av'))}
 const extra=await p.evaluate(()=>document.body.scrollHeight-innerHeight);if(extra>1)console.log(n,extra);
 if(process.env.SHOTS&&[0,1,8,13].includes(n))await p.screenshot({path:'../work/s'+n+'.png'});
 await p.click('#next')
 }
 assert(await p.locator('#query').count());console.log('OK')
}finally{await b.close()}})()

