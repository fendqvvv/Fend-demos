'use strict'
const $ = s=>document.querySelector(s)
const {name,root}=document.body.dataset
const type=document.body.className
const store=stores[type]
const {items,choices,extra}=store
const prefix='fend.v2.'+name
const linkHome=root+'index.html#project-'+type
const iconPaths={
  expand:'M4 10V4h6M14 4h6v6m0 4v6h-6m-4 0H4v-6',
  auto:'M1 20 12 3l11 17H12l-2-4h6l-4-6-6 10Z',
  time:'M4 4v16M20 4v16M4 12h16M8 4h8L8 20h8',
  form:'M3 3h18v6H9v12H3zM12 12h6v6h-6z',
  trip:'M1 19 9 5l8 14H1Zm12-7 3-5 7 12h-3',
  arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
  bag:'M4 8h16l1 13H3L4 8zm4 1V6a4 4 0 0 1 8 0v3',
  heart:'M12 21S2 14 2 8a5.4 5.4 0 0 1 10-2.7A5.4 5.4 0 0 1 22 8c0 6-10 13-10 13Z',
  close:'m5 5 14 14M19 5 5 19',menu:'M2 8h20M2 16h20',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  door:'M2 21V3h16v18H2ZM6 3l8 3v15M11 12v1M18 7h4v14h-4',
  book:'M2 3h5v18H2zM9 3h4v18H9zm6 2 4-1 4 16-4 1z',
  rose:'M12 10C3-5 0 12 10 12c-15 9 2 12 2 2 9 15 12-2 2-2 15-9-2-12-2-2Z',
  bake:'M3 16C-1 9 8 3 12 4c6 0 13 6 9 12l-4-3c-3 2-7 2-10 0l-4 3Zm4-3L5 7m12 6 2-6m-9 7L9 4m5 10 1-10'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[k]}"/></svg>`
