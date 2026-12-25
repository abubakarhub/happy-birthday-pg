const fs=require('node:fs');
const read=file=>fs.readFileSync(file,'utf8');
const data=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const html=read('index.html')
  .replace(/<link rel="stylesheet" href="(.*?)">/g,(_,file)=>'<style>'+read(file).replace(/url\((assets\/.*?woff2)\)/g,(_,font)=>'url('+data(font,'font/woff2')+')')+'</style>')
  .replace(/<script defer src="(.*?)"><\/script>/g,'')
  .replace(/href="(assets\/.*?png)"/g,(_,img)=>'href="'+data(img,'image/png')+'"')
  .replace('</body>',()=>['assets/confetti.js','birthday.js','art.js','arcade.js','scrapbook.js'].map(file=>'<script>\n'+read(file)+'\n</script>').join('\n')+'</body>');
fs.mkdirSync('dist',{recursive:true});
const licenses=fs.readdirSync('assets').filter(file=>file.endsWith('.txt')).map(file=>file+'\n'+read('assets/'+file)).join('\n');
const standalone=html+'\n<!--\n'+licenses.replaceAll('--','—')+'\n-->';
for(const file of ['index.html','Birthday Arcade.html']){
  fs.writeFileSync('dist/'+file,standalone);
  console.log('Built dist/'+file);
}
