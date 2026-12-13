// Render real commit days as self-contained SVGs. No JavaScript runs inside an image.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
export const data=JSON.parse(readFileSync('commits.json','utf8'))
const DAY=86400000, end=Date.parse(data.to)
const start=end-(16*7+new Date(end).getUTCDay())*DAY
export const days=Array.from({length:(end-start)/DAY+1},(_,i)=>{
  const date=new Date(start+i*DAY).toISOString().slice(0,10)
  const n=data.counts[date]??0
  assert(Number.isSafeInteger(n)&&n>=0)
  return {date,n,i,x:Math.floor(i/7),y:i%7}
})
export const active=days.filter(d=>d.n)
export const total=active.reduce((s,d)=>s+d.n,0)
export const modes=[['snake','贪吃蛇'],['bounce','打砖块'],['blocks','落块'],['flight','飞船闪避']]
const empty='#ecf1f5'
export const palettes=[
  [empty,'#ade6cf','#59c79e','#209972','#07634f'],
  [empty,'#ffd1b4','#ff9874','#ed6058','#b32d47'],
  [empty,'#ded1ff','#b19af6','#8761dc','#573ca2'],
  [empty,'#b3e1f6','#62bee9','#3188cf','#1e5197']
]
export const levels=['0','1','2–3','4–6','7+']
const level=d=>d.n>=7?4:d.n>=4?3:d.n>=2?2:d.n
export const highlights=[]
const X=x=>50+20*x,Y=y=>61+20*y
const round=n=>+n.toFixed(3)
const pos=(x,y)=>round(x)+' '+round(y)
const rect=(x,y,w,h,c,extra='',r=0)=>'<rect x="'+round(x)+'" y="'+round(y)+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'">'+extra+'</rect>'
const tile=(d,c,fx='')=>rect(X(d.x)-8,Y(d.y)-8,16,16,c,fx,2)
const text=(x,y,t,c='#6e8398',size=12,extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" '+extra+'>'+t+'</text>'
const orange='#e77c2f'
let duration
const byTime=([a],[b])=>a-b
function anim(attr,frames,kind='linear'){
  const f=frames.slice().sort(byTime)
  if(f[0][0]>0)f.unshift([0,f[0][1]])
  if(f.at(-1)[0]<duration)f.push([duration,f.at(-1)[1]])
  assert(f[0][0]>=0&&f.at(-1)[0]<=duration+.00001,JSON.stringify(f))
  const transform={move:'translate',zoom:'scale',turn:'rotate'}[attr]
  const pre=transform?'animateTransform attributeName="transform" type="'+transform+'"':'animate attributeName="'+attr+'"'
  return '<'+pre+' dur="'+duration+'s" repeatCount="indefinite" calcMode="'+kind+'" keyTimes="'+f.map(([t])=>+(t/duration).toFixed(6)).join(';')+'" values="'+f.map(([,v])=>v).join(';')+'"/>'
}
const move=(path,body,fx='')=>'<g>'+anim('move',path)+fx+body+'</g>'
const opacity=f=>anim('opacity',f)
const during=(a,b)=>opacity([[0,0],[a,0],[a+.035,1],[b-.035,1],[b,0]])
const at=(d,body)=>'<g transform="translate('+pos(X(d.x),Y(d.y))+')">'+body+'</g>'
const scale=(f,body)=>'<g>'+anim('zoom',f)+body+'</g>'
const star=c=>'<path fill="'+c+'" d="M-1-4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z"/>'
const flash=(t,len,body)=>'<g>'+opacity([[0,0],[t,0],[t+.035,1],[t+len*.56,1],[t+len,0]])+body+'</g>'
const square=(c,extra='')=>rect(-8,-8,16,16,c,extra,2)
// Leave a quiet background in place when the colored tile disappears.
function consume(d,t,c,p){
  const s=scale([[0,1],[t-.13,1],[t-.05,1.14],[t+.07,0],[duration-1.06,0],[duration-.77,1]],square(c))
  const sparks=[-1,1].map(side=>move([[t,pos(0,0)],[t+.18,pos(side*11,-9)],[t+.43,pos(side*14,-14)]],
    side===1?star('#ebad31'):rect(-2,-2,4,4,p[3]))).join('')
  return at(d,s+flash(t,.43,sparks))
}
function shatter(d,t,c,p){
  const body=scale([[0,1],[t-.05,1],[t+.015,1.1],[t+.052,0],[duration-1.25,0],[duration-.94,1]],
    square(c,anim('fill',[[0,c],[t-.05,c],[t+.02,'#fff2bf'],[t+.1,c]])))
  // The four quarters separate on impact, rotate, and accelerate downwards.
  const pieces=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b],j)=>{
    const vx=a*(b<0?18:13),vy=b<0?-31:-12
    const path=[0,.22,.42,.65,.83,1].map(u=>[t+.55*u,pos(a*4+vx*u,b*4+vy*u+31*u*u)])
    const chip=rect(-3,-3,6,6,[c,p[2],p[3],'#ffb242'][j],'',.6)
    return move(path,'<g>'+anim('turn',[[t,0],[t+.55,120*a]])+chip+'</g>')
  }).join('')
  return at(d,body+flash(t,.55,pieces)+flash(t,.23,star('#ffb22d')))
}
function sprite(rows,scale,pal){
  return rows.map((row,j)=>[...row].map((c,i)=>pal[c]?rect((i-row.length/2)*scale,(j-rows.length/2)*scale,scale,scale,pal[c]):'').join('')).join('')
}
function snake(){
  // The path searches for the next reachable commit without crossing the tail.
  const path=[[0,2]],pending=new Set(active.map(d=>d.i)),hits=[]
  let guard=0
  while(pending.size && guard++<500){
    const queue=[[path.at(-1)]], seen=new Set(path.slice(-6).map(p=>p.join()))
    let found=false
    for(const route of queue){
      const [x,y]=route.at(-1),i=x*7+y
      if(pending.has(i)){
        pending.delete(i);path.push(...route.slice(1))
        hits.push([days[i],.62+(path.length-1)*.175]);found=true;break
      }
      for(const p of [[x+1,y],[x,y+1],[x,y-1],[x-1,y]]){
        if(p[0]<0||p[0]>16||p[1]<0||p[1]>6||seen.has(p.join()))continue
        seen.add(p.join());queue.push([...route,p])
      }
    }
    if(!found){
      const exits=[[1,0],[-1,0],[0,1],[0,-1]].map(d=>d.map((v,i)=>v+path.at(-1)[i]))
        .filter(([x,y])=>x>=0&&x<=16&&y>=0&&y<=6&&!path.slice(-5).some(([a,b])=>x===a&&y===b))
      if(!exits.length)break
      path.push(exits[0])
    }
  }
  if(pending.size){
    // A greedy turn can seal a pocket against an edge. A column sweep is
    // self-avoiding even for a completely full calendar.
    path.length=0
    hits.length=0
    const first=active.at(0).x,last=active.at(-1).x
    for(let x=first;x<=last;x++){
      for(let step=0;step<7;step++){
        const y=(last-x)%2?6-step:step
        const d=days[7*x+y]
        if(!d)continue
        path.push([x,y])
        if(d.n)hits.push([d,.62+(path.length-1)*.175])
      }
    }
  }
  duration=round(3+path.length*.175)
  const colors=['#cc5e21','#e37832','#ed924b','#f2a763','#f5b979','#fad298']
  const effect=colors.map((c,j)=>{
    const trail=path.map(([x,y],k)=>[.62+(k+j)*.175,pos(X(x),Y(y))])
    const s=16-j
    const face=j?'':rect(1,-5,3,3,'#fff')+rect(1,2,3,3,'#fff')
    return move(trail,rect(-s/2,-s/2,s,s,c,'',2)+face,during(.1+j*.14,duration-1))
  }).reverse().join('')
  return {hits,effect,highlight:hits.find(([d])=>d.x>=11)?.[1]}
}

