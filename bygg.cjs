const fs=require('node:fs');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const lessons=fs.readdirSync('.').filter(f=>f.endsWith('.lektion.js')).sort().map(f=>'{\n'+read(f)+'\n}').join('\n');
const html=read('mall.html').replace('/*GAME*/',()=>JSON.stringify(JSON.parse(read('vardagsfysik.json')))).replace('/*LESSONS*/',()=>read('idrottshall.js')+'\n'+lessons);
fs.writeFileSync('index.html',html);
