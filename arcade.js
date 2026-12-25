'use strict';
const $ = selector => document.querySelector(selector);
const frame = $('#frame'), board = $('#board'), scene = $('#scene'), viewer = $('#viewer');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const names = ['For you!', 'Memory mix', 'Pick a prize!', 'You won!', 'So you!', 'Make a wish!'];
const themes = ['lemon', 'lilac', 'pink', 'lemon', 'grid', 'pink'];
let pages;
const palette = ['#ff3096','#ff8dc7','#fcdd35','#a66be8','#fff7eb','#55dedb'];
let page = 0, claimed = false, track = 0, albumPage = 0, sceneLife;
const escapeText = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icons = {
  prev:'M15 5L8 12L15 19', next:'M9 5L16 12L9 19', close:'M5 5L19 19M19 5L5 19',
  play:'M6 4L19 12L6 20Z', pause:'M6 4H9V20H6ZM15 4H18V20H15Z',
  rewind:'M11 5L3 12L11 19ZM21 5L13 12L21 19Z', forward:'M3 5L11 12L3 19ZM13 5L21 12L13 19Z',
  save:'M12 3V16M6 10L12 16L18 10M3 15V21H21V15',
  flip:'M3 12C3 5 10 3 15 5L20 9M20 3V9H14M21 12C21 19 14 21 9 19L4 15M4 21V15H10',
  volume:'M3 10H7L12 5V19L7 14H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
  mute:'M3 10H7L12 5V19L7 14H3ZM16 10L21 15M21 10L16 15'
};
function icon(id) {
  const fill = ['play','pause','forward','rewind'].includes(id);
  return `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${icons[id]}" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="${fill?1.8:2.7}"/></svg>`;
}
function on(target, type, fn) {
  (typeof target === 'string' ? $(target) : target).addEventListener(type, fn, {signal:sceneLife.signal});
}
function after(ms, fn) {
  const handle = setTimeout(fn, reduced.matches ? Math.min(ms,60) : ms);
  sceneLife.signal.addEventListener('abort', () => clearTimeout(handle), {once:true});
}
function burst(x=.5,y=.5,count=65,options={}) {
  if (!reduced.matches && window.confetti) confetti({
    origin:{x,y}, colors:palette, particleCount:count, spread:100, ticks:145, scalar:.9,
    startVelocity:35, disableForReducedMotion:true, zIndex:20, ...options
  });
}
function resize(){
  const w=frame.clientWidth, h=frame.clientHeight;
  const scale = Math.min(w/500,(h-24)/1008);
  board.style.transform = `translate(-50%,-50%) scale(${scale})`;
  board.style.top = `${(h+24)/2}px`;
  frame.style.setProperty('--tile', 44*scale+'px');
}
function title(key,x,y,w) {
  return `<h1 tabindex="-1"><span class="sr">${names[page]}</span>${put(key+'Title',x,y,w,'heading')}</h1>`;
}
function action(text,pink=false) {
  return `<button id="action" class="action ${pink?'bubble':''}"><span>${escapeText(text)}</span></button>`;
}
function go(index) {
  if(index<0||index>=pages.length) return;
  if(viewer.open) viewer.close();
  sceneLife?.abort();
  sceneLife = new AbortController();
  page=index;
  if(index===0) {claimed=false; track=0; albumPage=0;}
  const theme = themes[page];
  document.body.dataset.theme=theme;
  document.querySelector('meta[name="theme-color"]').content=getComputedStyle(document.body).getPropertyValue('--paper').trim();
  document.title = names[index]+' · Birthday Arcade';
  $('#back').hidden=!index;
  $('#skip').hidden=index===5;
  [...$('#steps').children].forEach((button,i)=>button.setAttribute('aria-current', i===index?'step':'false'));
  scene.className = 'scene '+pages[index].name;
  scene.replaceChildren();
  pages[index]();
  $('#status').textContent = `${index+1} of 6. ${names[index]}`;
  $('h1').focus({preventScroll:true});
  resize();
}
function sprinkles(){
  return [[26,488,-37],[28,561,35],[375,339,-17],[437,456,-12],[119,766,-45],[380,752,-35],[87,333,27],[417,674,37]].map(([x,y,r],i)=>
    `<i class="sprinkle" style="left:${x}px;top:${y}px;--angle:${r}deg;animation-delay:-${i/3}s"></i>`).join('');
}

