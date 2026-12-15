(() => {
"use strict";
const names={"color":{"brown":"ブラウン","beige":"ベージュ","black":"ブラック","gray":"グレー","hazel":"ヘーゼル","green":"グリーン","blue":"ブルー","pink":"ピンク"},"design":{"natural":"ナチュラル","no-rim":"フチなし","soft-rim":"ぼかしフチ","thin-rim":"細フチ","thick-rim":"太フチ","clear":"透明感"},"category":{"all":"すべて","sale":"SALEのみ","one-day":"ワンデー","monthly":"マンスリー","solution":"保存液・洗浄液","case":"カラコンケース"}}, ranges=[[0,12.9],[13,13.2],[13.3,13.5],[13.6,13.8],[13.9,14],[14.1,99]];
const normal=x=>String(x??"").normalize("NFKC").toLowerCase().replace(/\s+/g,"");
const arr=x=>Array.isArray(x)?x:x==null?[]:[x];
const keyOf=(labels,value)=>Object.keys(labels).find(key=>normal(value)===normal(key)||normal(value)===normal(labels[key]))||"";
const fields=(labels,array)=>new Set(arr(array).map(x=>keyOf(labels,x)).filter(Boolean));
const kindKeys=["one-day","monthly","solution","case"], accessory=kind=>kind==="solution"||kind==="case";
function kindFor(p){const raw=p.lensCategory??p.lensType??p.productCategory??p.type??p.category;const k=keyOf(names.category,raw);return kindKeys.includes(k)?k:"";}
function diameterFor(x){const a=normal(x).replace(/mm$/,"");if(!/^\d{1,2}(?:\.\d{1,2})?$/.test(a))return null;const n=Number(a);return n>0&&n<=30?n:null;}
function https(s){if(typeof s!=="string"||!s)return "";try{const u=new URL(s,location.href);return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch{return ""}}
function affiliate(s,shop){const a=https(s);if(!a)return "";const u=new URL(a);return (shop==="rakuten"?["a.r10.to","r10.to","hb.afl.rakuten.co.jp"].includes(u.hostname):u.hostname==="amzn.to"||["amazon.co.jp","www.amazon.co.jp","amazon.com","www.amazon.com"].includes(u.hostname)&&u.searchParams.has("tag"))?a:"";}
const local=window.ekuboContactLensCatalog||{},cosme=window.ekuboBeautyCatalog||{};
const fromCosme=arr(cosme.products).filter(p=>p&&(
 arr(p.genres??p.genre).some(x=>["contact-lens","カラコン","カラーコンタクト"].includes(normal(x)))||kindFor(p)
));
const supplied=[...arr(local.products),...fromCosme],seen=new Set(),seenNames=new Set();
const real=supplied.flatMap((p,i)=>{
 if(!p||typeof p.name!=="string"||!p.name.trim()||p.sample===true||p.active===false)return [];
 const id=/^[A-Za-z0-9._:-]{1,120}$/.test(String(p.id??""))?String(p.id):"lens-"+i;
 const unique=[p.brand,p.name,p.variant].map(normal).join("|");
 if(seen.has(id)||seenNames.has(unique))return [];seen.add(id);seenNames.add(unique);
 return [{id,name:p.name,brand:typeof p.brand==="string"?p.brand:"",kind:kindFor(p),colors:fields(names.color,p.colors??p.color),diameter:diameterFor(p.graphicDiameter??p.colorDiameter??p.diameter),designs:fields(names.design,p.designs??p.design),sale:p.sale===true,added:Date.parse(p.addedAt??p.publishedAt??"")||0,i,image:https(p.image??p.photo),rakuten:affiliate(p.rakutenAffiliateUrl??p.affiliateUrl,"rakuten"),amazon:affiliate(p.amazonAffiliateUrl,"amazon")}];
});
const preview=real.length===0, params=new URLSearchParams(location.search), requestedPreview=params.get("preview");
const demo=[];
if(preview||requestedPreview==="1"){
 const c=["brown","gray","hazel","pink","beige","black","green","blue"],d=Object.keys(names.design),vals=[12.9,13.1,13.4,13.7,14,14.2];
 for(const [j,col] of c.entries()){
  for(const [n,dm] of vals.entries())for(const [t,k] of ["one-day","monthly"].entries()){
   const i=demo.length,design=d[(n+(col==="hazel"?4:j)+3+t)%d.length];
   demo.push({id:"lens-demo-"+i,name:names.color[col]+" "+names.category[k]+" "+String(n+1).padStart(2,"0"),brand:"見本ブランド",kind:k,colors:new Set([col]),diameter:dm,designs:new Set([design]),sale:(j+n+t)%2===0,added:1000-i,i});
  }
 }
 // Keep representative colors visible in the initial row pair.
 for(const [position,col] of c.entries()){const p=demo.find(p=>p.colors.has(col)&&p.kind==="one-day");if(p)p.added=2000-position;}
 for(const kind of ["solution","case"])for(let n=1;n<=12;n++){const i=demo.length;demo.push({id:"lens-demo-"+i,name:names.category[kind]+" "+String(n).padStart(2,"0"),brand:"見本ブランド",kind,colors:new Set(),diameter:null,designs:new Set(),sale:n%2===0,added:100-i,i});}
}
const isPreview=preview||requestedPreview==="1", products=isPreview?demo:real;
const rail=document.querySelector("#rail"),title=document.querySelector("#result-title"),q=document.querySelector("#query"),empty=document.querySelector("#empty"),status=document.querySelector("#status");
const buttons=[...document.querySelectorAll("[data-group]")],next=[...document.querySelectorAll(".next")];
document.querySelector("#preview-note").hidden=!isPreview;
const state={kind:"",sale:false,color:"",diameter:"",design:"",sort:"new"};
const favoritesKey="ekubo.favorites.v1";let favorites=new Set();try{const val=JSON.parse(localStorage.getItem(favoritesKey));if(Array.isArray(val))favorites=new Set(val.map(String));}catch{}
const counts=new Map(),endpoint=https(local.clickEndpoint||cosme.clickEndpoint).replace(/\/$/,"");
let countState=isPreview?"ready":endpoint?"loading":"off";
function readCounts(values){if(values&&typeof values==="object"&&!Array.isArray(values))for(const [id,count] of Object.entries(values))if(seen.has(id)&&Number.isSafeInteger(count)&&count>=0)counts.set(id,count);}
if(isPreview)for(const p of products)counts.set(p.id,(p.i*19+7)%89);
else readCounts(cosme.rakutenClickTotals);
function logClick(p){if(isPreview||!endpoint||!p.rakuten)return;counts.set(p.id,(counts.get(p.id)||0)+1);fetch(endpoint+"/click",{method:"POST",credentials:"omit",keepalive:true,headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({id:p.id})}).catch(()=>{});}
const match=(p)=>{
 const query=normal(q.value);
 if(query&&!normal(p.name).includes(query)&&!normal(p.brand).includes(query))return false;
 if(state.sale&&!p.sale||state.kind&&p.kind!==state.kind)return false;
 if(accessory(state.kind))return true;
 if((state.color||state.diameter||state.design)&&accessory(p.kind))return false;
 if(state.color&&!p.colors.has(state.color)||state.design&&!p.designs.has(state.design))return false;
 if(state.diameter){const y=ranges[Number(state.diameter.slice(1))];if(!y||p.diameter===null||p.diameter<y[0]||p.diameter>y[1])return false;}
 return true;
};
function headingText(){
 if(q.value.trim())return "検索結果";
 if(accessory(state.kind))return names.category[state.kind];
 if(state.color)return names.color[state.color]+"のカラコン";
 if(state.kind)return names.category[state.kind];
 if(state.sale)return "SALE商品";
 if(state.diameter||state.design)return "条件に合うカラコン";
 return "新着カラコン";
}
const active=(g,val)=>{
 if(g==="category"){
  if(val==="all")return !state.kind&&!state.sale&&!state.color&&!state.diameter&&!state.design&&!q.value.trim();
  if(val==="sale")return state.sale;
  return state.kind===val;
 }
 return !((g==="color"||g==="diameter"||g==="design")&&accessory(state.kind))&&state[g]===val;
};
const sprite=(e,x,y,w,h)=>{e.style.backgroundSize=(576/w*100)+"% "+(1536/h*100)+"%";e.style.backgroundPosition=(x/(576-w)*100)+"% "+(y/(1536-h)*100)+"%";};
const sr=text=>{const s=document.createElement("span");s.className="sr";s.textContent=text;return s;};
function link(p,which,cls){
 const a=document.createElement("a"), shop=which==="rakuten"?"楽天市場":"Amazon";
 a.className=cls;a.href=p[which];a.target="_blank";a.rel="noopener noreferrer sponsored";
 a.setAttribute("aria-label",p.name+"を"+shop+"で見る（広告）");
 if(which==="rakuten"){a.addEventListener("click",()=>logClick(p));a.addEventListener("auxclick",e=>{if(e.button===1)logClick(p)});}
 return a;
}
function card(p){
 const art=document.createElement("article");art.className="card";art.dataset.productId=p.id;art.setAttribute("aria-label",p.name);sprite(art,28,1039,248,242);
 const shop=p.rakuten?"rakuten":p.amazon?"amazon":"";
 const photo=shop?link(p,shop,"photo"):document.createElement("div");photo.className="photo";
 if(p.image){const im=document.createElement("img");im.src=p.image;im.alt=p.name;im.loading="lazy";im.decoding="async";im.draggable=false;photo.append(im);}
 const heart=document.createElement("button");heart.className="fav";heart.type="button";sprite(heart,229,1049,35,36);
 heart.setAttribute("aria-label",p.name+"をお気に入り");heart.setAttribute("aria-pressed",String(favorites.has(p.id)));
 heart.addEventListener("click",()=>{if(favorites.has(p.id))favorites.delete(p.id);else favorites.add(p.id);
 if(!isPreview)try{localStorage.setItem(favoritesKey,JSON.stringify([...favorites]));}catch{}
 heart.setAttribute("aria-pressed",String(favorites.has(p.id)));});
 const label=document.createElement("div");label.className="card-label";
 for(const key of ["brand","name"]){const s=document.createElement("p");s.className=key;s.textContent=p[key];s.title=p[key];label.append(s);}
 const actions=document.createElement("div");actions.className="actions";
 if(p.rakuten&&!p.amazon){const a=link(p,"rakuten","buy");a.append(sr("楽天市場で見る ↗ ad"));actions.append(a);}
 else if(p.amazon){actions.classList.add("dynamic");for(const k of ["rakuten","amazon"]){if(!p[k])continue;const a=link(p,k,"buy");a.textContent=(k==="rakuten"?"楽天市場":"Amazon")+"で見る ↗ ad";actions.append(a);}}
 else if(isPreview){actions.append(sr("楽天市場で見る（確認用・リンクなし）"));}
 else actions.classList.add("none");
 art.append(photo,heart,label,actions);return art;
}
let pool=[],position=0,observer;
function sizeNext(){const show=!rail.hidden&&(position<pool.length||rail.scrollLeft+rail.clientWidth+3<rail.scrollWidth);for(const a of next)a.hidden=!show;}
function append(){
 if(position>=pool.length){sizeNext();return;}observer?.disconnect();
 const frag=document.createDocumentFragment();for(const p of pool.slice(position,position+6))frag.append(card(p));
 position=Math.min(pool.length,position+6);rail.append(frag);
 if(position<pool.length&&rail.lastElementChild)observer?.observe(rail.lastElementChild);sizeNext();
}
if("IntersectionObserver" in window)observer=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))append()},{root:rail,rootMargin:"0px 85px 0px 0px",threshold:.15});
function render(){
 const t=headingText();title.textContent=t;title.className=t==="新着カラコン"?"sr":"lens-title";
 for(const b of buttons){const g=b.dataset.group;b.disabled=accessory(state.kind)&&["color","diameter","design"].includes(g);b.setAttribute("aria-pressed",String(active(g,b.dataset.value)));}
 document.querySelector(".sort").classList.toggle("changed",state.sort==="popular");
 observer?.disconnect();rail.replaceChildren();rail.scrollLeft=0;position=0;
 pool=products.filter(match).sort((a,b)=>(state.sort==="popular"?(counts.get(b.id)??0)-(counts.get(a.id)??0):0)||b.added-a.added||a.i-b.i);
 rail.hidden=pool.length===0;empty.hidden=pool.length!==0;empty.textContent="条件に合う商品がありません。";
 if(!rail.hidden)append();else sizeNext();
 status.textContent=rail.hidden?empty.textContent:state.sort==="popular"&&countState!=="ready"?(countState==="loading"?"人気順の集計を読み込んでいます。":"人気順の集計を取得できないため、新着順で表示しています。"):"表示を更新しました。";
}
for(const b of buttons)b.addEventListener("click",()=>{
 if(b.disabled)return;const {group:g,value:v}=b.dataset;
 if(g==="category"){if(v==="all"){Object.assign(state,{kind:"",sale:false,color:"",diameter:"",design:""});q.value="";}
 else if(v==="sale")state.sale=!state.sale;else state.kind=state.kind===v?"":v;}
 else if(g==="sort")state.sort=v;
 else state[g]=state[g]===v?"":v;
 render();
});
q.addEventListener("input",render);document.querySelector(".lens-search").addEventListener("submit",e=>{e.preventDefault();render();});
function step(n){const c=rail.firstElementChild;if(!c)return;const dx=c.getBoundingClientRect().width+parseFloat(getComputedStyle(rail).columnGap||0);rail.scrollBy({left:n*dx,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
for(const b of next)b.addEventListener("click",()=>step(1));
rail.addEventListener("keydown",e=>{if(e.target===rail&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){e.preventDefault();step(e.key==="ArrowRight"?1:-1);}});
let gesture=null,blocked=false;
rail.addEventListener("pointerdown",e=>{gesture={id:e.pointerId,x:e.clientX,y:e.clientY,scroll:rail.scrollLeft};blocked=false;},{capture:true,passive:true});
rail.addEventListener("pointermove",e=>{if(gesture?.id===e.pointerId&&(Math.abs(e.clientX-gesture.x)>8||Math.abs(e.clientY-gesture.y)>8))blocked=true;},{capture:true,passive:true});
rail.addEventListener("pointercancel",()=>{blocked=true;gesture=null;},{capture:true,passive:true});
rail.addEventListener("click",e=>{if(e.detail!==0&&blocked&&e.target.closest("a.photo,a.buy")){e.preventDefault();e.stopImmediatePropagation();}gesture=null;},{capture:true});
rail.addEventListener("scroll",()=>{if(gesture&&Math.abs(rail.scrollLeft-gesture.scroll)>8)blocked=true;if(rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-90)append();else sizeNext();},{passive:true});
render();
if(!isPreview&&endpoint)fetch(endpoint+"/counts",{credentials:"omit",cache:"no-store",headers:{Accept:"application/json"}}).then(r=>{if(!r.ok)throw Error("counts unavailable");return r.json();}).then(d=>{readCounts(d.counts??d);countState="ready";if(state.sort==="popular")render();}).catch(()=>{countState="off";if(state.sort==="popular")render();});
})();