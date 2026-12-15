(() => {
"use strict";
const sets={"items":[["リップ","リップ|口紅|グロス|ティント","lip"],["アイメイク","アイメイク|アイシャドウ|アイパレット|マスカラ|アイライナー|眉","eye-makeup"],["ベースメイク","ベースメイク|ファンデ|化粧下地|コンシーラー","base-makeup"],["チーク","チーク|ブラッシュ","cheek"],["スキンケア","スキンケア|化粧水|美容液|乳液|洗顔|クレンジング|シートマスク","skincare"],["ヘアケア","ヘアケア|ヘアミルク|シャンプー|ヘアオイル","haircare"],["香水・フレグランス","香水|フレグランス","fragrance"],["ボディケア","ボディケア|ハンドクリーム|ボディクリーム","bodycare"],["ネイル","ネイル|マニキュア","nail"],["カラコン","カラコン|カラーコンタクト","contact-lens"],["美容グッズ","美容グッズ|美顔器|ブラシ|パフ","beauty-tools"],["コスメセット","コスメセット|コスメ福袋|メイクセット","cosme-sets"]],"brands":[["JILL STUART","jill stuart|ジルスチュアート","jill-stuart"],["CANMAKE","canmake|キャンメイク","canmake"],["CEZANNE","cezanne|セザンヌ","cezanne"],["rom&nd","rom&nd|ロムアンド","romand"],["dasique","dasique|デイジーク","dasique"],["Flower Knows","flower knows|フラワーノーズ","flower-knows"],["CipiCipi","cipicipi|シピシピ","cipicipi"],["ETUDE","etude|エチュード","etude"],["CLIO","clio|クリオ","clio"],["MAJOLICA MAJORCA","majolica majorca|マジョリカ マジョルカ|マジョマジョ","majolica-majorca"],["Dior","dior|ディオール","dior"],["その他のブランド","","other"]]}, preview=document.body.hasAttribute("data-scroll-preview"), config=preview?{}:(window.ekuboBeautyCatalog||{}), supplemental=preview?Array.from({length:36},(_,i)=>({id:"preview-"+(i+1),brand:"ブランド名",name:"確認用 "+String(i+1).padStart(2,"0"),genre:"lip",sale:i%3===0,limited:i%3===1,collab:i%3===2})):Array.isArray(config.products)?config.products:[];
const params=new URLSearchParams(location.search), type=params.has("brand")?"brands":"items", requested=params.get(type==="brands"?"brand":"genre");
const normal=s=>String(s??"").normalize("NFKC").toLocaleLowerCase("ja").replace(/\s+/g,"");
const matches=(s,re)=>Boolean(re)&&re.split("|").some(x=>normal(s).includes(normal(x)));
const brandRows=sets.brands.slice(0,-1), setting=sets[type].find(x=>x[2]===requested);
const custom=type==="brands"&&!setting&&requested?.length<=80&&supplemental.some(p=>normal(p?.brand)===normal(requested))?requested:"";
const heading=document.querySelector("#title");heading.textContent=setting?.[2]==="lip"?"リップから探す":setting?.[0]||custom||"コスメ・美容";if(setting?.[2]!=="lip")heading.className="title";
document.title=heading.textContent+"｜えくぼの可愛いもの図鑑";
document.querySelector("#back").href=(type==="brands"?"cosme-brands.html":"cosme.html")+"?v=20261215-cosme-list";
const rail=document.querySelector("#track"),order=document.querySelector("#order"),empty=document.querySelector("#empty"),status=document.querySelector("#result-status"),q=document.querySelector("#query");
const favoriteKey="ekubo.favorites.v1";
function readFavorites(){try{const data=JSON.parse(localStorage.getItem(favoriteKey));return new Set(Array.isArray(data)?data.map(String):[])}catch{return new Set()}}
const favorites=readFavorites();
const href=value=>{if(typeof value!=="string"||!value)return "";try{const u=new URL(value,location.href);return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch{return ""}};
function affiliate(value,shop){const target=href(value);if(!target)return "";const u=new URL(target),host=u.hostname;if(shop==="rakuten")return ["a.r10.to","hb.afl.rakuten.co.jp","r10.to"].includes(host)?target:"";return host==="amzn.to"||(["www.amazon.co.jp","amazon.co.jp","www.amazon.com","amazon.com"].includes(host)&&u.searchParams.has("tag"))?target:"";}
const validId=id=>/^[a-zA-Z0-9._:-]{1,120}$/.test(id);
const input=preview?supplemental:[...((typeof items!=="undefined"&&Array.isArray(items))?items.filter(p=>Number(p.category)===1&&(p.affiliateUrl||p.rakutenAffiliateUrl||p.amazonAffiliateUrl)):[]),...supplemental];
const seen=new Map(), keys=new Set();
for(const [i,p] of input.entries()){
 if(!p||p.sample===true||!p.name||!p.brand)continue;
 const id=validId(String(p.id??""))?String(p.id):"beauty-"+i;
 const key=[p.brand,p.name,p.variant].map(normal).join("|");if(seen.has(id)||keys.has(key))continue;
 const compat=p.genres||p.genre||p.kind||[];
 keys.add(key);seen.set(id,{...p,id,index:i,added:Date.parse(p.addedAt||p.publishedAt||"")||0,genres:(Array.isArray(compat)?compat:[compat]).map(normal),image:href(p.image||p.photo),rakuten:affiliate(p.rakutenAffiliateUrl||p.affiliateUrl,"rakuten"),amazon:affiliate(p.amazonAffiliateUrl||p.amazonUrl,"amazon")});
}
const inScope=p=>{
 if(custom)return normal(p.brand)===normal(custom);
 if(!setting)return true;
 const [label,re,slug]=setting;
 if(type==="brands")return slug==="other"?!brandRows.some(x=>matches(p.brand,x[1])):matches(p.brand,re);
 return p.genres.includes(normal(slug))||p.genres.includes(normal(label))||(!p.genres.length&&matches(p.name,re));
};
const counts=new Map();
function loadCounts(o){if(!o||typeof o!=="object"||Array.isArray(o))return;for(const [id,n] of Object.entries(o))if(seen.has(id)&&Number.isSafeInteger(n)&&n>=0)counts.set(id,n);}
loadCounts(config.rakutenClickTotals);
const endpoint=href(config.clickEndpoint).replace(/\/$/,"");
let statsFailed=false, statsReady=Object.keys(config.rakutenClickTotals||{}).length>0;
function clickRecord(p){
 if(!endpoint||!p.rakuten)return;
 const target=endpoint+"/click", body=JSON.stringify({id:p.id});
 fetch(target,{method:"POST",body,headers:{"Content-Type":"text/plain;charset=UTF-8"},credentials:"omit",keepalive:true}).catch(()=>{});
}
let filter="all", pool=[], observer;
const slots=new Map();
const matchFilter=p=>{
 if(!(normal(p.name).includes(normal(q.value))||normal(p.brand).includes(normal(q.value))))return false;
 const status=[p.status,p.tags].filter(Boolean).join(" ");
 return ({all:true,sale:p.sale===true||/セール|割引|sale/i.test(status),limited:p.limited===true||/限定/.test(status),collab:p.collab===true||/コラボ/.test(status)})[filter];
};
const sprite=(el,x,y,w,h)=>{el.style.setProperty("--sprite-size",768/w*100+"% "+1536/h*100+"%");el.style.setProperty("--sprite-pos",x/(768-w)*100+"% "+y/(1536-h)*100+"%");};
function link(p,shop,cls){
 const a=document.createElement("a");a.className=cls;a.href=p[shop];a.target="_blank";a.rel="sponsored noopener";
 a.setAttribute("aria-label",p.name+"を"+(shop==="rakuten"?"楽天市場":"Amazon")+"で見る（広告）");
 if(shop==="rakuten"){a.addEventListener("click",()=>clickRecord(p));a.addEventListener("auxclick",e=>{if(e.button===1)clickRecord(p)});}
 return a;
}
function card(p){
 const art=document.createElement("article");art.className="card sprite";art.dataset.productId=p.id;art.setAttribute("aria-label",p.name);sprite(art,43,513,336,352);
 const shop=p.rakuten?"rakuten":p.amazon?"amazon":"",photo=shop?link(p,shop,"photo"):document.createElement("div");photo.className="photo";
 if(p.image){const img=document.createElement("img");img.alt=p.name;img.src=p.image;img.loading="lazy";img.decoding="async";photo.append(img);}
 const favorite=document.createElement("button");favorite.type="button";favorite.className="fav sprite";sprite(favorite,292,532,39,38);favorite.setAttribute("aria-label",p.name+"をお気に入り");favorite.setAttribute("aria-pressed",String(favorites.has(p.id)));
 favorite.addEventListener("click",()=>{if(favorites.has(p.id))favorites.delete(p.id);else favorites.add(p.id);try{if(!preview)localStorage.setItem(favoriteKey,JSON.stringify([...favorites]))}catch{}favorite.setAttribute("aria-pressed",String(favorites.has(p.id)));});
 const info=document.createElement("div");info.className="label";
 for(const key of ["brand","name"]){const text=document.createElement("p");text.className=key;text.textContent=p[key];text.title=p[key];info.append(text);}
 const actions=document.createElement("div");actions.className="actions";
 if(p.rakuten&&!p.amazon){const a=link(p,"rakuten","retailer"),t=document.createElement("span");t.className="sr";t.textContent="楽天市場で見る ↗ ad";a.append(t);actions.append(a);}
 else if(p.amazon){actions.classList.add("dynamic");for(const k of ["rakuten","amazon"]){if(!p[k])continue;const a=link(p,k,"retailer");a.textContent=(k==="rakuten"?"楽天市場":"Amazon")+"で見る ↗ ad";actions.append(a);}}
 else if(preview){const label=document.createElement("span");label.className="sr";label.textContent="楽天市場で見る（確認用・リンクなし）";actions.append(label);}
 else actions.classList.add("unlinked");
 art.append(photo,favorite,info,actions);return art;
}
const newest=(a,b)=>b.added-a.added||a.index-b.index;
// Allocate stable positions in contiguous 2×2 groups, expanding right and down.
function cell(i){
 const tile=Math.floor(i/4), ring=Math.floor(Math.sqrt(tile)), side=tile-ring*ring;
 const blockRow=side<ring?side:ring, blockCol=side<ring?ring:side-ring;
 return [blockRow*2+Math.floor(i%4/2)+1,blockCol*2+(i%2)+1];
}
function hydrate(slot){
 const record=slots.get(slot);if(!record)return;
 slots.delete(slot);observer?.unobserve(slot);
 const [p,row,col]=record, node=card(p);
 node.style.gridRow=String(row);node.style.gridColumn=String(col);slot.replaceWith(node);
}
if("IntersectionObserver" in window)observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)hydrate(e.target)},{root:rail,rootMargin:"25% 25%",threshold:0});
function buildGrid(){
 const fragment=document.createDocumentFragment(), watch=[];
 for(const [i,p] of pool.entries()){
  const [row,col]=cell(i), node=i<4||!observer?card(p):document.createElement("div");
  node.style.gridRow=String(row);node.style.gridColumn=String(col);
  if(i>=4&&observer){node.className="card slot";node.setAttribute("aria-hidden","true");slots.set(node,[p,row,col]);watch.push(node);}
  fragment.append(node);
 }
 rail.append(fragment);for(const node of watch)observer.observe(node);
}
function render(){
 observer?.disconnect();slots.clear();rail.replaceChildren();rail.scrollLeft=0;rail.scrollTop=0;
 pool=[...seen.values()].filter(p=>inScope(p)&&matchFilter(p));
 pool.sort(order.value==="popular"&&statsReady?(a,b)=>(counts.get(b.id)??0)-(counts.get(a.id)??0)||newest(a,b):newest);
 const popular=order.value==="popular"&&!statsReady;
 empty.hidden=pool.length!==0&& !popular;empty.textContent=popular?(statsFailed?"サイト全体のクリック集計を取得できませんでした。":endpoint?"クリック集計を読み込んでいます。":"サイト全体のクリック集計は未接続です。"):"現在掲載中の商品はありません。";
 rail.hidden=pool.length===0||popular; if(!rail.hidden)buildGrid();
 status.textContent=empty.hidden?"表示を更新しました。":empty.textContent;
}
rail.addEventListener("keydown",e=>{
 const deltas={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
 if(e.target!==rail||!Object.hasOwn(deltas,e.key))return;
 const c=rail.firstElementChild;if(!c)return;e.preventDefault();
 const [x,y]=deltas[e.key],{width,height}=c.getBoundingClientRect(),style=getComputedStyle(rail);
 rail.scrollBy({left:x*(width+parseFloat(style.columnGap)),top:y*(height+parseFloat(style.rowGap)),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
});
for(const b of document.querySelectorAll("[data-f]"))b.addEventListener("click",()=>{filter=b.dataset.f;for(const f of document.querySelectorAll("[data-f]"))f.setAttribute("aria-pressed",String(f===b));render()});
q.addEventListener("input",render);document.querySelector("form.search").addEventListener("submit",e=>{e.preventDefault();render()});
order.addEventListener("change",()=>{order.dataset.order=order.value;render()});render();
if(endpoint)fetch(endpoint+"/counts",{credentials:"omit",cache:"no-store",headers:{Accept:"application/json"}}).then(r=>{if(!r.ok)throw Error("counts unavailable");return r.json()}).then(x=>{loadCounts(x.counts??x);statsReady=true;if(order.value==="popular")render()}).catch(()=>{statsFailed=true;if(order.value==="popular")render()});
})();