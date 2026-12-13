// Rebuild the offline comparison after refreshing the profile with node build.mjs.
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=file=>readFileSync(file,'utf8').trim()
const stack=[
  ['unity','Unity','#303749','#455477','#e7ecfa'],
  ['csharp','C#','#7742ae','#7441b1','#efe5ff'],
  ['cplusplus','C++','#1266ac','#2466b5','#dfedff'],
  ['javascript','JavaScript','#f8da50','#86590c','#fff2c0'],
  ['git','Git','#d9482b','#b64736','#ffe5da']
]
const badges=stack.map(([name,label,bg,accent,paper])=>{
  const mark=read('assets/devicon/'+name+'.svg').replace(/ fill="[^"]+"/g,'').replace('<svg ','<svg aria-hidden="true" fill="currentColor" ')
  return `<li style="--bg:${bg};--ink2:${name==='javascript'?'#322a0b':'white'};--accent:${accent};--paper2:${paper}">${mark}${label}</li>`
}).join('')
const controls=`<aside class="options" aria-label="本地效果预览">
  <div class="switches">
    <div class="choices" role="group" aria-label="技术栈徽章样式">
      <span>徽章</span><div class="segmented">${['无','经典','像素'].map((s,i)=>'<button data-style="'+i+'" aria-pressed="'+(i===2)+'">'+s+'</button>').join('')}</div>
    </div>
    <div class="effects">${[['gradient','渐变'],['glow','发光'],['life','小动效']].map(([k,label])=>'<button role="switch" data-effect="'+k+'" aria-checked="true"><i></i>'+label+'</button>').join('')}</div>
    <button id="compare" aria-pressed="false">看原版</button>
  </div>
</aside>`
const stops='<defs><linearGradient id="word" x1="0%" x2="100%" y1="0%" y2="40%"><stop stop-color="#197ead"/><stop offset=".36" stop-color="#455ed5"/><stop offset=".67" stop-color="#9650cf"/><stop offset="1" stop-color="#e36b7a"/></linearGradient></defs>'
let starId=0
const logo=read('assets/mysticlin.svg').replace('<svg ','<svg class="wordmark" role="img" ').replace('<title>',stops+'<title>')
  .replace('fill="#315379"','class="letters" fill="#315379"')
  .replaceAll('<path transform="translate',()=>'<path class="star" style="animation-delay:-'+(++starId*.68)+'s" transform="translate')
const toolbar=`<ul class="badges" aria-label="技术栈">${badges}</ul>`
const icons=['heart','crown','robot','book-bookmark']
let idx=0
function icon(){
  const id=icons[idx++]
  const svg=read('assets/icons/'+id+'.svg').replace(/^.*?<svg/,'<svg').replace('<svg ','<svg aria-hidden="true" ')
    .replaceAll('y="10" width="3" height="3"','class="eye" y="10" width="3" height="3"')
  return '<span class="symbol '+id+'">'+svg+'</span>'
}
// Each line is a row of pixels. The feet, ears and tail change between poses.
const colors={X:'#58465a',O:'#eb9651',o:'#ffbf73',w:'#fff9eb',P:'#e68280',S:'#c77846'}
const walk=[
'..............X.......X..',
'..............XX.....XX..',
'..XXX.........XOX...XOX..',
'.XooX.........XPOXXXOPX..',
'.XOX.........XooOSoSOooX.',
'.XOX..XXXXXXXooowowoowooX',
'..XoXXooOSoSOoooXwwwXwooX',
'...XOOOOOSoSOoooXwwwXoooX',
'....XOoooooooOoPwwPwwPoX.',
'....XOoooooooOOXwwwwwXX..',
'....XOOooooowwwwXXXXX....',
'....XOOwwwwwwwwwwX.......',
'.....XXwwXXXXXXwwX.......',
'.....XwwX.....XwwX.......',
'.....XXXX.....XXXX.......']
const sit=[
'.........X.......X.......',
'.........XX.....XX.......',
'.........XOX...XOX.......',
'.........XPOXXXOPX.......',
'........XooOSoSOooX......',
'.......XoooowowooooX.....',
'.......XoooXwwwXoooX.....',
'.......XoooXwwwXoooX.....',
'........XoPwwPwwPoX......',
'.........XXwwwwwXX.......',
'....XX....XOwwwOX........',
'...XooX..XOOwwwOOX.......',
'...XoOX..XOSwwwSOX.......',
'....XooXXOOowwwoOOX......',
'.....XOOXXOwwXwwOX.......',
'......XXXXXXX.XXXX.......']
const nap=[
'.............X.......X...',
'.............XX.....XX...',
'......XXXXXX.XOXXXXXOX...',
'.....XooSoSoXooOSoSOooX..',
'....XOoOSoSOoooowowooooX.',
'...XOoooooooooXXwwwXXooX.',
'...XOOOOOoooOPwwwPwwwPoX.',
'....XoooooooOOXwwwwwwXX..',
'.....XXXXXXXXXXwwXXwwX...',
'..............XXX..XX....']
function sprite(lines,cls){
  const paths={}
  lines.forEach((line,y)=>[...line].forEach((c,x)=>{
    if(colors[c])paths[c]=(paths[c]??'')+'M'+x+' '+(17-lines.length+y)+'h1v1h-1Z'
  }))
  return '<g class="'+cls+'">'+Object.entries(paths).map(([key,path])=>'<path fill="'+colors[key]+'" d="'+path+'"/>').join('')+'</g>'
}
const stride=walk.slice()
stride.splice(-3,3,'....XXwwXXXXXXwwX........','....XwwX.......XwwX......','....XXXX.......XXXX......')
const cat=`<div class="yard" aria-hidden="true"><div class="kitten"><span class="sleep">z Z</span><svg viewBox="0 0 25 18" shape-rendering="crispEdges"><g class="walk">${sprite(walk,'pawA')}${sprite(stride,'pawB')}</g>${sprite(sit,'sit')}${sprite(nap,'nap')}</svg></div></div>`
const original=read('MysticLin.html')
const html=original.replace('<title>MysticLin · Unity &amp; C#</title>','<title>MysticLin · 效果对照</title>')
  .replace('</head>',()=>'<style>'+read('styles-preview.css')+'</style></head>')
  .replace('<body>',()=>'<body data-badges="2" class="gradient glow life">'+controls+'<!-- Logos from https://github.com/devicons/devicon\n'+read('assets/devicon/LICENSE.txt')+'-->')
  .replace(/<h1>.*?<\/h1>/,()=>'<h1>'+logo+'<i class="meteor"></i></h1>')
  .replace('</nav></header>',()=>'</nav>'+toolbar+'</header>')
  .replace(/<img src="data:image\/svg\+xml;base64,[^"]+" alt="" width="20" height="20" align="absmiddle">/g,icon)
  .replace('<footer>',()=>'<footer>'+cat)
  .replace('</body>',()=>'<script>'+read('styles-preview.js')+'</script></body>')
if(idx!==4||!html.includes('class="badges"')||!html.includes('class="wordmark"'))throw Error('Profile format changed')
writeFileSync('MysticLin-styles.html',html)
// Save the selected design separately, without the style picker or its event handlers.
const selected=html
  .replace('<title>MysticLin · 效果对照</title>','<title>MysticLin · Unity &amp; C#</title>')
  .replace('<body data-badges="2" class="gradient glow life">','<body data-badges="2" class="gradient life">')
  .replace(controls,'')
  .replace('<script>'+read('styles-preview.js')+'</script>','')
writeFileSync('MysticLin-gradient.html',selected)
export {selected,logo,stack,sprite,walk,stride,sit,nap}
