function sunset(){
  // Reproducible ripples and reflections, with separate far and near headlands.
  let seed=487;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const glints=Array.from({length:235},()=>{
    const y=rand()*104, w=rand()*38+3, x=rand()*400;
    const warm=Math.abs(x-238)<y*.32+25;
    return `<rect x="${x-w/2}" y="${215+y}" width="${w}" height="${1+rand()*1.7}" rx="2" opacity="${.17+rand()*.65}" fill="${warm?'#ffef9d':rand()>.5?'#ec82ba':'#6952ac'}"/>`;
  }).join('');
  const stars=Array.from({length:45},()=>{
    const x=rand()*400,y=rand()*130;
    return `<circle cx="${x}" cy="${y}" r="${rand()*1.4}" fill="#fff4db"/>`;
  }).join('');
  return `<svg class="sunset" viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" role="img" aria-label="An illustrated sunset by the sea">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="#7153b3"/><stop offset=".39" stop-color="#f98bc4"/><stop offset=".66" stop-color="#ffbd76"/><stop offset=".67" stop-color="#ff9a94"/><stop offset="1" stop-color="#7a4f9e"/>
      </linearGradient>
      <radialGradient id="sun"><stop stop-color="#fff"/><stop offset=".4" stop-color="#ffed78"/><stop offset="1" stop-color="#ff9266" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="400" height="320" fill="url(#sky)"/>
    ${stars}
    <g fill="#ffc5cc" opacity=".56">
      <path d="M0 81Q35 66 50 72Q78 37 113 75L180 83L0 91ZM220 120L321 107Q353 79 379 96L400 88V116Z"/>
      <path d="M0 128L87 113L145 119L91 121L171 129ZM302 58L351 49Q381 24 400 46V56Z"/>
    </g>
    <circle cx="238" cy="182" r="99" fill="url(#sun)"/><circle cx="238" cy="182" r="35" fill="#fffee3"/>
    <path fill="#c568a2" d="M0 175L49 166L102 185L122 184L178 206L260 202L305 188L329 189L400 151V215H0Z"/>
    <path fill="#78438a" d="M0 164L84 202L132 206L163 216H0ZM400 179L358 188L335 204L290 216H400Z"/>
    ${glints}
    <path fill="#442457" d="M0 256Q41 245 85 289L159 320H0ZM400 265L375 281L346 279L279 320H400Z"/>
    <g stroke="#442457" stroke-width="3" stroke-linecap="round" fill="none"><path d="M169 103Q177 102 181 110Q184 99 194 97M202 85Q209 82 214 88Q219 80 225 82M145 92Q150 91 153 95Q156 89 161 88"/></g>
    <path fill="#442457" d="M32 297Q38 217 82 144Q42 158 31 202Q24 153 58 140Q25 136 -2 155Q22 118 63 129Q37 102 11 104Q51 90 77 122Q69 94 90 74Q81 96 89 126Q124 94 151 112Q119 112 101 134Q143 129 155 167Q120 144 96 147Q120 158 117 196Q104 161 88 150Q50 217 55 300Z"/>
    <path fill="#fff9cf" d="M273 28L276 42L289 46L276 49L273 65L270 49L257 46L270 42ZM138 27L140 35L148 37L140 39L138 47L136 39L128 37L136 35ZM349 118L352 131L365 134L352 137L349 150L346 137L333 134L346 131Z"/>
  </svg>`;
}
function scrapbook(){
  const supplied=birthday.photos.slice(0,30);
  const illustrated=['sunset','flower','cat'].map((key,i)=>({key,caption:birthday.captions[i]}));
  const album=supplied.length?supplied:illustrated;
  const pages=Math.ceil(album.length/3);
  const wrap=(i,n)=>(i+n)%n;
  let selected=0, slideshow, current=[],top=3;
  scene.innerHTML=title('book',43,22,421)+rays(1,90,0)+rays(448,75,180)+`
    <section id="album" aria-label="Scrapbook"></section>
    ${put('washi',117,169,151)}${put('cherries',348,164,132,'drift')}
    ${put('chrome',0,172,82,'gleam')}${put('gold',431,306,57,'gleam')}
    <button class="peel peelMusic" aria-label="Open playlist">${sprite('music')}</button><button class="peel peelPhones" aria-label="Play or pause the mix">${sprite('phones')}</button>
    ${put('chrome',16,769,66,'gleam')}`+action('Next surprise');
  if(pages>1)scene.insertAdjacentHTML('beforeend',`<div class="paging"><button aria-label="Previous group">${icon('prev')}</button><span></span><button aria-label="Next group">${icon('next')}</button></div>`);
  function illustration(item,full=false){
    if(item.src)return `<img draggable="false" src="${escapeText(mediaURL(item.src))}" alt="${escapeText(item.caption)}" style="object-position:${escapeText(item.focus||'center')}">`;
    if(item.key==='sunset')return sunset();
    return `<div class="print ${item.key} ${full?'enlarged':''}">${sprite(item.key)}</div>`;
  }
  function fallback(node){
    node.querySelectorAll('img').forEach(img=>img.onerror=()=>{img.outerHTML=sunset()});
  }
  function render(){
    current=album.slice(albumPage*3,albumPage*3+3);
    const cards=current.slice();
    while(cards.length<3)cards.push(illustrated[cards.length]);
    const root=$('#album');
    root.innerHTML=cards.map((item,i)=>`<article class="card card${i} ${item.src||!item.key||item.key==='sunset'?'polaroid':''}">
      <button class="photo" aria-label="Open ${escapeText(item.caption)}">
        <span class="front">${illustration(item)}${i===0?`<em>${escapeText(item.caption)}</em>`:''}</span>
        <span class="reverseSide">${escapeText(item.caption)}</span>
      </button>
      <button class="flip" aria-label="Flip ${escapeText(item.caption)}" aria-pressed="false">${icon('flip')}</button>
    </article>`).join('');
    fallback(root);
    if(pages>1)$('.paging span').textContent=`${albumPage+1} / ${pages}`;
    root.querySelectorAll('article').forEach((el,i)=>{
      const photo=el.querySelector('.photo'), flip=el.querySelector('.flip');
      flip.onclick=()=>{
        flip.setAttribute('aria-pressed',String(el.classList.toggle('flipped')));
        el.style.zIndex=++top;effect('paper');
      };
      let start, dx=0,dy=0,moved=false;
      photo.onpointerdown=e=>{
        if(!e.isPrimary)return;
        start={x:e.clientX,y:e.clientY,dx,dy,time:performance.now()};
        moved=false;photo.setPointerCapture(e.pointerId);
      };
      photo.onpointermove=e=>{
        if(!start||!photo.hasPointerCapture(e.pointerId))return;
        const s=board.getBoundingClientRect().width/500;
        const x=e.clientX-start.x,y=e.clientY-start.y;
        if(!moved&&Math.hypot(x,y)<9)return;
        if(!moved)el.style.zIndex=++top;
        moved=true;
        dx=Math.max(10-el.offsetLeft,Math.min(490-el.offsetLeft-el.offsetWidth,start.dx+x/s));
        dy=Math.max(140-el.offsetTop,Math.min(830-el.offsetTop-el.offsetHeight,start.dy+y/s));
        el.style.translate=`${dx}px ${dy}px`;
      };
      photo.onpointerup=e=>{
        if(!start)return;
        const diff=e.clientX-start.x;
        if(pages>1&&performance.now()-start.time<350&&Math.abs(diff)>55&&Math.abs(diff)>Math.abs(e.clientY-start.y)*1.6)group(diff<0?1:-1);
        start=null;
      };
      photo.onpointercancel=()=>start=null;
      photo.onclick=e=>{
        if(moved&&e.detail)return;
        selected=albumPage*3+i;
        if(selected>=album.length)selected=album.length+(i-current.length);
        effect('camera');openViewer(cards);
      };
    });
  }
  function group(delta){albumPage=wrap(albumPage+delta,pages);render()}
  function stop(){clearInterval(slideshow);slideshow=null}
  function openViewer(cards){
    const items=selected>=album.length?album.concat(cards.slice(current.length)):album;
    viewer.innerHTML=`<button id="close" aria-label="Close">${icon('close')}</button><figure></figure>
      <div><button id="less" aria-label="Previous photo">${icon('prev')}</button>
      <button id="show" aria-label="Start slideshow">${icon('play')}</button>
      <button id="more" aria-label="Next photo">${icon('next')}</button></div>`;
    let scale=1,tx=0,ty=0;
    function show(delta){
      scale=1;tx=ty=0;
      selected=wrap(selected+delta,items.length);
      const item=items[selected];
      $('figure').innerHTML=illustration(item,true)+`<figcaption>${escapeText(item.caption)}</figcaption>`;
      fallback(viewer);
    }
    show(0);
    viewer.lastElementChild.hidden=items.length===1;
    viewer.showModal();
    $('#close').onclick=()=>viewer.close();
    $('#less').onclick=()=>show(-1);$('#more').onclick=()=>show(1);
    $('#show').onclick=e=>{
      if(slideshow)stop();else slideshow=setInterval(()=>show(1),3500);
      e.currentTarget.innerHTML=icon(slideshow?'pause':'play');
      e.currentTarget.ariaLabel=slideshow?'Pause slideshow':'Start slideshow';
    };
    const points=new Map();
    let origin,span,base=1,pan=false;
    const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)};
    const zoom=()=>{const pic=$('figure').firstElementChild;pic.style.transform=`translate(${tx}px,${ty}px) scale(${scale})`};
    viewer.onpointerdown=e=>{
      if(!e.target.closest('figure'))return;
      viewer.setPointerCapture(e.pointerId);
      points.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(points.size===1){origin=[e.clientX,e.clientY,tx,ty];pan=scale>1}
      if(points.size===2){span=distance()||1;base=scale;pan=true}
    };
    viewer.onpointermove=e=>{
      if(!points.has(e.pointerId))return;
      points.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(points.size===2){scale=Math.min(4,Math.max(1,base*distance()/span));if(scale===1)tx=ty=0;zoom()}
      else if(scale>1&&origin){const d=160*(scale-1);tx=Math.max(-d,Math.min(d,origin[2]+e.clientX-origin[0]));ty=Math.max(-d,Math.min(d,origin[3]+e.clientY-origin[1]));zoom()}
    };
    viewer.onpointerup=e=>{
      if(!points.delete(e.pointerId))return;
      if(!pan&&origin&&Math.abs(e.clientX-origin[0])>45)show(e.clientX<origin[0]?1:-1);
      origin=null;
    };
    viewer.onpointercancel=()=>points.clear();
    viewer.ondblclick=e=>{if(e.target.closest('figure')){scale=scale>1?1:2;tx=ty=0;zoom()}};
    viewer.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.stopPropagation();show(e.key==='ArrowLeft'?-1:1)}
    };
    viewer.onclose=()=>{stop();viewer.replaceChildren()};
  }
  if(pages>1){
    on('.paging button','click',()=>group(-1));on('.paging button:last-child','click',()=>group(1));
    on(document,'keydown',e=>{if(e.key==='ArrowRight')group(1);if(e.key==='ArrowLeft')group(-1)});
  }
  sceneLife.signal.addEventListener('abort',stop);
  on('.peelMusic','click',playlist);
  on('.peelPhones','click',()=>current()?toggleMusic():playlist());
  on('#action','click',()=>leaveThen(nextScene,'flip'));render();
}
