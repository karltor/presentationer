// Kör efter bygg.cjs när lektionsbilderna ändras. Bygg sedan en gång till.
const {chromium}=require('playwright'),fs=require('fs'),sharp=require('sharp');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720}});
  await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href);
  const images={};
  for(const [k,id,ids] of await p.evaluate(()=>decks.map((d,k)=>[k,d.id,d.slides.map(s=>s.id)]))){
    images[id]={};
    for(const [n,key] of ids.entries()){
      await p.evaluate(([k,n])=>{start(k,n);$('count').style.visibility='hidden'},[k,n]);
      await p.waitForTimeout(470);
      const data=await sharp(await p.screenshot()).resize(320).webp({quality:79}).toBuffer();
      images[id][key]=data.toString('base64')
    }
  }
  fs.writeFileSync(__dirname+'/miniatyrer.json',JSON.stringify(images))
 }finally{await b.close()}
})()
