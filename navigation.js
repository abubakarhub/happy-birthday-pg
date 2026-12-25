const scenes=[
  [gift,'For you!','lemon'],[mix,'Memory mix','lilac'],[game,'Pick a prize!','pink'],
  [prize,'You won!','lemon'],[wallet,'Your Birthday Loot!','lilac'],
  [scrapbook,'So you!','grid'],[booth,'Birthday Photo Booth','pink'],
  [wrapped,'Birthday Wrapped','lemon'],[wheel,'Spin the wheel','grid'],[letters,'Open when…','pink'],
  [cake,'Make a wish!','pink'],[finale,'Happy birthday!','grid']
].filter(([fn])=>birthday.features[fn.name]!==false);
pages=scenes.map(x=>x[0]);names=scenes.map(x=>x[1]);themes=scenes.map(x=>x[2]);
const hidden=[gift,mix,scrapbook,cake];
const unlocked=()=>birthday.features.secrets&&hidden.every(fn=>progress.stars.includes(fn.name));
function discover(key){
  if(!birthday.features.secrets||progress.finds.includes(key))return;
  progress.finds.push(key);save();
}
art.horizon=['a',[842,337,90,79],'M855 337L932 355L918 416L842 397Z'];
function secretPhoto(){
  const src=birthday.hiddenPhoto||birthday.photos.at(-1)?.src;
  modal(`<h2>Secret Polaroid</h2><div class="secretPrint">${src?`<img alt="Hidden birthday photo" src="${safe(mediaURL(src))}">`:sprite('horizon')}<em>${safe(birthday.captions[0])}</em></div>`);
}
function mountSecrets(){
  if(!birthday.features.secrets)return;
  const update=()=>$('#tracker').textContent=progress.stars.length?'★'+progress.stars.length:'';
  update();
  const key=pages[page].name;
  if(hidden.includes(pages[page])){
    scene.insertAdjacentHTML('beforeend',`<button id="secret" aria-label="Floating star">${sprite('gold')}</button>`);
    const star=$('#secret');let taps=0;
    star.classList.toggle('found',progress.stars.includes(key));
    on(star,'click',()=>{
      taps++;effect('coin');burst(.5,.24,9);
      if(!progress.stars.includes(key)){
        progress.stars.push(key);save();update();star.classList.add('found');
        if(unlocked()){discover('mystery');toast('Star collector! Mystery envelope unlocked.');burst()}
        else toast(`Hidden star · ${progress.stars.length} of ${hidden.length}`);
      }
      if(taps===5){discover('photo');modal(`<h2>Star detective!</h2><p>${safe(birthday.secrets.star)}</p>${little('hiddenPhoto','Open secret Polaroid')}`);$('#hiddenPhoto').onclick=secretPhoto;taps=0}
    });
  }
}
function menu(){
  modal(`<h2>Birthday Arcade</h2>
    <div id="steps">${names.map((n,i)=>`<button data-page="${i}" aria-current="${i===page?'step':'false'}">${i+1}. ${safe(n)}</button>`).join('')}</div>
    ${birthday.features.secrets?`<h3>★ ${progress.stars.length}/${hidden.length} stars · ${progress.finds.length} discoveries</h3>
    <p>${unlocked()?'Star collector · mystery letter unlocked!':'Look for floating gold stars. One loves five taps.'}</p>
    ${unlocked()?little('mystery','Mystery envelope'):''}${progress.finds.includes('photo')?little('hiddenPhoto','Secret Polaroid'):''}`:''}
    <label class="chip">Add photos locally<input id="choosePhotos" type="file" accept="image/*" multiple hidden></label>
    <p>Added files stay on this device until you reload.</p>`);
  document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(+b.dataset.page));
  if($('#mystery'))$('#mystery').onclick=()=>letterModal('You found me!',birthday.secrets.mystery);
  if($('#hiddenPhoto'))$('#hiddenPhoto').onclick=secretPhoto;
  localPhotos($('#choosePhotos'),()=>visit(scrapbook));
}
const plushURL=mediaURL('assets/plush.png');
const plushSheet=document.createElement('style');
plushSheet.textContent=`.plushArt{background-image:url("${plushURL}")}`;
document.head.append(plushSheet);
$('#decor').innerHTML=['silver','curl','gold','chrome','loop','silver','gold','chrome'].map((key,i)=>`<div class="deco d${i}">${sprite(key)}</div>`).join('');
$('#back').innerHTML=icon('prev');$('#skip').innerHTML=icon('next');
$('#back').onclick=()=>go(page-1);$('#skip').onclick=()=>pages[page]===game?visit(wallet):nextScene();
$('#menu').onclick=menu;
$('#miniNext').innerHTML=icon('forward');
$('#miniPlay').onclick=toggleMusic;$('#miniNext').onclick=()=>nextTrack(true);$('#queue').onclick=playlist;
$('#sound').onclick=toggleMute;
document.addEventListener('click',e=>{if(e.target.closest('button:not(#sound,#mute)'))effect('click')},true);
let lastSpark=0;
document.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType!=='mouse'||performance.now()-lastSpark<115)return;
  lastSpark=performance.now();
  const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
  $('#decor').style.transform=`translate(${x*23}px,${y*20}px)`;
  if(!frame.contains(e.target))return;
  const p=document.createElement('i');p.className='dust';p.style.left=e.clientX+'px';p.style.top=e.clientY+'px';
  document.body.append(p);setTimeout(()=>p.remove(),620);
});
window.addEventListener('resize',resize);
new ResizeObserver(resize).observe(frame);
go(0);
