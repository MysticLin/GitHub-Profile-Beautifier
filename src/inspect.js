'use strict'
const days=JSON.parse(document.getElementById('counts').textContent)
const charts=[...document.querySelectorAll('figure svg')]
const statusText=document.querySelector('#inspect')
const toggle=document.querySelector('#toggle')
const rings=charts.map(svg=>{
  const ring=document.createElementNS(svg.namespaceURI,'rect')
  for(const [key,value] of Object.entries({width:19,height:19,rx:3,fill:'none',stroke:'#e87e2d','stroke-width':2,visibility:'hidden'})) ring.setAttribute(key,value)
  const badge=document.createElementNS(svg.namespaceURI,'text')
  for(const [key,value] of Object.entries({x:378,y:18,'text-anchor':'end',class:'focus-day'})) badge.setAttribute(key,value)
  svg.append(ring,badge)
  return {ring,badge}
})
function original(active){
  document.body.classList.toggle('static',active)
  toggle.textContent=active?'播放动效':'暂停动效'
  toggle.setAttribute('aria-pressed',String(active))
  for(const chart of charts){
    if(active) chart.pauseAnimations()
    else chart.unpauseAnimations()
  }
}
const preference=matchMedia('(prefers-reduced-motion: reduce)')
original(preference.matches)
preference.onchange=e=>original(e.matches)
toggle.onclick=()=>original(!document.body.classList.contains('static'))
let index=days.length-1
const hint=statusText.textContent
document.getElementById('replay').onclick=()=>{
  inspect(null)
  original(false)
  for(const chart of charts) chart.setCurrentTime(Number(chart.parentElement.dataset.highlight))
}
function inspect(day){
  if(day)index=day.i
  statusText.classList.toggle('on',!!day)
  statusText.textContent=day?day.date+'  ·  周'+'日一二三四五六'[day.y]+'  ·  '+day.n+' 次提交':hint
  document.body.classList.toggle('inspecting',!!day)
  for(const {ring,badge} of rings){
    badge.textContent=day?day.date.slice(5).replace('-','/')+'  +'+day.n:''
    ring.setAttribute('visibility',day?'visible':'hidden')
    if(day){
      ring.setAttribute('x',40.5+day.x*20)
      ring.setAttribute('y',51.5+day.y*20)
    }
  }
}
for(const svg of charts){
  const container=svg.parentElement
  function hit(e){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    const x=Math.floor((p.x-40)/20),y=Math.floor((p.y-51)/20)
    inspect(x>=0&&x<17&&y>=0&&y<7?days[x*7+y]:null)
  }
  container.onpointermove=e=>{if(e.pointerType==='mouse')hit(e)}
  container.onclick=hit
  container.onpointerleave=e=>{if(e.pointerType==='mouse')inspect(null)}
  container.onblur=()=>inspect(null)
  container.onfocus=()=>{if(container.matches(':focus-visible'))inspect(days[index])}
  container.onkeydown=e=>{
    const delta={ArrowRight:7,ArrowLeft:-7,ArrowUp:-1,ArrowDown:1}[e.key]
    if(!delta)return
    e.preventDefault()
    inspect(days[Math.max(0,Math.min(index+delta,days.length-1))])
  }
}