function gift(){
  scene.innerHTML = title('gift',26,16,442)+
    put('silver',12,392,76,'drift')+put('chrome',412,682,72,'gleam')+put('curl',405,329,73,'drift')+
    put('loop',37,746,72,'drift')+sprinkles()+`
    <div class="shade"></div>
    <button id="box" aria-label="Open your birthday gift">${sprite('gift','intact')}${sprite('present','bottom')}${sprite('lid','top')}</button>`+action('Unwrap me',true);
  let open=false, start=0, dragged=false;
  const box=$('#box');
  function unwrap(){
    if(open)return;
    open=true;
    scene.classList.add('opening');
    after(320,()=>burst(.5,.56,95,{shapes:['star','circle'],spread:135,startVelocity:44}));
    after(980,()=>go(1));
  }
  on(box,'pointerdown',e=>{start=e.clientX;dragged=false;box.setPointerCapture(e.pointerId);});
  on(box,'pointermove',e=>{
    if(open||!box.hasPointerCapture(e.pointerId))return;
    const delta=e.clientX-start;
    if(Math.abs(delta)>10) {
      box.style.rotate=Math.max(-12,Math.min(12,delta/4))+'deg';
      if(!dragged)burst(.5,.5,24);
      dragged=true;
    }
  });
  on(box,'lostpointercapture',()=>box.style.rotate='');
  on(box,'click',e=>{if(!dragged||e.detail===0)unwrap()});
  on('#action','click',unwrap);
}

function mix(){
  const list = birthday.tracks.length ? birthday.tracks : birthday.notes;
  const audio = birthday.tracks.length ? new Audio() : null;
  let playing=false, timer, failed=false;
  scene.innerHTML=title('mix',34,28,436)+rays(68,156,15)+rays(370,166,180)+put('gold',421,211,54,'gleam')+`
    <div class="tape">${sprite('tape')}<i></i><i></i></div>
    <section class="player" aria-label="Birthday mix">
      <h2 id="track" aria-live="polite"></h2>
      <p id="note"></p>
      <div class="timeline" hidden><span id="time"></span><input type="range" id="seek" min="0" max="100" step=".1" value="0" aria-label="Track position"><span id="length"></span></div>
      <div id="transport">
        <button aria-label="Previous track" id="previous">${icon('rewind')}</button>
        <button aria-label="Play" id="play">${icon('play')}</button>
        <button aria-label="Next track" id="next">${icon('forward')}</button>
      </div>
      <div class="volume" hidden><button aria-label="Mute" id="mute">${icon('volume')}</button><input aria-label="Volume" type="range" id="volume" min="0" max="1" step=".01" value="1"></div>
    </section>`+action('Next surprise');
  const play=$('#play'), note=$('#note'),seek=$('#seek');
  function state(value){
    playing=value;
    scene.classList.toggle('playing',value);
    play.innerHTML=icon(value?'pause':'play');
    play.ariaLabel=value?'Pause':audio?'Play':'Play birthday notes';
    clearTimeout(timer);
    if(!audio&&value)timer=setTimeout(()=>{
      if(track===list.length-1)state(false);
      else change(1);
    },4200);
  }
  function unavailable(){
    failed=true;state(false);play.disabled=true;
    note.hidden=false; note.textContent='This track is unavailable. Try the next one.';
    $('.timeline').hidden=$('.volume').hidden=true;
  }
  function start(){
    if(!audio){state(true);return;}
    const src=audio.src;
    audio.play().catch(err=>{if(src===audio.src && err.name!=='AbortError')unavailable()});
  }
  function change(step){
    const resume=playing;
    track=(track+step+list.length)%list.length;
    const item=list[track];
    $('#track').textContent=item.title;
    if(audio){
      failed=false;play.disabled=false;
      note.hidden=true;$('.timeline').hidden=$('.volume').hidden=false;
      audio.src=item.src;
      updateTime();
    } else {
      note.textContent=item.text;
      note.style.animation='none';void note.offsetWidth;note.style.animation='';
    }
    state(false);
    if(resume)start();
  }
  function updateTime(){
    const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
    const ready=Number.isFinite(audio.duration)&&audio.duration>0;
    seek.disabled=!ready;
    seek.value=ready?audio.currentTime/audio.duration*100:0;
    $('#time').textContent=fmt(audio.currentTime);
    $('#length').textContent=ready?fmt(audio.duration):'–:––';
  }
  if(audio){
    on(audio,'error',unavailable);
    on(audio,'playing',()=>state(true));on(audio,'pause',()=>state(false));
    on(audio,'ended',()=>{if(track+1<list.length){change(1);start()}});
    on(audio,'timeupdate',updateTime);on(audio,'loadedmetadata',updateTime);
    on(seek,'input',()=>{if(!failed && Number.isFinite(audio.duration))audio.currentTime=seek.value/100*audio.duration});
    on('#volume','input',e=>{audio.volume=Number(e.target.value); audio.muted=false;});
    on('#mute','click',()=>audio.muted=!audio.muted);
    on(audio,'volumechange',()=>{ $('#mute').innerHTML=icon(audio.muted?'mute':'volume'); $('#mute').ariaLabel=audio.muted?'Unmute':'Mute'; });
  }
  sceneLife.signal.addEventListener('abort',()=>{clearTimeout(timer);audio?.pause()});
  on('#previous','click',()=>change(-1));on('#next','click',()=>change(1));
  on(play,'click',()=>playing?(audio?audio.pause():state(false)):start());
  on('#action','click',()=>go(2));change(0);
}

