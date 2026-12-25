function localPhotos(input,fn){
  input.onchange=()=>{
    const files=Array.from(input.files).filter(f=>f.type.startsWith('image/')).slice(0,30-birthday.photos.length);
    if(!files.length)return toast('Choose images, up to 30 in total.');
    for(const file of files)birthday.photos.push({src:URL.createObjectURL(file),caption:birthday.captions[birthday.photos.length%birthday.captions.length]});
    albumPage=0;fn();
  };
}
function photo(src){
  const img=new Image();img.src=mediaURL(src);
  return img.decode().then(()=>img).catch(()=>null);
}
function fit(c,img,x,y,w,h){
  const s=Math.min(w/img.naturalWidth,h/img.naturalHeight);
  const a=s*img.naturalWidth,b=s*img.naturalHeight;
  c.drawImage(img,x+(w-a)/2,y+(h-b)/2,a,b);
}
function booth(){
  scene.innerHTML=headline('Birthday','Photo Booth')+glitter()+put('phones',8,606,121,'drift')+put('cherries',381,225,108,'drift')+`
    <div class="printer"><canvas id="strip"></canvas></div>
    <div class="row stripControls"><button id="prevStrip" aria-label="Previous strip">${icon('prev')}</button><span></span><button id="nextStrip" aria-label="Next strip">${icon('next')}</button></div>
    <div class="row tools"><label class="chip">Add photos<input id="upload" type="file" accept="image/*" multiple hidden></label>${little('border','Border')}${little('print','Save PNG')}</div>`+action('My recap');
  let strip=0,color=0,generation=0;
  const colors=['#fff4e7','#ffc3df','#bcf2dc','#ece0ff'];
  const signal=sceneLife.signal;
  async function render(){
    const turn=++generation,n=Math.max(1,Math.ceil(birthday.photos.length/4));
    strip=(strip+n)%n;
    $('#print').disabled=true;
    $('.stripControls span').textContent=birthday.photos.length?`Strip ${strip+1} / ${n}`:'Sticker edition';
    $('#prevStrip').hidden=$('#nextStrip').hidden=n===1;
    const photos=birthday.photos.slice(strip*4,strip*4+4);
    const pics=await Promise.all(photos.map(t=>photo(t.src)));
    await Promise.all([atlas.decode().catch(()=>{}),document.fonts.ready]);
    if(signal.aborted||generation!==turn)return;
    const el=$('#strip'),count=pics.length||4;
    el.width=620;el.height=200+count*422;
    const c=el.getContext('2d');c.textAlign='center';
    block(c,0,0,620,el.height,colors[color],0);
    label(c,birthday.name?'Happy birthday, '+birthday.name+'!':'Birthday legend',310,78,64,'Caveat',535);
    for(let i=0;i<count;i++){
      const y=112+i*422;
      block(c,32,y,556,399,['#fac3d6','#e1c3ff','#fff29a','#acf3df'][i],9);
      if(pics[i])fit(c,pics[i],32,y,556,399);
      else drawToy(c,['bunny','teddy','cup','box'][i],310,y+200,363);
      label(c,'✦',i%2?37:583,y+23,51,'Fredoka',58,'#ff208c');
    }
    label(c,birthday.date||'★  BIRTHDAY ARCADE  ★',310,el.height-31,39,'Fredoka',540);
    if(!reduced.matches)el.animate([{transform:'translateY(-103%)'},{transform:'translateY(0)'}],{duration:940,easing:'cubic-bezier(.2,.72,.2,1)'});
    effect('camera');$('#print').disabled=false;
  }
  localPhotos($('#upload'),()=>{strip=0;render()});
  on('#prevStrip','click',()=>{strip--;render()});on('#nextStrip','click',()=>{strip++;render()});
  on('#border','click',()=>{color=(color+1)%colors.length;render()});
  on('#print','click',()=>savePNG($('#strip').getContext('2d'),'Birthday strip '+(strip+1)));
  on('#action','click',()=>leaveThen(nextScene,'flip'));render();
}
function wrapped(){
  scene.innerHTML=headline('Birthday','Wrapped')+glitter()+`<div id="recap" aria-live="polite"></div><div class="row tools">${little('prevStat','Back')}${little('recapSave','Save recap')}${little('skipStats','Skip')}</div>`+action('Next stat',true);
  const stats=birthday.stats;
  let i=0;
  function render(){
    const end=i===stats.length,[label,value]=stats[i]||birthday.badge.split(': ');
    const percent=parseFloat(value)||100,tooMuch=percent>100;
    const colors=['#ffe782','#ffc2db','#c9adff','#bbf7e3'];
    frame.style.setProperty('--wrap',colors[i%colors.length]);
    $('#recap').innerHTML=`<article class="${tooMuch?'overflow':''} ${end?'award':''}">
      <small>${end?'★ ACHIEVEMENT UNLOCKED ★':`${i+1} / ${stats.length}`}</small>
      <div class="heroToy">${toy(['star','cup','bunny','box','teddy'][i%5])}</div>
      <h2>${safe(label)}</h2><strong class="${value.length>6?'word':''}">${safe(value)}</strong>
      ${end?'':`<div class="bar"><i style="--length:${Math.min(124,percent)}%"></i></div>`}</article>`;
    $('#prevStat').disabled=i===0;$('#skipStats').hidden=end;
    $('#action span').textContent=end?'Next surprise':'Next stat';
    if(tooMuch||end){
      const index=i;after(600,()=>{if(index===i){effect('win');burst(.6,.62,68)}});
    }
    if(end)discover('legend');
  }
  sceneLife.signal.addEventListener('abort',()=>frame.style.removeProperty('--wrap'));
  on('#action','click',()=>{if(i===stats.length)return nextScene();i++;render()});
  on('#prevStat','click',()=>{if(i)i--;render()});on('#skipStats','click',()=>{i=stats.length;render()});
  on('#recapSave','click',()=>{
    const c=canvas2d(1080,1920);block(c,0,0,1080,1920,'#d3afff',0);
    label(c,'Birthday Wrapped',540,158,102,'Coiny');
    stats.forEach(([k,v],j)=>{
      const y=230+j*1390/stats.length;
      block(c,50,y,980,164,['#fff2a4','#ffc9df','#fff4ec'][j%3]);
      label(c,k,360,y+85,46,'Fredoka',556);label(c,v,815,y+92,57,'Coiny',338);
      block(c,100,y+121,875,16,'#e0b6ed',8);block(c,100,y+121,parseInt(v)>100?920:844,16,'#ff2485',8);
    });
    drawToy(c,'star',540,1720,180);label(c,birthday.badge,540,1870,58,'Coiny');savePNG(c,'Birthday Wrapped');
  });render();
}
function wheel(){
  const options=birthday.wheel,step=360/options.length;
  scene.innerHTML=headline('Spin the','Wheel!')+glitter()+`<p class="sub">Treats use your shared wallet allowance.</p>
   <div class="wheelBox"><div id="disc"></div><button class="hub" aria-label="Spin the wheel">${sprite('king')}</button><div id="pointer"></div></div>
   <div class="row tools">${little('loot','My loot')}${little('pass','Next surprise')}</div>`+action('Spin it!',true);
  const disc=$('#disc'),colors=['#ffe675','#ff87bc','#caa0fa','#8be2ca'];
  disc.style.background=`conic-gradient(from -${step/2}deg,${options.map((_,i)=>`${colors[i%4]} ${step*i}deg ${step*(i+1)}deg`).join(',')})`;
  disc.innerHTML=options.map((o,i)=>`<b style="rotate:${i*step}deg">${safe(o.label)}</b>`).join('');
  let rotation=0,raf;
  sceneLife.signal.addEventListener('abort',()=>cancelAnimationFrame(raf));
  function announce(i){
    const opt=options[i],id='wheel'+i;
    if(opt.bonus){progress.bonus=true;save()}
    if(opt.treat)collect(id);
    burst();effect('win');
    modal(`<h2>${safe(opt.title)}</h2><div class="heroToy">${toy(opt.treat?'box':'star')}</div>
      <p>${safe(opt.note||(claimed(id)?'Already claimed.':allowance()?'Saved to your wallet. Choose whether to use a treat.':'Collected! You’ve used your treat allowance.'))}</p>
      ${opt.treat?little('wheelLoot','Open wallet'):opt.bonus?little('bonus','Play claw'):''}${little('again','Spin again')}${little('forwardScene','Next surprise')}`);
    if($('#bonus'))$('#bonus').onclick=()=>visit(game);
    if($('#wheelLoot'))$('#wheelLoot').onclick=()=>visit(wallet);
    $('#again').onclick=()=>$('#sheet').close();$('#forwardScene').onclick=nextScene;
  }
  const hub=$('.hub'),button=$('#action'),pointer=$('#pointer'),rim=$('.wheelBox');
  function startSpin(){
    if(button.disabled)return;
    const i=Math.floor(Math.random()*options.length);
    const short=reduced.matches,duration=short?1150:4350;
    // Land the centre of the winning segment under the fixed twelve o'clock pointer.
    let distance=(720-i*step-rotation)%360;
    if(short){if(distance<135)distance+=360}
    else distance+=360*5;
    button.disabled=hub.disabled=true;
    button.firstElementChild.textContent='Spinning…';
    rim.classList.add('spinning');
    const start=performance.now();
    let last=Math.round(rotation/step);
    function spin(now){
      const p=Math.max(0,Math.min(1,(now-start)/duration));
      const eased=short?p*(2-p):1-(1-p)**3*(1+3*p);
      const angle=rotation+distance*eased;
      disc.style.transform=`rotate(${angle}deg)`;
      const slot=Math.round(angle/step);
      if(slot!==last){
        last=slot;effect('tick');
        if(!short)pointer.animate([{rotate:'-18deg'},{rotate:'6deg'},{rotate:'0deg'}],{duration:140});
      }
      if(p<1){raf=requestAnimationFrame(spin);return}
      rotation=angle%360;
      rim.classList.remove('spinning');
      button.firstElementChild.textContent=options[i].label;
      after(480,()=>{
        button.disabled=hub.disabled=false;
        button.firstElementChild.textContent='Spin it!';
        announce(i);
      });
    }
    raf=requestAnimationFrame(spin);
  }
  on(button,'click',startSpin);on(hub,'click',startSpin);
  on('#loot','click',()=>visit(wallet));on('#pass','click',nextScene);
}
function letterModal(title,message){
  effect('fold');modal(`<div class="letter"><h2>${safe(title)}</h2><p>${safe(message)}</p><em>— ${safe(birthday.sender)}</em></div>`);
}
function letters(){
  const list=[...birthday.letters];
  if(unlocked())list.push(['you find every star',birthday.secrets.mystery]);
  scene.innerHTML=headline('Open','when…')+glitter()+`<div class="envelopes">${list.map(([name],i)=>`<button style="--tone:${['#ff95c7','#e2bcff','#ffe58a','#9ee7da'][i%4]};--a:${i%2?4:-4}deg"><i>★</i><span>${safe(name)}</span></button>`).join('')}</div>`+action('Make a wish');
  document.querySelectorAll('.envelopes button').forEach((b,i)=>on(b,'click',()=>{
    b.classList.add('opened');after(245,()=>letterModal('Open when '+list[i][0],list[i][1]));
  }));
  on('#action','click',nextScene);
}
