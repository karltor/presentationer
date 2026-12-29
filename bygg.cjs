const fs=require('node:fs');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const lessons=fs.readdirSync('.').filter(f=>f.endsWith('.lektion.js')).sort().map(f=>'{\n'+read(f)+'\n}').join('\n');
const html=read('mall.html').replace('</style>',()=>read('ljus.css').replace('/*ART*/','data:image/webp;base64,'+read('omslag.base64'))+'</style>').replace('/*GAME*/',()=>JSON.stringify(JSON.parse(read('vardagsfysik.json')))).replace('/*LESSONS*/',()=>read('rymd.js')+'\n'+read('bana.js')+'\n'+lessons);
fs.writeFileSync('index.html',html);
