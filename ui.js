const $ = s=>document.querySelector(s)
const icon = name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`
const saved = new Set()
$('.sky').innerHTML = ['left','right'].map(side=>`<div class="${side}">${icon('cloud')}${icon('cloud')}${icon('spark')}${icon('spark')}${icon('spark')}</div>`).join('')
function title(en,ja){
 return `<h2>${icon('wing')}<span><small>${en}</small>${ja}</span>${icon('wing')}</h2>`
}
function photo(p){
 return `<span class="photo" style="background:${p.color}">${p.image?`<img src="${p.image}" alt="" loading="lazy">`:''}</span>`
}
function statusTag(p, japaneseNew=false){
 const caption=japaneseNew&&p.status==='NEW'?'新着':p.status
 return `<span class="badge b${['NEW','本日発売','限定商品','予約受付中','再入荷'].indexOf(p.status)}">${japaneseNew?`<span class="badge-caption">${caption}</span>`:caption}</span>`
}
function card(p, japaneseNew=false){
 return `<article><button class="product" data-item="${p.id}">
 ${photo(p)}${statusTag(p,japaneseNew)}
 <span class="info"><span class="brand">${p.brand}</span><strong>${p.name}</strong>

 <span class="meta"><span>${categories[p.category]}</span><time>${p.date}</time></span></span></button>
 <button class="like" data-save="${p.id}" aria-label="${p.name}をお気に入り" aria-pressed="${saved.has(p.id)}">${icon('heart')}</button></article>`
}
const grid = list=>list.length?`<div class="grid">${list.map(p=>card(p)).join('')}</div>`:'<p>該当する商品がありません。</p>'
const tabs=['総合',...categories.slice(0,4),'ギフト']
function picks(n){
 const list = [2,0,3,1,5,4,6,7,8,9,10,11].map(id=>items[id]).filter(p=>!n||(n===5?p.category>=4:p.category===n-1))
 const referenceBreaks={2:"くまさんの焼き<br>菓子缶",0:"ふわふわうさぎ<br>のマスコット",3:"リボン付きキル<br>ティングポーチ"}
 return Array.from({length:3},(_,i)=>{
  const p=list[i],place=i+1
  return p?`<button data-item="${p.id}" aria-label="${place}位：${p.name}">${photo(p)}<strong class="rank-name">${referenceBreaks[p.id]??p.name}</strong></button>`:`<div class="rank-empty" aria-label="${place}位：掲載商品なし"><span class="photo"></span><span class="rank-name">掲載商品なし</span></div>`
 }).join('')
}
function banners(count){
 return features.slice(0,count).map(([en,ja,ids,c],i)=>`<button class="banner" style="background:${colors[c]}" data-feature="${i}"><small>${en}</small>${ja}<i></i></button>`).join('')
}
// Keep one accessible copy of the catalogue. Edge copies allow a native swipe
// to pass the seam in either direction without exposing duplicate tab stops.
function arrivalPhotoCard(p){
 const label=p.name.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 return `<article><button class="product" data-item="${p.id}" aria-label="${label}の詳細">${photo(p)}</button></article>`
}
// These four editorial photos belong only to the home arrivals gallery.
const arrivalListings=[
 ['ミルモでポン！フィンガーパペット','milmo-puppets.jpg'],
 ['エンジェルブルー クリスタルめじるしアクセサリー','angel-blue-crystal.jpg'],
 ['はむにぎり ヘアクリップ','hamunigiri-hair-clips.jpg'],
 ['サンリオキャラクターズ カードケースシリーズ','sanrio-card-cases.jpg']
].map(([name,file],i)=>({id:1000+i,name,image:'assets/home-arrivals/'+file,color:'#fffdfb',category:0,brand:'',status:'NEW',date:''}))
const homeProduct=id=>items[id]??arrivalListings.find(p=>p.id===id)
const arrivalCards=arrivalListings.map(arrivalPhotoCard).join('')
const arrivalCycle=arrivalCards+(arrivalListings.length%2?'<span class="arrival-spacer" aria-hidden="true"></span>':'')
const repeatedArrival=arrivalCycle.replaceAll('<article>','<article aria-hidden="true">').replaceAll('<button ','<button tabindex="-1" ')
// Japan's calendar date determines release-day labels; this is not a stock feed.
const soonStatuses = new Set(['予約受付中','もうすぐ発売','本日発売','発売中'])
function scheduleStatus(row, item, now = Date.now()){
 const [,date,,,,options] = row
 if(soonStatuses.has(options?.status))return options.status
 const configured = soonStatuses.has(item.status) ? item.status : 'もうすぐ発売'
 const jpToday = new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0,10)
 const match = /^(\d{1,2})\.(\d{1,2})$/.exec(date)
 // Existing schedule rows omit the year. Only the verified Dec 2026 entries use this legacy fallback.
 const legacyYear = ({'3|12.16':2026,'8|12.19':2026,'9|12.25':2026})[[row[0],date].join('|')]
 const year = options?.year ?? legacyYear
 if(!match || !Number.isInteger(year) || year < 1000 || year > 9999)return configured
 const month=Number(match[1]), day=Number(match[2])
 const releaseDay=new Date(Date.UTC(year,month-1,day)).toISOString().slice(0,10)
 if(releaseDay!==`${year}-${match[1].padStart(2,'0')}-${match[2].padStart(2,'0')}`)return configured
 if(jpToday===releaseDay)return '本日発売'
 if(jpToday>releaseDay)return '発売中'
 return configured==='予約受付中'?'予約受付中':'もうすぐ発売'
}
function renderSoon(cards){
 if(cards.length<3)return '<div class="soon-carousel"><div class="dates">'+cards.join('')+'</div></div>'
 const core=cards.join('')
 const edge=core.replaceAll('<button ', '<button aria-hidden="true" tabindex="-1" data-loop-copy ')
 return '<div class="soon-carousel"><div class="dates soon-loop" id="soon-track" role="region" aria-label="発売予定の商品一覧（横にスクロール）" tabindex="0">'+edge.repeat(2)+core+edge.repeat(2)+'</div><button type="button" class="soon-next" aria-label="次の発売予定の商品へ" aria-controls="soon-track"><svg viewBox="0 0 16 20" fill="none" aria-hidden="true"><path d="m5 3 6 7-6 7" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>'
}
const content = [
`<div class="arrival-navigation">
 <p id="arrival-hint">横にスワイプして、もっと見る</p>
 <div class="arrival-controls">
  <button type="button" data-arrival-step="-1" aria-label="前の新着商品へ" aria-controls="arrival-track">‹</button>
  <button type="button" data-arrival-step="1" aria-label="次の新着商品へ" aria-controls="arrival-track">›</button>
 </div>
