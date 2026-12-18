(() => {
  "use strict";
  const ui=window.ekuboUnifiedProducts;
  const registry = window.ekuboCharacterRegistry;
  const params = new URLSearchParams(location.search);
  const $ = id => document.getElementById(id);
  const normalize = text => String(text ?? "").normalize("NFKC").toLocaleLowerCase("ja").replace(/\s+/g,"");
  const strings = raw => Array.isArray(raw) ? raw.filter(x => typeof x === "string") : typeof raw === "string" ? [raw] : [];
  const clean = raw => typeof raw === "string" ? raw.trim() : "";
  const special = "その他のキャラクター";
  const groups = new Map(registry.groups.map(g => [g[0],g]));
  const group = groups.has(params.get("group")) ? params.get("group") : "other";
  const choices = Object.fromEntries(Object.entries(registry.characters).map(([slug,rows]) => [
    slug, rows.filter(([name])=>name!==special && name!=="その他").map(([name,aliases])=>({name,terms:[...new Set([name,...(aliases || "").split("|")].map(normalize).filter(Boolean))]}))
  ]));
  const known = choices[group] ?? [];
  const requested = params.get("character");
  const selected = known.find(c=>c.name===requested) ?? null;
  const missingCharacter = Boolean(requested && requested!==special && requested!=="その他" && !selected);
  const label = selected?.name || (requested===special ? special : group==="other" ? "その他" : special);
  const showAggregate = group==="other" && requested!==special && !selected;
  const back = group==="sanrio" ? "sanrio.html?v=20261215-character-paper" : "character-group.html?"+new URLSearchParams({group,v:"20261215-character-paper"});
  const pageURL = (id = "") => {
    const query = new URLSearchParams({group,character:label,v:"20261216-character-mobile"});
    if(id) query.set("product",id);
    if(params.get("sale")==="1") query.set("sale","1");
    if(new URLSearchParams(location.search).get("gacha")==="1")query.set("gacha","1");
    if(params.get("q")) query.set("q",params.get("q"));
    return "character-products.html?"+query;
  };
  const safeHttp = value => {
    try {
      const url=new URL(value);
      return url.protocol==="https:" && !url.username && !url.password ? url.href : "";
    } catch {return "";}
  };
  const imageUrl = value => {
    if(!value || typeof value!=="string")return "";
    const url=safeHttp(value);
    if(url)return url;
    try {
      const local=new URL(value,location.href);
      return local.origin===location.origin && /^\/?(?:[\w-]+\/)*[\w.-]+\.(?:jpe?g|png|webp|gif|avif)(?:\?[^#]*)?$/i.test(value) ? local.href:"";
    } catch {return "";}
  };
  const isRetailer = (url,brand) => {
    if(!url)return false;
    const host=new URL(url).hostname.toLowerCase();
    return (brand==="rakuten"?["rakuten.co.jp","r10.to"]:["amazon.co.jp","amazon.com","amzn.to","link.amazon"]).some(d=>host===d || host.endsWith("."+d));
  };
  const sale = raw => {
    if(typeof raw.sale==="boolean")return raw.sale;
    return /^(sale|セール|割引)$/i.test(clean(raw.status).normalize("NFKC"));
  };
  const asGroup = value => {
    const v=normalize(value);
    return registry.groups.find(([id,name])=>normalize(id)===v || normalize(name)===v)?.[0] ?? "";
  };
  // Known ties and overlapping aliases are resolved against registered names only.
  // An explicit group or character tag takes precedence over text matching.
  function matchNames(source,slug,explicit=false,scoped=false) {
    const n=normalize(source), hits=[];
    if(!n || !choices[slug])return hits;
    for(const c of choices[slug]) {
      for(const term of c.terms) {
        if(explicit ? n===term : term.length>=(scoped?2:3) && n.includes(term)) {
          let start=n.indexOf(term);
          while(start>=0){
            hits.push({name:c.name,start,end:start+term.length,length:term.length});
            if(explicit)break;
            start=n.indexOf(term,start+term.length);
          }
        }
      }
    }
    hits.sort((a,b)=>b.length-a.length || a.start-b.start);
    const kept=[];
    for(const hit of hits) {
      // Equal spans can intentionally identify both a family and an individual,
      // e.g. しろうさ belongs to both しろうさ and シュガーバニーズ.
      if(!kept.some(other=>hit.start<other.end && other.start<hit.end &&
        !(hit.start===other.start && hit.end===other.end && hit.name!==other.name)))kept.push(hit);
    }
    return kept;
  }
  function classify(raw,name) {
    const exactTags=[...strings(raw.characters),...strings(raw.character)];
    const comment=normalize(name);
    let slug=asGroup(raw.characterGroup)||asGroup(raw.group);
    if(!slug && exactTags.length) {
      const candidates=[...groups.keys()].filter(g=>exactTags.some(t=>matchNames(t,g,true).length));
      if(candidates.length===1)slug=candidates[0];
    }
    if(!slug) {
      const brand=clean(raw.brand);
      const candidates=registry.groups.filter(([id,, ,pattern])=>pattern && new RegExp(pattern,"i").test(name+" "+brand));
      if(candidates.length===1)slug=candidates[0][0];
      else if(candidates.length>1)return null;
      else {
        const named=[...groups.keys()].filter(g=>matchNames(comment,g).length);
        if(named.length===1)slug=named[0];
        else if(named.length===0 && Number(raw.category)===0)slug="other";
      }
    }
    if(!slug)return null;
    const names=exactTags.length ? exactTags.flatMap(t=>matchNames(t,slug,true)) : matchNames(comment,slug,false,true);
    return {slug,names:new Set(names.map(x=>x.name))};
  }
  const readJSON = (key,fallback) => {try{return JSON.parse(localStorage.getItem(key)) ?? fallback;}catch{return fallback;}};
  const writeJSON = (key,value) => {try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
  const favoriteKey="ekubo.character-products.favorites.v1", clicksKey="ekubo.character-products.clicks.v1";
  const persisted=readJSON(favoriteKey,[]);
  const favorites = new Set(Array.isArray(persisted)?persisted:[]);
  const oldClicks=readJSON(clicksKey,{});
  const clicks=Object.assign(Object.create(null),oldClicks && typeof oldClicks==="object"?oldClicks:{});
  function product(raw, index, fromCatalogue) {
    if(!raw || raw.sample===true || raw.preview===true || raw.published===false)return null;
    const id=typeof raw.id==="number" ? String(raw.id): clean(raw.id);
    const name=clean(raw.name)||clean(raw.title);
    if(!id || !name)return null;
    const media=imageUrl(raw.image || raw.imageUrl || raw.images?.[0]);
    const possible=[raw.rakutenAffiliateUrl,raw.rakutenUrl,raw.rakuten,raw.affiliateUrl,raw.amazonAffiliateUrl,raw.amazonUrl,raw.amazon,raw.url].map(safeHttp).filter(Boolean);
    // data.js includes placeholder cards; only show the real registered records.
    if(!fromCatalogue && !possible.length && !raw.characterGroup && !raw.group && !strings(raw.characters).length && !strings(raw.character).length)return null;
    const classification=classify(raw,name);
    if(!classification)return null;
    const tags=[...strings(raw.tags),...strings(raw.genres),...strings(raw.genre),...strings(raw.kind),...strings(raw.categoryLabel)];
    if(raw.gacha===true)tags.push("ガチャ ガチャガチャ");
    const explicitRakuten=[raw.rakutenAffiliateUrl,raw.rakutenUrl,raw.rakuten,raw.affiliateUrl].map(safeHttp).find(u=>isRetailer(u,"rakuten"));
    const explicitAmazon=[raw.amazonAffiliateUrl,raw.amazonUrl,raw.amazon,raw.affiliateUrl].map(safeHttp).find(u=>isRetailer(u,"amazon"));
    return {
      id,name,classification,media,tags,gacha:ui.isGacha(raw),description:clean(raw.description),index,
      added:Date.parse(raw.addedAt || raw.registeredAt || raw.createdAt || (/^\d{4}-\d{2}-\d{2}/.test(raw.date)?raw.date:"") || "") || 0,
      popularity:Math.max(0,Number(raw.popularity ?? raw.clickCount) || 0),
      relatedIds:Array.isArray(raw.relatedIds)?raw.relatedIds.map(String):[],
      sale:sale(raw),rakuten:explicitRakuten,amazon:explicitAmazon,
      other:safeHttp(raw.url) && ![explicitRakuten,explicitAmazon].includes(safeHttp(raw.url)) ? safeHttp(raw.url):""
    };
  }
  const catalog = new Map();
  const sources=[
    [window.ekuboCharacterCatalog?.products,true],
    [window.ekuboGenreCatalog?.products,true],
    [typeof items==="undefined"?[]:items,false]
  ];
  for(const [source,registered] of sources) {
    (Array.isArray(source)?source:[]).forEach((raw,i)=>{
      const p=product(raw,i,registered);
      if(p && !catalog.has(p.id))catalog.set(p.id,p);
    });
  }
  const all=[...catalog.values()];
  const inSelected=p=>!missingCharacter && p.classification.slug===group &&
    (selected?p.classification.names.has(selected.name):showAggregate || p.classification.names.size===0);
  const groupCatalogue=all.filter(inSelected);
  const fullTitle=label+"から探す";
  $("title").textContent=fullTitle;
  document.title=fullTitle+"｜えくぼの可愛いもの図鑑";
  $("plaque").classList.toggle("kitty",group==="sanrio"&&label==="ハローキティ");
  $("plaque").style.setProperty("--title-size",Math.min(4.88,48/[...fullTitle].length)+"cqw");
  const backLinks=[...document.querySelectorAll("[data-parent-back]")];
  for(const link of backLinks)link.href=back;
  const query=$("product-query"),grid=$("product-grid"),sentinel=$("load-sentinel"),related=$("related"),rail=$("related-rail"),saleButton=$("sale-only"),sortButtons=[...document.querySelectorAll("[data-order]")];
  const newest=(a,b)=>b.added-a.added || a.index-b.index;
  const score=p=>p.popularity+(Number(clicks[p.id])||0);
  const heartMarkup='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-5.4-9-10A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 3c-1 4.6-9 10-9 10Z"/></svg>';
  function setFavorite(b,p) {
    const active=favorites.has(p.id);
    b.setAttribute("aria-pressed",String(active));
    b.setAttribute("aria-label",p.name+(active?"をお気に入りから外す":"をお気に入りに追加"));
  }
  function favoriteButton(p) {
    const b=document.createElement("button");b.type="button";b.className="favorite";b.dataset.productFavorite=p.id;b.innerHTML=heartMarkup;
    setFavorite(b,p);
    b.addEventListener("click",()=>{
      if(favorites.has(p.id))favorites.delete(p.id);else favorites.add(p.id);
      writeJSON(favoriteKey,[...favorites]);
      for(const other of document.querySelectorAll(".favorite"))if(other.dataset.productFavorite===p.id)setFavorite(other,p);
    });
    return b;
  }
  function photo(p) {
    const box=document.createElement("span");box.className="product-photo";
    if(p.media) {
      const img=document.createElement("img");img.src=p.media;img.alt="";img.loading="lazy";img.decoding="async";
      img.addEventListener("error",()=>img.remove(),{once:true});box.append(img);
    }
    return box;
  }
  function card(p) {
    const article=document.createElement("article");article.className="product-card";article.dataset.productId=p.id;
    const target=document.createElement("a");target.href=pageURL(p.id);
    const name=document.createElement("span");name.className="product-name";name.textContent=p.name;
    target.append(photo(p),name);article.append(target,favoriteButton(p));
    return article;
  }
  function outlink(label,url,affiliate=false) {
    const a=document.createElement("a");
    a.textContent=label+(affiliate?" ↗ ad":" ↗");a.href=url;a.target="_blank";a.rel=affiliate?"sponsored noopener":"noopener";
    return a;
  }
  function detail() {
    $("detail-view").hidden=false;
    for(const link of backLinks){link.href=pageURL();link.textContent="商品一覧に戻る";}
    const p=catalog.get(params.get("product"));
    if(!p) {
      const h=document.createElement("h2");h.id="detail-name";h.textContent="商品が見つかりません。";$("detail-view").append(h);return;
    }
    document.title=p.name+"｜えくぼの可愛いもの図鑑";
    const article=document.createElement("article"),h=document.createElement("h2");h.id="detail-name";h.textContent=p.name;
    article.append(photo(p),favoriteButton(p),h);
    if(p.description){const d=document.createElement("p");d.textContent=p.description;article.append(d);}
    const links=document.createElement("nav");links.setAttribute("aria-label","購入先");links.className="detail-links";
    if(p.rakuten){
      const a=outlink("楽天市場で見る",p.rakuten,true);
      const count=()=>{clicks[p.id]=(Number(clicks[p.id])||0)+1;writeJSON(clicksKey,clicks);};
      a.addEventListener("click",count);a.addEventListener("auxclick",e=>{if(e.button===1)count();});links.append(a);
    }
    if(p.amazon)links.append(outlink("Amazonで見る",p.amazon,true));
    if(p.other && !p.rakuten && !p.amazon)links.append(outlink("商品情報を見る",p.other));
    if(links.childElementCount)article.append(links);
    $("detail-view").append(article);
  }
  if(params.has("product")){detail();return;}
  document.body.classList.add("character-group-final","group-products-page","individual-products-page");
  document.body.removeAttribute("data-ek-middle");
  document.querySelector("main").classList.remove("catalog");
  $("plaque").className="group-final-heading";
  const title=$("title"), n=[...label].length;
  title.textContent=n>9?label.replace(/^(.{5})(.+)$/u,"$1\n$2"):label;
  title.style.setProperty("--title-size",Math.min(n>9?3.25:4.7,32/Math.min(n,9))+"cqw");
  title.classList.toggle("group-title-two-lines",n>9);
  title.setAttribute("aria-label",label);
  $("individual-divider").hidden=false;
  $("individual-controls").hidden=false;
  $("individual-character-link").href=back;
  const individualSale=$("individual-sale"), individualSort=$("individual-sort");
  const gacha=ui.setup($("individual-controls"),render);
  $("catalogue-view").hidden=false;
  $("catalogue-view").classList.add("gp-list");
  grid.classList.add("gp-grid");
  let current=[],cursor=0,railPool=[],railCursor=0,saleOnly=params.get("sale")==="1",sort="new",relatedBuilt=false,loopStart=null;
  query.value=params.get("q")?.slice(0,150) || "";
  query.maxLength=150;
  const mainBatch=6, relatedBatch=6;
  function appendRelated() {
    if(railCursor>=railPool.length)return;
    const f=document.createDocumentFragment();
    for(const p of railPool.slice(railCursor,railCursor+relatedBatch))f.append(card(p));
    railCursor=Math.min(railPool.length,railCursor+relatedBatch);
    rail.append(f);
    if(railCursor===railPool.length && railPool.length>2){
      // Two visual clones let touch/swipe cross the end and reset to the same view.
      const repeats=railPool.slice(0,2).map(p=>{
        const el=card(p);el.classList.add("related-repeat");
        el.setAttribute("aria-hidden","true");el.setAttribute("inert","");
        el.querySelectorAll("a,button").forEach(c=>c.tabIndex=-1);
        return el;
      });
      rail.append(...repeats);loopStart=repeats[0];
    }
  }
  function drawRelated() {
    if(relatedBuilt)return;
    relatedBuilt=true;
    if(!current.length)return;
    const refs=new Set(current.flatMap(p=>p.relatedIds));
    const visibleIds=new Set(current.map(p=>p.id));
    const allowed=p=>!saleOnly || p.sale;
    const explicit=all.filter(p=>refs.has(p.id)&&!visibleIds.has(p.id)&&allowed(p));
    const same=groupCatalogue.filter(p=>!visibleIds.has(p.id)&&allowed(p));
    const within=all.filter(p=>p.classification.slug===group&&!visibleIds.has(p.id)&&allowed(p));
    const fallback=current.length>1?current:[];
    railPool=[...new Map([...explicit,...same,...within,...fallback].map(p=>[p.id,p])).values()];
    related.hidden=!railPool.length;
    $("related-next").hidden=railPool.length<3;
    if(!related.hidden)appendRelated();
  }
  function appendBatch() {
    if(cursor>=current.length)return;
    const f=document.createDocumentFragment();
    for(const p of current.slice(cursor,cursor+mainBatch)){
      const el=card(p);el.classList.add("gp-item");
      el.querySelector(".product-photo").classList.add("gp-photo");
      el.querySelector(".product-name").classList.add("gp-name");
      el.querySelector(".favorite").classList.add("gp-favorite");
      f.append(el);
    }
    cursor=Math.min(current.length,cursor+mainBatch);grid.append(f);
    sentinel.hidden=cursor>=current.length;
    if(sentinel.hidden)drawRelated();
  }
  let io, continued=false;
  if("IntersectionObserver" in window)io=new IntersectionObserver(entries=>{
    if(continued && entries.some(e=>e.isIntersecting)){
      io.unobserve(sentinel);appendBatch();if(!sentinel.hidden)io.observe(sentinel);
    }
  },{rootMargin:"0px 0px 24px 0px"});
  window.addEventListener("scroll",()=>{
    if(sentinel.hidden || window.scrollY<=0)return;
    if(!continued){
      continued=true;
      io?.observe(sentinel);
    }
    if(!io && sentinel.getBoundingClientRect().top < innerHeight+24)appendBatch();
  },{passive:true});
  rail.addEventListener("scroll",()=>{
    if(rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-120)appendRelated();
    if(loopStart){
      const first=rail.firstElementChild;
      const cycle=loopStart.getBoundingClientRect().left-first.getBoundingClientRect().left;
      if(cycle>0 && rail.scrollLeft>=cycle-1)rail.scrollLeft=Math.max(0,rail.scrollLeft-cycle);
    }
  },{passive:true});
  $("related-next").addEventListener("click",()=>{
    appendRelated();
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(!loopStart && rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4)rail.scrollTo({left:0,behavior:reduced?"auto":"smooth"});
    else rail.scrollBy({left:rail.clientWidth,behavior:reduced?"auto":"smooth"});

  });
  function render() {
    io?.unobserve(sentinel);
    grid.replaceChildren();
    rail.replaceChildren();rail.scrollLeft=0;
    continued=window.scrollY>0;
    current=[];cursor=0;railPool=[];railCursor=0;relatedBuilt=false;loopStart=null;related.hidden=true;
    saleButton.setAttribute("aria-pressed",String(saleOnly));
    individualSale.setAttribute("aria-pressed",String(saleOnly));
    individualSort.value=sort;
    sortButtons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.order===sort)));
    const terms=query.value.trim().normalize("NFKC").split(/\s+/).filter(Boolean).map(normalize);
    current=groupCatalogue.filter(p=>(!saleOnly || p.sale) && (!gacha()||p.gacha) && terms.every(q=>normalize([p.name,...p.tags].join(" ")).includes(q)));
    current.sort(sort==="popular"?(a,b)=>score(b)-score(a)||newest(a,b):newest);
    const note=$("result-note");
    note.hidden=Boolean(current.length);
    note.textContent=missingCharacter?"キャラクターが見つかりません。":terms.length||saleOnly?"条件に合う商品はありません。":"現在掲載中の商品はありません。";
    const sortNote=$("sort-note");
    sortNote.hidden=!(sort==="popular" && current.length && !current.some(p=>score(p)>0));
    sortNote.textContent="人気データがまだないため、新着順で表示しています。";
    sentinel.hidden=!current.length;
    appendBatch();
    if(!current.length){
      for(let i=0;i<8;i++){
        const card=document.createElement("div"), box=document.createElement("span");
        card.className="gp-item";card.setAttribute("aria-hidden","true");
        box.className="gp-photo";card.append(box);grid.append(card);
      }
    }
    if(continued&&!sentinel.hidden)io?.observe(sentinel);
  }
  const syncQuery=()=>{
    if(saleOnly)params.set("sale","1");else params.delete("sale");
    if(query.value.trim())params.set("q",query.value.trim());else params.delete("q");
    const u=new URL(location.href);if(saleOnly)u.searchParams.set("sale","1");else u.searchParams.delete("sale");
    if(query.value.trim())u.searchParams.set("q",query.value.trim());else u.searchParams.delete("q");
    try{history.replaceState(null,"",u)}catch{}
  };
  individualSale.addEventListener("click",()=>{saleOnly=!saleOnly;syncQuery();render();});
  individualSort.addEventListener("change",()=>{sort=individualSort.value;render();});
  saleButton.addEventListener("click",()=>{saleOnly=!saleOnly;syncQuery();render();});
  sortButtons.forEach(b=>b.addEventListener("click",()=>{sort=b.dataset.order;render();}));
  query.addEventListener("input",()=>{syncQuery();render();});
  $("catalogue-view")?.addEventListener("submit",e=>{e.preventDefault();syncQuery();render();});
  render();
})();
