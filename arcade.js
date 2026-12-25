'use strict';
const $ = selector => document.querySelector(selector);
const frame = $('#frame'), board = $('#board'), scene = $('#scene'), viewer = $('#viewer');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let pages,names,themes;
const mediaURL=src=>window.bundled?.[src]||src||'';
const visit=fn=>go(pages.indexOf(fn));
const nextScene=()=>go(page+1);
const safe=s=>escapeText(s??'');
function toast(text){
  $('#toast').textContent=text;$('#toast').classList.add('visible');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('visible'),3200);
}
function modal(html){
  const el=$('#sheet');
  el.innerHTML=`<section class="panel"><button class="dismiss" aria-label="Close">${icon('close')}</button>${html}</section>`;
  el.querySelector('.dismiss').onclick=()=>el.close();
  if(!el.open)el.showModal();
  el.querySelector('section').scrollTop=0;
  return el;
}
function headline(a,b=''){return `<h1 class="retro" tabindex="-1">${safe(a)}${b?'<br>'+safe(b):''}</h1>`}
function little(id,label){return `<button class="chip" id="${id}">${safe(label)}</button>`}
function glitter(){
  return put('gold',18,101,46,'gleam')+put('chrome',428,45,58,'drift');
}
function leaveThen(fn,kind){
  if(scene.dataset.leaving)return;
  scene.dataset.leaving=kind;
  after(370,fn);
}
const palette = ['#ff3096','#ff8dc7','#fcdd35','#a66be8','#fff7eb','#55dedb'];
let page = 0, albumPage = 0, sceneLife;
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
  if(count>=40)effect('confetti');
  if (!reduced.matches && window.confetti) confetti({
    origin:{x,y}, colors:palette, particleCount:count, spread:100, ticks:145, scalar:.9,
    startVelocity:35, disableForReducedMotion:true, zIndex:20, ...options
  });
}
function resize(){
  const w=frame.clientWidth, h=frame.clientHeight;
  const top=40,bottom=$('#audioDock').hidden?4:50;
  const scale = Math.min(w/500,(h-top-bottom)/1010);
  board.style.transform = `translate(-50%,-50%) scale(${scale})`;
  board.style.top = `${(h+top-bottom)/2}px`;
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
  if($('#sheet').open)$('#sheet').close();
  $('#toast').classList.remove('visible');
  delete scene.dataset.leaving;
  sceneLife?.abort();
  sceneLife = new AbortController();
  page=index;
  if(index===0) albumPage=0;
  const theme = themes[page];
  document.body.dataset.theme=theme;
  document.querySelector('meta[name="theme-color"]').content=getComputedStyle(document.body).getPropertyValue('--paper').trim();
  document.title = names[index]+' · Birthday Arcade';
  $('#back').hidden=!index;
  $('#skip').hidden=index===pages.length-1;
  $('#menu').innerHTML=`<span>☰</span> ${index+1}/${pages.length}<small id="tracker"></small>`;
  scene.className = 'scene '+pages[index].name;
  scene.replaceChildren();
  sectionAudio(pages[index].name);
  pages[index]();
  scene.classList.remove('enter');void scene.offsetWidth;scene.classList.add('enter');
  mountSecrets();playerUI();
  $('#status').textContent = `${index+1} of ${pages.length}. ${names[index]}`;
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
    open=true;effect("paper");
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
      if(!dragged){effect("ribbon");burst(.5,.5,24);}
      dragged=true;
    }
  });
  on(box,'lostpointercapture',()=>box.style.rotate='');
  on(box,'click',e=>{if(!dragged||e.detail===0)unwrap()});
  on('#action','click',unwrap);
}
