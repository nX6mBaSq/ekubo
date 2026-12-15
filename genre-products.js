(() => {
"use strict";
const params=new URLSearchParams(location.search), all=window.ekuboGenreLists||{}, group=params.get("group"), config=all[group]||null;
const type=params.has("brand")?"brands":"items", raw=params.get(type==="brands"?"brand":"item");
const index=raw!==null&&/^\d+$/.test(raw)?Number(raw):-1;
const rows=config?.[type]||[], current=rows[index], byBrand=type==="brands"||params.get("from")==="brands";
const name=current?.[0]||config?.label||"商品一覧", heading=document.querySelector("#title"), q=document.querySelector("#query");
heading.textContent=config?name+"から探す":name;
const hint=name+(type==="brands"?"の商品を検索":"・ブランドを検索");
q.placeholder=hint;document.querySelector('label[for="query"]').textContent=hint;
const units=[...heading.textContent].reduce((n,c)=>n+(/[\u0020-\u007e]/.test(c)?(c===" "?.34:.64):1),0);
heading.style.setProperty("--title-size",Math.min(5.65,44/units)+"cqw");
document.title=heading.textContent+"｜えくぼの可愛いもの図鑑";
const back=config?group+(byBrand&&config.brands?"-brands":"")+".html?v=20261215-six-lists":"./#top";
document.querySelector("#back").href=back;document.querySelector("#footer-back").href=back;
const rail=document.querySelector("#track"),order=document.querySelector("#order"),empty=document.querySelector("#empty"),status=document.querySelector("#result-status");
const normal=x=>String(x??"").normalize("NFKC").toLocaleLowerCase("ja").replace(/\s+/g,"");
const includes=(s,re)=>Boolean(re)&&re.split("|").some(x=>x&&normal(s).includes(normal(x)));
const exact=(s,row)=>[row[0],...row[1].split("|")].some(x=>x&&normal(s)===normal(x));
const selectorMatches=(p,row)=>type==="brands"?exact(p.brand,row):([p.genre,p.kind,...(Array.isArray(p.genres)?p.genres:[])].some(x=>exact(x,row))||includes(p.name,row[1]));
const inScope=p=>!current||(current[1]?selectorMatches(p,current):!rows.some(row=>row[1]&&selectorMatches(p,row)));
const href=value=>{if(typeof value!=="string"||!value)return "";try{const u=new URL(value,location.href);return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch{return ""}};
function affiliate(value,shop){const u=href(value);if(!u)return "";const host=new URL(u).hostname;if(shop==="rakuten")return ["a.r10.to","hb.afl.rakuten.co.jp","r10.to"].includes(host)?u:"";return host==="amzn.to"||(["amazon.co.jp","www.amazon.co.jp","amazon.com","www.amazon.com"].includes(host)&&new URL(u).searchParams.has("tag"))?u:"";}
const productData=typeof items!=="undefined"&&Array.isArray(items)?items:[];
const extras=Array.isArray(window.ekuboGenreCatalog?.products)?window.ekuboGenreCatalog.products:[];
const known=new Set();
const actual=config?[...extras,...productData].filter(p=>p?.name&&p.sample!==true&&(Number(p.category)===config.id||p.category===group)&&(p.image||p.photo||p.url||p.affiliateUrl||p.rakutenAffiliateUrl||p.amazonAffiliateUrl)&&inScope(p)).flatMap((p,index)=>{
 const id=group+"-"+String(p.id??index), key=[p.brand,p.name,p.variant].map(normal).join("|");if(known.has(key)||known.has(id))return [];known.add(key);known.add(id);
 return [{...p,id,brand:p.brand||"",index,added:Date.parse(p.addedAt||p.publishedAt||"")||0,rakuten:affiliate(p.rakutenAffiliateUrl||p.affiliateUrl,"rakuten"),amazon:affiliate(p.amazonAffiliateUrl,"amazon"),url:href(p.url||p.affiliateUrl),image:href(p.image||p.photo)}];
}):[];
const preview=Boolean(config)&&!actual.length;
const prefixes=["リボンの","やわらかカラーの","小花柄の","パール風の","淡色の","クラシカルな","シンプルな","小さめの"];
const groupSample=(label)=>label.replace(/（[^）]+）/g,"").split("・")[0];
const examples=preview?Array.from({length:24},(_,i)=>{
 const item=type==="items"&&current?current[0]:config.items[i%config.items.length][0];
 const brand=type==="brands"&&current&&current[1]?current[0]:(config.brands?.filter(x=>x[1])[i%(config.brands.length-1)]?.[0]||"見本ブランド");
 return {id:"example-"+group+"-"+i,name:prefixes[i%prefixes.length]+groupSample(item)+" "+String(i+1).padStart(2,"0"),brand,index:i,added:24-i,sale:i%3===0,new:i%3!==1,collab:i%4===1};
}):[];
const currentData=preview?examples:actual;
document.querySelector("#genre-preview-note").hidden=!preview;
const favoriteKey="ekubo.favorites.v1";
let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem(favoriteKey))||[]);}catch{}
const countKey="ekubo.genre-local-clicks.v1";let counts={};try{counts=JSON.parse(localStorage.getItem(countKey))||{}}catch{}
function clickRecord(p){if(preview)return;counts[p.id]=(Number(counts[p.id])||0)+1;try{localStorage.setItem(countKey,JSON.stringify(counts))}catch{}}
let filter=["all","sale","limited","collab"][Number(params.get("filter"))]||"all",pool=[],cursor=0,observer;
for(const b of document.querySelectorAll("[data-f]"))b.setAttribute("aria-pressed",String(b.dataset.f===filter));
const matchFilter=p=>{
 if(!normal(p.name).includes(normal(q.value))&&!normal(p.brand).includes(normal(q.value)))return false;
 const m=[p.status,p.tags].filter(Boolean).join(" ");
 return ({all:true,sale:p.sale===true||/セール|割引|sale/i.test(m),limited:p.new===true||/new|新作|新着|本日発売/i.test(m),collab:p.collab===true||/コラボ/.test(m)})[filter];
};
const sprite=(el,x,y,w,h)=>{el.style.setProperty("--sprite-size",768/w*100+"% "+1536/h*100+"%");el.style.setProperty("--sprite-pos",x/(768-w)*100+"% "+y/(1536-h)*100+"%");};
function link(p,shop,cls){
 const a=document.createElement("a");a.className=cls;a.href=p[shop];a.target="_blank";a.rel="sponsored noopener";
 a.setAttribute("aria-label",p.name+"を"+(shop==="rakuten"?"楽天市場":shop==="amazon"?"Amazon":"商品ページ")+"で見る"+(shop==="url"?"":"（広告）"));
 if(shop==="rakuten"){a.addEventListener("click",()=>clickRecord(p));a.addEventListener("auxclick",e=>{if(e.button===1)clickRecord(p)});}
 return a;
}
function card(p){
 const art=document.createElement("article");art.className="card sprite";art.dataset.productId=p.id;art.setAttribute("aria-label",p.name);sprite(art,43,513,336,352);
 const shop=p.rakuten?"rakuten":p.amazon?"amazon":p.url?"url":"",photo=shop?link(p,shop,"photo"):document.createElement("div");photo.className="photo";
 if(p.image){const img=document.createElement("img");img.alt=p.name;img.src=p.image;img.loading="lazy";img.decoding="async";photo.append(img);}
 const favorite=document.createElement("button");favorite.type="button";favorite.className="fav sprite";sprite(favorite,292,532,39,38);favorite.setAttribute("aria-label",p.name+"をお気に入り");favorite.setAttribute("aria-pressed",String(favorites.has(p.id)));
 favorite.addEventListener("click",()=>{if(favorites.has(p.id))favorites.delete(p.id);else favorites.add(p.id);try{if(!preview)localStorage.setItem(favoriteKey,JSON.stringify([...favorites]))}catch{}favorite.setAttribute("aria-pressed",String(favorites.has(p.id)));});
 const info=document.createElement("div");info.className="label";
 for(const key of ["brand","name"]){const text=document.createElement("p");text.className=key;text.textContent=p[key];text.title=p[key];info.append(text);}
 const actions=document.createElement("div");actions.className="actions";
 if(p.rakuten&&!p.amazon){const a=link(p,"rakuten","retailer"),t=document.createElement("span");t.className="sr";t.textContent="楽天市場で見る ↗ ad";a.append(t);actions.append(a);}
 else if(p.amazon){actions.classList.add("dynamic");for(const k of ["rakuten","amazon"]){if(!p[k])continue;const a=link(p,k,"retailer");a.textContent=(k==="rakuten"?"楽天市場":"Amazon")+"で見る ↗ ad";actions.append(a);}}
 else if(p.url){actions.classList.add("dynamic");const a=link(p,"url","retailer");a.textContent="商品詳細を見る ↗";actions.append(a);}
 else if(preview){const label=document.createElement("span");label.className="sr";label.textContent="楽天市場で見る（確認用・リンクなし）";actions.append(label);}
 else actions.classList.add("unlinked");
 art.append(photo,favorite,info,actions);return art;
}

