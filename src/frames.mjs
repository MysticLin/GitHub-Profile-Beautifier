import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'

// Use the same pixel steps for the resizable local border and the README images.
const tones={
  heart:          ['#f4aaa4','#ffe4df','#fff8f6'],
  crown:          ['#e9be75','#fbeac7','#fffbf3'],
  robot:          ['#94bee5','#dfedfb','#f6fbff'],
  'book-bookmark':['#85c9b3','#d8f1e9','#f5fcf9']
}
function outline(w,h,id){
  const [line,shadow]=tones[id]
  // Each layer contracts by two pixels even at the inside of a corner.
  function path(p,b){
    return `M${p+12} ${p} H${w-p-12} v4h4v4h4v4h4
      V${h-b-12} h-4v4h-4v4h-4v4 H${p+12} v-4h-4v-4h-4v-4h-4
      V${p+12} h4v-4h4v-4h4Z`
  }
  return `<g shape-rendering="crispEdges">
    <path d="${path(0,0)}" fill="${line}"/>
    <path d="${path(2,2)}" fill="${shadow}"/>
    <path d="${path(2,5)}" fill="white"/>
  </g>`
}
const svg=(w,h,body,view='0 0 '+w+' '+h)=>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${view}">${body}</svg>`

export function localFrame(id){
  const art=svg(40,40,outline(40,40,id))
  return `--paper:${tones[id][2]};--edge:url(data:image/svg+xml;base64,${Buffer.from(art).toString('base64')})`
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
export function projectRow([id,name,desc,cta,url],home){
  const root='assets/projects'
  mkdirSync(root,{recursive:true})
  const icon=readFileSync('assets/icons/'+id+'.svg','utf8').replace(/^[\s\S]*?<svg /,'<svg width="24" height="24" ')
  const base=root+'/'+id
  for(const small of [false,true]){
    const w=small?400:800,h=small?86:66
    const cut=cta?w*.84:w
    const path=base+(small?'-small':'')
    const y=small?26:32
    const layout=outline(w,h,id)+`<g font-family="Segoe UI, Microsoft YaHei UI, PingFang SC, sans-serif">
      <g transform="translate(18 ${y-12})">${icon}</g>
      <text x="54" y="${y+5}" font-size="${small?17:15}" font-weight="600" fill="#223f5c">${escape(name)}</text>
      <text x="${small?20:279}" y="${small?61:37}" font-size="${small?15:14}" fill="#536779">${escape(desc)}</text>
      ${cta?`<text text-anchor="end" x="${w-(small?14:20)}" y="${y+5}" font-size="${small?14:13}" fill="#326892">${small?cta.slice(-2):cta} ↗</text>`:''}
    </g>`
    writeFileSync(path+'.svg',svg(cut,h,layout))
    if(cta)writeFileSync(path+'-link.svg',svg(w-cut,h,layout,cut+' 0 '+(w-cut)+' '+h))
  }
  const link=(target,alt,suffix,width)=>`<a href="${target}"><picture><source media="(max-width: 760px)" srcset="${base}-small${suffix}.svg"><img width="${width}%" src="${base}${suffix}.svg" alt="${escape(alt)}"></picture></a>`
  return '<p align="center">'+link(home+'/'+name,name+' · '+desc,'',cta?84:100)+(cta?link(url,cta,'-link',16):'')+'</p>'
}