function game(){
  scene.innerHTML=title('game',75,25,350)+rays(32,155,0)+rays(425,151,180)+`
    <div class="machine">
      <div class="glass"></div>
      ${put('machine',46,227,422,'cabinet')}
      ${put('pile',127,462,249)}
      <div id="arm"><div class="wire"></div>${sprite('claw')}</div>
      ${put('star',168,417,166,'plush')}
      ${put('joystick',131,586,76,'stick')}
      <input type="range" min="-75" max="75" value="0" id="aim" aria-label="Move claw left or right">
      <button id="left" aria-label="Move claw left">${icon('prev')}</button>
      <button id="right" aria-label="Move claw right">${icon('next')}</button>
    </div>
    <p class="hint" role="status">One birthday wish inside</p>`+action('Grab a star');
  const aim=$('#aim'),machine=$('.machine'),hint=$('.hint');
  let busy=false, attempts=0;
  function move(x){
    if(busy)return;
    aim.value=x;
    machine.style.setProperty('--offset',aim.value+'px');
    machine.classList.add('aiming');
    machine.style.setProperty('--tilt',aim.value*.085+'deg');
    hint.textContent=Math.abs(aim.value)>38?'Line up with the star':'Ready to grab!';
  }
  on(aim,'input',()=>move(aim.value));
  const stick=$('.stick');
  let stickStart;
  on(stick,'pointerdown',e=>{
    stickStart={x:e.clientX,value:Number(aim.value)};
    stick.setPointerCapture(e.pointerId);
  });
  on(stick,'pointermove',e=>{
    if(stick.hasPointerCapture(e.pointerId))move(stickStart.value+(e.clientX-stickStart.x)*1.4);
  });
  on('#left','click',()=>move(+aim.value-25));
  on('#right','click',()=>move(+aim.value+25));
  on(document,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault(); move(+aim.value+(e.key==='ArrowRight'?10:-10));
    }
  });
  on('#action','click',()=>{
    if(busy)return;
    const win=++attempts>1||Math.abs(+aim.value)<=38;
    if(win)move(0);
    busy=true;aim.disabled=true;
    hint.textContent='Here goes…';
    machine.classList.add('lower');
    after(520,()=>machine.classList.add('grip'));
    after(800,()=>{
      machine.classList.remove('lower');
      if(win)machine.classList.add('lift');
    });
    after(1170,()=>{
      if(!win){
        machine.classList.remove('grip');busy=false;aim.disabled=false;
        move(0);hint.textContent='So close! Try again';
      }else {
        machine.classList.add('carry');
        hint.textContent='Got it!';
      }
    });
    if(win){
      after(1610,()=>{machine.classList.remove('grip');machine.classList.add('drop');burst(.46,.55,60)});
      after(2170,()=>go(3));
    }
  });
}

