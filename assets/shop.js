'use strict'
const $ = s=>document.querySelector(s)
const {name,root}=document.body.dataset
const type=document.body.className
const store=stores[type]
const {items,choices,extra}=store
const prefix='fend.v2.'+name
const linkHome=root+'index.html#work'
const iconPaths={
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
const price=(i,c,x)=>items[i][2]+choices[c][1]*(type==='bake'?items[i][2]:1)+(x?extra[1]:0)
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
const nav=[['home','Главная'],['catalog',type==='bake'?'Меню':'Каталог'],['info',store.info],['contacts','Контакты']]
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
  return `<div class="cover"><img src="${img(n)}" alt=""><b>${title}</b><small>${author.split(' ·')[0]}</small></div>`
}
function home(){
  const slides=type==='door'?[0,1,2]:type==='bake'?[0,1,3]:[0,1,5]
  const photo=type==='book'?`<div class="shelf">${[1,2,0].map(i=>`<button data-open="${i}">${cover(i)}</button>`).join('')}</div>`
    :`<img class="scene" alt="${store.label}" src="${img(slides[slide])}">`
  main.innerHTML=`<section class="banner">
    ${photo}
    <div class="pitch">
      <small>${store.label}</small>
      <h1>${store.title}</h1>
      <p>${store.lead}</p>${go('catalog',store.action)}
    </div>
    ${type==='book'?'':`<div class="carousel">
      <button class="round" data-slide="-1" aria-label="Назад">${icon('back')}</button>
      <small aria-live="polite">0${slide+1} / 03</small>
      <button class="round" data-slide="1" aria-label="Вперёд">${icon('arrow')}</button>
    </div>`}
  </section>
  <section class="content">
    <div class="line"><h2>${type==='book'?'Выбор редакции':'Популярное'}</h2><a href="#catalog">${store.action} ${icon('arrow')}</a></div>
    <div class="cards">${[0,1,2].map(card).join('')}</div>
  </section>`
  main.querySelectorAll('[data-slide]').forEach(button=>button.onclick=()=>{
    slide=(slide+Number(button.dataset.slide)+3)%3
    $('.scene').src=img(slides[slide])
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('.scene').animate([{opacity:.55},{opacity:1}],{duration:480})
    $('.carousel small').textContent='0'+(slide+1)+' / 03'
  })
}
function card(i){
  const [title,,base,,n]=items[i]
  return `<article>
    <button class="item" data-open="${i}">
      <div class="photo">${type==='book'?cover(i):`<img loading="lazy" src="${img(n)}" alt="">`}</div>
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
  dialog.innerHTML=`<button class="round close" aria-label="Закрыть">${icon('close')}</button>${markup}`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  $('.close').onclick=()=>dialog.close()
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function product(i){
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
    <img alt="" src="${img(items[i][4])}">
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
  const delivery=type==='door'?1800:450
  main.innerHTML=`<section class="content">${titleBar('Оформление')}
  <div class="order"><form id="checkout" autocomplete="off">
    ${demoFields}
    <label>Получение<select name="method">
      <option value="0">Самовывоз · бесплатно</option>
      ${type==='bake'?'':`<option value="${delivery}">Доставка · ${money(delivery)}</option>`}
    </select></label>
    <p id="pickup">${store.address}</p>
    <label id="address" hidden>Адрес<input name="address" maxlength="160"></label>
    ${type==='bake'?`<label>Дата самовывоза<input type="date" name="day" required min="${tomorrow}" value="${tomorrow}"></label>
      <label>Время<input type="time" name="slot" min="08:00" max="18:59" value="10:00" required></label>`:''}
    <label>Комментарий<textarea name="comment" rows="2" maxlength="500" placeholder="Пожелания к заказу"></textarea></label>
  </form>
  <aside><h3>Ваш заказ</h3>
    ${cart.map(o=>`<p>${items[o.i][0]} × ${o.q} · ${money(price(o.i,o.c,o.x)*o.q)}</p>`).join('')}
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
    const details=money(amount())+' · '+(form.address.required?'Доставка':'Самовывоз')+(form.day?' · '+form.day.value.split('-').reverse().join('.')+' в '+form.slot.value:'')
    cart=[];update()
    main.innerHTML=`<section class="content blank"><h2>Демозаказ №${number}</h2><p>${details}</p><p>Оформление завершено. Данные не отправлены, деньги не списаны.</p>${go('home','На главную')}</section>`
    window.scrollTo({top:0,behavior:'instant'})
  })
}
function info(contacts){
  main.innerHTML=`<section class="content">${titleBar(contacts?'Контакты':store.info)}
  <div class="order">
    ${contacts?`<div><h3>${name}</h3><p>${store.address}<br>${store.hours}</p>
      <p>${store.email}<br>+7 (000) 000-00-0${['door','bake','book','rose'].indexOf(type)+1}</p>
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
  const page=location.hash.slice(1)||'home'
  dialog.close()
  header(page)
  document.body.classList.toggle('home',page==='home')
  switch(page){
    case 'catalog':case 'saved':catalog(page==='saved');break
    case 'info':case 'contacts':info(page==='contacts');break
    case 'cart':basket();break
    case 'checkout':checkout();break
    default:home()
  }
  document.title=(main.querySelector('h1')?.innerText.replace('\n',' ')||'Демо')+' — '+name
  window.scrollTo({top:0,behavior:'instant'})
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button'),link=e.target.closest('a')
  if(!e.composedPath().includes($('.menu'))&&$('nav.open'))toggleNav(false)
  if(link&&link.getAttribute('href')===location.hash){
    e.preventDefault();route()
  }
  if(!button)return
  if('open' in button.dataset)product(Number(button.dataset.open))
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
