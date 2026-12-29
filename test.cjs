const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try {
 const p=await b.newPage({viewport:{width:1366,height:768}});
 p.setDefaultTimeout(2500);
 p.on('pageerror',e=>{throw e});
 await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href);
 await p.click('article button');
 for(let n=0;n<65;n++){
 const h=await p.locator('h2').innerText();
 if(h==='Presentationer'||await p.locator('#query').count())break;
 if(await p.locator('#switch').count()){if(await p.isVisible('#play'))await p.click('#play');await p.click('#switch');await p.waitForTimeout(100)}
 if(await p.locator('#flat').count())await p.fill('#flat','0');
 const extra=await p.evaluate(()=>document.body.scrollHeight-innerHeight);
 if(extra>2) console.log(n,h,extra);
 
 await p.click('#next')
 }
 console.log(await p.locator('h1').innerText());
 }finally{await b.close()}
})()

