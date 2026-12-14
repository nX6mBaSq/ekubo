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
function statusTag(p){
 return `<span class="badge b${['NEW','本日発売','限定商品','予約受付中','再入荷'].indexOf(p.status)}">${p.status}</span>`
}
function card(p){
 return `<article><button class="product" data-item="${p.id}">
 ${photo(p)}${statusTag(p)}
 <span class="info"><span class="brand">${p.brand}</span><strong>${p.name}</strong>
 <span class="price">¥${p.price.toLocaleString('ja-JP')}<small>（税込）</small></span>
 <span class="meta"><span>${categories[p.category]}</span><time>${p.date}</time></span></span></button>
 <button class="like" data-save="${p.id}" aria-label="${p.name}をお気に入り" aria-pressed="${saved.has(p.id)}">${icon('heart')}</button></article>`
}
const grid = list=>list.length?`<div class="grid">${list.map(card).join('')}</div>`:'<p>該当する商品がありません。</p>'
const tabs=['総合',...categories.slice(0,4),'その他']
function picks(n){
 const list = [2,0,3,1,5,4,6,7,8,9,10,11].map(id=>items[id]).filter(p=>!n||(n===5?p.category>=4:p.category===n-1))
 return list.slice(0,3).map(p=>`<button data-item="${p.id}">${photo(p)}${p.name}</button>`).join('')
}
function banners(count){
 return features.slice(0,count).map(([en,ja,ids,c],i)=>`<button class="banner" style="background:${colors[c]}" data-feature="${i}"><small>${en}</small>${ja}<i></i></button>`).join('')
}
const content = [
`<div class="arrival-navigation">
 <p id="arrival-hint">横にスクロールして、もっと見る</p>
 <div class="arrival-controls">
  <button type="button" data-arrival-step="-1" aria-label="前の新着商品へ" aria-controls="arrival-track" disabled>‹</button>
  <button type="button" data-arrival-step="1" aria-label="次の新着商品へ" aria-controls="arrival-track">›</button>
 </div>
</div>
<div class="arrival-track" id="arrival-track" role="region" aria-label="新着商品一覧" aria-describedby="arrival-hint" tabindex="0">${items.map(card).join('')}</div>`,
 `<div class="genres">${categories.map((name,i)=>`<button data-cat="${i}"><span style="background:${colors[i]}"></span>${name}</button>`).join('')}</div>`,
 `<div class="dates">${schedule.map(([id,date,day,hour,shop])=>{
 const p=items[id]
 return `<button data-item="${id}">${photo(p)}<span><b>${date}<small>（${day}）${hour}</small></b><span class="brand">${p.brand}</span>${p.name}<span class="shop">${statusTag(p)} ${shop}</span></span></button>`
 }).join('')}</div>`,
 `<div class="tabs">${tabs.map((name,i)=>`<button data-tab="${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div><div class="picks">${picks(0)}</div>`,
 `<div class="features">${banners(2)}</div>`
]
$('main').innerHTML=sections.map(([id,en,ja,label],i)=>`<section id="${id}"><div class="wrap">${title(en,ja)}${content[i]}${label?`<button class="more" data-more="${i}">${label}をもっと見る<i></i></button>`:''}</div></section>`).join('')
const arrivalTrack=$('#arrival-track')
const arrivalPrevious=$('[data-arrival-step="-1"]')
const arrivalNext=$('[data-arrival-step="1"]')
function updateArrivalControls(){
 arrivalPrevious.disabled=arrivalTrack.scrollLeft<=2
 arrivalNext.disabled=arrivalTrack.scrollLeft+arrivalTrack.clientWidth>=arrivalTrack.scrollWidth-2
}
for(const button of [arrivalPrevious,arrivalNext]){
 button.addEventListener('click',()=>{
  const first=arrivalTrack.firstElementChild
  if(!first)return
  const step=first.getBoundingClientRect().width+(parseFloat(getComputedStyle(arrivalTrack).columnGap)||0)
  arrivalTrack.scrollBy({left:step*Number(button.dataset.arrivalStep),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 })
}
arrivalTrack.addEventListener('scroll',updateArrivalControls,{passive:true})
window.addEventListener('resize',updateArrivalControls)
updateArrivalControls()
const dialog=$('dialog')
function openPanel(name,html){
 $('#panel').innerHTML=`<h3>${name}</h3>${html}`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
$('.close').onclick=()=>dialog.close()
$('.menu').onclick=()=>openPanel('メニュー',sections.map(([id,en,ja])=>`<a href="#${id}">${ja}</a>`).join(''))
$('.fav').onclick=()=>openPanel('お気に入り',saved.size?grid([...saved].map(id=>items[id])):'<p>商品のハートを押すと、ここに表示されます。</p>')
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
  const p=items[item]
  openPanel(p.name,`<div class="detail">${photo(p)}<p>${p.brand} ／ ${categories[p.category]}</p>${statusTag(p)}　¥${p.price.toLocaleString()}（税込）<p>デザイン確認用のサンプルです。</p></div>`)
 }
 if(tab){
  document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',el===b))
  $('.picks').innerHTML=picks(+tab)
 }
 if(cat)openPanel(categories[cat],grid(items.filter(p=>p.category===+cat)))
 if(feature)openPanel(features[feature][1],grid(features[feature][2].map(id=>items[id])))
 if(more){
  if(more==='4')$('.features').innerHTML=banners(features.length)
  else if(more==='0')openPanel('新着商品一覧',grid(items))
  else openPanel(sections[more][2],grid(more==='2'?schedule.map(([id])=>items[id]):items))
  if(more==='4')el.hidden=true
 }
})