const img=n=>root+'assets/img/'+type+n+'.webp'
const money=n=>n.toLocaleString('ru-RU')+' ₽'
const go=(href,text)=>`<a class="action" href="#${href}">${text} ${icon('arrow')}</a>`
const price=(i,c,x)=>Math.round(items[i][2]+choices[c][1]*(store.factor||type==='bake'?items[i][2]:1))+(x?extra[1]:0)
function load(key){
  try{const data=JSON.parse(localStorage.getItem(prefix+key));if(Array.isArray(data))return data}catch{}
  return []
}
let cart=load('.cart').filter(o=>o&&items[o.i]&&choices[o.c]&&Number.isInteger(o.q)&&o.q>0&&o.q<=99)
let saved=load('.saved').filter(i=>Number.isInteger(i)&&items[i])
const count=()=>cart.reduce((a,b)=>a+b.q,0)
const total=()=>cart.reduce((a,b)=>a+price(b.i,b.c,b.x)*b.q,0)
const main=$('main'), dialog=$('dialog')
let timer,slide=0,category='',query='',sort=''
function tell(msg){
  $('.notice').textContent=msg
  $('.notice').classList.add('visible')
  clearTimeout(timer)
  timer=setTimeout(()=>$('.notice').classList.remove('visible'),2600)
}
function update(){
  $('#count').textContent=count()
  $('#favs').classList.toggle('filled',saved.length>0)
  try {
    localStorage.setItem(prefix+'.cart',JSON.stringify(cart))
    localStorage.setItem(prefix+'.saved',JSON.stringify(saved))
  }catch{tell('Сохранение в этом браузере отключено')}
}
// Editorial selection: photo, short title, description, related item.
const editions={
  auto:{
    slides:[0,2,9],title:'В центре внимания',page:'Журнал',heading:'Дороги и машины',
    feature:'Подобрать по поездке',categories:['За город','На выходные','На встречу'],
    scenes:[
      [1,'Перевал до рассвета','Полный привод и короткие прямые. На горный серпантин берём GT-R с цепкой подвеской.',1],
      [4,'Два дня на побережье','Длинная дорога вдоль воды, открытые окна и низкий голос V8. Для такой поездки создан Mustang.',4],
      [6,'День в городе','Несколько встреч в центре, узкие улицы и плотная парковка. Компактный седан с запасом мощности.',6],
      [10,'Вечерний трафик','Мягкая подвеска и шумоизоляция в поездке после рабочего дня.',7],
      [12,'Свет в боксе','Для съёмки подбираем автомобиль по силуэту. У Camaro особенно выразителен вид спереди.',5],
      [3,'Линия клина','Узкие фары, низкая крыша, воздухозаборники на боковинах. Белый подчёркивает грани Huracán.',3],
      [8,'Цвет скорости','Насыщенный цвет работает в движении. Взгляните на красный кузов Ferrari в нашей коллекции.',8],
      [15,'Наследие Mustang','Решётка радиатора в форме трапеции и длинный капот сохраняют узнаваемый силуэт.',4]
    ]
  },
  time:{
    slides:[0,1,7],title:'Избранные калибры',page:'В деталях',heading:'Характер времени',
    feature:'Как выбрать часы',categories:['На каждый день','В поездку','Для вечера'],
    scenes:[
      [8,'Тонкая линия','Корпус диаметром 36 мм и лёгкий ремень. Хороший выбор, если вы часто работаете за клавиатурой.',8],
      [2,'Походный набор','Текстиль быстрее сохнет, а крупная разметка легко читается на ходу. Кварц не требует ежедневного завода.',2],
      [3,'Вечерний свет','Матовые грани браслета мягко отражают тёплый свет. Такие часы сочетаются с тёмным костюмом.',3],
      [11,'Контрастный хронограф','Отдельные малые счётчики помогают читать показания секундомера.',5],
      [4,'Примерка','Ушки корпуса должны оставаться над запястьем. Начните с компактной модели диаметром 34 мм.',4],
      [7,'Открытый механизм','Сквозь вырез в циферблате видно движение деталей калибра.',7],
      [10,'Время у моря','Для путешествий выбираем стальной браслет с надёжной застёжкой.',6],
      [1,'Свет на чёрном','Тонкие светлые индексы контрастируют с тёмной плоскостью циферблата.',1]
    ]
  },
  trip:{
    slides:[0,3,7],title:'Ближайшие маршруты',page:'Дневник',heading:'Из дневника гида',
    feature:'Куда отправимся?',categories:['К озёрам','На вершину','За сиянием'],
    scenes:[
      [8,'По воде на рассвете','Италия · 3 дня. Рано утром на воде почти нет волн. Берём каноэ и отправляемся вдоль скал до первой солнечной бухты.',8],
      [9,'Весь хребет под ногами','Альпы · 6 дней. Чередуем набор высоты с длинными остановками. На закате спускаемся к приюту.',2],
      [3,'За полярным кругом','Норвегия · 5 дней. Уезжаем от городских огней к воде. Гид покажет, как снимать сияние на длинной выдержке.',3],
      [10,'Ночёвка на поляне','Вечером разжигаем горелку и готовим ужин. Снаряжение и ночёвки на маршруте входят в программу.',6],
      [12,'Утро в Доломитах','Оставляем вещи в шале и выходим к небольшому причалу у озера.',0],
      [5,'За стеной воды','Путь по югу Исландии идёт мимо водопадов. На тропу обязательно берём непромокаемую куртку.',5],
      [14,'Последние лучи','Поднимаемся к лагерю перед закатом. У каждого есть время на отдых и горячий чай.',7],
      [15,'Зелёные холмы','Тропа огибает долину и выводит к открытому плато. Здесь особенно заметна смена погоды.',4]
    ]
  },
  form:{
    slides:[0,1,12],title:'Новые предметы',page:'Интерьеры',heading:'Внутри дома',
    feature:'Собрать комнату',categories:['Гостиная','Кабинет','Столовая'],
    scenes:[
      [10,'Утренний свет','Светлая обивка, натуральный дуб и низкий стол. Оставьте между столиком и диваном хотя бы 40 см для прохода.',8],
      [11,'Угол у окна','Для чтения поставьте кресло боком к окну. Добавьте напольную лампу на уровне плеча для вечернего света.',6],
      [1,'Большой стол','Мягкие стулья с высокой спинкой соберут вокруг стола всю семью. На одно место оставьте около 60 см по ширине.',7],
      [12,'Плавная линия','В комнате с арками поддержите округлые формы креслом со скруглёнными краями.',2],
      [13,'Дерево в тени','Деревянная мебель меняется в течение дня вместе с оттенком естественного света.',5],
      [15,'Вокруг камина','Разверните кресла друг к другу и оставьте свободным вид на камин.',0],
      [3,'Акцентный цвет','Терракотовая обивка добавляет тепла пространству со светлыми стенами.',1],
      [6,'Свет над столом','Установите подвесы на разной высоте и подберите лампы с тёплым белым светом.',4]
    ]
  },
  door:{
    slides:[0,8,11],title:'Выбор дизайнеров',page:'Интерьеры',heading:'Двери в интерьере',
    feature:'Подбор по интерьеру',categories:['Квартира','Дом','Офис'],
    scenes:[
      [11,'Единая плоскость','В открытой гостиной гладкая поверхность полотна продолжает линию стены. Скрытые петли сохраняют чистый контур.',0],
      [8,'Частный дом','Для открытого входа важны терморазрыв и защищённая отделка. Дерево хорошо сочетается с тёплым фасадным светом.',5],
      [9,'Рабочее пространство','Тёмная фурнитура подхватывает линии стеклянных перегородок. Матовая поверхность скрывает следы рук.',2],
      [7,'Арка и ниша','На фоне архитектурных изгибов спокойнее смотрится светлая эмаль без декора.',1],
      [10,'Контрастный вход','Тёмный металл подчёркивает геометрию фасада и перекликается с оконным профилем.',3],
      [12,'Тёплый оттенок','Подбираем цвет шпона при дневном свете, рядом с напольным покрытием.',0],
      [13,'Светлая гостиная','Белые филёнчатые двери дополнят отделку в классическом стиле.',4],
      [0,'Рядом с дубом','Гладкий шпон тёплого оттенка сочетается с рейками в перегородке.',0]
    ]
  },
  bake:{
    slides:[0,9,6],title:'Из печи',page:'Пекарня',heading:'День в пекарне',
    feature:'Что испечь для вас?',categories:['К завтраку','К кофе','Для гостей'],
    scenes:[
      [9,'07:30 · Первая партия','Слоёное тесто отдыхает в холоде всю ночь. Утром пекарь формует круассаны и ставит на расстойку.',0],
      [6,'10:00 · Корица и кофе','Сворачиваем тесто плотными спиралями и посыпаем сахаром. Особенно хороши булочки, пока они ещё тёплые.',6],
      [15,'16:00 · Чайный стол','Собираем коробки с десертами для больших компаний. Крем отсаживаем перед выдачей.',8],
      [11,'Хлеб на закваске','Охлаждаем буханку на решётке. Дома храните её в бумажном пакете срезом вниз.',1],
      [14,'Кусочки шоколада','Рубим плитку ножом. Мелкая крошка растворяется в тесте, а крупные кусочки остаются мягкими.',2],
      [10,'У прилавка','К полудню выставляем десерты и пироги. Чтобы отложить порцию на завтра, выберите время в корзине.',5],
      [12,'Выходной с выпечкой','За одним столом встречаются любители сладкого и поклонники простой выпечки без начинки.',0],
      [13,'После печи','Даём мякишу остыть, чтобы хлеб было легче нарезать ровными ломтиками.',1]
    ]
  },
  rose:{
    slides:[0,6,9],title:'Букеты недели',page:'События',heading:'Цветочные истории',
    feature:'Букет по случаю',categories:['Свидание','Свадьба','День рождения'],
    scenes:[
      [12,'На первое свидание','Один сорт и мягкая розовая палитра. Выбираем пионы с чуть приоткрытыми бутонами, чтобы они распустились дома.',0],
      [10,'Свадебный ужин','Низкие композиции из кремовых роз и зелени оставляют гостям возможность видеть друг друга через стол.',1],
      [6,'Праздничное утро','Собираем букет с выразительным силуэтом из садовых роз и сезонных веток. В коробку можно добавить открытку.',6],
      [11,'В мастерской','Утром отбираем свежие цветы и обновляем срезы перед тем, как поставить их в воду.',1],
      [13,'Сезон цветения','Короткий сезон весенних веток вдохновляет нас на лёгкие букеты в розовых тонах.',4],
      [14,'Первые тюльпаны','Тюльпаны продолжают расти в вазе. Налейте немного прохладной воды и меняйте её ежедневно.',4],
      [7,'Глубокий красный','Для выразительного букета достаточно роз одного оттенка и простой ленты.',7],
      [8,'Молочная палитра','Светлые розы для утренней церемонии или небольшого семейного ужина.',8]
    ]
  },
  book:{
    title:'Выбор редакции',page:'Читальня',heading:'Внутри книжного',
    feature:'Что почитать?',categories:['В дороге','Перед сном','На выходных'],
    scenes:[
      [8,'Остановка между главами','Короткие эссе об улицах и домах удобно читать по одному, пока едете по городу.',1],
      [13,'Вечерняя проза','Неспешная история одного лета. Откройте первые строки и прислушайтесь к звукам с речного берега.',0],
      [11,'На весь день','Девять связанных историй о библиотеке и её читателях. В каждой главе рассказчик меняется.',8],
      [10,'На полях','Как карандашные заметки превращают печатную книгу в переписку незнакомых людей.',6],
      [14,'Время перечитывать','Одну и ту же историю можно прочесть дважды. Во второй раз обратите внимание на детали первого абзаца.',7],
      [15,'Среди полок','Подборка городских эссе о лестницах, арках и входах во дворы.',3],
      [12,'Соседи по полке','В небольшой повести о зимней дороге много недосказанного. Хороший повод обсудить её вдвоём.',2],
      [9,'Последний читатель','Место действия этого сборника — книжный зал на четвёртом этаже.',8]
    ]
  }
}
const edition=editions[type]

