// Renderiza mockups: [{html|img, out}] -> JPEG 600x750 <=150 KB
const pw=require('/Users/lautarocuvalo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright');
const fs=require('fs');
(async()=>{
  const jobs=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
  const b=await pw.chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  const p=await b.newPage({viewport:{width:600,height:750}});
  for(const j of jobs){
    let html=j.html;
    if(j.img){const d=fs.readFileSync(j.img).toString('base64');html=`<!doctype html><body style="margin:0;width:600px;height:750px;overflow:hidden;background:#070504"><img src="data:image/png;base64,${d}" style="width:600px;height:750px;object-fit:cover"></body>`;}
    await p.setContent(html,{waitUntil:'load'});
    let q=82,buf;
    do{buf=await p.screenshot({type:'jpeg',quality:q});q-=8}while(buf.length>150*1024&&q>30);
    fs.writeFileSync(j.out,buf);
    console.log(j.out.split('/').slice(-3).join('/'),Math.round(buf.length/1024)+'KB');
  }
  await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
