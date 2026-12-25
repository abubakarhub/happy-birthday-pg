const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const assert=require('node:assert/strict');
fs.mkdirSync('checks/downloads',{recursive:true});
(async()=>{
  const browser=await chromium.launch({channel:process.env.TEST_BROWSER||'chrome',headless:true});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
    p.setDefaultTimeout(4700);
    const click=sel=>p.locator(sel).click(),wait=sel=>p.waitForSelector(sel);
    const scene=idx=>p.evaluate(i=>go(i),idx);
    const snap=key=>p.screenshot({path:'checks/'+key+'.png'});
    const download=async(selector,key)=>{
      const [dl]=await Promise.all([p.waitForEvent('download'),click(selector)]);
      const path='checks/downloads/'+key+'.png';
      await dl.saveAs(path);
      const data=fs.readFileSync(path);
      assert.ok(data.length>5000&&data.readUInt32BE()===0x89504e47);
      console.log(key,data.readUInt32BE(16),data.readUInt32BE(20));
    };
    for(const path of ['index.html','dist/index.html']){
      await p.goto(pathToFileURL(path).href);
      await wait('#box');await click('#skip');await click('#play');
      await p.waitForFunction(()=>music.currentTime>.32&&ctx.state==='running'&&meter);
      await p.waitForFunction(()=>{let a=new Uint8Array(256);meter.getByteFrequencyData(a);return a.some(x=>x>30)});
      assert.equal(await p.evaluate(()=>atlas.naturalWidth>0),true);
      assert.equal(await p.locator('nav #sound,nav #mini').count(),0);
      assert.equal(await p.evaluate(()=>pages.length),12);
      await click('#mute');
      assert.ok(await p.evaluate(()=>muted&&music.paused&&music.muted&&musicGain.gain.value===0&&fxGain.gain.value===0));
      await click('#count');await click('#fxToggle');assert.equal(await p.evaluate(()=>effects),false);
      await click('#fxToggle');await click('.dismiss');await click('#mute');
      await p.waitForFunction(()=>!music.paused&&fxGain.gain.value>0);
      await click('#action');await wait('#aim');
      const pos=await p.evaluate(()=>music.currentTime);
      await p.waitForFunction(t=>music.currentTime>t+.1,pos);
      await click('#miniPlay');await p.waitForFunction(()=>music.paused);
      await click('#miniNext');await p.waitForFunction(()=>track===1&&!music.paused);
      await click('#back');await wait('#play');
      await click('#shuffle');assert.ok(await p.evaluate(()=>shuffle));await click('#shuffle');
      await click('#repeat');await p.evaluate(()=>music.currentTime=music.duration-.14);
      await p.waitForFunction(()=>music.currentTime<2&&!music.paused&&track===1);
      await click('#repeat');await p.evaluate(()=>music.currentTime=music.duration-.13);
      await p.waitForFunction(()=>track===2&&music.currentTime>.15&&!music.paused);
      console.log(path,'audio meter, persistence, repeat, next and shuffle controls passed');
    }
    await scene(2);await click('#sound');
    await p.evaluate(()=>{birthday.voice=birthday.tracks[0].src});
    for(let i=0;i<12;i++){
      await scene(i);
      if(i===1){await click('#next');await click('#play')}
      if(i===3)await click('#miniNext');
      assert.ok(await p.evaluate(()=>muted&&music.muted&&music.paused&&fxGain.gain.value===0&&musicGain.gain.value===0));
    }
    assert.ok(await p.evaluate(()=>document.querySelector('#voice').muted));
    await click('#againAll');await p.reload();await wait('#box');
    assert.ok(await p.evaluate(()=>muted&&music.muted&&music.paused));
    await scene(11);assert.ok(await p.evaluate(()=>music.paused&&muted));
    await click('#sound');await scene(1);
    console.log('All 12 scenes, voice, replay and reload respect master mute');
    await p.emulateMedia({reducedMotion:'no-preference'});
    for(let i=0;i<5;i++){
      await click('#count');await click('[data-song="'+i+'"]');
      await p.waitForFunction(i=>track===i&&music.duration>40&&music.currentTime>.48&&!music.paused,i);
      await p.waitForFunction(()=>{const f=new Uint8Array(256);meter.getByteFrequencyData(f);return Math.max(...f)>32});
      if(!i)await snap('playing');
    }
    await click('#play');await click('#count');
    await p.locator('#addSongs').setInputFiles('music/afterglow.mp3');
    await p.waitForFunction(()=>track===5&&music.currentTime>.25);await click('#play');
    await p.emulateMedia({reducedMotion:'reduce'});
    console.log('All five real tracks and local MP3 passed');
    for(const id of ['bunny','star','teddy','box','cup']){
      await scene(2);await click('[data-toy="'+id+'"]');
      await click('#action');await wait('#ticket');
      assert.equal(await p.evaluate(()=>progress.last),id);
      assert.equal(await p.innerText('.paper strong'),await p.evaluate(id=>prizeBy(id).reward,id));
      await download('#download',id);await snap('prize-'+id);
    }
    const tickets=await p.evaluate(()=>progress.tickets);
    assert.equal(new Set(Object.values(tickets)).size,5);
    await click('#action');await wait('.wallet');
    await click('[data-claim="cup"]');await click('.dismiss');
    assert.equal(await p.evaluate(()=>allowance()),1);
    await click('[data-claim="teddy"]');await click('#confirm');await download('#saveClaim','redeemed');
    await click('.dismiss');await download('#saveAll','all');await download('[data-save="cup"]','wallet-cup');
    await p.reload();await scene(4);
    assert.deepEqual(await p.evaluate(()=>progress.tickets),tickets);
    assert.equal(await p.locator('[data-claim]').count(),0);
    await snap('wallet');await click('#action');await wait('.scrapbook');
    await scene(6);await download('#print','stickers');
    await p.locator('#upload').setInputFiles(Array(5).fill('assets/plush.png'));
    await p.waitForFunction(()=>birthday.photos.length===5);
    await click('#border');await download('#print','strip');await click('#nextStrip');await download('#print','strip2');
    await scene(5);await click('.card0 .photo');await wait('#viewer img');
    const cdp=await p.context().newCDPSession(p);
    const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((x,id)=>({x,y:360,id}))});
    await touch('touchStart',[130,230]);await touch('touchMove',[80,280]);await touch('touchEnd',[]);
    await p.waitForFunction(()=>document.querySelector('figure img').style.transform.includes('scale(2)'));
    await click('#close');await scene(7);
    for(let i=0;i<7;i++){
      if(i===5){assert.equal(await p.innerText('#recap h2'),'Spreading Smiles');await snap('smiles')}
      await click('#action');
    }
    await wait('.award');await download('#recapSave','wrapped');await snap('badge');
    await scene(8);
    for(let i=0;i<8;i++){
      await p.evaluate(i=>{const old=Math.random;Math.random=()=>{Math.random=old;return (i+.2)/8}},i);
      await click(i===0?'.hub':'#action');
      await p.waitForFunction(()=>document.querySelector('#disc').style.transform&&document.querySelector('#action').disabled);
      const before=await p.locator('#disc').evaluate(d=>d.style.transform);
      await p.waitForFunction(v=>document.querySelector('#disc').style.transform!==v,before);
      await wait('#again');
      assert.equal(await p.locator('#disc').evaluate(d=>parseFloat(d.style.transform.slice(7))%360),(360-45*i)%360);
      assert.equal(await p.innerText('.panel h2'),await p.evaluate(i=>birthday.wheel[i].title,i));
      assert.equal(await p.evaluate(()=>allowance()),0);await click('#again');
    }
    await p.emulateMedia({reducedMotion:'no-preference'});
    await click('#action');await p.waitForTimeout(1000);await snap('midspin');
    assert.ok(await p.evaluate(()=>parseFloat(document.querySelector('#disc').style.transform.slice(7))>360&&document.querySelector('#action').disabled));
    await wait('#again');await click('.dismiss');
    await p.emulateMedia({reducedMotion:'reduce'});
    await scene(4);assert.equal(await p.locator('[data-claim]').count(),0);
    await scene(9);for(const b of await p.locator('.envelopes button').all()){await b.click();await wait('.letter');await click('.dismiss')}
    for(const i of [0,1,5,10]){
      await scene(i);await click('#secret');
      if(i===0){for(let j=0;j<4;j++)await click('#secret');await click('#hiddenPhoto');await wait('.secretPrint');await click('.dismiss')}
      if(i===1)await click('#cherry');
    }
    await click('#menu');await click('#mystery');await wait('.letter');await click('.dismiss');
    await p.evaluate(()=>{birthday.age=22;birthday.name='Friend';visit(cake);Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:()=>Promise.reject(Error('denied'))},configurable:true})});
    assert.equal(await p.locator('.candles i').count(),21);await snap('candles');await click('#mic');
    await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('unavailable'));
    await click('#flame');await wait('#cut');await click('#cut');
    const k=await p.locator('#knife').boundingBox();await p.mouse.move(k.x+80,k.y+40);await p.mouse.down();
    await p.mouse.move(65,k.y+40,{steps:8});await p.mouse.up();await wait('.served');await snap('slice');
    await p.evaluate(()=>{visit(cake);navigator.mediaDevices.getUserMedia=async()=>{const sink=ctx.createMediaStreamDestination();window.testStream=sink.stream;return sink.stream}});
    await click('#mic');await p.waitForFunction(()=>window.testStream);await click('#skip');
    assert.ok(await p.evaluate(()=>testStream.getTracks().every(t=>t.readyState==='ended')));
    await download('#saveCard','card');await snap('final-full');await click('#photos');await wait('#album .photo');
    await scene(11);await click('#wallet');await wait('.wallet');
    await scene(11);await click('#listen');await wait('.playing');
    await p.evaluate(()=>{birthday.voice=birthday.tracks[0].src;visit(finale)});
    await p.evaluate(()=>document.querySelector('#voice').play());
    await p.waitForFunction(()=>music.paused&&document.querySelector('#voice').currentTime>.1);
    await p.evaluate(()=>{const v=document.querySelector('#voice');v.currentTime=v.duration-.15});
    await p.waitForFunction(()=>!music.paused);
    await p.evaluate(()=>{
      visit(cake);
      navigator.mediaDevices.getUserMedia=async()=>{
        const sink=ctx.createMediaStreamDestination(),input=ctx.createOscillator();
        input.connect(sink);input.start();input.stop(ctx.currentTime+1.1);
        window.testStream=sink.stream;return sink.stream
      }
    });
    await click('#mic');await wait('.celebrate');
    assert.ok(await p.evaluate(()=>testStream.getTracks().every(t=>t.readyState==='ended')));
    console.log('Voice note handoff and simulated microphone blow passed');
    await scene(11);await click('#againAll');await wait('#box');
    assert.equal(await p.evaluate(()=>ownedToys().length),5);
    assert.deepEqual(errors,[]);
    console.log('Wallet, wheel, booth, pinch, recap, letters, secrets, mic denial and exit, slice and finale passed');
  }finally{await browser.close()}
})()