const nav=[['home','Главная'],['catalog',store.catalog||(type==='bake'?'Меню':'Каталог')],['journal',edition.page],['info',store.info],['contacts','Контакты']]
function header(page){
  $('header').innerHTML=`<a class="logo" href="#home">${icon(type)}${name}</a>
  <nav>${nav.map(([href,text])=>`<a href="#${href}" ${href===page?'aria-current="page"':''}>${text}</a>`).join('')}</nav>
  <div class="tools">
    <a class="round" href="#saved" aria-label="Избранное" id="favs">${icon('heart')}</a>
    <a class="bag" href="#cart" aria-label="Корзина">${icon('bag')} <b id="count"></b></a>
    <button class="round menu" aria-label="Открыть меню" aria-expanded="false">${icon('menu')}</button>
  </div>`
  $('.menu').onclick=()=>toggleNav(!$('nav').classList.contains('open'))
  update()
}
function toggleNav(open){
  $('nav').classList.toggle('open',open)
  $('.menu').setAttribute('aria-expanded',open)
  $('.menu').setAttribute('aria-label',open?'Закрыть меню':'Открыть меню')
  $('.menu').innerHTML=icon(open?'close':'menu')
}
function cover(i){
  const [title,,,author,n]=items[i]
  return `<div class="cover"><img src="${slim(n)}" alt=""><b>${title}</b><small>${author.split(' ·')[0]}</small></div>`
}
const slim=n=>['book','door'].includes(type)&&n>0&&n<=6?img(n):img(n).replace('img/','img/sm/')
function photo(n,alt,cls='',hero=false) {
  return `<img class="${cls}" alt="${alt}" ${hero?'fetchpriority="high"':'loading="lazy" decoding="async"'} srcset="${slim(n)} 840w, ${img(n)} 2000w" sizes="${hero?'100vw':'(max-width: 760px) 90vw, 46vw'}" src="${img(n)}">`
}
const controls=(pos,length,attr)=>`<div class="carousel">
  <button class="round" data-${attr}="-1" aria-label="Назад">${icon('back')}</button>
  <small aria-live="polite">${String(pos+1).padStart(2,'0')} / ${String(length).padStart(2,'0')}</small>
  <button class="round" data-${attr}="1" aria-label="Вперёд">${icon('arrow')}</button>
</div>`
const models={auto:[0,2,8],time:[0,1,7]}
function heroProduct(){
  const m=models[type]?.[slide]
  if(m===undefined)return ''
  return `<button class="focus-product" data-open="${m}"><small>${items[m][0]}</small><span>${items[m][3].split('.')[0].replace(' л','')}${type==='auto'?' л. с.':''}</span>${icon('arrow')}</button>`
}
function home(){
  const book=type==='book'
  const first=book?`<div class="shelf">${[1,2,0].map(i=>`<button data-open="${i}">${cover(i)}</button>`).join('')}</div>`
    :photo(edition.slides[slide],store.label,'scene',true)
  main.innerHTML=`<section class="banner">
    ${first}
    <div class="pitch">
      <small>${store.label}</small>
      <h1>${store.title}</h1>
      <p>${store.lead}</p>${go('catalog',store.action)}
    </div>
    ${heroProduct()}
    ${book?'':controls(slide,3,'slide')}
  </section>
  <section class="content picks">
    <div class="line"><h2>${edition.title}</h2><a href="#catalog">${store.action} ${icon('arrow')}</a></div>
    <div class="cards">${[0,1,2].map(card).join('')}</div>
  </section>
  ${feature()}
  <section class="content highlights">
    <div class="line"><h2>${edition.heading}</h2><a href="#journal">Все фото ${icon('arrow')}</a></div>
    <div class="panels">${[3,4,5].map(panel).join('')}</div>
  </section>
  <section id="studio"></section>
  <section class="concierge"><small>${name}</small><h2>${store.contact}</h2>${go('contacts','Оставить заявку')}<a href="#info">${store.info} ${icon('arrow')}</a></section>`
  workshop()
  if(book)return
  function move(delta){
    slide=(slide+delta+3)%3
    $('.scene').outerHTML=photo(edition.slides[slide],store.label,'scene',true)
    if($('.focus-product'))$('.focus-product').outerHTML=heroProduct()
    $('.carousel small').textContent='0'+(slide+1)+' / 03'
  }
  main.querySelectorAll('[data-slide]').forEach(button=>button.onclick=()=>move(Number(button.dataset.slide)))
  swipe($('.banner'),move)
}
function swipe(el,move){
  let x,y
  el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
  el.ontouchend=e=>{
    const dx=x-e.changedTouches[0].clientX
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(y-e.changedTouches[0].clientY)*1.5)move(Math.sign(dx))
  }
}
function feature(){
  return `<section class="feature" id="selection">
    <div class="chooser"><small>${name} / 01 — 03</small><h2>${edition.feature}</h2>
      <div class="tabs">${edition.categories.map((c,i)=>`<button data-switch="${i}" aria-pressed="${!i}">${c}</button>`).join('')}</div>
      <div class="choice" aria-live="polite">${suggestion(0)}</div>
    </div>${sceneButton(0)}
  </section>`
}
function suggestion(i){
  const [,title,text,index]=edition.scenes[i]
  return `<h3>${title}</h3><p>${text}</p>
    <button class="action" data-open="${index}">${items[index][0]} ${icon('arrow')}</button>`
}
function sceneButton(i){
  const [n,title]=edition.scenes[i]
  return `<button class="selected-photo" data-view="${i}" aria-label="Увеличить фото · ${title}">${photo(n,title)}<span>${icon('expand')}</span></button>`
}
function panel(i){
  const [n,title]=edition.scenes[i]
  return `<button class="panel" data-view="${i}">${photo(n,'')}<span>${title} ${icon('expand')}</span></button>`
}
function journal(){
  main.innerHTML=`<section class="content editorial">${titleBar(edition.heading)}
    <div class="panels">${edition.scenes.map((_,i)=>panel(i)).join('')}</div>
  </section>${feature()}`
}
function lightbox(pos){
  const pictures=edition.scenes
  function show(step){
    pos=(pos+step+pictures.length)%pictures.length
    const [n,title,caption,i]=pictures[pos]
    modal(`<div class="viewer">
      <div class="frame"><img src="${img(n)}" alt="${title}">${controls(pos,pictures.length,'step')}</div>
      <div class="legend"><div><h3 id="modal-heading">${title}</h3><p>${caption}</p></div>
        <button class="action" data-open="${i}">${items[i][0]} ${icon('arrow')}</button>
      </div></div>`)
    dialog.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>show(Number(b.dataset.step)))
    swipe($('.frame'),show)
    dialog.onkeydown=e=>{
      if(!$('.viewer'))return
      if(e.key==='ArrowRight')show(1)
      if(e.key==='ArrowLeft')show(-1)
    }
  }
  show(0)
}
function card(i){
  const [title,,base,,n]=items[i]
  return `<article>
    <button class="item" data-open="${i}">
      <div class="photo">${type==='book'?cover(i):`<img loading="lazy" decoding="async" src="${slim(n)}" alt="">`}</div>
      <h3>${title}</h3>
      <span>от ${money(base)}</span>
    </button>
    <button class="round save" data-save="${i}" aria-pressed="${saved.includes(i)}" aria-label="В избранное · ${title}">${icon('heart')}</button>
    <button class="round add" data-open="${i}" aria-label="Выбрать · ${title}">${icon('plus')}</button>
  </article>`
}
const titleBar=text=>`<div class="line"><h1>${text}</h1></div>`
const empty=text=>`<div class="blank"><h3>${text}</h3>${go('catalog',store.action)}</div>`
function catalog(favorites){
  if(favorites){
    main.innerHTML=`<section class="content">${titleBar('Избранное')}${saved.length?`<div class="cards">${saved.map(card).join('')}</div>`:empty('Здесь будут ваши любимые товары')}</section>`
    return
  }
  const categories=['',...new Set(items.map(x=>x[1]))]
  main.innerHTML=`<section class="content">${titleBar(nav[1][1])}
    <div class="filters">
      <div class="tabs">${categories.map(c=>`<button data-cat="${c}">${c||'Все'}</button>`).join('')}</div>
      <input type="search" aria-label="Поиск" placeholder="Поиск по названию">
      <select aria-label="Сортировка"><option value="">По умолчанию</option><option value="1">Сначала дешевле</option><option value="-1">Сначала дороже</option></select>
    </div>
    <div class="cards"></div>
  </section>`
  const filter=()=>{
    main.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',category===b.dataset.cat))
    const result=items.map((_,i)=>i).filter(i=>(!category||category===items[i][1])&&items[i][0].toLowerCase().includes(query.trim().toLowerCase()))
    result.sort((i,j)=>(items[i][2]-items[j][2])*Number(sort))
    $('.cards').innerHTML=result.map(card).join('')||'<div class="blank">Ничего не найдено<button class="action" id="reset">Сбросить фильтры</button></div>'
    if($('#reset'))$('#reset').onclick=()=>{category=query=sort='';catalog(false)}
  }
  $('.tabs').onclick=e=>{if(e.target.matches('button')){category=e.target.dataset.cat;filter()}}
  $('input').value=query
  $('input').oninput=e=>{query=e.target.value;filter()}
  $('select').value=sort
  $('select').onchange=e=>{sort=e.target.value;filter()}
  filter()
}
function modal(markup){
  dialog.onkeydown=null
  dialog.innerHTML=`<button class="round close" aria-label="Закрыть">${icon('close')}</button>${markup}`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  dialog.querySelector(".close").focus({preventScroll:true})
  $('.close').onclick=()=>dialog.close()
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function product(i,c=0){
  const [title,cat,,desc,n,excerpt]=items[i]
  modal(`<div class="product">
    <div class="photo">${type==='book'?cover(i):`<img src="${img(n)}" alt="${title}">`}</div>
    <form>
      <small>${cat}</small><h2 id="modal-heading">${title}</h2>
      <p>${desc}</p>
      ${excerpt?`<details><summary>Читать отрывок</summary><p>${excerpt}</p></details>`:''}
      <label>${store.option}<select name="variant">${choices.map(([text],k)=>`<option value="${k}">${text} · ${money(price(i,k,false))}</option>`).join('')}</select></label>
      <label class="check"><input name="extra" type="checkbox">${extra[0]} (+${money(extra[1])})</label>
      <button class="action" type="submit"></button>
    </form>
  </div>`)
  const form=$('dialog form')
  form.variant.value=c
  const variant=()=>({i,c:Number(form.variant.value),x:form.extra.checked,q:1})
  form.onchange=()=>{
    const {c,x}=variant()
    form.querySelector('button').textContent='В корзину · '+money(price(i,c,x))
  }
  form.onchange()
  form.onsubmit=e=>{
    e.preventDefault()
    const v=variant(),prev=cart.find(a=>a.i===i&&a.c===v.c&&a.x===v.x)
    if(prev)prev.q=Math.min(prev.q+1,99)
    else cart.push(v)
    update()
    modal(`<div class="message"><h2 id="modal-heading">В корзине</h2><p>${title} · ${choices[v.c][0]}${v.x?' · '+extra[0]:''}</p>
      ${go('cart','К корзине · '+money(total()))}
      <button class="continue">Продолжить покупки</button></div>`)
    $('.continue').onclick=()=>dialog.close()
  }
}
function basket(){
  const list=cart.map(({i,c,x,q},j)=>`<div class="cart-row">
    <img alt="" src="${slim(items[i][4])}">
    <div><h3>${items[i][0]}</h3><p>${choices[c][0]}${x?' · '+extra[0]:''}</p>
      <div class="counter">
        <button data-step="-1" data-id="${j}" aria-label="Уменьшить" ${q===1?'disabled':''}>${icon('minus')}</button>
        ${q}<button data-step="1" data-id="${j}" aria-label="Увеличить" ${q===99?'disabled':''}>${icon('plus')}</button>
      </div>
    </div>
    <strong>${money(price(i,c,x)*q)}</strong>
    <button data-remove="${j}" class="round" aria-label="Убрать из корзины">${icon('close')}</button>
  </div>`).join('')
  main.innerHTML=`<section class="content">${titleBar('Корзина')}
    ${list?`<div class="order"><div>${list}</div>
    <aside><h3>Итого · ${money(total())}</h3><p>${count()} шт. · без учёта доставки</p>
    ${go('checkout','Оформить заказ')}<a href="#catalog">Продолжить покупки</a></aside></div>`:empty('Корзина пока пуста')}</section>`
  main.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{
    cart[b.dataset.id].q+=Number(b.dataset.step);update();basket()
  })
  main.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{
    cart.splice(Number(b.dataset.remove),1);update();basket()
  })
}
const demoFields=`<p class="note">Демо · Данные остаются в браузере. Используйте вымышленные контакты.</p>
  <button type="button" class="sample">Заполнить пример</button>
  <label>Имя<input name="customer" required pattern=".*[^ ].*" maxlength="60" placeholder="Анна"></label>
  <label>Телефон<input type="tel" name="phone" required placeholder="+70000000000" pattern="(?:\\+7|8)[0-9]{10}" title="Номер из 11 цифр с +7 или 8 без пробелов"></label>`
