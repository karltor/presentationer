const fs=require('node:fs');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const lessons=fs.readdirSync('.').filter(f=>f.endsWith('.lektion.js')).sort().map(f=>'{\n'+read(f)+'\n}').join('\n');
const optics=read('optik-simuleringar.js').replace('/*DEMONSTRATIONER*/',()=>read('optik-demonstrationer.js')).replace('/*BILDER*/{}',()=>read('optik-bilder.json'));
const html=read('mall.html').replace('</style>',()=>(read('optik.css')+read('sim.css')+read('ljus.css')+read('scen.css').replace('/*LAB*/','data:image/webp;base64,'+read('labb.base64'))).replace('/*ART*/','data:image/webp;base64,'+read('omslag.base64'))+'</style>').replace('/*ENGINE*/',()=>read('motor.js').replace('/*PREVIEWS*/{}',()=>fs.existsSync('miniatyrer.json')?read('miniatyrer.json'):'{}')).replace('/*LESSONS*/',()=>['studio.js','backe.js','foremal.js','material.js','sverigedata.js','region.js','planet.js','eld.js','fragment.js','laddning.js','pulka.js'].map(read).join('\n')+'\n'+read('rymd.js')+'\n'+read('bana.js')+'\n'+optics+'\n'+lessons);
fs.writeFileSync('index.html',html);
