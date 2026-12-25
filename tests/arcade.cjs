const {chromium}=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL('dist/index.html').href;
assert.ok(fs.readFileSync('dist/index.html').equals(fs.readFileSync('dist/Birthday Arcade.html')));
fs.mkdirSync('checks',{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome',headless:true});
  const errors=[];
  try{
    const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('External request '+r.url())});
    p.setDefaultTimeout(6000);
    const tap=sel=>p.locator(sel).tap();
    const text=sel=>p.locator(sel).innerText();
    const wait=sel=>p.waitForSelector(sel);
    const snap=name=>p.screenshot({path:'checks/'+name+'.png'});
    await p.goto(url);
    await tap('#box');
    await wait('#track');
    const first=await text('#track');
    await tap('#next');assert.notEqual(await text('#track'),first);
    await tap('#previous');assert.equal(await text('#track'),first);
    await tap('#play');await wait('.playing');
    await tap('#play');assert.equal(await p.locator('.playing').count(),0);
    await tap('#action');
    await tap('#right');await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');
    assert.equal(await p.inputValue('#aim'),'73');
    await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowRight');assert.equal(await p.inputValue('#aim'),'73');
    await tap('#action');
    await wait('#aim:enabled');
    assert.match(await text('.hint'),/Try again/);
    await tap('#left');await tap('#left');await tap('#action');
    await wait('#ticket');await tap('#action');await tap('[data-claim]');await tap('#confirm');await wait('#saveClaim');
    await p.waitForTimeout(500);await snap('claimed');
    const [download]=await Promise.all([p.waitForEvent('download'),tap('#saveClaim')]);
    await download.saveAs('checks/ticket.png');
    assert.equal(fs.readFileSync('checks/ticket.png').readUInt32BE(),0x89504e47);
    await tap('.dismiss');await tap('#action');
    await tap('.card0 .flip');await wait('.flipped');await tap('.card0 .flip');
    await tap('.card0 .photo');await wait('dialog[open]');
    await p.keyboard.press('ArrowRight');assert.match(await text('figcaption'),/Good vibes/);
    await tap('#show');await wait('[aria-label="Pause slideshow"]');await tap('#show');
    await p.keyboard.press('Escape');await p.locator('#viewer').waitFor({state:'hidden'});
    await p.evaluate(()=>visit(cake));
    await tap('#flame');await wait('.celebrate');await p.waitForTimeout(650);
    await snap('wish');assert.match(await text('.greeting'),/friends/);
    await tap('#action');await tap('#againAll');await wait('#box');
    await tap('#skip');await wait('#track');await tap('#back');await wait('#box');
    console.log('Mobile touch, two attempts, ticket, viewer, birthday wish, replay and navigation passed');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.setViewportSize({width:390,height:844});
    await tap('#action');await wait('#track');await tap('#action');
    await tap('#action');await wait('#ticket');await tap('#back');await tap('#skip');await wait('.wallet');
    await tap('#skip');
    const card=p.locator('.card0 .photo');
    const bounds=await card.boundingBox();
    await p.mouse.move(bounds.x+130,bounds.y+150);await p.mouse.down();
    await p.mouse.move(bounds.x+160,bounds.y+190,{steps:8});await p.mouse.up();
    assert.ok((await card.boundingBox()).y>bounds.y+20);
    assert.equal(await p.locator('dialog[open]').count(),0);
    for(const count of [1,30]){
      await p.evaluate(n=>{
        birthday.photos=Array.from({length:n},(_,i)=>({src:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><rect width="100" height="50" fill="orange"/></svg>'),caption:'Picture '+i}));
        visit(scrapbook);
      },count);
      assert.equal(await p.locator('.card img').count(),Math.min(3,count));
      if(count>1){
        await p.keyboard.press('ArrowRight');assert.match(await text('.paging span'),/2 \/ 10/);
        await p.mouse.move(280,350);await p.mouse.down();await p.mouse.move(90,350,{steps:3});await p.mouse.up();
        assert.match(await text('.paging span'),/3 \/ 10/);
      }
      await tap('.card0 .photo');await wait('dialog[open]');
      assert.equal(await text('figcaption'),count===1?'Picture 0':'Picture 6');
      await tap('#close');
    }
    await p.evaluate(()=>visit(cake));await tap('#action');await wait('.celebrate');
    console.log('First attempt, skip, drag, swipe and one/30 photo layouts passed');
    // A two second silent PCM fixture exercises media controls without a music file.
    const wav=Buffer.alloc(32044);
    wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
    wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
    wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);
    wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(32000,40);
    await p.evaluate(src=>{birthday.tracks=[{title:'Audio test',src}];go(1)},'data:audio/wav;base64,'+wav.toString('base64'));
    await wait('#seek:enabled');await tap('#play');await wait('.playing');await tap('#play');
    await tap('#mute');await wait('#mute[aria-label="Unmute all audio"]');
    await tap('#seek');await p.waitForFunction(()=>Number(document.querySelector('#seek').value)>30);
    await tap('#volume');assert.ok(await p.evaluate(()=>muted&&music.muted));await tap('#mute');await wait('#mute[aria-label="Mute all audio"]');
    console.log('Playback, pause, seek, volume and mute passed with silent WAV fixture');
    await p.evaluate(()=>{birthday.tracks=[{title:'Missing',src:'unavailable.mp3'}];go(1)});
    await wait('#play:disabled');await tap('#action');await wait('#aim');
    assert.deepEqual(errors,[]);
    console.log('Missing media fallback passed. No script errors or remote requests.');
  }finally{await browser.close()}
})()
