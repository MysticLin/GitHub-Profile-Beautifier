(()=>{
  const body=document.body
  const get=id=>document.getElementById(id)
  const media=matchMedia('(prefers-color-scheme: dark)')
  const zone=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'})
  const sky=()=>['winter','spring','summer','fall'][Math.floor(Number(zone.format(new Date()).slice(5,7))%12/3)]
  function theme(){
    const setting=get('theme')?.value??'auto'
    body.classList.toggle('night',setting==='dark'||(setting==='auto'&&media.matches))
    const season=get('season')?.value??'auto'
    body.dataset.season=season==='auto'?sky():season
    document.documentElement.style.background=body.classList.contains('night')?'#101823':'white'
  }
  function petDay(){
    const date=get('petDay')?.value||days.at(-1).date
    const day=days.find(d=>d.date===date)
    const pet=document.querySelector('.pet')
    const pose=day.n>=5?'jump':day.n?'play':'sleep'
    pet.setAttribute('class','pet '+pose)
    const when=date.slice(5).replace('-','/')
    get('petCount').textContent=when+' · '+day.n+' 次'
    get('petCount').parentElement.title=date+' · '+({sleep:'打盹中',play:'散步中',jump:'开心跳跃'})[pose]
    for(const chart of charts){
      chart.querySelector('.star-day')?.remove()
      if(!day.n)continue
      const group=document.createElementNS(chart.namespaceURI,'g')
      group.setAttribute('class','star-day')
      group.setAttribute('transform','translate('+(43+day.x*20)+' '+(54+day.y*20)+')')
      group.append(get('goldStar').content.firstElementChild.cloneNode(true))
      chart.querySelector('.motion').after(group)
    }
  }
  media.addEventListener('change',theme)
  for(const id of ['theme','season'])if(get(id))get(id).onchange=theme
  if(get('petDay'))get('petDay').onchange=petDay
  theme()
  petDay()
  window.addEventListener('pageshow',theme)
})()
