// Included only in MysticLin-demo.html.
;(()=>{
  const form=document.querySelector('#editor')
  const edit=document.querySelector('#editIntro')
  const note=document.querySelector('#introNote')
  const fields=[...form.querySelectorAll('input')]
  const key='MysticLin:editor:v1'
  const base=JSON.stringify(initialIntro)
  function values(){
    const draft={left:{},right:{}}
    for(const field of fields){
      const [side,name]=field.name.split('.')
      draft[side][name]=field.value
    }
    return draft
  }
  function render(message){
    const draft=values()
    for(const side of ['left','right']){
      const card=document.querySelector('.intro.'+side)
      card.innerHTML=introCard(side,draft[side])
    }
    const shortened=[...document.querySelectorAll('.intro text')].some(el=>el.textContent.endsWith('…'))
    note.textContent=shortened?'文字较长，主页将显示省略号。':message
  }
  function load(data){
    for(const field of fields){
      const [side,name]=field.name.split('.')
      field.value=data[side][name]
    }
  }
  function openEditor(open){
    form.hidden=!open
    edit.setAttribute('aria-expanded',String(open))
    edit.textContent=open?'收起编辑':'编辑介绍'
  }
  edit.onclick=()=>openEditor(form.hidden)
  for(const side of ['left','right']){
    const card=document.querySelector('.intro.'+side)
    card.title='点击编辑介绍'
    card.onclick=()=>{
      openEditor(true)
      form.elements.namedItem(side+'.line1').focus()
    }
  }
  form.oninput=()=>{
    let message='已保存到本机预览，导出配置可用于重新生成主页。'
    try { localStorage.setItem(key,JSON.stringify({base,draft:values()})) }
    catch { message='浏览器未保存草稿，请导出配置。' }
    render(message)
  }
  form.onsubmit=e=>e.preventDefault()
  form.onreset=e=>{
    e.preventDefault()
    try { localStorage.removeItem(key) } catch {}
    load(initialIntro)
    render('已还原。清空一侧的全部文字即可隐藏该侧。')
  }
  document.querySelector('#downloadIntro').onclick=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(values(),null,2)+'\n'],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=url
    a.download='intro.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
    note.textContent='将文件放到美化项目根目录，再运行 node src/build.mjs。'
  }
  let saved
  try { saved=JSON.parse(localStorage.getItem(key)) } catch {}
  const restored=saved?.base===base && fields.every(field=>{
    const [side,name]=field.name.split('.')
    return typeof saved.draft?.[side]?.[name]==='string'
  })
  load(restored?saved.draft:initialIntro)
  render(restored?'已恢复本机草稿。':'实时预览，清空一侧的全部文字即可隐藏该侧。')
})()
