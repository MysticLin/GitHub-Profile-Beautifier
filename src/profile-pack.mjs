// A portable README uses animated SVG images. No browser-side JS or external counters.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {pict,kitten,catCSS,weather} from './progress.mjs'
import {introCard} from './intro.mjs'
const read=f=>readFileSync(f,'utf8')
const size=(svg,x,y,w,h=w)=>svg.replace(/<svg[^>]*>/,s=>s.replace(/ (width|height|x|y)="[^"]+"/g,'').replace('<svg ',`<svg x="${x}" y="${y}" width="${w}" height="${h}" `))
const wrap=(w,h,content)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Segoe UI,Microsoft YaHei UI,sans-serif"><style>@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>${content}</svg>`
const label=(x,y,t,c='#223f5c',fs=15)=>`<text x="${x}" y="${y}" font-size="${fs}" fill="${c}">${t}</text>`
const map={'white':'#101823','#ecf1f5':'#26374c','#ebe6fa':'#383654','#6e8398':'#abc0db','#344f69':'#e3ebff','#223f5c':'#e2eaf7','#536779':'#b7cce2','#326892':'#90caff','#c2d9eb':'#2e3c56','#197ead':'#61d6ee','#455ed5':'#93bcff','#9650cf':'#ceacff','#e36b7a':'#ffb5ad','#ffe4df':'#374961','#fbeac7':'#374961','#dfedfb':'#374961','#d8f1e9':'#374961'}
function night(svg){
  return svg.replace(/(fill|stop-color)="([^"]+)"/g,(_,key,v)=>key+'="'+(map[v]??v)+'"')
    .replace('<svg ','<svg color="#c8daf1" ')
    .replace(/(<text [^>]*?)fill="(?:#07634f|#b32d47|#573ca2|#1e5197)"/g,'$1fill="#ffd59f"')
}
Object.assign(map,{'#f1fcff':'#142d39','#fbf7ff':'#28223e','#146c82':'#8eddea','#7945ac':'#d6b4ff'})
function hero(sprites,season,intro,small=false){
  const art=weather(season).split('</i>').filter(Boolean).map((v,i)=>{
    const [,x,y,sz]=v.match(/left:(\d+)%;top:(\d+)%;width:(\d+)px/)
    const svg=v.slice(v.indexOf('<svg'))
    return '<g style="animation:float '+(6+i%5)+'s -'+i+'s ease-in-out alternate infinite">'+size(svg,Number(x)*7.9,Number(y)*.98,Number(sz))+'</g>'
  }).join('')
  const wash={spring:'#ffadd7',summer:'#96ebe0',fall:'#f7b979',winter:'#aacfff'}[season]
  const back=`<defs><radialGradient id="wash"><stop stop-color="${wash}" stop-opacity=".39"/><stop offset="1" stop-color="${wash}" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="400" cy="54" rx="400" ry="54" fill="url(#wash)"/><style>.star{animation:twinkle 3s infinite}.letters{fill:url(#word)}@keyframes twinkle{50%{opacity:.28}}@keyframes float{0%{transform:translate(-5px,-7px);opacity:.32}100%{transform:translate(6px,8px);opacity:1}}</style>`
  const cards=['left','right'].map((side,i)=>{
    const card=introCard(side,intro[side])
    if(!card)return ''
    return small ? size(card,i*204,83,196,84) : size(card,8+i*588,13,196,84)
  }).join('')
  if(small)return wrap(400,cards?170:80,
    '<g transform="translate(0 10) scale(.5)">'+back+art+'</g>'+size(sprites.logo,0,7,400,65)+cards)
  return wrap(800,110,back+art+size(sprites.logo,190,21,420,68)+cards)
}
function badges(stack){
  let x=0
  const body=stack.map(([id,name,,ink,paper])=>{
    const width=46+name.length*8
    const icon=read('assets/devicon/'+id+'.svg').replace(/ fill="[^"]+"/g,'').replace('<svg ','<svg fill="'+ink+'" ')
    const part=`<g transform="translate(${x} 1)"><path d="M5 0H${width-5}v3h4v21h-4v3H5v-3H1V3h4Z" fill="${paper}" stroke="${ink}" stroke-width="1"/>${size(icon,10,5,16)}${label(32,18,name,ink,13)}</g>`
    x+=width+9
    return part
  }).join('')
  return wrap(x-9,31,body)
}
function status(sprites,day,slot,stat,narrow){
  const w=narrow?400:800,h=narrow?110:76,x=narrow?38:288,y=narrow?88:39
  const saveName=slot.name.length>23?slot.name.slice(0,21)+'…':slot.name
  return wrap(w,h,`<style>${catCSS}</style>
    <path stroke="#829ab3" stroke-opacity=".48" stroke-dasharray="4 5" d="M0 1H${w}M0 ${h-1}H${w}"/>
    ${size(pict('disk'),10,22,29)}
    ${label(51,31,'SAVE 01 · '+slot.date.replaceAll('-','.'),'#6e8398',13)}
    ${label(51,52,saveName+' ↗')}
    ${stat.crown?size(pict('crown'),x,y-13,26)+label(x+35,y+5,'连续 '+stat.best+' 天'):''}
    ${stat.chest?size(pict('chest'),x+158,y-13,26)+label(x+193,y+5,'单日 '+stat.peak+' 次'):''}
    ${size(kitten(sprites,day.n),w-120,2,112,52)}
    ${label(w-101,64,day.date.slice(5).replace('-','/')+' · '+day.n+' 次','#6e8398',12)}`)
}
export function pack({sprites,season,slot,day,stat,intro}){
  const dir='profile-ready'
  mkdirSync(dir+'/assets',{recursive:true})
  const put=(key,svg,dark=night(svg))=>{
    writeFileSync(dir+'/assets/'+key+'.svg',svg)
    writeFileSync(dir+'/assets/'+key+'-night.svg',dark)
  }
  const source=(key,media)=>'<source media="'+media+'" srcset="assets/'+key+'.svg">'
  const picture=(key,alt,width,small='',narrow='(max-width: 760px)')=>{
    const dim='(prefers-color-scheme: dark)'
    return '<picture>'+(small?source(small+'-night',narrow+' and '+dim)+source(small,narrow):'')+source(key+'-night',dim)+
      '<img width="'+width+'" src="assets/'+key+'.svg" alt="'+alt+'"></picture>'
  }
  let md=read('README.md')
  put('header',hero(sprites,season,intro))
  put('header-small',hero(sprites,season,intro,true))
  const stack=badges(sprites.stack)
  writeFileSync(dir+'/assets/stack.svg',stack)
  put('save',status(sprites,day,slot,stat,false))
  put('save-small',status(sprites,day,slot,stat,true))
  md=md.replace(/<img src="assets\/mysticlin.svg"[^>]*>/,picture('header','MysticLin','100%','header-small'))
    .replace('</samp></p>','</samp></p>\n\n<p align="center"><img src="assets/stack.svg" width="435" alt="Unity · C# · C++ · JavaScript · Git"></p>\n\n<p align="center"><a href="'+slot.href+'">'+picture('save','最近存档 '+slot.name+' '+slot.date+'，连续 '+stat.best+' 天，单日最高 '+stat.peak+' 次','100%','save-small')+'</a></p>')
  md=md.replace(/<picture><source [^>]*><img src="assets\/calendar\/(\w+).svg" width="390" alt="([^"]+)"><\/picture>/g,(_,key,alt)=>{
    for(const file of [key,key+'-still']){
      let svg=read('assets/calendar/'+file+'.svg')
      if(day.n)svg=svg.replace(/<\/svg>\s*$/, '<g style="animation:shine 2s infinite"><style>@keyframes shine{50%{opacity:.36}}</style>'+size(pict('star'),43+day.x*20,54+day.y*20,14)+'</g></svg>')
      put(file,svg)
    }
    return picture(key,alt,390,key+'-still','(prefers-reduced-motion: reduce)')
  })
  md=md.replace(/<picture><source [^>]*srcset="assets\/projects\/([^"]+).svg"><img width="([^"]+)" src="assets\/projects\/([^"]+).svg" alt="([^"]+)"><\/picture>/g,(_,small,width,key,alt)=>{
    for(const name of [small,key])put(name,read('assets/projects/'+name+'.svg'))
    return picture(key,alt,width,small)
  })
  if(/assets\/(projects|calendar)\//.test(md))throw Error('Unconverted profile image')
  for(const m of md.matchAll(/(?:srcset|src)="([^"]+)"/g))read(dir+'/'+m[1])
  copyFileSync('assets/devicon/LICENSE.txt',dir+'/assets/LICENSE-devicon.txt')
  copyFileSync('assets/icons/LICENSE.txt',dir+'/assets/LICENSE-pixel-icons.txt')
  writeFileSync(dir+'/README.md',md+'\n')
}
