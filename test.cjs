const {chromium}=require('playwright'),assert=require('node:assert');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{
 const p=await b.newPage({viewport:{width:1366,height:768}});p.setDefaultTimeout(2500);p.on('pageerror',e=>{throw e});
 await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href+'#fysik7');
 const key=k=>p.keyboard.press(k),next=()=>key('ArrowRight'),click=s=>p.click(s);
 async function snap(n){await p.waitForTimeout(300);if(process.env.SHOTS)await require('sharp')(await p.screenshot()).resize(510).png().toFile('../work/check'+n+'.png')}
 await key('f');await p.waitForFunction(()=>!!document.fullscreenElement);await key('f');await snap(0);
 await next();await click('#point');await snap(1);await click('#turn');await next();await snap(2);
 await key('l');await p.mouse.click(15,100);assert(!await p.isVisible('#guide'));await next();await next();await next();await snap(3);
 await next();await next();await click('#run');await click('#gravity');await snap(4);await next();await click('#go');await p.getByText('Framme i tid!').waitFor({timeout:20000});await snap(5);assert((await p.textContent('#caption')).includes('Framme'));
 await click('#grip');await click('#go');await p.getByText(/Norrköping/).waitFor({timeout:20000});assert((await p.textContent('#caption')).includes('Norrköping'));
 await next();await click('#strip');await click('#pause');await click('#restart');await next();await key('e');await p.fill('[name=url]','https://classroom.google.com/c/test');await click('#form .primary');await next();await snap(6);await next();assert(await p.isVisible('#launch'));await next();assert((await p.innerText('h2')).includes('Tack'));
 await p.reload();await p.evaluate(()=>start(0,8));assert((await p.getAttribute('.launch','href')).endsWith('/test'));console.log('OK')
}finally{await b.close()}})()
