const stashKey='birthday.arcade.v2';
const restore=()=>{try{return JSON.parse(localStorage.getItem(stashKey))||{}}catch{return {}}};
const progress={tickets:{},claimed:[],stars:[],finds:[],bonus:false,...restore()};
let selectedPrize=progress.last||'star';
function save(){
  try{localStorage.setItem(stashKey,JSON.stringify(progress))}
  catch{toast('Storage unavailable. Save your tickets before leaving.')}
}
const allowance=()=>Math.max(0,Math.floor(birthday.maxRedemptions)-progress.claimed.length);
const prizeBy=id=>birthday.prizes.find(p=>p.id===id);
const wheelPrizes=birthday.wheel.map((w,i)=>({id:'wheel'+i,name:'Birthday wheel',reward:w.title,color:'#ffb8d8'}));
const rewardBy=id=>prizeBy(id)||wheelPrizes.find(p=>p.id===id);
const owned=()=>Object.keys(progress.tickets).filter(rewardBy);
const ownedToys=()=>owned().filter(prizeBy);
const claimed=id=>progress.claimed.includes(id);
const badgeId=()=>Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
const atlas=new Image();atlas.src=mediaURL('assets/plush.png');
function toy(id){
  if(id==='star')return sprite('king','mascot');
  if(!prizeBy(id))return sprite('gift','mascot');
  return `<span class="mascot plushArt ${id}"></span>`;
}
function collect(id){
  if(progress.tickets[id])return;
  progress.tickets[id]='BA-'+badgeId();save();effect('coin');
}
function game(){
  const positions=['bunny','teddy','star','cup','box'];
  scene.innerHTML=title('game',75,25,350)+rays(32,155)+rays(425,151,180)+`
    <div class="machine"><div class="glass"></div>${put('machine',46,227,422,'cabinet')}${put('pile',127,462,249)}
      <div class="toybed"></div><div id="arm"><div class="wire"></div>${sprite('claw','housing')}${sprite('claw','fingerL')}${sprite('claw','fingerR')}</div>
      ${positions.map((id,i)=>`<button class="target" data-toy="${id}" aria-label="Target ${safe(prizeBy(id).name)}" style="--pos:${(i-2)*53}px">${toy(id)}</button>`).join('')}
      <div class="chute"></div>${put('joystick',131,586,76,'stick')}
      <input type="range" min="-106" max="106" step="1" value="0" id="aim" aria-label="Move claw left or right">
      <button id="left" aria-label="Move claw left">${icon('prev')}</button>
      <button id="right" aria-label="Move claw right">${icon('next')}</button>
    </div><p class="hint" role="status"></p>`+action('Grab a star');
  const aim=$('#aim'),m=$('.machine'),hint=$('.hint'),arm=$('#arm'),targets=[...document.querySelectorAll('.target')];
  let busy=false,attempts=0,active=2,angle=0,velocity=0,raf=0;
  function swing(){
    velocity=(velocity-angle*.11)*.87;angle+=velocity;
    arm.style.rotate=angle+'deg';
    if(Math.abs(angle)+Math.abs(velocity)>.08)raf=requestAnimationFrame(swing);
    else{raf=0;arm.style.rotate='0deg'}
  }
  sceneLife.signal.addEventListener('abort',()=>cancelAnimationFrame(raf));
  function move(x){
    if(busy)return;
    aim.value=x;
    const dx=+aim.value-(parseFloat(m.style.getPropertyValue('--offset'))||0);
    if(dx&&!reduced.matches){velocity=Math.max(-4,Math.min(4,velocity-dx*.037));if(!raf)swing()}
    active=Math.round(+aim.value/53)+2;
    const p=prizeBy(positions[active]);
    m.style.setProperty('--offset',aim.value+'px');m.style.setProperty('--tilt',aim.value*.076+'deg');
    targets.forEach((b,i)=>b.ariaPressed=String(i===active));
    hint.textContent=p.name+(progress.tickets[p.id]?' · Collected':'');
    $('#action span').textContent='Grab '+({star:'a star',teddy:'teddy',bunny:'bunny',cup:'coffee',box:'the box'})[p.id];
  }
  move(0);
  on(aim,'input',()=>move(aim.value));
  targets.forEach((b,i)=>on(b,'click',()=>{
    if(busy)return;
    move((i-2)*53);
    if(b.dataset.toy==='teddy'){dance(b);discover('teddy')}
  }));
  const stick=$('.stick');let start;
  on(stick,'pointerdown',e=>{start=[e.clientX,+aim.value];stick.setPointerCapture(e.pointerId)});
  on(stick,'pointermove',e=>{if(stick.hasPointerCapture(e.pointerId))move(start[1]+(e.clientX-start[0])*1.9)});
  on('#left','click',()=>move((active-3)*53));on('#right','click',()=>move((active-1)*53));
  on(document,'keydown',e=>{
    if($('#sheet').open||!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();move(+aim.value+(e.key==='ArrowRight'?10:-10));
  });
  on('#action','click',()=>{
    if(busy)return;
    const x=(active-2)*53,id=positions[active],target=targets[active];
    const win=++attempts>1||progress.bonus||Math.abs(+aim.value-x)<18;
    if(win){move(x);progress.bonus=false;save()}
    busy=true;aim.disabled=true;hint.textContent='Here goes…';effect('motor');
    m.classList.add('lower');
    after(510,()=>{
      m.classList.add('grip');effect('click');
      targets.forEach((b,i)=>{if(Math.abs(active-i)<=1&&!reduced.matches)b.animate([{rotate:'0deg'},{rotate:(i<=active?-12:12)+'deg',translate:'0 -8px'},{rotate:'0deg'}],{duration:300})});
    });
    after(790,()=>{
      m.classList.remove('lower');
      if(win)target.classList.add('caught');
    });
    after(1190,()=>{
      if(!win){busy=false;aim.disabled=false;m.classList.remove('grip');move(x);hint.textContent='So close! Try again';return}
      m.classList.add('carry');target.classList.add('carried');hint.textContent='Got it!';
    });
    if(win){
      after(1650,()=>{m.classList.remove('grip');target.classList.add('dropped');effect('win')});
      after(2070,()=>{
        progress.last=selectedPrize=id;collect(id);save();burst(.5,.63,48);
        target.classList.add('won');
      });
      after(2550,()=>visit(prize));
    }
  });
}
function dance(el){
  if(!reduced.matches)el.animate([{rotate:'0deg'},{rotate:'-16deg',scale:1.12},{rotate:'16deg'},{rotate:'-12deg',scale:1.15},{rotate:'0deg'}],{duration:630});
  effect('coin');
}
function prize(){
  const p=prizeBy(selectedPrize)||birthday.prizes[0],id=p.id;
  if(!progress.tickets[id]){
    scene.innerHTML=title('game',75,35,350)+put('king',86,311,328,'drift')+'<p class="hint">Catch a toy to win a ticket!</p>'+action('Play claw',true);
    on('#action','click',()=>visit(game));return;
  }
  scene.innerHTML=title('won',32,12,434)+put('silver',18,330,72,'drift')+put('chrome',395,462,72,'gleam')+put('curl',389,301,76,'drift')+put('curl',21,475,76,'reverse')+sprinkles()+`
    <button id="winner" aria-label="Bounce ${safe(p.name)}">${toy(id)}</button>
    <div id="ticket" style="--ticket:${p.color}"><div class="paper">
    <small>${safe(p.win)} · ${progress.tickets[id]}</small>
    <strong class="${p.reward.length<=20?'short-reward':''}">${safe(p.reward)}</strong><div class="barcode"></div>
    <span class="stamp">Claimed</span></div></div>
    <div class="row prizeTools">${little('retry','Play again')}${little('download','Save ticket')}</div>`+action('My loot',true);
  effect(id);
  if(claimed(id))scene.classList.add('claimed');
  on('#action','click',()=>leaveThen(()=>visit(wallet),'fold'));
  on('#retry','click',()=>visit(game));
  on('#winner','click',()=>{dance($('#winner'));if(id==='teddy')discover('teddy');burst(.5,.46,14)});
  on('#download','click',()=>ticketPNG([id]));
}
const sendNote=()=>`Screenshot this and send it to ${birthday.sender} to collect your treat!`;
function redeem(id){
  const p=rewardBy(id);
  if(!p||!progress.tickets[id]||claimed(id)||!allowance())return;
  modal(`<h2>Choose this treat?</h2><div class="heroToy">${toy(id)}</div><h3>${safe(p.reward)}</h3>
   <p>Use 1 of your ${allowance()} remaining treat${allowance()===1?'':'s'}? You can still collect every toy.</p>${little('confirm','Claim this treat')}`);
  $('#confirm').onclick=()=>{
    const other=restore();
    if(other.claimed)progress.claimed=[...new Set([...progress.claimed,...other.claimed])];
    if(!allowance()||claimed(id)){$('#sheet').close();visit(wallet);return}
    progress.claimed.push(id);save();effect('coin');burst();
    visit(wallet);
    modal(`<h2>Claimed!</h2><div class="heroToy">${toy(id)}</div><h3>${safe(p.reward)}</h3><b>${progress.tickets[id]}</b><p>${safe(sendNote())}</p>${little('saveClaim','Save ticket')}`);
    $('#saveClaim').onclick=()=>ticketPNG([id]);
  };
}
function wallet(){
  const all=[...birthday.prizes,...wheelPrizes.filter(p=>progress.tickets[p.id])];
  scene.innerHTML=headline('Your Birthday','Loot!')+glitter()+`
    <p class="sub">${ownedToys().length} of 5 collected · ${5-ownedToys().length} left · ${allowance()} treat${allowance()===1?'':'s'} left</p>
    <div class="walletList">${all.sort((a,b)=>Number(!!progress.tickets[b.id])-Number(!!progress.tickets[a.id])).map(p=>{
      const code=progress.tickets[p.id];
      return `<article class="coupon ${code?'':'locked'}" style="--ticket:${p.color}">
        <div>${toy(p.id)}</div>
        <section><b>${safe(p.name)}</b><strong>${safe(p.reward)}</strong><small>${code||'Waiting in the claw machine'}</small>${code?'<i class="barcode"></i>':''}</section>
        ${code?`<div class="options">${claimed(p.id)?'<b class="stamp">Claimed</b>':allowance()?`<button data-claim="${p.id}">Claim</button>`:'Collected'}<button data-save="${p.id}" aria-label="Save ${safe(p.name)}">${icon('save')}</button></div>`:''}
      </article>`}).join('')}</div>
    <p class="send">${safe(sendNote())}</p>
    <div class="row tools">${little('retry','Play again')}${owned().length?little('saveAll','Save all PNG'):''}</div>`+action('Scrapbook');
  document.querySelectorAll('[data-claim]').forEach(b=>on(b,'click',()=>redeem(b.dataset.claim)));
  document.querySelectorAll('[data-save]').forEach(b=>on(b,'click',()=>ticketPNG([b.dataset.save])));
  if($('#saveAll'))on('#saveAll','click',()=>ticketPNG(owned()));
  on('#retry','click',()=>visit(game));on('#action','click',nextScene);
}
function canvas2d(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const c=el.getContext('2d');c.textAlign='center';c.fillStyle='#46042e';return c;
}
function savePNG(c,name){
  try{
    const a=document.createElement('a');a.download=name+'.png';a.href=c.canvas.toDataURL('image/png');
    document.body.append(a);a.click();a.remove();effect('coin');
  }catch{toast('Use the bundled HTML or select photos from this device to save.')}
}
function block(c,x,y,w,h,fill,r=30){
  c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function label(c,text,x,y,size=40,font='Fredoka',width=c.canvas.width-90,color='#46042e'){
  c.fillStyle=color;c.font=(font==='Coiny'?'':'700 ')+size+'px '+font+', sans-serif';c.fillText(text,x,y,width);
}
function drawToy(c,id,x,y,size){
  const n=['bunny','teddy','cup','box'].indexOf(id);
  if(n>=0&&atlas.naturalWidth&&(location.protocol!=='file:'||window.bundled)){
    const w=atlas.naturalWidth/2,h=atlas.naturalHeight/2;
    c.drawImage(atlas,(n%2)*w,Math.floor(n/2)*h,w,h,x-size/2,y-size/2,size,size);
  }else{
    c.save();c.translate(x,y);c.scale(size/200,size/200);
    const gradient=c.createLinearGradient(0,-100,0,100);gradient.addColorStop(0,'#fff7a8');gradient.addColorStop(1,'#ffac13');
    c.fillStyle=gradient;c.strokeStyle='#ed920b';c.lineJoin='round';c.lineWidth=15;c.beginPath();
    for(let k=0;k<10;k++){let a=k*Math.PI/5,r=k%2?55:91;c.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}
    c.closePath();c.stroke();c.fill();c.strokeStyle='#43052d';c.lineWidth=6;c.beginPath();
    for(const u of [-28,28]){c.moveTo(u-9,0);c.arc(u,0,9,Math.PI,Math.PI*2)}
    c.moveTo(11,10);c.arc(0,10,11,0,Math.PI);c.stroke();c.restore();
  }
}
async function ticketPNG(ids){
  await document.fonts.ready;await atlas.decode().catch(()=>{});
  const c=canvas2d(1000,ids.length*548);
  ids.forEach((id,i)=>{
    c.save();c.translate(0,i*548);const p=rewardBy(id),code=progress.tickets[id];
    block(c,0,0,1000,548,p.color,0);block(c,30,30,940,488,'#fff5dd');
    for(const x of [30,970])for(let y=84;y<500;y+=63){c.beginPath();c.arc(x,y,14,0,Math.PI*2);c.fillStyle=p.color;c.fill()}
    drawToy(c,id,195,232,247);
    label(c,'BIRTHDAY ARCADE  /  '+code,618,113,29,'Fredoka',565,'#ad1460');
    label(c,p.reward,618,216,51,'Coiny',602);
    label(c,claimed(id)?'CLAIMED':'COLLECTED',620,310,51,'Fredoka',500,'#dd186b');
    for(let x=397;x<850;x+=13)c.fillRect(x,343,3+(x*7)%9,41);
    label(c,claimed(id)?sendNote():'Choose your treat in Your Birthday Loot!',500,462,32,'Fredoka',865);
    c.restore();
  });
  savePNG(c,ids.length===1?'Birthday ticket '+progress.tickets[ids[0]]:'Birthday loot');
}
