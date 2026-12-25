function fireworks(){
  burst(.05,.94,65,{angle:64,startVelocity:53});
  burst(.95,.94,65,{angle:116,startVelocity:53});
  for(let i=0;i<6;i++)after(i*325,()=>{
    if(!reduced.matches)effect('fire');
    burst(i%2?.68:.32,.15+Math.random()*.26,42,{shapes:['star','circle'],spread:360,startVelocity:24,gravity:.65});
  });
}
function cake(){
  const extra=Math.max(0,Math.floor(+birthday.age||1)-1);
  const rows=Math.ceil(extra/12),per=Math.ceil(extra/rows);
  scene.innerHTML=title('cake',66,19,381)+rays(13,149)+rays(440,147,180)+
    put('curl',31,283,76,'reverse')+put('silver',377,273,73,'drift')+sprinkles()+`
    <div class="halo"></div><div class="crumb"></div>
    ${put('cake',23,297,452,'frosting')}
    <div class="icing"></div>
    <div class="candles">${Array.from({length:extra},(_,i)=>{
      const row=Math.floor(i/per),col=i%per,n=Math.min(per,extra-row*per),left=Math.ceil(n/2);
      const x=col<left?215-(left-col)*115/left:268+(col-left+1)*115/(n-left);
      return `<i style="left:${x}px;top:${345+row*90/rows}px;height:${Math.min(80,90/rows)}px;width:${Math.min(17,180/per)}px;--delay:-${i*.13}s"></i>`;
    }).join('')}</div>
    <div class="smoke"><i></i><i></i><i></i></div>
    <button id="flame" aria-label="Blow out the candles">${sprite('flame')}${rays(-44,28)}${rays(102,28,180)}</button>
    ${birthday.features.mic?little('mic','Use mic'):''}
    <p class="greeting" aria-live="polite">Close your eyes. Make a wish.<br>And don’t tell anyone!</p>`+action('Blow it out');
  const life=sceneLife.signal;
  let active,raf,stopTimer,session=0;
  function stop(){
    session++;cancelAnimationFrame(raf);clearTimeout(stopTimer);
    active?.getTracks().forEach(t=>t.stop());active=null;
    if($('#mic'))$('#mic').textContent='Use mic';
  }
  life.addEventListener('abort',stop);
  on(window,'pagehide',stop);
  on(document,'visibilitychange',()=>{if(document.hidden)stop()});
  async function listen(){
    if(active){stop();return}
    const request=++session;
    $('#mic').textContent='Cancel';
    try{
      const audioCtx=context();
      if(!audioCtx||!navigator.mediaDevices?.getUserMedia)throw Error();
      const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false}});
      if(life.aborted||request!==session||scene.classList.contains('out')){stream.getTracks().forEach(t=>t.stop());return}
      active=stream;$('#mic').textContent='Stop mic';
      toast('Blow gently towards your mic.');
      const meter=audioCtx.createAnalyser(),data=new Uint8Array(1024);
      meter.fftSize=1024;audioCtx.createMediaStreamSource(stream).connect(meter);
      let loud=0,prior=performance.now();
      function detect(now){
        meter.getByteTimeDomainData(data);
        let sum=0;for(const x of data)sum+=((x-128)/128)**2;
        loud=sum/data.length>.003?loud+Math.min(60,now-prior):0;prior=now;
        if(loud>220)blow();else raf=requestAnimationFrame(detect);
      }
      raf=requestAnimationFrame(detect);
      stopTimer=setTimeout(()=>{stop();toast('You can also tap the flame.')},9000);
    }catch{if(request===session&&!life.aborted){stop();toast('Microphone unavailable. Tap the flame instead.')}}
  }
  if($('#mic'))on('#mic','click',()=>$('#mic').textContent==='Cancel'?stop():listen());
  function blow(){
    if(scene.classList.contains('out'))return;
    stop();effect('blow');if($('#mic'))$('#mic').hidden=true;
    scene.classList.add('out');$('#flame').disabled=true;
    after(740,()=>{
      scene.classList.add('celebrate');
      $('.greeting').classList.toggle('named',Boolean(birthday.name));
      $('.greeting').textContent=birthday.name?birthday.wish.replace('birthday!',`birthday, ${birthday.name}!`):birthday.wish.replace('! ','!\n');
      $('#action span').textContent='One last thing';
      if(birthday.features.cut){
        scene.insertAdjacentHTML('beforeend',little('cut','Cut cake'));
        on('#cut','click',slice);
      }
      fireworks();
    });
  }
  function slice(){
    $('#cut').hidden=true;
    scene.insertAdjacentHTML('beforeend',`<div class="slice"><i></i>${sprite('cake')}</div><button id="knife" aria-label="Cut a slice"><i></i></button>`);
    const knife=$('#knife');let start;
    $('.greeting').textContent='Drag the knife across the cake!';
    function serve(){
      if(scene.classList.contains('served'))return;
      scene.classList.add('served');knife.hidden=true;effect('ribbon');burst(.55,.6,42);
      $('.greeting').textContent=birthday.secrets.cut;discover('cake');
    }
    on(knife,'pointerdown',e=>{start=e.clientX;knife.setPointerCapture(e.pointerId)});
    on(knife,'pointermove',e=>{
      if(!knife.hasPointerCapture(e.pointerId))return;
      const d=(start-e.clientX)*500/board.getBoundingClientRect().width;
      knife.style.translate=`${Math.max(-270,Math.min(5,-d))}px 0`;
      if(d>125)serve();
    });
    on(knife,'click',e=>{if(e.detail===0)serve()});
  }
  on('#flame','click',blow);on('.candles','click',blow);
  on('#action','click',()=>scene.classList.contains('celebrate')?leaveThen(nextScene,'zoom'):blow());
}
function finale(){
  const message=(birthday.name?'Hey '+birthday.name+',\n\n':'')+birthday.finalMessage+'\n\n— '+birthday.sender;
  const ids=ownedToys().length?ownedToys():['star'];
  scene.innerHTML=`<div class="balloons"><i></i><i></i></div>
    ${headline('Happy','Birthday!')}
    ${birthday.photos.slice(0,2).map((p,i)=>`<img class="floatingPhoto fp${i}" alt="" src="${safe(mediaURL(p.src))}">`).join('')}
    <article id="lastLetter" tabindex="0"><p>${message.split('\n\n').map(p=>'<span>'+safe(p)+'</span>').join('')}</p></article>
    <div class="friends">${ids.map(id=>`<div>${toy(id)}</div>`).join('')}</div>
    <div class="lastTools">${birthday.voice?`<audio id="voice" controls preload="none" aria-label="Personal voice note"></audio>`:''}
    ${little('againAll','Replay Everything')}${little('photos','View Your Photos')}${little('wallet','My Birthday Rewards')}${little('listen','Play Birthday Mix')}
    ${little('saveCard','Download Birthday Card')}</div>`;
  fireworks();effect('fold');
  const voice=$('#voice');
  if(voice){
    voice.muted=muted;voice.src=mediaURL(birthday.voice);let resume=false;
    on(voice,'volumechange',()=>{if(muted&&!voice.muted)voice.muted=true});
    on(voice,'play',()=>{
      if(muted){voice.pause();toast('Unmute to hear the voice note');return}
      resume=!music.paused;music.pause()});
    on(voice,'ended',()=>{if(resume&&!muted)playMusic()});
    on(voice,'error',()=>{voice.hidden=true;toast('Voice note unavailable.');if(resume&&!muted)playMusic()});
    sceneLife.signal.addEventListener('abort',()=>voice.pause());
  }
  on('#lastLetter','click',()=>$('#lastLetter').classList.add('read'));
  on('#lastLetter','keydown',e=>{if(e.key==='Enter'||e.key===' ')$('#lastLetter').classList.add('read')});
  on('#againAll','click',()=>go(0));on('#photos','click',()=>visit(scrapbook));on('#wallet','click',()=>visit(wallet));
  on('#listen','click',()=>{visit(mix);playMusic()});
  on('#saveCard','click',async()=>{
    const c=canvas2d(1080,1800);
    await document.fonts.ready;await atlas.decode().catch(()=>{});
    block(c,0,0,1080,1800,'#d4a8ff',0);
    for(let x=0;x<1080;x+=60)for(let y=0;y<1800;y+=60)if((x+y)%120)block(c,x,y,60,60,'#e7caff',0);
    block(c,48,54,984,1690,'#fff2da',45);
    label(c,'Happy Birthday!',540,205,104,'Coiny',934,'#dc1178');
    c.font='700 59px Caveat';let lines=[];
    for(const para of message.split('\n\n')){
      let line='';
      for(const w of para.split(' ')){
        if(c.measureText(line+' '+w).width>864){lines.push(line);line=''}
        line=(line+' '+w).trim();
      }
      lines.push(line,'');
    }
    const step=Math.min(72,1190/lines.length);
    lines.forEach((l,i)=>label(c,l,540,325+i*step,Math.min(59,step*1.15),'Caveat',860));
    ids.forEach((id,i)=>drawToy(c,id,540+(i-(ids.length-1)/2)*176,1600,174));
    savePNG(c,'Happy birthday');
  });
}
