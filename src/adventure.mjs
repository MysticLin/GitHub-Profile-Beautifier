import {readFileSync,writeFileSync} from 'node:fs'
import {pack} from './profile-pack.mjs'
import {introCard} from './intro.mjs'
import * as sprites from './styles-preview.mjs'
import {data,days} from './calendar.mjs'
import {pict,save,records,weather,kitten,skyCSS,catCSS,seasonFor} from './progress.mjs'
const read=f=>readFileSync(f,'utf8')
const intro=JSON.parse(read(new URL('../intro.json',import.meta.url)))
const sideCard=side=>'<div class="intro '+side+'">'+introCard(side,intro[side])+'</div>'
const fields=(side,name)=>`<fieldset><legend>${name}</legend>
  ${['小标题','第一行','第二行'].map((label,i)=>`<label>${label}<input name="${side}.${['title','line1','line2'][i]}" autocomplete="off"></label>`).join('')}
</fieldset>`
const stat=records(days), day=days.at(-1),slot=save(data)
const season=seasonFor(+data.to.slice(5,7))
const weatherLayer='<div class="sky" aria-hidden="true">'+['spring','summer','fall','winter'].map(k=>'<div class="'+k+'">'+weather(k)+'</div>').join('')+'</div>'
const crownTip=stat.from+' — '+stat.to+' · 连续提交满 7 天解锁'
const chestTip=stat.peakDate+' · 单日提交超过 10 次解锁'
const reward=(symbol,label,tip)=>`<span class="prize" title="${tip}" tabindex="0" aria-label="${label}，${tip}">${pict(symbol)}${label}</span>`
const prizes=[
  stat.crown?reward('crown','连续 '+stat.best+' 天',crownTip):'',
  stat.chest?reward('chest','单日 '+stat.peak+' 次',chestTip):''
].join('')
const slotMarkup=`<section class="progress" aria-label="最近存档与本期成就">
  <a class="slot" href="${slot.href}" title="最近一次公开提交">${pict('disk')}<div><small>SAVE 01 · ${slot.date.replaceAll('-','.')}</small><strong>${slot.name} ↗</strong></div></a>
  ${prizes?'<div class="rewards" aria-label="17 周内解锁的成就">'+prizes+'</div>':''}
  <div class="petBox">${kitten(sprites,day.n)}<small id="petCount" aria-live="polite"></small></div>
</section>`
const star=pict('star').replace('<svg ','<svg width="14" height="14" style="width:14px;height:14px" ')
const options=(values)=>values.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')
const selections=[day,...days.slice().reverse().filter(d=>d.n>0&&d!==day)]
const toolbar=`<aside class="lab"><div><strong>本地预览</strong>
 <label>季节 <select id="season">${options([['auto','自动'],['spring','春 · 樱花'],['summer','夏 · 萤火虫'],['fall','秋 · 落叶'],['winter','冬 · 雪花']])}</select></label>
 <label>外观 <select id="theme">${options([['auto','跟随系统'],['light','浅色'],['dark','深色']])}</select></label>
 <label>猫咪与星星回放 <select id="petDay">${options(selections.map(d=>[d.date,d.date.slice(5).replace('-','/')+' · '+d.n+' 次'+(d===day?'（最新）':'')]))}</select></label>
 <button id="editIntro" aria-expanded="false" aria-controls="editor">编辑介绍</button>
</div>
<form id="editor" hidden>
  ${fields('left','左侧介绍')}${fields('right','右侧介绍')}
  <div class="editActions"><button type="reset">还原配置</button><button type="button" id="downloadIntro">导出 intro.json</button>
    <span id="introNote" role="status"></span>
  </div>
</form></aside>`
const normal=sprites.selected
 .replace(/--edge:url\(data:image\/svg\+xml;base64,([^)]*)\)/g,(match,b64)=>{
   const night=Buffer.from(b64,'base64').toString().replace('fill="white"','fill="#101823"').replace(/#ffe4df|#fbeac7|#dfedfb|#d8f1e9/g,'#374961')
   return match+';--nightEdge:url(data:image/svg+xml;base64,'+Buffer.from(night).toString('base64')+')'
 })
 .replace('</head>',()=>'<style>'+skyCSS+catCSS+read('adventure.css')+'</style></head>')
 .replace('<body data-badges','<body data-season="'+season+'" data-badges')
 .replace('<header>',()=>'<header>'+weatherLayer)
 .replace(/<h1>.*?<\/h1>/s,mark=>'<div class="identity">'+sideCard('left')+mark+sideCard('right')+'</div>')
 .replace('</header>',()=>'</header>'+slotMarkup)
 .replace(/<footer>[\s\S]*?<a href=/,'<footer><a href=')
 .replace('</body>',()=>'<template id="goldStar">'+star+'</template><script>'+read('adventure.js')+'</script></body>')
if(!normal.includes('class="identity"'))throw Error('Profile header not found')
writeFileSync('MysticLin-adventure.html',normal)
writeFileSync('preview.html',normal)
writeFileSync('index.html',normal)
const editScript=`<script>${introCard.toString()}
const initialIntro=${JSON.stringify(intro).replaceAll('<','\\u003c')};
${read('intro-editor.js')}</script>`
writeFileSync('MysticLin-demo.html',normal.replace('<main>',()=>toolbar+'<main>').replace('</body>',()=>editScript+'</body>'))
pack({sprites,season,slot,day,stat,intro})
console.log({season,slot,stat,today:day.n})
