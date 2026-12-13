import assert from 'node:assert/strict'

export function records(days){
  let streak=0, best=0, last=null, peak=null
  for(const d of days){
    streak=d.n?streak+1:0
    if(streak>best){best=streak;last=d}
    if(!peak||peak.n<d.n)peak=d
  }
  return {
    best,peak:peak?.n||0,from:last?days[last.i-best+1].date:null,
    to:last?.date,peakDate:peak?.date,crown:best>=7,chest:peak?.n>10
  }
}
export const mood=n=>n>=5?'jump':n?'play':'sleep'
export const seasonFor=month=>['winter','spring','summer','fall'][Math.floor(month%12/3)]
export function save(data){
  const d=data.latest
  if(!d)return {name:'暂无公开提交',date:'',href:'https://github.com/'+data.user}
  assert(/^[\w.-]+\/[\w.-]+$/.test(d.repo)&&(!d.sha||/^[a-f0-9]{40}$/.test(d.sha)))
  assert(Object.keys(data.counts).sort().at(-1)===d.date)
  return {name:d.repo.split('/')[1],date:d.date,href:'https://github.com/'+d.repo+(d.sha?'/commit/'+d.sha:'')}
}
const shapes={
 disk:[
 ' XXXXXXXXXXXX  ',
 'XBBBWWWWBBWWBX ',
 'XBBBWWWWBBWWBBX',
 'XBBBWWWWBBWWBBX',
 'XBBBWWWWWWWWBBX',
 'XBBBDDDDDDDDBBX',
 'XBBBBBBBBBBBBBX',
 'XBBXXXXXXXXXBBX',
 'XBXWWWWWWWWWXBX',
 'XBXWDDDDDDDWXBX',
 'XBXWWWWWWWWWXBX',
 'XBXWDDDDDWWWXBX',
 'XBXWWWWWWWWWXBX',
 ' XXXXXXXXXXXXX '],
 crown:[
 '       Y       ',
 '      YLY      ',
 ' Y     Y     Y ',
 'YLY   YLY   YLY',
 ' Y   YLLLY   Y ',
 ' YL YLLLLLY LY ',
 ' YLLLLOOOLLLLY ',
 '  YLLOPRPOLLY  ',
 '  YLLOOROOLLY  ',
 '  YOOOOOOOOOY  ',
 '  YYYYYYYYYYY  ',
 '  YLLLLLLLLLY  ',
 '  YYYYYYYYYYY  '],
 chest:[
 '  XXXXXXXXXXX  ',
 ' XOYRRRRRRRYOX ',
 'XOOLRRRRRRRLOOX',
 'XOOLOOOOOOOLOOX',
 'XOOLOOOOOOOLOOX',
 'XXXXXXXXXXXXXXX',
 'XLLLLXXLXXLLLLX',
 'XOOOXYLLLYXOOOX',
 'XXXXXYLXLYXXXXX',
 'XRRYXYLXLYXYRRX',
 'XRRLYXXXXXLYRRX',
 'XRRLOOOOOOOLRRX',
 'XXXXXXXXXXXXXXX'],
 star:[
 '    Y    ',
 '   YLY   ',
 '   YLY   ',
 'YYYLLLYYY',
 ' YLLLLLY ',
 '  YLLLY  ',
 '  YLLLY  ',
 ' YLY YLY ',
 ' YY   YY '],
 snow:['  S S  ','S  S  S',' S S S ','SSSWSSS',' S S S ','S  S  S','  S S  '],
 sakura:[' P  P  ','PPPPPP ',' PWWP R','PPWLRPP',' PRRRP ',' PP PP '],
 leaf:['    O  ','   OLO ',' O OLOO','OOOLORO',' ROLRO ','  ORR  ',' Y     '],
 firefly:['  L  ',' LGL ','LGWGL',' LGL ','  L  ']
}
const colors={X:'#4b4664',B:'#829aea',W:'#fffce7',D:'#a2bde3',Y:'#b87028',L:'#ffde74',O:'#ec9644',R:'#bf5344',P:'#ff8db2',G:'#b5e751',S:'#8fc7f6'}
export function pict(name){
  const shape=shapes[name],w=shape[0].length,h=shape.length
  const paths={}
  shape.forEach((row,y)=>[...row].forEach((v,x)=>{
    if(colors[v])paths[v]=(paths[v]??'')+'M'+x+' '+y+'h1v1h-1Z'
  }))
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" shape-rendering="crispEdges" aria-hidden="true">'+Object.entries(paths).map(([k,p])=>'<path fill="'+colors[k]+'" d="'+p+'"/>').join('')+'</svg>'
}
export function weather(season){
  const shape={spring:'sakura',summer:'firefly',fall:'leaf',winter:'snow'}[season]
  const positions=[[2,42],[8,12],[15,70],[20,31],[11,49],[5,83],[26,9],[22,87],[97,26],[93,76],[88,11],[80,61],[84,39],[96,55],[75,88],[73,16]]
  return positions.map(([x,y],i)=>'<i class="flake f'+i+'" style="left:'+x+'%;top:'+y+'%;width:'+(i%3===0?14:i%3===1?8:11)+'px;animation-delay:-'+((i*2.93)%8).toFixed(2)+'s;animation-duration:'+(6+i%5)+'s">'+pict(shape)+'</i>').join('')
}
export const skyCSS=`
.flake{position:absolute;display:block;opacity:.82;animation:driftPixel ease-in-out infinite alternate}
.flake svg{width:100%;height:auto;display:block}
@keyframes driftPixel{0%{transform:translate(-6px,-13px) rotate(-12deg);opacity:.17}45%{opacity:.94}100%{transform:translate(8px,15px) rotate(35deg);opacity:.33}}
.summer .flake{animation-name:lightBug;filter:drop-shadow(0 0 4px #c1e658)}
@keyframes lightBug{0%,100%{transform:translate(4px,-8px);opacity:.18}35%{opacity:1}60%{transform:translate(-10px,8px);opacity:.65}82%{opacity:1}}
@media(prefers-reduced-motion:reduce){.flake{animation:none}}
`
export const catCSS=`
.pet .nap,.pet .run,.pet .sit,.pet .hearts,.pet .zz{animation:none;opacity:0}
.pet.sleep .nap,.pet.sleep .zz,.pet.play .run,.pet.jump .sit,.pet.jump .hearts{opacity:1}
.pet.sleep .zz{font:bold 6px monospace;fill:#789bc2;animation:doze 2.7s steps(6,end) infinite}
.pet.sleep .nap{animation:breathe 3s step-end infinite}
.pet.play .run{animation:stroll 8s linear infinite}
.pet.play .foot1{animation:foot .46s step-end infinite}
.pet.play .foot2{animation:foot .46s -.23s step-end infinite}
.pet.jump .sit{animation:boing 2.5s steps(8,end) infinite}
.pet.jump .hearts{animation:hearts 2.5s steps(9,end) infinite}
@keyframes doze{0%{opacity:.15;transform:translateY(2px)}50%{opacity:1}100%{opacity:.15;transform:translateY(-4px)}}
@keyframes breathe{50%{transform:translateY(-1px)}}
@keyframes stroll{0%{transform:translateX(-14px)}49.9%{transform:translateX(14px)}50%{transform:translateX(39px) scaleX(-1)}99.9%{transform:translateX(11px) scaleX(-1)}}
@keyframes foot{0%{opacity:1}50%{opacity:0}}
@keyframes boing{0%,40%,100%{transform:translateY(0)}12%{transform:translateY(-5px)}21%{transform:translateY(0)}30%{transform:translateY(-3px)}}
@keyframes hearts{0%{opacity:.1}16%,40%{opacity:1}65%,100%{opacity:0;transform:translateY(-5px)}}
@media(prefers-reduced-motion:reduce){.pet *{animation:none!important}.pet .foot2{display:none}}
`
export function kitten(sprites,n){
  const {walk,stride,sit,nap,sprite}=sprites
  return `<svg xmlns="http://www.w3.org/2000/svg" class="pet ${mood(n)}" viewBox="-17 -8 60 28" shape-rendering="crispEdges" aria-hidden="true">
    <path d="M-11 18H36M-15 18H-13M38 18H40" fill="none" stroke="#99acbd" opacity=".5"/>
    <g class="run">${sprite(walk,'foot1')}${sprite(stride,'foot2')}</g>
    ${sprite(sit,'sit')}${sprite(nap,'nap')}
    <text class="zz" x="19" y="4">z Z</text>
    <path class="hearts" fill="#ef7178" d="M23 0h2v1h1V0h2v3h-1v1h-1v1h-1V4h-1V3h-1Z M0 3h1v1h1V3h1v2H2v1H1V5H0Z"/>
  </svg>`
}