const newest=(a,b)=>b.added-a.added||a.index-b.index;
function appendBatch(){
 if(cursor>=pool.length)return;observer?.disconnect();
 const batch=document.createDocumentFragment();for(const p of pool.slice(cursor,cursor+6))batch.append(card(p));
 cursor=Math.min(pool.length,cursor+6);rail.append(batch);
 if(cursor<pool.length&&rail.lastElementChild)observer?.observe(rail.lastElementChild);
}
if("IntersectionObserver" in window)observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))appendBatch()},{root:rail,rootMargin:"0px 120px 0px 0px",threshold:.15});

function render(){
 observer?.disconnect();rail.replaceChildren();rail.scrollLeft=0;cursor=0;pool=currentData.filter(matchFilter);
 pool.sort(order.value==="popular"?(a,b)=>(preview?(b.index*11%23)-(a.index*11%23):(Number(counts[b.id])||0)-(Number(counts[a.id])||0))||newest(a,b):newest);
 empty.hidden=pool.length>0;empty.textContent=config?"該当する商品はありません。":"商品一覧が見つかりませんでした。";
 rail.hidden=!pool.length;if(!rail.hidden)appendBatch();
 status.textContent=empty.hidden?(order.value==="popular"&&!preview?"この端末のクリックで並び替えました。":"表示を更新しました。"):empty.textContent;
}
rail.addEventListener("scroll",()=>{if(rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-100)appendBatch();},{passive:true});
rail.addEventListener("keydown",e=>{if(e.target!==rail||!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();const c=rail.firstElementChild;if(c)rail.scrollBy({left:(e.key==="ArrowRight"?1:-1)*(c.getBoundingClientRect().width+10),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});});
for(const b of document.querySelectorAll("[data-f]"))b.addEventListener("click",()=>{filter=b.dataset.f;for(const f of document.querySelectorAll("[data-f]"))f.setAttribute("aria-pressed",String(f===b));render()});
q.addEventListener("input",render);document.querySelector("form.search").addEventListener("submit",e=>{e.preventDefault();render()});
order.addEventListener("change",()=>{order.dataset.order=order.value;render()});render();

})();