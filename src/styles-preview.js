(()=>{
  const body=document.body
  const choices=[...document.querySelectorAll('[data-style]')]
  const effects=[...document.querySelectorAll('[data-effect]')]
  const compare=document.getElementById('compare')
  const state={badges:'2',gradient:true,glow:true,life:true}
  let before=false
  function paint(){
    const mode=before?'0':state.badges
    body.dataset.badges=mode
    for(const button of choices){
      button.setAttribute('aria-pressed',button.dataset.style===mode)
    }
    for(const button of effects){
      const key=button.dataset.effect
      const on=!before&&state[key]
      body.classList.toggle(key,on)
      button.setAttribute('aria-checked',String(on))
    }
    compare.setAttribute('aria-pressed',String(before))
    compare.textContent=before?'回到搭配':'看原版'
  }
  function startEditing(){
    if(!before)return
    state.badges='0'
    state.gradient=state.glow=state.life=false
    before=false
  }
  compare.onclick=()=>{before=!before;paint()}
  for(const b of choices)b.onclick=()=>{startEditing();state.badges=b.dataset.style;paint()}
  for(const b of effects)b.onclick=()=>{startEditing();const key=b.dataset.effect;state[key]=!state[key];paint()}
  paint()
})()