</div>
<button type="button" class="arrival-next-bottom" data-arrival-step="1" aria-label="次の新着商品へ" aria-controls="arrival-track">›</button>
<div class="arrival-track" id="arrival-track" role="region" aria-label="新着商品一覧" aria-describedby="arrival-hint" tabindex="0">${repeatedArrival}${arrivalCycle}${repeatedArrival}${repeatedArrival}</div>`,
 `<div class="genres">${categories.map((name,i)=>`<button data-cat="${i}"><span style="background:${colors[i]}"></span>${name}</button>`).join('')}</div>`,
 renderSoon(schedule.map(row=>{
 const [id,date,day,hour]=row
 const p=items[id]
 const titleBreak={3:'リボン付き',8:'の',9:'さくらんぼの'}[id]
 const breakAt=titleBreak?p.name.indexOf(titleBreak)+titleBreak.length:0
 const displayName=breakAt>0?p.name.slice(0,breakAt)+'<br>'+p.name.slice(breakAt):p.name
 const presale=p.status==='予約受付中'
 const referenceFixture=({3:"12.16|水|10:00",8:"12.19|土|12:00",9:"12.25|金|時刻未定"})[id]===[date,day,hour].join("|")&&!p.image
 const status=scheduleStatus(row,p)
 return `<button type="button" class="soon-card${referenceFixture?' is-reference-fixture':''}" data-item="${id}">${photo(p)}<span class="soon-copy">
  <span class="soon-date"><b>${date}</b><span>（${day}） <span>${hour}</span></span></span>
  <span class="soon-name">${displayName}</span>
  <span class="soon-pill ${presale?'is-presale':''}">${status}</span>
 </span></button>`
 })),
 `<div class="tabs">${tabs.map((name,i)=>`<button data-tab="${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div><div class="picks">${picks(0)}</div>`,
 `<div class="features">${banners(2)}</div>`
]
$('main').innerHTML=sections.map(([id,en,ja,label],i)=>`<section id="${id}"><div class="wrap">${id==='ranking'?title('WEEKLY RANKING','週間人気ランキング'):title(en,ja)}${content[i]}${label?`<button class="more" data-more="${i}">${(id==='arrival'||id==='soon')?`<span class="arrival-more-label">${label}をもっと見る<span aria-hidden="true">›</span></span>`:`${id==='ranking'?'ランキング':label}をもっと見る<i></i>`}</button>`:''}</div></section>`).join('')
if(document.querySelector('#soon .is-reference-fixture')){
 const note=document.createElement('p')
 note.className='soon-sample-note'
 note.textContent='サンプル'
 $('#soon .soon-carousel').before(note)
 for(const button of document.querySelectorAll('#soon .is-reference-fixture')){
  button.setAttribute('aria-label',items[Number(button.dataset.item)].name+'のサンプル詳細を見る')
 }
}
// Update the labels only, including carousel copies; don't rebuild the track.
const soonBadges = [...document.querySelectorAll('#soon .soon-card .soon-pill')]
if(soonBadges.length){
 const releaseById=new Map(schedule.map(row=>[String(row[0]),row]))
 const updateSoonStatuses=()=>{
  const now=Date.now()
  for(const badge of soonBadges){
   const id=badge.closest('.soon-card').dataset.item
   const row=releaseById.get(id)
   if(!row)continue
   const label=scheduleStatus(row,items[id],now)
   if(badge.textContent!==label)badge.textContent=label
  }
 }
 updateSoonStatuses()
 setInterval(updateSoonStatuses,30000)
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)updateSoonStatuses()
 })
}
const soonTrack=$('#soon-track')
if(soonTrack){
 const count=schedule.length
 let period=0, step=0, idle=0
 const modulo=(x,n)=>((x%n)+n)%n
 $('.soon-next').addEventListener('click',()=>{
  if(step)soonTrack.scrollBy({left:step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 })
 function wrapSoon(){
  if(!period)return
  const left=soonTrack.scrollLeft
  const start=2*period
  if(left<start-1||left>=start+period-1){
   const phase=modulo(left-start+1,period)-1
   const dest=start+phase
   if(Math.abs(left-dest)>1)soonTrack.scrollTo({left:dest,behavior:'instant'})
  }
 }
 function sizeSoon(){
  const first=soonTrack.children[0].getBoundingClientRect().left
  const newStep=soonTrack.children[1].getBoundingClientRect().left-first
  const newPeriod=soonTrack.children[count].getBoundingClientRect().left-first
  if(newStep<=0||newPeriod<=0||Math.abs(newStep-step)<.1)return
  const ix=step?Math.round(modulo(soonTrack.scrollLeft-2*period+1,period)/step)%count:0
  step=newStep;period=newPeriod
  soonTrack.scrollTo({left:2*period+ix*step,behavior:'instant'})
 }
 soonTrack.addEventListener('scroll',()=>{
  clearTimeout(idle)
  idle=setTimeout(wrapSoon,140)
 },{passive:true})
 soonTrack.addEventListener('scrollend',wrapSoon)
 soonTrack.addEventListener('mousedown',e=>{
  if(e.target.closest('[data-loop-copy]'))e.preventDefault()
 })
 soonTrack.addEventListener('keydown',e=>{
  if(!step||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  if(e.target===soonTrack){
   soonTrack.scrollBy({left:(e.key==='ArrowRight'?1:-1)*step,behavior:'instant'})
  }else{
   const cards=Array.from(soonTrack.querySelectorAll('.soon-card:not([data-loop-copy])'))
   const i=cards.indexOf(e.target)
   if(i>=0)cards[modulo(i+(e.key==='ArrowRight'?1:-1),count)].focus()
  }
 })
 sizeSoon()
 if(typeof ResizeObserver==='function')new ResizeObserver(sizeSoon).observe(soonTrack)
 else window.addEventListener('resize',sizeSoon)
}
const arrivalTrack=$('#arrival-track')
const arrivalPrevious=$('[data-arrival-step="-1"]')
const arrivalNext=$('[data-arrival-step="1"]')
const arrivalStride=Math.ceil(arrivalListings.length/2)*2
let arrivalStep=0, arrivalPeriod=0, arrivalLayoutPosition=0, arrivalIdle
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function wrapArrival(){
 if(!arrivalPeriod)return
 const left=arrivalTrack.scrollLeft
 if(left<arrivalPeriod-0.75||left>=2*arrivalPeriod-0.75){
  const offset=(left-arrivalPeriod+0.75)%arrivalPeriod
  arrivalTrack.scrollTo({left:arrivalPeriod+(offset+arrivalPeriod)%arrivalPeriod-0.75,behavior:'instant'})
 }
}
function sizeArrival(){
 const first=arrivalTrack.firstElementChild
 const middle=arrivalTrack.children[arrivalStride]
 const nextColumn=arrivalTrack.children[2]
 if(!first||!middle||!nextColumn)return
 const oldStep=arrivalStep
 const firstLeft=first.getBoundingClientRect().left
 arrivalStep=nextColumn.getBoundingClientRect().left-firstLeft
 arrivalPeriod=middle.getBoundingClientRect().left-firstLeft
 const column=oldStep?arrivalLayoutPosition:0
 arrivalTrack.scrollTo({left:arrivalPeriod+column*arrivalStep,behavior:'instant'})
}
function stepArrival(direction){
 if(!arrivalStep)return
 arrivalTrack.scrollBy({left:direction*arrivalStep,behavior:reducedMotion.matches?'instant':'smooth'})
}
for(const button of document.querySelectorAll("[data-arrival-step]")){
 button.addEventListener('click',()=>stepArrival(Number(button.dataset.arrivalStep)))
}
arrivalTrack.addEventListener('keydown',event=>{
 if(event.target!==arrivalTrack||!['ArrowLeft','ArrowRight'].includes(event.key))return
 event.preventDefault()
 stepArrival(event.key==='ArrowRight'?1:-1)
})
arrivalTrack.addEventListener('mousedown',event=>{
 if(event.target.closest('article[aria-hidden="true"] button'))event.preventDefault()
})
arrivalTrack.addEventListener('scroll',()=>{
 if(!arrivalPeriod)return
 const delta=(arrivalTrack.scrollLeft-arrivalPeriod)%arrivalPeriod
 arrivalLayoutPosition=((delta+arrivalPeriod)%arrivalPeriod)/arrivalStep
 clearTimeout(arrivalIdle)
 arrivalIdle=setTimeout(wrapArrival,150)
},{passive:true})
arrivalTrack.addEventListener('scrollend',wrapArrival)
sizeArrival()
if(typeof ResizeObserver==='function')new ResizeObserver(sizeArrival).observe(arrivalTrack)
else window.addEventListener('resize',sizeArrival)
const dialog=$('dialog')
// Only the home arrival track autoplays. Reuse its existing repeated cards
// and native scrolling so swipes, arrows and product taps still work.
let arrivalVisible=false, arrivalFrame=0, arrivalLastFrame=0, arrivalPixels=0
let arrivalPauseUntil=0, arrivalHover=false
const arrivalPointers=new Set()
function deferArrival(){
 arrivalPauseUntil=performance.now()+2200
}
for(const button of document.querySelectorAll('[data-arrival-step]')){
 button.addEventListener('click',deferArrival)
}
arrivalTrack.addEventListener('wheel',deferArrival,{passive:true})
arrivalTrack.addEventListener('keydown',deferArrival)
arrivalTrack.addEventListener('pointerdown',event=>{
 arrivalPointers.add(event.pointerId)
 deferArrival()
},{passive:true})
function releaseArrival(event){
 if(arrivalPointers.delete(event.pointerId))deferArrival()
}
window.addEventListener('pointerup',releaseArrival,{passive:true})
window.addEventListener('pointercancel',releaseArrival,{passive:true})
window.addEventListener('blur',()=>{
 arrivalPointers.clear()
 arrivalHover=false
 deferArrival()
})
arrivalTrack.addEventListener('pointerenter',event=>{
 if(event.pointerType==='mouse')arrivalHover=true
})
arrivalTrack.addEventListener('pointerleave',event=>{
 if(event.pointerType==='mouse')arrivalHover=false
})
function animateArrival(now){
 arrivalFrame=0
 if(!arrivalVisible||document.hidden||reducedMotion.matches)return
 const elapsed=arrivalLastFrame?Math.min(now-arrivalLastFrame,50):0
 arrivalLastFrame=now
 if(arrivalPeriod>0&&arrivalTrack.scrollWidth>arrivalTrack.clientWidth&&
    now>=arrivalPauseUntil&&!arrivalHover&&!arrivalPointers.size&&!dialog.open&&
    !arrivalTrack.matches(':focus-visible')&&!arrivalTrack.querySelector(':focus-visible')){
  arrivalPixels+=elapsed*0.020
  const step=Math.floor(arrivalPixels)
  if(step){
   arrivalPixels-=step
   arrivalTrack.scrollBy({left:step,behavior:'instant'})
   wrapArrival()
  }
 }else arrivalPixels=0
 arrivalFrame=requestAnimationFrame(animateArrival)
}
function syncArrivalAnimation(){
 if(!arrivalVisible||document.hidden||reducedMotion.matches){
  if(arrivalFrame)cancelAnimationFrame(arrivalFrame)
  arrivalFrame=0
  arrivalLastFrame=0
  arrivalPixels=0
 }else if(!arrivalFrame)arrivalFrame=requestAnimationFrame(animateArrival)
}
if(typeof IntersectionObserver==='function'){
 new IntersectionObserver(([entry])=>{
  arrivalVisible=entry.isIntersecting
  syncArrivalAnimation()
 }).observe(arrivalTrack)
}else{
 const updateArrivalVisibility=()=>{
  const rect=arrivalTrack.getBoundingClientRect()
  arrivalVisible=rect.bottom>0&&rect.top<window.innerHeight
  syncArrivalAnimation()
 }
 window.addEventListener('scroll',updateArrivalVisibility,{passive:true})
 window.addEventListener('resize',updateArrivalVisibility)
 updateArrivalVisibility()
}
document.addEventListener('visibilitychange',syncArrivalAnimation)
if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',syncArrivalAnimation)
else if(reducedMotion.addListener)reducedMotion.addListener(syncArrivalAnimation)
function openPanel(name,html,variant=''){
 dialog.dataset.variant=variant
 $('#panel').innerHTML=`<h3>${name}</h3>${html}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
$('.close').onclick=()=>dialog.close()
$('.menu').onclick=()=>openPanel('メニュー',sections.map(([id,en,ja])=>`<a href="#${id}">${ja}</a>`).join(''))
$('.fav').onclick=()=>openPanel('お気に入り',saved.size?grid([...saved].map(homeProduct).filter(Boolean)):'<p>商品のハートを押すと、ここに表示されます。</p>')
$('form').onsubmit=e=>{
 e.preventDefault()
 const q=$('input').value.trim().toLowerCase()
 openPanel('検索結果',grid(items.filter(p=>[p.name,p.brand,categories[p.category]].join(' ').toLowerCase().includes(q))))
}
document.addEventListener('click',e=>{
 if(e.target.closest('dialog a'))dialog.close()
 const el=e.target.closest('button')
 if(!el)return
 const {save,item,tab,feature,cat,more}=el.dataset
 if(save){
  saved.has(+save)?saved.delete(+save):saved.add(+save)
  document.querySelectorAll('[data-save="'+save+'"]').forEach(b=>b.setAttribute('aria-pressed',saved.has(+save)))
  $('.fav').classList.toggle('filled',!!saved.size)
  if(dialog.open && $('h3').textContent==='お気に入り')$('.fav').click()
 }
 if(item){
  const p=homeProduct(+item)
  if(!p)return
  if(p.id>=1000){
   openPanel(p.name,`<div class="detail home-arrival-detail">${photo(p)}<p><button class="detail-save" data-save="${p.id}" aria-pressed="${saved.has(p.id)}">${icon('heart')} お気に入り</button></p></div>`)
   return
  }
  openPanel(p.name,`<div class="detail">${photo(p)}<p>${p.brand} ／ ${categories[p.category]}</p>${statusTag(p,true)}<p><button class="detail-save" data-save="${p.id}" aria-pressed="${saved.has(p.id)}">${icon('heart')} お気に入り</button></p><p>デザイン確認用のサンプルです。</p></div>`)
 }
 if(tab){
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',el===b))
  $('.picks').innerHTML=picks(+tab)
 }
 if(cat==='0'){location.assign('characters.html?v=20261215-character-paper');return}
 if(cat==='1'){location.assign('cosme.html?v=20261215-footer');return}
 if(cat==='2'){location.assign('apparel.html?v=20261215-footer');return}
 if(cat==='4'){location.assign('accessories.html?v=20261215-accessories');return}
 if(cat==='3'){location.assign('interior.html?v=20261215-interior');return}
 if(cat==='5'){location.assign('food.html?v=20261215-food');return}
 if(cat==='6'){location.assign('stationery.html?v=20261215-stationery');return}
 if(cat==='7'){location.assign('bags.html?v=20261215-bags');return}
 if(cat==='8'){location.assign('misc.html?v=20261215-misc');return}
 if(cat)openPanel(categories[cat],grid(items.filter(p=>p.category===+cat)))
 if(feature)openPanel(features[feature][1],grid(features[feature][2].map(id=>items[id])))
 if(more){
  if(more==='4')$('.features').innerHTML=banners(features.length)
  else if(more==='0')openPanel('新着商品一覧',grid(arrivalListings),'arrivals')
  else openPanel(more==='3'?'週間人気ランキング':sections[more][2],grid(more==='2'?schedule.map(([id])=>items[id]):items))
  if(more==='4')el.hidden=true
 }
})
