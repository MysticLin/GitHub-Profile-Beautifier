// Run with node build.mjs. Everything stays local.
import {writeFileSync, readFileSync, existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {localFrame,projectRow} from './frames.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const home='https://github.com/MysticLin'
import {data,days,active,total,modes,figures,palettes,levels,highlights} from './calendar.mjs'
const sameYear=days[0].date.slice(0,4)===data.to.slice(0,4)
const range=days[0].date.replaceAll('-','.')+' – '+data.to.slice(sameYear?5:0).replaceAll('-','.')
const stats=total+' 次提交 · '+active.length+' 天'
const projects=[
  ['heart','ARPG_DEMO','用弓箭战斗的俯视角 ARPG，可以离线玩。','Windows 试玩',home+'/ARPG_DEMO/releases/tag/v1.0.2-demo'],
  ['crown','Dungeon3Blades','《地牢三刀流》同一套挥剑动画，三种手感。'],
  ['robot','simple-unity-digital-twin','让 Unity 里的四足机器人跟着真机一起动。'],
  ['book-bookmark','unity-csharp-learn','从 C# 语法练到游戏里的背包和存档。','在线练习','https://mysticlin.github.io/unity-csharp-learn/']
]
const logo='<img src="assets/mysticlin.svg" width="420" alt="MysticLin">'
const nav='<samp><a href="'+home+'">github</a> &nbsp;·&nbsp; <a href="'+projects[0][4]+'">windows demo</a> &nbsp;·&nbsp; <a href="'+projects[3][4]+'">c# lab</a></samp>'
const scene=([id,title])=>'<picture><source media="(prefers-reduced-motion: reduce)" srcset="assets/calendar/'+id+'-still.svg"><img src="assets/calendar/'+id+'.svg" width="390" alt="'+title+'，'+stats+'"></picture>'
const icon=id=>'<img src="assets/icons/'+id+'.svg" alt="" width="20" height="20" align="absmiddle">'
const repo=name=>'<a href="'+home+'/'+name+'">'+name+'</a>'
const readme=[
  '<p align="center">'+logo+'<br>'+nav+'</p>',
  '<p align="center"><samp>'+range+' &nbsp; / &nbsp; '+stats+'</samp></p>',
  '<p align="center">\n  '+modes.map(scene).join('\n  ')+'\n</p>',
  ...projects.map(project=>projectRow(project,home)),
  '<p align="right"><samp><a href="'+home+'?tab=repositories">all repositories →</a></samp></p>'
].join('\n\n')+'\n'
writeFileSync('README.md',readme)
const html=`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MysticLin · Unity &amp; C#</title>
<link rel="stylesheet" href="style.css">

</head>
<body>
<main>
  <header><h1>${logo}</h1><nav>${nav}</nav></header>
  <section class="activity" aria-label="公开仓库的提交日历">
    <div class="tools">
      <div><strong>${stats}</strong> <span class="period">${range}</span></div>
      <div class="controls">
        <button id="replay"><span aria-hidden="true">↻</span> 重播消除</button>
        <button id="toggle" aria-pressed="false">暂停动效</button>
      </div>
    </div>
    <div class="calendar">
      ${figures.map((svg,i)=>`<figure data-highlight="${highlights[i]}" tabindex="0" aria-label="${modes[i][1]}，方向键查看日期">${svg}</figure>`).join('\n    ')}
    </div>
    <div class="key">
      <output id="inspect" aria-live="polite">每格一天 · 颜色越深提交越多</output>
      <div aria-label="颜色对应当天的提交数">${levels.map((k,j)=>'<span><i>'+palettes.map(p=>'<b style="background:'+p[j]+'"></b>').join('')+'</i>'+k+'</span>').join('')}</div>
    </div>
  </section>
  <section class="projects" aria-label="公开仓库">
    ${projects.map(([id,name,desc,cta,url])=>`<article style="${localFrame(id)}">${icon(id)}<h2>${repo(name)}</h2><p>${desc}</p>${cta?'<a class="cta" href="'+url+'">'+cta+' ↗</a>':''}</article>`).join('\n    ')}
  </section>
  <footer><a href="${home}?tab=repositories">all repositories →</a></footer>
</main>
<script id="counts" type="application/json">${JSON.stringify(days)}</script>
<script src="inspect.js"></script>
</body></html>`
for (const m of [...html.matchAll(/(?:src|srcset|href)="(assets\/[^"]+)"/g)]) if(!existsSync(m[1])) throw Error(m[1])
if (existsSync('repositories.html')&&!existsSync('repositories-before.html')) writeFileSync('repositories-before.html',readFileSync('repositories.html'))
// The offline copy travels on its own, including the icon license.
const types={gif:'image/gif',png:'image/png',svg:'image/svg+xml'}
const standalone=html
  .replace('  <header>', '<!-- HackerNoon Pixel Icon Library, https://github.com/hackernoon/pixel-icon-library\n'+readFileSync('assets/icons/LICENSE.txt','utf8')+'-->\n  <header>')
  .replace('<link rel="stylesheet" href="style.css">','<style>'+readFileSync('style.css','utf8')+'</style>')

  .replace(/(srcset|src)="(assets\/[^"]+\.(gif|png|svg))"/g,(_,attr,path,ext)=>attr+'="data:'+types[ext]+';base64,'+readFileSync(path).toString('base64')+'"')
  .replace('<script src="inspect.js"></script>',()=>'<script>'+readFileSync('inspect.js','utf8')+'</script>')
writeFileSync('MysticLin.html',standalone)
writeFileSync('repositories.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=preview.html"><title>MysticLin</title><a href="preview.html">查看新版主页</a></html>')
await import('./adventure.mjs')
