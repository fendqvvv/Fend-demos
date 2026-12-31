const projects = [
  ['door','concepts/city-door-b95e31.html','City Door','Салон дверей · Конфигуратор'],
  ['rose','01.html','Rays Flowers','Цветочная студия · Доставка букетов'],
  ['bake','19.html','Family Bakery','Пекарня · Предзаказ к нужному времени'],
  ['book','concepts/folio-78d8bf.html','Тираж','Книжный магазин · Чтение отрывков']
]
const gallery = document.querySelector('.projects')
function showProjects(view) {
  gallery.classList.toggle('list', view === 'list')
  gallery.innerHTML=projects.map(([id,url,name,description]) =>
    `<a class="project" href="${url}">
      <div class="preview"><img src="assets/img/${id}-preview.webp" alt=""></div>
      <div class="project-info"><div><h3>${name}</h3><p>${description}</p></div>
        <svg><use href="#arrow"/></svg></div>
    </a>`).join('')
  document.querySelectorAll('[data-view]').forEach(button=>{
    button.setAttribute('aria-pressed',button.dataset.view===view)
  })
}
showProjects('grid')
document.querySelectorAll('[data-view]').forEach(button=>{
  button.onclick = ()=>showProjects(button.dataset.view)
})
const menu = document.querySelector('.menu'), nav = document.querySelector('nav')
function toggleMenu(open) {
  menu.setAttribute('aria-expanded',open)
  nav.classList.toggle('open',open)
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)})
const brief=document.querySelector('#brief'), modal=brief.closest('dialog')
document.querySelectorAll('[data-brief]').forEach(button=>button.onclick=()=>modal.showModal())
brief.querySelector('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
brief.task.oninput=()=>brief.task.setCustomValidity('')
brief.onsubmit=e=>{
  e.preventDefault()
  const details=brief.task.value.trim()
  if(!details){
    brief.task.setCustomValidity('Добавьте описание задачи')
    brief.task.reportValidity()
    return
  }
  const subject=encodeURIComponent(brief.service.value)
  const message=encodeURIComponent('Здравствуйте! Интересует услуга «'+brief.service.value+'».\n'+details)
  const urls=[
    'https://wa.me/79288996238?text='+message,
    'https://t.me/+79288996238?text='+message,
    'mailto:pomayou49@gmail.com?subject='+subject+'&body='+message
  ]
  const channel=brief.channel.selectedIndex
  if(channel===2)location.href=urls[channel]
  else window.open(urls[channel],'_blank','noopener')
}
