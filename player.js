// The music element survives scene changes. Both audio buses share one mute setting.
const music=new Audio();
music.preload='metadata';
const hasAudioContext=!!(window.AudioContext||window.webkitAudioContext);
let loadTimer;
let track=0,shuffle=false,repeat=false,failed=false,loaded='',ctx,meter,musicGain,foley;
const muteKey='birthday.arcade.muted';
let effects=birthday.features.effects,volume=.7,muted=false,fxGain,resumeMusic=false,selectedTrack=false;
try{muted=localStorage.getItem(muteKey)==='true'}catch{}
function sectionAudio(name){
  // Suggest a track per scene until the listener chooses or plays one.
  const defaults={mix:0,game:2,prize:2,wallet:2,scrapbook:3,booth:1,wrapped:1,wheel:2,letters:3,cake:4,finale:4};
  const suggested=name==='prize'?birthday.prizes.findIndex(p=>p.id===selectedPrize):defaults[name];
  if(!selectedTrack)track=birthday.tracks[suggested]?suggested:0;
  $('#audioDock').hidden=name==='mix'&&!!current();
}
const current=()=>birthday.tracks[track];
function context(){
  if(!hasAudioContext)return;
  if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    fxGain=ctx.createGain();fxGain.connect(ctx.destination);fxGain.gain.value=muted?0:1;
    if(location.protocol!=='file:'||window.bundled){
      meter=ctx.createAnalyser();meter.fftSize=512;
      musicGain=ctx.createGain();
      ctx.createMediaElementSource(music).connect(meter).connect(musicGain).connect(ctx.destination);
      setVolume();
    }
    if(birthday.effectsFile)fetch(mediaURL(birthday.effectsFile)).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>foley=b).catch(()=>{});
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  return ctx;
}
function effect(id){
  if(muted||!effects||!context())return;
  const t=ctx.currentTime;
  const samples={paper:[.2,.98],ribbon:[1.05,.6],camera:[6.07,.52],insert:[3.12,.53],fold:[7.3,.77]};
  if(samples[id]&&foley){
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=foley;s.connect(g).connect(fxGain);
    g.gain.value=.6; s.start(t,...samples[id]);return;
  }
  const tones={
    bunny:[560,1430,.22],star:[820,1810,.38],teddy:[320,670,.32],box:[380,1550,.42],cup:[980,640,.24],
    click:[570,330,.042],tick:[1150,760,.04],coin:[960,1640,.19],motor:[120,215,.44],play:[180,60,.075],win:[630,1520,.33]};
  if(tones[id]){
    const [a,b,len]=tones[id],o=ctx.createOscillator(),g=ctx.createGain();
    o.type=id==='motor'?'triangle':'sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len);
    g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(g).connect(fxGain);o.start();o.stop(t+len);return;
  }
  const len=({fire:.7,blow:.62,paper:.42,ribbon:.24,confetti:.34})[id]||.17;
  const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*len),ctx.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2)*(id==='fire'?Math.random():.5);
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  src.buffer=b;filter.type='bandpass';filter.frequency.value=id==='fire'?230:id==='blow'?620:2600;
  gain.gain.value=id==='fire'?.7:.19;src.connect(filter).connect(gain).connect(fxGain);src.start();
}
function setVolume(){
  music.muted=muted;
  if(musicGain)musicGain.gain.value=muted?0:volume;
  else music.volume=volume;
  if(fxGain)fxGain.gain.value=muted||!effects?0:1;
  const voice=$('#voice');
  if(voice)voice.muted=muted;
  if($('#volume'))$('#volume').value=volume;
  for(const button of document.querySelectorAll('#sound,#mute')){
    button.innerHTML=icon(muted?'mute':'volume');
    button.title=button.ariaLabel=muted?'Unmute all audio':'Mute all audio';
    button.ariaPressed=String(muted);
  }
}
function setMuted(value){
  if(muted===value)return;
  muted=value;
  if(muted){
    resumeMusic=!music.paused;
    music.pause();$('#voice')?.pause();
  }
  setVolume();playerUI();
  if(!muted&&resumeMusic){resumeMusic=false;playMusic()}
}
function toggleMute(){
  setMuted(!muted);
  try{localStorage.setItem(muteKey,String(muted))}catch{}
  toast(muted?'All audio muted':'Sound on');
}
window.addEventListener('storage',e=>{if(e.key===muteKey)setMuted(e.newValue==='true')});
function loadMusic(){
  if(!current())return;
  const src=current().src;
  const url=mediaURL(src);
  if(url===loaded)return;
  clearTimeout(loadTimer);
  failed=false;loaded=url;
  // Windows WebKit can decode local MP3 files but has no Web Audio or data URL decoder.
  music.src=!hasAudioContext&&src.startsWith('music/')?src:url;
  setVolume();
  loadTimer=setTimeout(()=>{
    if(!music.paused&&!music.readyState){music.pause();failed=true;playerUI();toast('Audio unavailable here. Try opening the file in your browser.')}
  },9000);
}
function playMusic(){
  if(muted){toast('Unmute to play music');return}
  if(!current())return;
  $('#voice')?.pause();
  selectedTrack=true;context();loadMusic();
  music.play().catch(e=>{if(e.name!=='AbortError'){failed=true;playerUI();toast('Can’t play this track. Try the next one.')}});
}
function toggleMusic(){if(music.paused)playMusic();else music.pause();playerUI()}
function choose(i,resume=!music.paused){
  const n=birthday.tracks.length;if(!n)return;
  selectedTrack=true;track=(i+n)%n;
  effect('insert');loadMusic();playerUI();
  if($('#cassette')&&!reduced.matches)$('#cassette').animate([{transform:'translateX(-44px) rotate(-6deg)',opacity:.4},{transform:'none',opacity:1}],{duration:410});
  if(resume)playMusic();
}
function nextTrack(force){
  const n=birthday.tracks.length;
  choose(track+1+(shuffle&&n>1?Math.floor(Math.random()*(n-1)):0),force);
}
music.onended=()=>{if(muted)return;if(repeat){music.currentTime=0;playMusic()}else nextTrack(true)};
music.onerror=()=>{failed=true;playerUI()};
music.onplay=()=>{effect('play');playerUI()};
music.onpause=music.onplaying=()=>playerUI();
music.onloadedmetadata=()=>{clearTimeout(loadTimer);failed=false;playerUI()};
music.ontimeupdate=()=>updateTime();
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function updateTime(){
  if(!$('#seek'))return;
  const ready=Number.isFinite(music.duration)&&music.duration>0;
  $('#time').textContent=time(music.currentTime||0);
  $('#length').textContent=ready?time(music.duration):'–:––';
  $('#seek').disabled=!ready;
  if(!$('#seek').matches(':active'))$('#seek').value=ready?100*music.currentTime/music.duration:0;
}
function playerUI(){
  const t=current(),active=!music.paused;
  setVolume();
  $('#mini').hidden=!t;
  if(!t)return;
  $('#miniPlay').innerHTML=icon(active?'pause':'play');$('#miniPlay').ariaLabel=active?'Pause music':'Play music';
  $('#queue span').textContent=$('#queue').title=t.title;
  if(!$('#play'))return;
  scene.classList.toggle('playing',active);
  $('#track').textContent=t.title;
  $('#note').textContent=failed?'Unavailable. Choose another track.':t.message||birthday.notes[track%birthday.notes.length]?.text||'';
  $('#play').innerHTML=icon(active?'pause':'play');$('#play').ariaLabel=active?'Pause':'Play';$('#play').disabled=failed;
  $('#count').textContent=`${track+1} / ${birthday.tracks.length}  ☰`;
  $('#shuffle').ariaPressed=String(shuffle);$('#repeat').ariaPressed=String(repeat);
  $('#cassette').style.filter=`hue-rotate(${t.hue??track*45}deg)`;
  const cover=t.cover||birthday.photos[track%birthday.photos.length]?.src;
  $('#cover').hidden=!cover;
  if(cover&&$('#cover').getAttribute('src')!==mediaURL(cover))$('#cover').src=mediaURL(cover);
  updateTime();
}
function playlist(){
  modal(`<h2>Memory mix</h2><div class="songlist">${birthday.tracks.map((t,i)=>`<button data-song="${i}" aria-pressed="${i===track}">${i+1} · ${safe(t.title)} ${icon('play')}</button>`).join('')}</div>
    <label class="chip">Add MP3s<input type="file" accept="audio/*" multiple hidden id="addSongs"></label>
    ${birthday.features.effects?little('fxToggle',effects?'Effects on':'Effects off'):''}
    <h3>Birthday notes</h3>${birthday.notes.map(n=>`<p><b>${safe(n.title)}</b><br>${safe(n.text)}</p>`).join('')}`);
  document.querySelectorAll('[data-song]').forEach(b=>b.onclick=()=>{choose(+b.dataset.song,true);$('#sheet').close()});
  if($('#fxToggle'))$('#fxToggle').onclick=()=>{
    effects=!effects;setVolume();$('#fxToggle').textContent=effects?'Effects on':'Effects off';
  };
  $('#addSongs').onchange=e=>{
    const n=birthday.tracks.length;
    for(const f of e.target.files)birthday.tracks.push({src:URL.createObjectURL(f),title:f.name.replace(/\.[^.]+$/,''),message:birthday.notes[0].text});
    if(birthday.tracks.length>n){$('#sheet').close();if(!n)visit(mix);choose(n,true)}
  };
}
function mix(){
  if(!current()){
    scene.innerHTML=title('mix',34,28,436)+put('tape',10,231)+`<div class="player"><h2></h2><p id="note"></p><div class="row">${little('previous','Back')}${little('list','Add music')}${little('next','Next')}</div></div>`+action('Next surprise');
    let i=0;const note=d=>{i=(i+d+birthday.notes.length)%birthday.notes.length;$('.player h2').textContent=birthday.notes[i].title;$('#note').textContent=birthday.notes[i].text};
    on('#previous','click',()=>note(-1));on('#next','click',()=>note(1));on('#list','click',playlist);on('#action','click',nextScene);note(0);return;
  }
  scene.innerHTML=title('mix',58,6,384)+rays(73,116,14)+rays(371,117,180)+put('gold',413,166,53,'gleam')+`
    <div class="tape"><div id="cassette">${sprite('tape')}<i></i><i></i><b></b></div>
    <img id="cover" alt="Album artwork" hidden><button aria-label="Cherry sticker" id="cherry"></button>
    <span class="notes">♫</span><span class="notes">♪</span></div>
    <section class="player" aria-label="Birthday mix">
      <div class="row trackLine"><h2 id="track" aria-live="polite"></h2><button id="count" aria-label="Playlist"></button></div>
      <p id="note"></p>
      <canvas id="wave" width="800" height="76" aria-label="Live waveform and equalizer"></canvas>
      <div class="timeline"><span id="time"></span><input type="range" id="seek" min="0" max="100" step=".1" value="0" aria-label="Track position"><span id="length"></span></div>
      <div id="transport">
        <button id="shuffle" aria-label="Shuffle">⤨</button><button aria-label="Previous track" id="previous">${icon('rewind')}</button>
        <button aria-label="Play" id="play"></button><button aria-label="Next track" id="next">${icon('forward')}</button>
        <button id="repeat" aria-label="Repeat track">↻</button>
      </div>
      <div class="volume"><button aria-label="Mute" id="mute"></button><input aria-label="Volume" type="range" id="volume" min="0" max="1" step=".01" value=".7"></div>
    </section>`+action('Next surprise');
  $('#cover').onerror=e=>e.target.hidden=true;
  on('#seek','input',e=>{if(isFinite(music.duration))music.currentTime=e.target.value*music.duration/100});
  on('#volume','input',e=>{volume=+e.target.value;setVolume()});
  on('#mute','click',toggleMute);
  on('#shuffle','click',()=>{shuffle=!shuffle;playerUI()});on('#repeat','click',()=>{repeat=!repeat;playerUI()});
  on('#previous','click',()=>choose(track-1));on('#next','click',()=>nextTrack());on('#play','click',toggleMusic);
  on('#count','click',playlist);
  on('#cherry','click',()=>{toast(birthday.secrets.tape);discover('cherry')});
  on('#action','click',()=>leaveThen(nextScene,'eject'));
  loadMusic();playerUI();
  const c=$('#wave').getContext('2d'),samples=new Uint8Array(512),freq=new Uint8Array(256);
  let raf;
  function draw(){
    c.clearRect(0,0,800,76);
    if(!music.paused&&meter){meter.getByteTimeDomainData(samples);meter.getByteFrequencyData(freq)}
    else {samples.fill(128);freq.fill(0)}
    for(let i=0;i<64;i++){
      const h=4+Math.pow(freq[i*2]/255,2)*68;
      c.fillStyle=i%2?'#cc92ea':'#fcafd9';c.fillRect(i*12.5,(76-h)/2,8,h);
    }
    c.strokeStyle='#ce1170';c.lineWidth=3;c.beginPath();
    samples.forEach((s,i)=>c.lineTo(i*800/512,38+(s-128)*.36));c.stroke();
    if(!music.paused&&!reduced.matches)raf=requestAnimationFrame(draw);
  }
  function refresh(){cancelAnimationFrame(raf);draw()}
  on(music,'play',refresh);on(music,'pause',refresh);if(reduced.matches)on(music,'timeupdate',refresh);
  refresh();sceneLife.signal.addEventListener('abort',()=>cancelAnimationFrame(raf));
}
