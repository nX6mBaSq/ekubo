(() => {
"use strict";
const sets={"items":[["リップ","リップ|口紅|グロス|ティント","lip"],["アイメイク","アイメイク|アイシャドウ|アイパレット|マスカラ|アイライナー|眉","eye-makeup"],["ベースメイク","ベースメイク|ファンデ|化粧下地|コンシーラー","base-makeup"],["チーク","チーク|ブラッシュ","cheek"],["スキンケア","スキンケア|化粧水|美容液|乳液|洗顔|クレンジング|シートマスク","skincare"],["ヘアケア","ヘアケア|ヘアミルク|シャンプー|ヘアオイル","haircare"],["香水・フレグランス","香水|フレグランス","fragrance"],["ボディケア","ボディケア|ハンドクリーム|ボディクリーム","bodycare"],["ネイル","ネイル|マニキュア","nail"],["カラコン","カラコン|カラーコンタクト","contact-lens"],["美容グッズ","美容グッズ|美顔器|ブラシ|パフ","beauty-tools"],["コスメセット","コスメセット|コスメ福袋|メイクセット","cosme-sets"]],"brands":[["JILL STUART","jill stuart|ジルスチュアート","jill-stuart"],["CANMAKE","canmake|キャンメイク","canmake"],["CEZANNE","cezanne|セザンヌ","cezanne"],["rom&nd","rom&nd|ロムアンド","romand"],["dasique","dasique|デイジーク","dasique"],["Flower Knows","flower knows|フラワーノーズ","flower-knows"],["CipiCipi","cipicipi|シピシピ","cipicipi"],["ETUDE","etude|エチュード","etude"],["CLIO","clio|クリオ","clio"],["MAJOLICA MAJORCA","majolica majorca|マジョリカ マジョルカ|マジョマジョ","majolica-majorca"],["Dior","dior|ディオール","dior"],["その他のブランド","","other"]]};
const preview=document.body.hasAttribute("data-scroll-preview"), config=preview?{rakutenClickTotals:window.ekuboCosmePreview?.demoTotals||{}}:(window.ekuboBeautyCatalog||{});
const params=new URLSearchParams(location.search), type=params.has("brand")?"brands":"items", requested=params.get(type==="brands"?"brand":"genre");
const extra=Array.isArray(config.extraGenres)?config.extraGenres:[];
for(const x of extra){if(!x||typeof x.slug!=="string"||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.slug)||typeof x.label!=="string"||!x.label.trim()||x.label.length>40||sets.items.some(r=>r[2]===x.slug))continue;sets.items.push([x.label.trim(),Array.isArray(x.keywords)?x.keywords.filter(y=>typeof y==="string"&&y.trim()).join("|"):"",x.slug]);}
const previewBrand=type==="brands"?(sets.brands.find(row=>row[2]===requested&&row[2]!=="other")?.[0]||"ブランド名"):"ブランド名";
const supplemental=preview?(window.ekuboCosmePreview?.products??Array.from({length:18},(_,i)=>({id:"preview-"+(i+1),brand:previewBrand,name:"確認用 "+String(i+1).padStart(2,"0"),genres:sets.items.map(row=>row[2]),sale:i%3===0,limited:i%3===1,collab:i%3===2}))):Array.isArray(config.products)?config.products:[];
const normal=s=>String(s??"").normalize("NFKC").toLocaleLowerCase("ja").replace(/\s+/g,"");
const matches=(s,re)=>Boolean(re)&&re.split("|").some(x=>normal(s).includes(normal(x)));
const brandRows=sets.brands.slice(0,-1), setting=sets[type].find(x=>x[2]===requested);
const contactRoute=type==="items"&&requested==="contact-lens";
const custom=type==="brands"&&!setting&&requested?.length<=80&&supplemental.some(p=>normal(p?.brand)===normal(requested))?requested:"";
const heading=document.querySelector("#title"), q=document.querySelector("#query");
const name=setting?.[0]||custom||"コスメ・美容";
heading.textContent=contactRoute?name:name+"から探す";
if(setting?.[2]!=="lip")heading.className="title";
if(!contactRoute&&setting?.[2]!=="lip"){
 heading.classList.add("localized");
 const units=[...heading.textContent].reduce((n,c)=>n+(/[\u0020-\u007e]/.test(c)?(c===" "?.34:.64):1),0);
 heading.style.setProperty("--title-size",Math.min(5.65,44/units)+"cqw");
 const hint=name+(type==="items"?"・ブランドを検索":"の商品を検索");
 document.querySelector(".search").classList.add("localized");
 document.querySelector('label[for="query"]').textContent=hint+"（商品名・ブランド名）";
 q.placeholder="この一覧の商品を検索";
}
document.querySelector(".search").classList.add("localized");
q.placeholder="この一覧の商品を検索";
document.title=heading.textContent+(preview?"（確認用）":"")+"｜えくぼの可愛いもの図鑑";
const catalogBack=(type==="brands"?"cosme-brands.html":"cosme.html")+"?v=20261215-cosme-autopreview";
document.querySelector("#back").href=preview&&params.get("source")!=="catalog"?"cosme-preview-index.html?v=20261215-cosme-full-preview#"+(type==="brands"?"brands":"genres"):catalogBack;
const footerBack=document.querySelector("#footer-back");
if(footerBack)footerBack.href=document.querySelector("#back").href;
const rail=document.querySelector("#track"),order=document.querySelector("#order"),empty=document.querySelector("#empty"),status=document.querySelector("#result-status");
const favoriteKey="ekubo.favorites.v1";
function readFavorites(){try{const data=JSON.parse(localStorage.getItem(favoriteKey));return new Set(Array.isArray(data)?data.map(String):[])}catch{return new Set()}}
const favorites=readFavorites();
const href=value=>{if(typeof value!=="string"||!value)return "";try{const u=new URL(value,location.href);return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch{return ""}};
function affiliate(value,shop){const target=href(value);if(!target)return "";const u=new URL(target),host=u.hostname;if(shop==="rakuten")return ["a.r10.to","hb.afl.rakuten.co.jp","r10.to"].includes(host)?target:"";return host==="amzn.to"||(["www.amazon.co.jp","amazon.co.jp","www.amazon.com","amazon.com"].includes(host)&&u.searchParams.has("tag"))?target:"";}
const validId=id=>/^[a-zA-Z0-9._:-]{1,120}$/.test(id);
const input=preview?supplemental:[...((typeof items!=="undefined"&&Array.isArray(items))?items.filter(p=>Number(p.category)===1&&(p.affiliateUrl||p.rakutenAffiliateUrl||p.amazonAffiliateUrl)):[]),...supplemental];
const aliases={ "jill-stuart":["JILL STUART Beauty","ジルスチュアート ビューティ"], etude:["ETUDE HOUSE","エチュードハウス"], dior:["Christian Dior","クリスチャンディオール"], romand:["romand","rom and"] };
const exactBrand=(brand,row)=>[row[0],row[2],...row[1].split("|"),...(aliases[row[2]]||[])].some(x=>x&&normal(brand)===normal(x));
const brandSlug=p=>brandRows.find(row=>exactBrand(p.brand,row))?.[2]||"other";
const inferRules={
 lip:/リップ|口紅|グロス|ティント|ルージュ|lipstick|lipgloss|liptint/,
 "eye-makeup":/アイメイク|アイシャド[ウー]|アイパレット|マスカラ|アイライナ[ー]?|アイブロウ|眉マスカラ|eyeshadow|mascara|eyeliner|eyebrow/,
 "base-makeup":/ベースメイク|ファンデ|化粧下地|コンシーラ[ー]?|フェイスパウダ[ー]?|ルースパウダ[ー]?|bbクリーム|ccクリーム|foundation|concealer/,
 cheek:/チーク|ブラッシュ|cheek|blush/,
 skincare:/スキンケア|化粧水|美容液|乳液|洗顔|クレンジング|シートマスク|フェイスクリーム|フェイスマスク|トナー|serum|skincare/,
 haircare:/ヘアケア|ヘアミルク|シャンプー|ヘアオイル|ヘアマスク|コンディショナー|ヘアトリートメント|shampoo|hairoil/,
 fragrance:/香水|フレグランス|オードトワレ|オードパルファム|練り香水|eau?de(?:parfum|toilette)|perfume/,
 bodycare:/ボディケア|ハンドクリーム|ボディクリーム|ボディミルク|ボディソープ|ボディスクラブ|ボディローション|bodylotion|handcream/,
 nail:/ネイル|マニキュア|ペディキュア|nailpolish/,
 "contact-lens":/カラコン|カラーコンタクト|カラーレンズ|contactlens/,
 "beauty-tools":/美容グッズ|美顔器|メイクブラシ|化粧ブラシ|アイラッシュカーラー|ビューラー|パフ|メイクスポンジ|化粧スポンジ|makeupbrush/,
 "cosme-sets":/コスメセット|コスメ福袋|メイクセット|メイクアップキット|コスメキット/
};
function classify(p){
 const authored=p.genres??p.genre??p.kind;
 const raw=(Array.isArray(authored)?authored:[authored]).filter(x=>typeof x==="string"&&x.trim());
 const explicit=sets.items.filter(row=>raw.some(v=>[row[0],row[2],...row[1].split("|")].some(t=>t&&normal(v)===normal(t)))).map(row=>row[2]);
 if(explicit.length)return explicit;
 const title=normal(p.name), description=normal(p.kind);
 const ids=sets.items.filter(row=>{const r=inferRules[row[2]];return r?(r.test(title)||r.test(description)):matches(title,row[1]);}).map(row=>row[2]);
 // A clearly named tool/set is not the consumable mentioned in its name.
 if(ids.includes("beauty-tools")&&/美顔器|ブラシ|ビューラー|カーラー|パフ|スポンジ/.test(title))return ["beauty-tools"];
 if(ids.includes("cosme-sets"))return ["cosme-sets"];
 return ids.length===1?ids:[];
}
const seen=new Map(), keys=new Set();
for(const [i,p] of input.entries()){
 if(!p||p.sample===true||!p.name||!p.brand)continue;
 const id=validId(String(p.id??""))?String(p.id):"beauty-"+i;
 const canonical=brandSlug(p);
 const key=[canonical==="other"?p.brand:canonical,p.name,p.variant].map(normal).join("|");if(seen.has(id)||keys.has(key))continue;
 const compat=p.genres||p.genre||p.kind||[];
 const legacy=(Array.isArray(compat)?compat:[compat]).map(normal);
 keys.add(key);seen.set(id,{...p,id,index:i,added:Date.parse(p.addedAt||p.publishedAt||"")||0,genres:classify(p),legacy,brandSlug:canonical,image:href(p.image||p.photo),rakuten:affiliate(p.rakutenAffiliateUrl||p.affiliateUrl,"rakuten"),amazon:affiliate(p.amazonAffiliateUrl||p.amazonUrl,"amazon")});
}
const inScope=p=>{
 if(custom)return normal(p.brand)===normal(custom);
 if(!setting)return true;
 const [label,re,slug]=setting;
 if(type==="brands")return p.brandSlug===slug;
 if(contactRoute)return p.legacy.includes(normal(slug))||p.legacy.includes(normal(label))||(!p.legacy.length&&matches(p.name,re));
 return p.genres.includes(slug);
};
if(!preview&&!contactRoute&&setting&&Array.isArray(config.products)&&![...seen.values()].some(inScope)){
 const param=type==="brands"?"brand":"genre";
 // The catalog stays real-only. A noindex layout preview is used until this list has real products.
 location.replace("cosme-scroll-preview.html?"+param+"="+encodeURIComponent(setting[2])+"&source=catalog&v=20261215-cosme-footer-nav");
 return;
}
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
const previewEntry=!preview&&!contactRoute?document.querySelector("#preview-entry"):null;
if(previewEntry&&setting){
 const target=previewEntry.querySelector("a"), param=type==="brands"?"brand":"genre";
 target.href="cosme-scroll-preview.html?"+param+"="+encodeURIComponent(setting[2])+"&v=20261215-cosme-full-preview";
}
let filter="all", pool=[],cursor=0,observer;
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
 art.append(photo,favorite,info,actions);if(!actions.matches(".dynamic,.none,.unlinked")){const lettering=document.createElement("div");lettering.className="ek-art-type ek-type-shop-link";lettering.setAttribute("aria-hidden","true");lettering.innerHTML="<ek-paper class=\"ek-type-paper\" style=\"left:29.76190%;top:85.22727%;width:52.67857%;height:7.95455%;background:linear-gradient(#c35152,#c25354,#b35656,#bf5253,#c34b4f)\"></ek-paper><ek-label class=\"ek-type-label\" style=\"left:56.69643%;top:89.20455%;font-size:5.24777cqw;color:#ffeae1\">楽天市場で見る ↗ ad</ek-label>";art.append(lettering);}return art;
}
const newest=(a,b)=>b.added-a.added||a.index-b.index;
function appendBatch(){
 if(cursor>=pool.length)return;observer?.disconnect();
 const batch=document.createDocumentFragment();for(const p of pool.slice(cursor,cursor+6))batch.append(card(p));
 cursor=Math.min(pool.length,cursor+6);rail.append(batch);
 if(cursor<pool.length&&rail.lastElementChild)observer?.observe(rail.lastElementChild);
}
if("IntersectionObserver" in window)observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))appendBatch()},{root:null,rootMargin:"0px 0px 160px 0px",threshold:.15});
// Keep viewport-based loading active even if the observer callback is delayed.
window.addEventListener("scroll",()=>{
 if(!rail.hidden&&cursor<pool.length&&rail.lastElementChild?.getBoundingClientRect().top<=window.innerHeight+160)appendBatch();
},{passive:true});
function render(){
 observer?.disconnect();rail.replaceChildren();rail.scrollLeft=0;cursor=0;
 const scoped=[...seen.values()].filter(inScope);
 if(previewEntry)previewEntry.hidden=scoped.length>0||filter!=="all"||Boolean(normal(q.value))||order.value!=="new";
 pool=scoped.filter(matchFilter);
 pool.sort(order.value==="popular"&&statsReady?(a,b)=>(counts.get(b.id)??0)-(counts.get(a.id)??0)||newest(a,b):newest);
 const popular=order.value==="popular"&&!statsReady;
 empty.hidden=pool.length!==0&& !popular;empty.textContent=popular?(statsFailed?"サイト全体のクリック集計を取得できませんでした。":endpoint?"クリック集計を読み込んでいます。":"サイト全体のクリック集計は未接続です。"):"現在掲載中の商品はありません。";
 rail.hidden=pool.length===0||popular; if(!rail.hidden)appendBatch();
 status.textContent=empty.hidden?"表示を更新しました。":empty.textContent;
}
for(const b of document.querySelectorAll("[data-f]"))b.addEventListener("click",()=>{filter=b.dataset.f;for(const f of document.querySelectorAll("[data-f]"))f.setAttribute("aria-pressed",String(f===b));render()});
q.addEventListener("input",render);document.querySelector("form.search").addEventListener("submit",e=>{e.preventDefault();render()});
order.addEventListener("change",()=>{order.dataset.order=order.value;render()});render();
if(endpoint)fetch(endpoint+"/counts",{credentials:"omit",cache:"no-store",headers:{Accept:"application/json"}}).then(r=>{if(!r.ok)throw Error("counts unavailable");return r.json()}).then(x=>{loadCounts(x.counts??x);statsReady=true;if(order.value==="popular")render()}).catch(()=>{statsFailed=true;if(order.value==="popular")render()});
})();