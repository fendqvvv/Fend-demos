const projects = [
  ['auto','auto.html','APEX','Прокат автомобилей','Автопарк из девяти моделей. Выберите машину и срок аренды, чтобы узнать стоимость поездки с подачей.','Автопарк','Подбор авто','Журнал'],
  ['trip','trip.html','Высота','Авторские путешествия','От прогулки по озеру до горного перехода. Сравните сложность маршрутов и рассчитайте поездку на всю группу.','Маршруты','Подбор тура','Дневник'],
  ['door','concepts/city-door-b95e31.html','City Door','Салон дверей','Посмотрите, как двери сочетаются с интерьером. Подберите ширину полотна, добавьте монтаж и запросите замер.','Каталог','Интерьеры','Галерея'],
  ['rose','01.html','Rays Flowers','Цветочная студия','Найдите композицию к событию, выберите размер букета и добавьте открытку к доставке.','Букеты','Поводы','События'],
  ['time','time.html','HORA','Часовой салон','Сравните калибры и размеры корпуса, подберите браслет по обхвату запястья или запишитесь на примерку.','Коллекция','Подбор часов','Детали'],
  ['form','form.html','FORMA','Мебель и свет','Изучите обстановку комнаты и перейдите от интерьерной фотографии к подбору мебели и света.','Предметы','Комнаты','Интерьеры'],
  ['bake','19.html','Family Bakery','Ремесленная пекарня','Соберите коробку десертов, добавьте свежий хлеб и забронируйте самовывоз к завтраку.','Меню','Подборка','Пекарня'],
  ['book','concepts/folio-78d8bf.html','Тираж','Книжный магазин','Прочитайте отрывки, сохраните книги в избранное и выберите переплёт для своей библиотеки.','Каталог','Что читать','Читальня']
]
const gallery=document.querySelector('.projects')
const screens=['home','catalog','studio','feature','journal']
const studioTitles={auto:'Сравнение',trip:'Срок поездки',time:'Размер часов',form:'Предметы на фото',door:'Калькулятор',rose:'Бюджет букета',bake:'Своя коробка',book:'Отрывки'}
const names=p=>['Главная',p[5],studioTitles[p[0]],p[6],p[7]]
const deepLink=(project,screen)=>project[1]+['','#catalog','#studio','#selection','#journal'][screen]
function picture(p,i,thumb=false){
  const base='assets/shots/'+p[0]+'-'+screens[i]
  return `<picture>${thumb?'':`<source media="(max-width:560px)" srcset="${base}-mobile.webp">`}
    <img alt="${thumb?'':p[2]+' · '+names(p)[i]}" src="${base}-${thumb?'thumb':'wide'}.webp" loading="lazy" decoding="async">
  </picture>`
}
const arrowMark='<svg aria-hidden="true"><use href="#arrow"/></svg>'
const expandMark='<svg viewBox="0 0 24 24"><path d="M4 10V4h6M14 4h6v6m0 4v6h-6m-4 0H4v-6"/></svg>'
function showProjects(view){
  const compact=view==='list'
  gallery.classList.toggle('list',compact)
  gallery.innerHTML=projects.map((p,j)=>{
    const [id,url,name,type,excerpt]=p
    const about=`<div class="summary"><small>${type}</small><h3>${name}</h3></div>`
    if(compact)return `<a id="project-${id}" class="project" href="${url}"><div class="preview">${picture(p,0,true)}</div>${about}${arrowMark}</a>`
    return `<article class="project" id="project-${id}" data-index="${j}" data-shot="0">
      <div class="preview"><a href="${url}" class="destination">${picture(p,0)}</a>
        <button class="zoom" aria-label="Развернуть превью ${name}">${expandMark}</button>
      </div>
      ${about}
      <p class="excerpt">${excerpt}</p>
      <div class="film">
        <div class="frames">${names(p).map((text,i)=>`<button data-frame="${i}" aria-label="${text}" title="${text}" aria-pressed="${i===0}">${picture(p,i,true)}</button>`).join('')}</div>
        <small aria-live="polite">01 / 05　Главная</small>
      </div>
      <a class="btn black demo" href="${url}">Открыть сайт ${arrowMark}</a>
    </article>`
  }).join('')
  document.querySelectorAll('[data-view]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.view===view))
}
showProjects('grid')
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>showProjects(button.dataset.view))
const viewer=document.querySelector('#showcase')
let active
function change(article,n){
  const i=(n+screens.length)%screens.length,p=projects[article.dataset.index]
  article.dataset.shot=i
  const destination=article.querySelector('.destination')
  destination.innerHTML=picture(p,i)
  destination.href=deepLink(p,i)
  article.querySelector('.demo').href=destination.href
  article.querySelector('.film small').textContent=`0${i+1} / 05　${names(p)[i]}`
  article.querySelectorAll('[data-frame]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.frame)===i))
  if(viewer.open){
    viewer.querySelector('.large-shot').innerHTML=picture(p,i)
    viewer.querySelector('strong').textContent=p[2]+' · '+names(p)[i]
  }
}
gallery.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  const article=button.closest('.project')
  if(button.matches('.zoom')){
    active=article
    viewer.showModal()
    change(article,Number(article.dataset.shot))
  }else change(article,Number(button.dataset.frame))
})
function swipePreview(surface){
  let x,y
  surface.addEventListener('touchstart',e=>{
    x=e.touches[0].clientX;y=e.touches[0].clientY
  },{passive:true})
  surface.addEventListener('touchend',e=>{
    const distance=x-e.changedTouches[0].clientX
    if(Math.abs(distance)<50||Math.abs(distance)<1.4*Math.abs(y-e.changedTouches[0].clientY))return
    const article=viewer.open?active:e.target.closest('[data-shot]')
    if(article)change(article,Number(article.dataset.shot)+Math.sign(distance))
  },{passive:true})
}
swipePreview(viewer)
swipePreview(gallery)
viewer.onclick=e=>{
  const button=e.target.closest('button')
  if(e.target===viewer||button?.hasAttribute('data-dismiss'))viewer.close()
  else if(button)change(active,Number(active.dataset.shot)+Number(button.dataset.move))
}
viewer.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')change(active,Number(active.dataset.shot)+(e.key==='ArrowRight'?1:-1))
}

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