function bounce(){
  // Trace unobstructed shots from the paddle to the exposed bottom of a day.
  const remaining=[...active], hits=[],ball=[[0,pos(90,197)]],bat=[[0,pos(90,204)]]
  let px=90,t=.3
  while(remaining.length){
    const options=[]
    for(const d of remaining){
      const x=X(d.x),y=Y(d.y)+11
      for(const dx of [35,-35,20,-20,9,-9,0]){
        const launch=x+dx
        if(launch<45||launch>370)continue
        const blocked=remaining.some(o=>{
          if(o.y<=d.y)return false
          const a=Y(o.y)-11,b=Y(o.y)+11
          const xa=x+(a-y)*dx/(197-y),xb=x+(b-y)*dx/(197-y)
          return X(o.x)+10>Math.min(xa,xb)&&X(o.x)-10<Math.max(xa,xb)
        })
        if(!blocked) options.push({d,x,y,launch,rank:Math.abs(px-launch)+.65*x-.15*y-Math.abs(dx)*.18})
      }
    }
    const {d,x,y,launch}=options.sort((a,b)=>a.rank-b.rank)[0]
    remaining.splice(remaining.indexOf(d),1)
    const flight=.16+Math.hypot(x-launch,197-y)/430
    if(Math.abs(px-launch)>48){
      // Cross an inactive stretch with a high bank shot instead of sliding along the bat.
      const mid=t+Math.hypot((px-launch)/2,138)/390
      const freeLane=remaining.every(o=>X(o.x)<Math.min(px,launch)-10||X(o.x)>Math.max(px,launch)+10)
      ball.push([mid,pos((px+launch)/2,freeLane?55:193)])
      bat.push([mid,pos((px+launch)/2,204)])
      t=2*mid-t
    }else t+=.09
    ball.push([t,pos(launch,197)],[t+flight,pos(x,y)],[t+2*flight,pos(launch,197)])
    bat.push([t,pos(launch,204)],[t+flight,pos(launch+(x-launch)*.35,204)],[t+2*flight,pos(launch,204)])
    hits.push([d,t+flight]);t+=2*flight;px=launch
  }
  duration=round(t+2.15)
  const effect=move(bat,rect(-20,-3,40,6,'#a2334b','',1)+rect(-17,-3,34,2,'#ff8674'),during(.05,duration-1.3))+
    [3,2,1,0].map(j=>move(ball.map(([time,v])=>[time+j*.021,v]),rect(-4+j/2,-4+j/2,8-j,8-j,['#354877','#7783bf','#adb4db','#d9ddef'][j]),during(.05,duration-1.3))).join('')
  return {hits,effect,highlight:hits.find(([d])=>d.n>=7)?.[1]}
}

