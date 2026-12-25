const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
p.on('pageerror',e=>console.error(e));p.on('console',m=>console.log(m.text()));
await p.goto(pathToFileURL(process.argv[2]||'index.html').href);
fs.mkdirSync('checks',{recursive:true});
for(const [width,height] of [[390,844],[375,667],[1366,768]]){
await p.setViewportSize({width,height});
for(let i=0;i<12;i++){
await p.locator('#menu').click({timeout:3000});
await p.locator('#steps button').nth(i).click({timeout:3000});
if(i===2){
await p.locator('#action').click();
await p.waitForSelector('#ticket',{timeout:4000});
await p.locator('#back').click();
}
await p.mouse.move(0,0);
await p.evaluate(()=>document.fonts.ready);
await p.waitForTimeout(140);
await p.screenshot({path:'checks/'+width+'-'+i+'.png'});
}
}
}finally{await browser.close()}
})()
