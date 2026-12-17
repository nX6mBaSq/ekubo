(() => {
  "use strict";
  if(document.querySelector(".ek-fixed-top"))return;
  const make=(tag,cls,label)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(label)el.setAttribute("aria-label",label);return el};
  const home="./";
  const base=new URL(home, document.currentScript?.src || location.href);
  if(location.pathname===base.pathname||location.pathname===base.pathname+"index.html")return;
  let viewport=document.querySelector('meta[name="viewport"]');
  if(!viewport){
    viewport=make("meta");
    viewport.name="viewport";
    viewport.content="width=device-width, initial-scale=1";
    document.head.append(viewport);
  }
  const viewportParts=viewport.content.split(",").map(part=>part.trim()).filter(part=>part&&!/^viewport-fit\s*=/i.test(part));
  viewport.content=[...viewportParts,"viewport-fit=cover"].join(", ");
  const top=make("nav","ek-fixed-bar ek-fixed-top","上部メニュー");
  const bottom=make("nav","ek-fixed-bar ek-fixed-bottom","下部メニュー");
  const upper=make("div","ek-fixed-face ek-fixed-face-top");
  const lower=make("div","ek-fixed-face ek-fixed-face-bottom");
  top.append(upper);bottom.append(lower);
  const control=(root,label,cls,href,callback)=>{
    const el=make(href?"a":"button","ek-fixed-hit "+cls,label);
    if(href)el.href=href;
    else{el.type="button";el.addEventListener("click",callback);}
    root.append(el);return el;
  };
  const quick=make("div","ek-fixed-quick"),links=make("div","ek-fixed-links");
  upper.append(quick,links);
  const svg=(body)=>{const t=make("template");t.innerHTML='<svg class="ek-fixed-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';return t.content.firstChild;};
  const closeTop=control(quick,"閉じる","ek-fixed-top-control ek-fixed-close",null,()=>{
    try{
      const ref=new URL(document.referrer);
      if(history.length>1&&ref.origin===location.origin&&ref.pathname.startsWith(new URL(home,location.href).pathname)){history.back();return}
    }catch{}
    location.assign(home);
  });
  closeTop.append(svg('<circle cx="12" cy="12" r="9.5"/><path d="M8.5 8.5l7 7m0-7l-7 7"/>'),document.createTextNode("閉じる"));
  const form=make("form","ek-fixed-form","商品を検索"),input=make("input","ek-fixed-field","可愛いものを探す");
  form.setAttribute("role","search");input.type="search";input.placeholder="可愛いものを探す";input.autocomplete="off";input.enterKeyHint="search";
  const submit=make("button","ek-fixed-hit ek-fixed-top-control ek-fixed-submit","検索");submit.type="submit";
  submit.append(svg('<circle cx="10.7" cy="10.7" r="6"/><path d="M15 15l4.5 4.5"/>'));
  form.append(submit,input);quick.append(form);
  form.addEventListener("submit",event=>{event.preventDefault();openProducts("検索結果",input.value.trim());});
  const heart=control(quick,"お気に入り","ek-fixed-top-control ek-fixed-heart",null,()=>openProducts("お気に入り","",true));
  heart.append(svg('<path d="M12 20.7l-8.1-7.8A4.8 4.8 0 0 1 10.7 6L12 7.3 13.3 6a4.8 4.8 0 0 1 6.8 6.9Z"/>'));
  const slot=(root,prefix,index,...args)=>control(root,args[0],prefix+" ek-fixed-slot-"+index,args[1],args[2]);
  const upperLink=(label,href,callback)=>{const el=control(links,label,"ek-fixed-top-control ek-fixed-top-link",href,callback);el.textContent=label;return el;};
  upperLink("トップ",home);
  upperLink("カテゴリー",home+"#category");
  const allButton=upperLink("全商品",null,()=>openProducts("全商品"));
  allButton.setAttribute("aria-haspopup","dialog");
  upperLink("ランキング",home+"#ranking");
  const lowerSlot=(index,label,href,callback)=>{
    const link=slot(lower,"ek-fixed-bottom-link",index,label,href,callback);
    const text=make("span","ek-fixed-bottom-label");
    text.setAttribute("aria-hidden","true");
    text.textContent=label;link.append(text);
  };
  lowerSlot(0,"ホーム",home);
  lowerSlot(1,"探す",null,()=>input.focus());
  lowerSlot(2,"お気に入り",null,()=>openProducts("お気に入り","",true));
  lowerSlot(3,"もっと見る",null,openMore);
  const dialog=make("dialog","ek-fixed-dialog"),title=make("h2"),content=make("div"),close=make("button","ek-fixed-dialog-close","閉じる");
  title.id="ek-fixed-dialog-title";dialog.setAttribute("aria-labelledby",title.id);
  close.type="button";close.textContent="閉じる";close.addEventListener("click",()=>dialog.close());
  dialog.append(close,title,content);
  document.body.prepend(make("div","ek-fixed-spacer-top"),top);
  document.body.append(make("div","ek-fixed-spacer-bottom"),bottom,dialog);
  document.documentElement.classList.add("ek-fixed-menu");

  const show=(label)=>{title.textContent=label;content.replaceChildren();if(!dialog.open)dialog.showModal();};
  const note=(message)=>{const p=make("p");p.textContent=message;content.append(p);};
  const list=()=>{const ul=make("ul","ek-fixed-panel-list");content.append(ul);return ul;};
  const add=(ul,name,href,onClick)=>{
    const li=make("li"),el=make(href?"a":"button","ek-fixed-result");
    el.textContent=name;if(href)el.href=href;else{el.type="button";el.addEventListener("click",onClick);}
    li.append(el);ul.append(li);return el;
  };
  const sources=[["ekuboCharacterCatalog","character-catalog.js","character"],["ekuboGenreCatalog","genre-catalog.js","shared"],["ekuboBeautyCatalog","cosme-catalog.js","shared"],["ekuboContactLensCatalog","contact-lenses-catalog.js","shared"]];
  let catalogs;
  function loadCatalogs(){
    if(catalogs)return catalogs;
    return (catalogs=Promise.all(sources.map(([key,src,type])=>new Promise(resolve=>{
      if(Array.isArray(window[key]?.products)){resolve({type,rows:window[key].products});return}
      const script=make("script");script.src=src;
      script.onload=()=>resolve({type,rows:window[key]?.products||[]});script.onerror=()=>resolve({type,rows:[],failed:true});
      document.head.append(script);
    }))));
  }
  const text=p=>String(p??"").normalize("NFKC").toLocaleLowerCase("ja").trim();
  const date=p=>Date.parse(p.addedAt||p.registeredAt||p.createdAt||"")||0;
  const approved=p=>p&&(p.name||p.title)&&p.sample!==true&&p.preview!==true&&p.published!==false;
  const keyFor=type=>type==="character"?"ekubo.character-products.favorites.v1":"ekubo.favorites.v1";
  const saved=type=>{try{const ids=JSON.parse(localStorage.getItem(keyFor(type)));return new Set(Array.isArray(ids)?ids.map(String):[])}catch{return new Set()}};
  let sequence=0;
  dialog.addEventListener("close",()=>{sequence++;});
  async function openProducts(label,q="",favorites=false){
    const seq=++sequence;
    show(label);note("商品を読み込んでいます。");
    const rows=await loadCatalogs();
    if(seq!==sequence||!dialog.open)return;
    content.replaceChildren();
    const search=text(q).split(/\s+/).filter(Boolean),seen=new Set(), results=[];
    for(const {type,rows:products} of rows){
      const favorited=favorites?saved(type):null;
      for(const p of products){
        if(!approved(p)||favorited&&!favorited.has(String(p.id)))continue;
        const id=type+":"+String(p.id??p.name??p.title);
        if(seen.has(id)||!search.every(term=>text([p.name,p.title,p.brand,p.character,p.characters,p.tags,p.genre].flat().join(" ")).includes(term)))continue;
        seen.add(id);results.push(p);
      }
    }
    if(!results.length){
      note(rows.some(x=>x.failed)?"商品情報を一部読み込めませんでした。":favorites?"お気に入りの商品はまだありません。":search.length?"該当する商品がありません。":"現在掲載中の商品はありません。");return;
    }
    const ul=list();
    for(const p of results.sort((a,b)=>date(b)-date(a)))add(ul,p.name||p.title,null,()=>openDetails(p,label,q,favorites));
  }
  function toHttps(value,localImage=false){
    if(typeof value!=="string"||!value.trim())return null;
    try{
      const u=localImage?new URL(value,location.href):new URL(value);
      if(u.username||u.password)return null;
      if(u.protocol==="https:"||localImage&&u.origin===location.origin&&/\.(?:png|jpe?g|webp|avif|gif)$/i.test(u.pathname))return u;
    }catch{}
    return null;
  }
  function openDetails(p,label,q,favorites){
    show(p.name||p.title);
    const photo=toHttps(p.image||p.imageUrl||p.images?.[0],true);
    if(photo){const img=make("img","ek-fixed-photo");img.src=photo.href;img.alt=p.name||p.title;content.append(img);}
    if(p.description)note(p.description);
    const ul=list(),seen=new Set();
    for(const raw of [p.rakutenAffiliateUrl,p.rakutenUrl,p.rakuten,p.affiliateUrl,p.amazonAffiliateUrl,p.amazonUrl,p.amazon,p.url]){
      const u=toHttps(raw);if(!u||seen.has(u.href))continue;seen.add(u.href);
      const host=u.hostname,name=/(^|\.)rakuten\.co\.jp$|^a\.r10\.to$/.test(host)?"楽天市場で見る":/(^|\.)amazon\.(co\.jp|com)$|^amzn\.to$|^link\.amazon$/.test(host)?"Amazonで見る":"商品情報を見る";
      const link=add(ul,name,u.href);link.target="_blank";link.rel="noopener sponsored";
    }
    add(ul,"一覧に戻る",null,()=>openProducts(label,q,favorites));
  }
  function openMore(){
    ++sequence;show("もっと見る");
    const ul=list();add(ul,"トップ",home);add(ul,"カテゴリー",home+"#category");add(ul,"全商品",null,()=>openProducts("全商品"));add(ul,"ランキング",home+"#ranking");
  }
})();