function prize(){
  scene.innerHTML=title('won',32,12,434)+
    put('silver',18,330,72,'drift')+put('chrome',395,462,72,'gleam')+put('curl',389,301,76,'drift')+
    put('curl',21,475,76,'reverse')+sprinkles()+`
    <button id="winner" aria-label="Bounce your star">${sprite('king')}</button>
    <div id="ticket"><div class="paper">
      <strong class="${birthday.reward.length <= 20 ? 'short-reward' : ''}">${escapeText(birthday.reward)}</strong><div class="barcode"></div>
      <span class="stamp">Claimed</span></div>
    </div>
    <button id="download">${icon('save')} Save ticket</button>`+action('Claim prize',true);
  function mark(){
    scene.classList.add('claimed');
    $('#action span').textContent='Continue';
    $('#status').textContent='Claimed! You can now save your ticket.';
  }
  if(claimed)mark();
  on('#action','click',()=>{
    if(claimed)return go(4);
    claimed=true; mark();burst(.5,.68);
  });
  on('#winner','click',()=>{
    if(!reduced.matches)$('#winner').animate([{scale:'1'},{scale:'1.13',rotate:'-9deg'},{scale:'1'}],{duration:450});
    burst(.5,.44,14);
  });
  on('#download','click',downloadTicket);
}

function downloadTicket(){
  const canvas=document.createElement('canvas');
  canvas.width=1200;canvas.height=740;
  const c=canvas.getContext('2d');
  c.fillStyle='#ffdfef';c.fillRect(0,0,1200,740);
  c.fillStyle='#fff3dd';c.strokeStyle='#47062f';c.lineWidth=9;
  c.beginPath();c.roundRect(48,46,1104,648,56);c.fill();c.stroke();
  c.setLineDash([9,20]);c.lineWidth=5;
  for(const x of [144,1056]){c.beginPath();c.moveTo(x,57);c.lineTo(x,683);c.stroke();}
  c.textAlign='center';c.fillStyle='#ed187d';c.font='700 46px Fredoka, sans-serif';
  c.fillText('★   BIRTHDAY ARCADE   ★',600,147);
  c.fillStyle='#48052f';c.font='72px Coiny, sans-serif';
  const lines=[''];
  for(const word of birthday.reward.split(' ')){
    const line=(lines.at(-1)+' '+word).trim();
    if(c.measureText(line).width>840 && lines.at(-1))lines.push(word);
    else lines[lines.length-1]=line;
  }
  lines.forEach((line,i)=>c.fillText(line,600,342+(i-(lines.length-1)/2)*Math.min(85,235/lines.length),850));
  c.font='700 39px Fredoka, sans-serif';c.fillText('From '+birthday.sender,600,506,760);
  for(let x=270;x<685;x+=17)c.fillRect(x,565,4+(x*13)%10,73);
  c.translate(855,580);c.rotate(-.13);c.setLineDash([]);c.strokeStyle=c.fillStyle='#ea2274';
  c.strokeRect(-144,-41,288,82);c.font='700 53px Fredoka, sans-serif';c.fillText('CLAIMED',0,17);
  const a=document.createElement('a');a.download='Birthday ticket.png';a.href=canvas.toDataURL('image/png');
  document.body.append(a);a.click();a.remove();
}