function blocks(p){
  const hits=[]
  let t=.48
  // Settle the lowest tile first in each week, retaining gaps for inactive dates.
  const columns=Array.from({length:17},(_,x)=>active.filter(d=>d.x===x).reverse())
  while(columns.some(c=>c.length)){
    for(const c of columns){
      if(!c.length)continue
      const d=c.shift()
      hits.push([d,t+.62])
      t+=.25
    }
    t+=.15
  }
  // Only weeks with seven genuine commit days qualify for a full column clear.
  const full=columns.flatMap((_,x)=>active.filter(d=>d.x===x).length===7?[x]:[])
  const clearAt=(hits.at(-1)?.[1]??.5)+.87
  const sweep=clearAt+(full.length?1.55:0)
  duration=round(sweep+2.3)
  const effect=hits.map(([d,t])=>{
    const x=X(d.x),y=Y(d.y)
    const c=p[level(d)]
    return move([[t-.62,pos(x,27)],[t-.36,pos(x,34+(y-34)*.2)],[t-.14,pos(x,34+(y-34)*.62)],[t,pos(x,y)],[t+.05,pos(x,y-3)],[t+.12,pos(x,y)]],
      square(c)+rect(-5,-5,10,2,'#ffffffb3'),
      during(t-.51,t+.18))
  }).join('')
  const clears=full.map(x=>flash(clearAt-.14,.95,
    rect(X(x)-10,51,20,140,'#ffcc503d','',3)+
    move([[clearAt,pos(X(x),185)],[clearAt+.6,pos(X(x),54)]],
      rect(-13,-2,26,4,'#ffbe3e')+rect(-11,-1,22,2,'white')))).join('')
  const announcement=full.length?'<g class="reading">'+during(clearAt-.16,clearAt+1.32)+
    text(378,18,'7 天连消',p[4],13,'text-anchor="end" font-family="sans-serif"')+'</g>':''
  return {hits,effect:'<g clip-path="url(#dropzone)">'+effect+clears+'</g>'+announcement,
    full,clearAt,sweep,highlight:clearAt}
}
function settle(d,t,c,p,{full,clearAt,sweep}){
  const chain=full.includes(d.x)
  const pop=chain?clearAt+(6-d.y)*.095:sweep+d.x*.055+d.y*.036
  const shape=scale([[0,0],[t,0],[t+.04,1],[pop-.12,1],[pop,1.12],[pop+.16,0]],
    square(c,anim('fill',[[0,c],[pop-.12,c],[pop+.04,chain?'#ffd662':'#d6afff']])))
  const dots=[-1,1].map(a=>move([[pop,pos(a*3,0)],[pop+.22,pos(a*13,-7)],[pop+.41,pos(a*17,-3)]],
    chain?star(a>0?'#ffae21':p[3]):rect(-1.5,-1.5,3,3,p[2]))).join('')
  const land=flash(t,.21,rect(-10,6,20,2,'#a385ea'))
  return at(d,shape+land+flash(pop,.41,dots))
}
function flight(){
  // Plan a route through empty cells. A full column can be bypassed below the board.
  const occupied=new Set(active.map(d=>d.i))
  const isFree=(x,y)=>x>=0&&x<=16&&y>=0&&y<=7&&(y===7||!occupied.has(x*7+y))
  const entry=[3,2,4,1,5,0,6,7].find(y=>isFree(0,y))
  const queue=[[[0,entry]]], seen=new Set(['0,'+entry])
  let path=[]
  for(const candidate of queue){
    const [x,y]=candidate.at(-1)
    if(x===16){path=candidate;break}
    for(const p of [[x+1,y],[x,y-1],[x,y+1],[x-1,y]]){
      if(!isFree(...p)||seen.has(p.join()))continue
      seen.add(p.join());queue.push([...candidate,p])
    }
  }
  if(!path.length)path=Array.from({length:17},(_,x)=>[x,7])
  const route=path.map(([x,y],k)=>[.55+.355*k,pos(X(x),Y(y))])
  const hits=active.map(d=>[d,route[path.findIndex(([x])=>x===d.x)][0]+.026*d.y]).sort((a,b)=>a[1]-b[1])
  duration=round(route.at(-1)[0]+2.25)
  const ship=sprite(['...a.....','...bb....','.abcbbba.','bbbcwwbbb','.abcbbba.','...bb....','...a.....'],2,{a:'#92bbd8',b:'#3e6999',c:'#244e7a',w:'#fff'})
  const effect=[3,2,1].map(j=>move(route.map(([t,v])=>[t+j*.095,v]),rect(-7-j*3,-1,5-j,3,['',orange,'#f5a259','#face90'][j]),during(.2,duration-1.1))).join('')+
    move(route,ship,during(.14,duration-1.14))
  const scan=move(route.map(([t,v])=>[t,pos(Number(v.split(' ')[0]),0)]),
    rect(-9,51,18,140,'#65bff51b','',3)+rect(-1,51,2,140,'#4aacf135'),during(.15,duration-1.1))
  return {hits,effect:scan+effect,highlight:hits.find(([d])=>d.x>=11)?.[1]}
}
function collect(d,t,c,p){
  const rock=sprite(['..aaa..','.abbba.','abwwbba','abwbbba','abbbbba','.abbba.','..aaa..'],2,
    {a:'#13397444',b:'#ffffff20',w:'#ffffffcc'})
  const asteroid=scale([[0,1],[t-.09,1],[t,1.12],[t+.16,0],[duration-.95,0],[duration-.52,1]],
    square(c,anim('fill',[[0,c],[t-.09,c],[t,'#5fdfeb'],[t+.16,c]]))+rock)
  const wake=move([[t,'0 0'],[t+.16,'-6 -3'],[t+.45,'-18 -4']],
    star('#16adca')+rect(6,2,3,3,p[3]))
  return at(d,asteroid+flash(t,.45,wake))
}
function render(index){
  const [id,title]=modes[index]
  const p=palettes[index]
  const scene=[snake,bounce,blocks,flight][index](p)
  const {hits,effect,highlight}=scene
  highlights.push(round(Math.max(0,(highlight??hits[0]?.[1]??.55)-.55)))
  assert.equal(new Set(hits.map(([d])=>d.date)).size,active.length)
  const base=days.map(d=>tile(d,p[level(d)])).join('')
  const labels=days.filter((d,i)=>i===0||d.y===0&&d.date.slice(5,7)!==days[i-7].date.slice(5,7))
    .filter((d,i,a)=>i||!a[1]||a[1].x>1)
    .map(d=>text(X(d.x)-8,43,['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(d.date.slice(5,7))-1])).join('')+
    ['Mon','Wed','Fri'].map((s,i)=>text(4,Y(1+2*i)+4,s)).join('')
  const backdrop=active.map(d=>rect(X(d.x)-9,Y(d.y)-9,18,18,'white')+
    tile(d,id==='blocks'?'#ebe6fa':empty)).join('')
  const animateDay=[consume,shatter,settle,collect][index]
  const tiles=hits.map(([d,t])=>animateDay(d,t,p[level(d)],p,scene)).join('')
  const readings=hits.filter(([d,t],i)=>!i||t-hits[i-1][1]>.11)
  const readout=readings.map(([d,t],i)=>{
    const a=t-.035,b=Math.min(t+.68,(readings[i+1]?.[1]??duration-.5)-.035)
    return '<g class="reading">'+during(a,b)+text(378,18,d.date.slice(5).replace('-','/')+'  +'+d.n,p[4],13,'text-anchor="end"')+'</g>'
  }).join('')
  const header=text(4,18,'0'+(index+1),p[4],13)+text(32,18,title,'#344f69',14,'font-family="Microsoft YaHei UI,PingFang SC,sans-serif" font-weight="500"')
    +p.slice(1).map((c,j)=>rect(104+j*11,9,8,8,c,'',1.5)).join('')
  const common='<title>'+title+' · '+total+' 次提交</title><rect width="390" height="216" fill="white"/>'+header+labels+base
  const wrap=body=>'<svg xmlns="http://www.w3.org/2000/svg" width="390" height="216" viewBox="0 0 390 216" font-family="ui-monospace,Consolas,monospace">'+body+'</svg>'
  const clip=id==='blocks'?'<defs><clipPath id="dropzone"><rect x="0" y="50" width="390" height="151"/></clipPath></defs>':''
  const art=clip+'<style>@media(prefers-reduced-motion:reduce){.motion{display:none}}</style>'+common+
    '<g class="motion">'+backdrop+tiles+effect+readout+'</g>'
  return [wrap(art),wrap(common)]
}
mkdirSync('assets/calendar',{recursive:true})
export const figures=modes.map(([id],i)=>{
  const pair=render(i)
  for(const [k,s] of pair.entries()){
    assert(!/NaN|undefined|Infinity|<script/.test(s))
    writeFileSync('assets/calendar/'+id+(k?'-still':'')+'.svg',s)
  }
  return pair[0]
})