function setupForm(form,onSuccess){
  form.querySelector('.sample').onclick=()=>{
    form.customer.value='Анна'
    form.phone.value='+70000000000'
    if(form.address)form.address.value='ул. Примерная, дом 0'
    if(form.question)form.question.value='Подскажите, когда можно приехать?'
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(!form.customer.value.trim()||form.question&&!form.question.value.trim()||form.address?.required&&!form.address.value.trim()){
      form.querySelector('.note').textContent='Заполните поля текстом, а не пробелами.'
      return
    }
    onSuccess()
  }
}
function checkout(){
  if(!cart.length)return basket()
  const date=new Date()
  date.setDate(date.getDate()+1)
  const tomorrow=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
  const delivery=['door','form'].includes(type)?1800:450
  const reservation=['auto','trip'].includes(type)
  const pickup=type==='auto'?'Выдача автомобиля':type==='trip'?'Встреча с гидом':'Самовывоз'
  const timed=['bake','auto','trip'].includes(type)
  main.innerHTML=`<section class="content">${titleBar('Оформление')}
  <div class="order"><form id="checkout" autocomplete="off">
    ${demoFields}
    <label>${reservation?"Бронирование":"Получение"}<select name="method">
      <option value="0">${pickup}${reservation?"":" · бесплатно"}</option>
      ${timed?'':`<option value="${delivery}">Доставка · ${money(delivery)}</option>`}
    </select></label>
    <p id="pickup">${type==="trip"?"Точку встречи согласуем после выбора даты.":store.address}</p>
    <label id="address" hidden>Адрес<input name="address" maxlength="160"></label>
    ${timed?`<label>${reservation?'Желаемая дата начала':'Дата самовывоза'}<input type="date" name="day" required min="${tomorrow}" value="${tomorrow}"></label>
      ${type==='trip'?'':`<label>Время<input type="time" name="slot" min="08:00" max="${type==='auto'?'21:59':'18:59'}" value="10:00" required></label>`}` : ''}
    <label>Комментарий<textarea name="comment" rows="2" maxlength="500" placeholder="Пожелания к заказу"></textarea></label>
  </form>
  <aside><h3>Ваш заказ</h3>
    ${cart.map(o=>`<p>${items[o.i][0]} (${choices[o.c][0]}${o.x?', '+extra[0]:''}) × ${o.q} · ${money(price(o.i,o.c,o.x)*o.q)}</p>`).join('')}
    <a href="#cart">Изменить корзину</a>
    <h3 id="sum"></h3>
    <button class="action" type="submit" form="checkout">Оформить без оплаты</button>
  </aside></div></section>`
  const form=$('#checkout')
  const amount=()=>total()+Number(form.elements.method.value)
  form.onchange=()=>{
    $('#address').hidden=!Number(form.elements.method.value)
    form.address.required=$('#pickup').hidden=!$('#address').hidden
    $('#sum').textContent='Итого · '+money(amount())
  }
  form.onchange()
  setupForm(form,()=>{
    const number=Date.now().toString().slice(-5)
    const details=money(amount())+' · '+(form.address.required?'Доставка':pickup)+(form.day?' · '+form.day.value.split('-').reverse().join('.')+(form.elements.slot?' в '+form.elements.slot.value:''):'')
    cart=[];update()
    main.innerHTML=`<section class="content blank"><h2>Демозаказ №${number}</h2><p>${details}</p><p>Оформление завершено. Данные не отправлены, деньги не списаны.</p>${go('home','На главную')}</section>`
    window.scrollTo({top:0,behavior:'instant'})
  })
}
function info(contacts){
  main.innerHTML=`<section class="content">${titleBar(contacts?'Контакты':store.info)}
  <div class="order">
    ${contacts?`<div><h3>${name}</h3><p>${store.address}<br>${store.hours}</p>
      <p>${store.email}<br>+7 (000) 000-00-0${['door','bake','book','rose','auto','trip','time','form'].indexOf(type)+1}</p>
      <p class="note">Вымышленные контакты для демонстрации.</p></div>`:
      `<div>${store.guide.map(([q,a],i)=>`<details ${i?'':'open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`}
    <aside><h3>${store.contact}</h3>
    <button class="action ask">Оставить заявку ${icon('arrow')}</button>
    ${contacts?`<a href="#info">${store.info}</a>`:'<a href="#contacts">Контакты</a>'}</aside>
  </div></section>`
  $('.ask').onclick=()=>{
    modal(`<form class="feedback" autocomplete="off"><h2 id="modal-heading">${store.contact}</h2>
      ${demoFields}<label>Сообщение<textarea rows="3" name="question" required maxlength="500"></textarea></label>
      <button class="action">Отправить в деморежиме</button></form>`)
    setupForm($('.feedback'),()=>modal(`<div class="message"><h2 id="modal-heading">Заявка заполнена</h2><p>Это демо. Сообщение никуда не отправлено.</p>${go('home','На главную')}</div>`))
  }
}
function route(){
  const selection=['#selection','#studio'].includes(location.hash)
  const page=nav.some(([key])=>location.hash==='#'+key)||['#saved','#cart','#checkout'].includes(location.hash)?location.hash.slice(1):'home'
  dialog.close()
  header(page)
  document.body.classList.toggle('home',page==='home')
  switch(page){
    case 'journal':journal();break
    case 'catalog':case 'saved':catalog(page==='saved');break
    case 'info':case 'contacts':info(page==='contacts');break
    case 'cart':basket();break
    case 'checkout':checkout();break
    default:home()
  }
  document.title=(main.querySelector('h1')?.innerText.replace('\n',' ')||'Демо')+' — '+name
  window.scrollTo({top:selection?$(location.hash).offsetTop:0,behavior:'instant'})
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button'),link=e.target.closest('a')
  if(!e.composedPath().includes($('.menu'))&&$('nav.open'))toggleNav(false)
  if(link&&link.getAttribute('href')===location.hash){
    e.preventDefault();route()
  }
  if(!button)return
  if('switch' in button.dataset){
    const i=Number(button.dataset.switch)
    main.querySelectorAll('[data-switch]').forEach(b=>b.setAttribute('aria-pressed',b===button))
    $('.choice').innerHTML=suggestion(i)
    $('.selected-photo').outerHTML=sceneButton(i)
  }
  if('view' in button.dataset)lightbox(Number(button.dataset.view))
  if('open' in button.dataset)product(Number(button.dataset.open),Number(button.dataset.variant||0))
  if('save' in button.dataset){
    const i=Number(button.dataset.save)
    const add=!saved.includes(i)
    saved=add?[i,...saved]:saved.filter(n=>n!==i)
    button.setAttribute('aria-pressed',add)
    update()
    if(location.hash==='#saved')catalog(true)
    tell(add?'В избранном':'Убрано из избранного')
  }
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleNav(false)})
$('footer').innerHTML=`<a href="${linkHome}">${icon('back')} Портфолио FEND</a><span>Демо · Условные цены и контакты · Без оплаты</span><a href="#contacts">Контакты ${icon('arrow')}</a>`
window.addEventListener('hashchange',route)
route()

// Individual tools are rendered only on the matching storefront.
function workshop(){
  const host=$('#studio')
  const optionList=(selection=0,labels=items)=>labels.map(([label],i)=>`<option value="${i}" ${i===selection?'selected':''}>${label}</option>`).join('')
  const orderButton=i=>`<button class="action" data-open="${i}">${items[i][0]} ${icon('arrow')}</button>`
  const head=(title,desc)=>`<h2>${title}</h2><p>${desc}</p>`
  function split(markup){
    host.innerHTML=`<div class="studio-panel">${markup}</div><div class="illustration"></div>`
  }
  function illustrate(n,alt){
    $('.illustration').innerHTML=photo(n,alt)
  }
  if(type==='auto'){
    host.innerHTML=`<div class="line"><h2>Сравнить авто</h2>
      <select aria-label="Срок проката" id="period">${optionList(0,choices)}</select></div>
      <div class="duo">${[2,3].map((n,j)=>`<div class="candidate">
        <select aria-label="Автомобиль ${j+1}">${optionList(n)}</select><div></div></div>`).join('')}</div>`
    const twin=host.querySelectorAll('.candidate')
    function compare(e){
      const picks=[...twin].map(el=>el.querySelector('select'))
      const period=Number($('#period').value)
      if(picks[0].value===picks[1].value){
        picks[e.target===picks[0]?1:0].value=(Number(picks[0].value)+1)%items.length
      }
      twin.forEach((box,k)=>{
        const i=Number(picks[k].value),model=items[i]
        box.querySelector('div').innerHTML=`${photo(model[4],model[0])}
          <p>${model[3].split(' · ').slice(0,2).join(' · ')}</p>
          <button class="action" data-open="${i}" data-variant="${period}">${money(price(i,period,false))} ${icon('arrow')}</button>`
      })
    }
    host.onchange=compare
    compare()
  }
  if(type==='door'){
    split(`${head('Расчёт комплекта','Выберите одну модель для нескольких одинаковых проёмов. Стоимость монтажа учитывается для каждой двери.')}
      <label>Модель<select id="model">${optionList()}</select></label>
      <div class="studio-fields"><label>Ширина<select id="size">${optionList(1,choices)}</select></label>
      <label>Проёмы<select id="units">${Array.from({length:10},(_,i)=>`<option value="${i+1}" ${i===2?'selected':''}>${i+1} шт.</option>`).join('')}</select></label></div>
      <label class="check"><input type="checkbox" id="install" checked>Монтаж · ${money(extra[1])} за дверь</label>
      <button class="action" id="add-kit"></button>`)
    function quote(){
      const i=Number($('#model').value),c=Number($('#size').value),q=Number($('#units').value),x=$('#install').checked
      illustrate(items[i][4],items[i][0])
      $('#add-kit').textContent='В корзину · '+money(price(i,c,x)*q)
      $('#add-kit').onclick=()=>addKit([{i,c,x,q}])
    }
    host.onchange=quote
    quote()
  }
  if(type==='time'){
    split(`${head('Посадка на руке','Измерьте обхват запястья лентой без натяжения. Подберём размер корпуса для классической посадки.')}
      <label>Обхват запястья<output id="measure"></output><input type="range" min="14" max="21" step="0.5" value="17"></label>
      <div class="result" aria-live="polite"></div>`)
    function fit(){
      const cm=Number(host.querySelector('input').value)
      const c=cm<16?0:cm<18?1:2,i=cm<15?4:cm<16?8:cm<17?1:cm<18?3:cm<19?2:cm<20?0:6
      $('#measure').textContent=cm.toLocaleString('ru-RU')+' см'
      $('.result').innerHTML=`<h3>${items[i][0]} · ${items[i][3].split(' · ')[0]}</h3>
        <p>${items[i][1]} · ${money(items[i][2])}</p>
        <button class="action" data-open="${i}" data-variant="${c}">Выбрать размер ${icon('arrow')}</button>`
      illustrate(items[i][4],items[i][0])
    }
    host.oninput=fit
    fit()
  }
  if(type==='form'){
    host.innerHTML=`<div class="pinboard">${photo(0,'Светлая гостиная с диваном, креслом и светильником')}
        ${[8,4,2].map((i,j)=>`<button aria-label="${items[i][0]}" data-pin="${i}" class="pin pin-${j}">+</button>`).join('')}</div>
      <div class="studio-panel">${head('В гостиной','Нажмите на метку, чтобы подобрать похожий предмет из коллекции.')}<div class="result" aria-live="polite"></div></div>`
    function pinpoint(i){
      host.querySelectorAll('.pin').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.pin)===i))
      const [title,,cost,desc,n]=items[i]
      $('.result').innerHTML=`<img loading="lazy" src="${slim(n)}" alt="${title}"><h3>${title} · ${money(cost)}</h3><p>${desc}</p>
      <button data-open="${i}" class="action">О предмете ${icon('arrow')}</button>`
    }
    host.querySelectorAll('.pin').forEach(b=>b.onclick=()=>pinpoint(Number(b.dataset.pin)))
    pinpoint(8)
  }
  if(type==='trip'||type==='rose'){
    const trip=type==='trip'
    const options=trip?['Любая сложность','Лёгкие','Походы']:['Все букеты','Монобукеты','Сборные']
    const limit=trip?[4,10,1,6]:[3000,6000,100,4800]
    split(`${trip?head('Сколько дней в запасе?','Укажите длительность отпуска и сложность, чтобы увидеть подходящие поездки.'):head('Найти букет','Задайте бюджет и выберите состав. Покажем букеты в базовом размере без стоимости доставки.')}
      <label>${trip?'Не дольше':'Бюджет до'}<output id="measure"></output>
        <input type="range" min="${limit[0]}" max="${limit[1]}" step="${limit[2]}" value="${limit[3]}"></label>
      <select aria-label="${trip?'Сложность':'Состав'}">${optionList(0,options.map(s=>[s]))}</select>
      <div class="matches" aria-live="polite"></div>`)
    function match(){
      const current=Number(host.querySelector('input').value),choice=Number(host.querySelector('select').value)
      const days=i=>parseInt(items[i][3].split(' · ')[1],10)
      const ids=items.map((_,i)=>i).filter(i=>(trip?days(i):items[i][2])<=current&&(!choice||items[i][1]===options[choice]))
      $('#measure').textContent=trip?current+' дн.':money(current)
      $('.matches').innerHTML=ids.map(i=>`<button data-open="${i}"><span>${items[i][0]}</span><b>${trip?days(i)+' дн.':money(items[i][2])}</b>${icon('arrow')}</button>`).join('')||'Пока ничего не подошло. Попробуйте увеличить диапазон.'
      const first=items[ids[0]]
      illustrate(first?first[4]:0,first?first[0]:store.label)
      host.querySelectorAll('.matches button').forEach(b=>{
        b.onmouseenter=b.onfocus=()=>{const item=items[Number(b.dataset.open)];illustrate(item[4],item[0])}
      })
    }
    host.oninput=match
    match()
  }
  if(type==='bake'){
    const mix=[0,2,6,8]
    const qty=[1,1,1,1]
    split(`${head('Коробка к завтраку','Выберите до шести штук в любом сочетании. Упаковка в бумажную коробку включена.')}
      <div class="mix">${mix.map((i,k)=>`<div><span>${items[i][0]}</span>
        <div class="counter"><button data-mix="${k}" data-by="-1" aria-label="Убрать · ${items[i][0]}">−</button>
        <b></b><button data-mix="${k}" data-by="1" aria-label="Добавить · ${items[i][0]}">+</button></div></div>`).join('')}</div>
      <button id="add-kit" class="action"></button>`)
    illustrate(12,'Ассорти выпечки')
    function assortment(){
      const sum=qty.reduce((a,n)=>a+n,0)
      const cost=qty.reduce((a,n,k)=>a+n*items[mix[k]][2],0)
      host.querySelectorAll('[data-mix]').forEach(b=>{
        const k=Number(b.dataset.mix),diff=Number(b.dataset.by)
        b.disabled=diff>0?sum>=6:!qty[k]
        b.onclick=()=>{qty[k]+=diff;assortment()}
      })
      host.querySelectorAll('.mix b').forEach((el,k)=>el.textContent=qty[k])
      $('#add-kit').textContent=`В корзину · ${sum} шт. · ${money(cost)}`
      $('#add-kit').disabled=!sum
      $('#add-kit').onclick=()=>addKit(mix.map((i,k)=>({i,c:0,x:false,q:qty[k]})).filter(v=>v.q))
    }
    assortment()
  }
  if(type==='book'){
    host.innerHTML=`<div class="sample-book"></div><div class="reader">
      <div class="line"><small>Первая страница</small>
      <button aria-pressed="false" id="font-size" aria-label="Крупный шрифт">Аа</button></div>
      <div class="paragraph"></div>
      <div class="line"><button class="round" data-read="-1" aria-label="Предыдущая книга">${icon('back')}</button><span></span>
      <button class="round" data-read="1" aria-label="Следующая книга">${icon('arrow')}</button></div>
    </div>`
    let current=0
    function read(diff){
      current=(current+items.length+diff)%items.length
      const item=items[current]
      $('.sample-book').innerHTML=cover(current)
      $('.paragraph').innerHTML=`<p>${item[5]}</p>${orderButton(current)}`
      $('.reader span').textContent=`${current+1} / ${items.length}`
    }
    $('#font-size').onclick=e=>e.target.setAttribute('aria-pressed',$('.reader').classList.toggle('large'))
    host.querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>read(Number(b.dataset.read)))
    read(0)
  }
}
function addKit(rows){
  if(rows.some(r=>r.q+(cart.find(a=>a.i===r.i&&a.c===r.c&&a.x===r.x)?.q||0)>99)){
    tell('В корзине максимум 99 единиц одной позиции')
    return
  }
  rows.forEach(v=>{
    const previous=cart.find(a=>a.i===v.i&&a.c===v.c&&a.x===v.x)
    if(previous)previous.q+=v.q
    else cart.push(v)
  })
  update()
  location.hash='cart'
}
