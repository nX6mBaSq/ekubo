(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const registry = window.ekuboCharacterRegistry;
  if (!registry) return;
  const params = new URLSearchParams(location.search);
  const [group, label] = registry.groups.find(([id]) => id === params.get("group")) ||
    registry.groups.find(([id]) => id === "other");
  document.title = label + "の商品一覧｜えくぼの可愛いもの図鑑";
  const heading = document.querySelector("main h1");
  heading.textContent = group === "narumiya-characters" ? "ナルミヤ\nキャラクターズ" : label;
  heading.setAttribute("aria-label", label);
  const n = [...label].length;
  heading.style.setProperty("--title-size", Math.min(n > 8 ? 3 : 4.7, 21 / Math.ceil(n / (n > 8 ? 2 : 1))) + "cqw");
  heading.classList.toggle("group-title-two-lines",n>8);
  $("group-character-link").href = group === "sanrio" ? "sanrio.html?v=20261215-character-paper" :
    "character-group.html?" + new URLSearchParams({group, v:"20261215-character-paper"});
  const normalize = v => String(v ?? "").normalize("NFKC").toLocaleLowerCase("ja").replace(/\s+/g,"");
  const toList = v => (Array.isArray(v) ? v : [v]).filter(x => typeof x === "string" && x.trim());
  const patterns = registry.groups.map(([id,name,,regex]) => {
    const terms = registry.characters[id].flatMap(([n,alt]) => [n,...(alt||"").split("|")]).map(normalize)
      .filter(x => x.length >= 3 && !["その他","その他のキャラクター"].includes(x));
    if(id!=="other")terms.push(normalize(name));
    return {id, pattern:regex?new RegExp(regex,"i"):null, terms:[...new Set(terms)]};
  });
  function belongs(p) {
    const explicit = [...toList(p.characterGroups),...toList(p.characterGroup),...toList(p.group)];
    if(explicit.length) return explicit.some(g => normalize(g) === normalize(group) || normalize(g) === normalize(label));
    const words = [p.name,p.title,p.brand,p.character,p.characters,p.tags].flat().filter(x=>typeof x==="string").join(" ");
    const terms = normalize(words);
    const test = t => t.pattern?.test(words) || t.terms.some(a => terms.includes(a));
    return group !== "other" ? test(patterns.find(p=>p.id===group)) :
      test(patterns.find(p=>p.id==="other")) || (String(p.category)==="0" && !patterns.some(t=>t.id!=="other"&&test(t)));
  }
  function safeUrl(raw, image=false) {
    if(typeof raw!=="string"||!raw.trim())return null;
    try {
      const u=image?new URL(raw,document.baseURI):new URL(raw);
      return !u.username&&!u.password&&(u.protocol==="https:" || image&&u.protocol==="http:"&&u.origin===location.origin)?u:null;
    }catch{return null;}
  }
  function affiliate(p) {
    for(const v of [p.rakutenAffiliateUrl,p.affiliateUrl,p.amazonAffiliateUrl]){
      const url=safeUrl(v);if(url)return url.href;
    }
    // Older records sometimes keep a known affiliate URL in a generic link field.
    for(const v of [p.productUrl,p.link,p.rakutenUrl,p.rakuten,p.amazonUrl,p.amazon,p.url]){
      const url=safeUrl(v);
      if(!url)continue;
      if(["a.r10.to","hb.afl.rakuten.co.jp","amzn.to"].includes(url.hostname) ||
        /(^|\.)amazon\.(co\.jp|com)$/.test(url.hostname)&&url.searchParams.has("tag"))return url.href;
    }
    return "";
  }
  const date = p => Date.parse(p.addedAt || p.registeredAt || p.createdAt ||
    (/^\d{4}-\d\d-\d\d/.test(p.date||"")?p.date:"")) || 0;
  const sale = p => p.sale===true || p.onSale===true || toList(p.tags).some(t=>/^(sale|セール|割引)$/i.test(t.trim())) ||
    /\bSALE\b|セール|割引/i.test(p.status||"");
  const sources = [
    [window.ekuboCharacterCatalog?.products,"ekubo.character-products.favorites.v1"],
    [window.ekuboGenreCatalog?.products,"ekubo.favorites.v1"]
  ];
  const rows = [], seen = new Set(), links = new Set();
  for(const [entries,key] of sources)for(const p of Array.isArray(entries)?entries:[]){
    if(!p || p.sample===true || p.preview===true || p.published===false || !belongs(p))continue;
    const name=toList(p.name)[0] || toList(p.title)[0];
    if(!name)continue;
    const href=affiliate(p), id=String(p.id??name), identity=key+"\n"+id;
    const duplicate = href && href+"\n"+normalize(name);
    if(seen.has(identity)||duplicate&&links.has(duplicate))continue;
    seen.add(identity);if(duplicate)links.add(duplicate);
    const src=safeUrl(p.image||p.imageUrl||p.images?.[0],true)?.href || "";
    rows.push({id,key,name,href,src,sale:sale(p),added:date(p),score:Math.max(0,Number(p.popularity??p.clickCount)||0),index:rows.length});
  }
  const get = (key, fallback) => {try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const put = (key,value) => {try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
  const clicksKey="ekubo.character-products.clicks.v1", favoriteSets=new Map();
  const clicks = Object.assign(Object.create(null),get(clicksKey,{}));
  for(const [,key] of sources) {
    const stored=get(key,[]);favoriteSets.set(key,new Set(Array.isArray(stored)?stored.map(String):[]));
  }
  const create=(type,cls)=>Object.assign(document.createElement(type),{className:cls});
  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 3.9 12.7C-1.3 7.8 5.6.8 12 7.1c6.4-6.3 13.3.7 8.1 5.6Z"/></svg>';
  function tile(p) {
    const card=create(p?"article":"div","gp-item");
    const photo=create(p?.href?"a":"div","gp-photo");card.append(photo);
    if(!p){card.setAttribute("aria-hidden","true");return card;}
    card.dataset.productId=p.id;
    if(p.href){
      photo.href=p.href;photo.rel="sponsored";photo.setAttribute("aria-label", p.name+"の商品ページ");
      const note=()=>{clicks[p.id]=(Number(clicks[p.id])||0)+1;put(clicksKey,clicks)};
      photo.addEventListener("click",note);photo.addEventListener("auxclick",e=>{if(e.button===1)note()});
    }
    if(p.src){
      const img=new Image();img.alt="";img.loading="lazy";img.decoding="async";
      img.addEventListener("error",()=>img.remove(),{once:true});img.src=p.src;photo.append(img);
    }
    const name=create("p","gp-name");name.textContent=p.name;name.title=p.name;
    const b=create("button","gp-favorite");b.type="button";b.innerHTML=heart;
    const sync=()=>{
      const active=favoriteSets.get(p.key).has(p.id);
      b.setAttribute("aria-pressed",String(active));
      b.setAttribute("aria-label",p.name+(active?"をお気に入りから外す":"をお気に入りに追加"));
    };
    b.addEventListener("click",()=>{
      const list=favoriteSets.get(p.key);
      if(list.has(p.id))list.delete(p.id);else list.add(p.id);
      put(p.key,[...list]);sync();
    });
    sync();card.append(b,name);return card;
  }
  const grid=$("group-products-grid"), tail=$("group-products-sentinel"), sort=$("group-sort"), filter=$("group-sale");
  const controls=document.querySelector(".gp-controls");
  if(controls&&"ResizeObserver" in window){
    new ResizeObserver(()=>document.body.style.setProperty("--gp-controls-h",controls.offsetHeight+"px")).observe(controls);
  }
  let pool=[],cursor=0;
  const batch=12, emptyCatalogue=rows.length===0;
  const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    if(entries.some(e=>e.isIntersecting))append();
  },{rootMargin:"0px 0px 240px 0px"}):null;
  function append(){
    const f=document.createDocumentFragment();
    if(emptyCatalogue){
      for(let i=0;i<batch;i++)f.append(tile(null));
    }else{
      const end=Math.min(cursor+batch,pool.length);
      while(cursor<end)f.append(tile(pool[cursor++]));
    }
    grid.append(f);
    if(observer){
      observer.unobserve(tail);
      if(emptyCatalogue||cursor<pool.length)observer.observe(tail);
    }
  }
  function render(){
    observer?.unobserve(tail);
    const saleOnly=filter.getAttribute("aria-pressed")==="true";
    pool=rows.filter(p=>!saleOnly||p.sale);
    const popular=p=>p.score+(Number(clicks[p.id])||0);
    pool.sort((a,b)=>(sort.value==="popular"?popular(b)-popular(a):0)||b.added-a.added||a.index-b.index);
    cursor=0;grid.replaceChildren();
    $("group-count").textContent=pool.length?pool.length+"件の商品":saleOnly?"現在掲載中のSALE商品はありません。":"現在掲載中の商品はありません。";
    if(!pool.length&&!emptyCatalogue){ for(let i=0;i<6;i++)grid.append(tile(null));return; }
    append();
    if(!observer&&!emptyCatalogue)while(cursor<pool.length)append();
  }
  filter.addEventListener("click",()=>{
    const isOn=filter.getAttribute("aria-pressed")==="true";
    filter.setAttribute("aria-pressed",String(!isOn));
    if(!emptyCatalogue)render();
  });
  sort.addEventListener("change",()=>{if(!emptyCatalogue)render();});
  if(!observer&&emptyCatalogue)addEventListener("scroll",()=>{if(tail.getBoundingClientRect().top<=innerHeight+240)append();},{passive:true});
  render();
})();
