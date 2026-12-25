const {webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await webkit.launch({headless:true});
  try{
    fs.mkdirSync('checks/webkit',{recursive:true});
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
    p.setDefaultTimeout(6000);
    await p.goto(pathToFileURL('dist/index.html').href);
    await p.locator('#box').tap();await p.locator('#track').waitFor();
    await p.screenshot({path:'checks/webkit/mix.png'});
    if(await p.isEnabled('#play')){
      await p.tap('#play');
      await p.waitForFunction(()=>music.currentTime>.1||failed);
      assert.ok(await p.evaluate(()=>music.currentTime>0));
      console.log('Audio time',await p.evaluate(()=>music.currentTime));
    }else throw Error('MP3 playback unavailable in this WebKit build');
    await p.tap('#mute');await p.tap('#action');assert.ok(await p.evaluate(()=>muted&&music.muted&&music.paused));
    await p.tap('#sound');await p.tap('[data-toy="bunny"]');await p.tap('#action');await p.waitForSelector('#ticket');
    assert.match(await p.innerText('.paper strong'),/chocolate/);
    for(let i=0;i<12;i++){
      await p.evaluate(i=>go(i),i);await p.waitForSelector('h1',{state:'attached'});
      await p.evaluate(()=>document.fonts.ready);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(i===6)await p.waitForSelector('#print:enabled');
      if(i===5){
        assert.ok(!await p.isVisible('.card0 .reverseSide'));
        await p.tap('.card0 .flip');await p.waitForSelector('.card0 .reverseSide');
        await p.tap('.card0 .flip');await p.waitForSelector('.card0 .front');
      }
      await p.screenshot({path:'checks/webkit/'+i+'.png'});
    }
    assert.deepEqual(errors,[]);
    console.log('WebKit scene rendering, tap navigation and bunny prize passed');
  }finally{await browser.close()}
})()
