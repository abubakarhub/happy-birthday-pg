const fs=require('node:fs');
const read=file=>fs.readFileSync(file,'utf8');
const data=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const path=require('node:path');
const settings=Function(read('birthday.js')+';return birthday')();
const media={};
const types={'.mp3':'audio/mpeg','.wav':'audio/wav','.m4a':'audio/mp4','.aac':'audio/aac','.ogg':'audio/ogg','.webp':'image/webp','.png':'image/png','.jpeg':'image/jpeg','.jpg':'image/jpeg','.avif':'image/avif'};
const sources=['assets/plush.png',settings.effectsFile,settings.voice,settings.hiddenPhoto,...settings.tracks.flatMap(t=>[t.src,t.cover]),...settings.photos.map(p=>p.src)];
for(const file of new Set(sources.filter(Boolean))){
  const mime=types[path.extname(file).toLowerCase()];
  if(!mime||!file.startsWith('music/')&&!file.startsWith('assets/')&&!(process.argv.includes('--personal')&&file.startsWith('personal/'))||file.includes('..')||!fs.existsSync(file))continue;
  media[file]=data(file,mime);
}
const pack='window.bundled='+JSON.stringify(media).replaceAll('<','\\\\u003c')+';';
fs.writeFileSync('offline-media.js',pack);
const source=read('index.html');
const scripts=Array.from(source.matchAll(/<script defer src="(.*?)"><\/script>/g),m=>m[1]);
const html=source
  .replace(/<script id="local">.*<\/script>/,()=>'<script>'+pack+'</script>')
  .replace(/<link rel="stylesheet" href="(.*?)">/g,(_,file)=>'<style>'+read(file).replace(/url\((assets\/.*?woff2)\)/g,(_,font)=>'url('+data(font,'font/woff2')+')')+'</style>')
  .replace(/<script defer src="(.*?)"><\/script>/g,'')
  .replace(/href="(assets\/.*?png)"/g,(_,img)=>'href="'+data(img,'image/png')+'"')
  .replace('</body>',()=>scripts.map(file=>'<script>\n'+read(file)+'\n</script>').join('\n')+'</body>');
fs.mkdirSync('dist',{recursive:true});
// Native audio fallback for embedded browsers that cannot decode inline audio.
for(const file of Object.keys(media).filter(f=>f.startsWith('music/'))){
  const dest=path.join('dist',file);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.copyFileSync(file,dest);
}
const licenses=fs.readdirSync('assets').filter(file=>file.endsWith('.txt')).map(file=>file+'\n'+read('assets/'+file)).join('\n');
const standalone=html+'\n<!--\n'+licenses.replaceAll('--','—')+'\n-->';
for(const file of ['index.html','Birthday Arcade.html']){
  fs.writeFileSync('dist/'+file,standalone);
  console.log('Built dist/'+file);
}
