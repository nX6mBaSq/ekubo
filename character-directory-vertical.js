(() => {
  "use strict";
  const grid=document.getElementById("cd-product-grid");
  const tail=document.getElementById("cd-product-sentinel");
  if(!grid||!tail)return;
  const safeLink = (value, media=false) => {
    if(typeof value !== "string" || !value.trim()) return "";
    try {
      const u = media ? new URL(value, document.baseURI) : new URL(value);
      if(u.username || u.password || !["https:","http:"].includes(u.protocol)) return "";
      if(u.protocol === "http:" && (!media || u.origin !== location.origin)) return "";
      return u.href;
    } catch { return ""; }
  };
  const regex = /サンリオ|キティ|マイメロ|クロミ|シナモロール|ポムポムプリン|ポチャッコ|ハンギョドン|ディズニー|ミッキー|ミニー|Disney|ナルミヤ|ベリエ|メゾピアノ|リルアラモード|Lil ala mode|サンエックス|サンエクス|San.X|リラックマ|たれぱんだ|まめゴマ|すみっコ|ちいかわ|ハチワレ|くりまんじゅう|はむにぎり|うさまる|カミオジャパン|たまごっち|Tamagotchi|ジブリ|トトロ|魔女の宅急便|スヌーピー|PEANUTS|ミッフィー|Miffy|ムーミン|Moomin|モンチッチ|Monchhichi/i;
  const keys = new Set(["sanrio","disney","narumiya-characters","lil","sanx","chiikawa","hamunigiri","usamaru","kamio","tamagotchi","ghibli","snoopy","miffy","moomin","monchhichi","other"]);
  const date = p => Date.parse(p.addedAt || p.registeredAt || p.createdAt || (/^\d{4}-\d\d-\d\d/.test(p.date || "") ? p.date : "")) || 0;
  const primary = window.ekuboCharacterCatalog?.products || [];
  const secondary = (window.ekuboGenreCatalog?.products || []).filter(p => p &&
    (String(p.category) === "0" || keys.has(p.characterGroup || p.group) ||
     regex.test([p.name,p.title,p.brand,p.character,p.characters,p.characterGroup,p.categoryLabel].flat().join(" "))));
  const seen = new Set();
  const rows = ([...primary,...secondary]).flatMap((p,originalIndex) => {
    if(!p || p.id == null || !String(p.id).trim() || !(p.name || p.title) || p.sample===true || p.preview===true || p.published===false) return [];
    const src = safeLink(p.image || p.imageUrl || p.images?.[0],true);
    const href = [p.rakutenAffiliateUrl,p.affiliateUrl,p.amazonAffiliateUrl,p.productUrl,p.link,p.rakutenUrl,p.rakuten,p.amazonUrl,p.amazon,p.url].map(u=>safeLink(u)).find(Boolean);
    if(!src || !href || seen.has(href)) return [];
    seen.add(href);return [{p,src,href,originalIndex}];
  }).sort((a,b) => date(b.p)-date(a.p) || a.originalIndex-b.originalIndex);
  const isEmpty=rows.length===0, batch=12;
  let cursor=0;
  function card(row) {
    const tile=document.createElement(row?"a":"div");
    tile.className="cd-card cd-frame"+(row?"":" cd-placeholder");
    if(!row){tile.setAttribute("aria-hidden","true");return tile;}
    tile.href=row.href;tile.rel="sponsored";
    const img=new Image();
    img.src=row.src;img.alt=row.p.name||row.p.title;img.loading="lazy";img.decoding="async";
    img.addEventListener("error",()=>img.remove(),{once:true});
    tile.setAttribute("aria-label",img.alt);tile.append(img);
    return tile;
  }
  function append(){
    const f=document.createDocumentFragment();
    if(isEmpty){for(let i=0;i<batch;i++)f.append(card(null));}
    else{
      const end=Math.min(cursor+batch,rows.length);
      while(cursor<end)f.append(card(rows[cursor++]));
    }
    grid.append(f);
    if(observer){
      observer.unobserve(tail);
      if(isEmpty||cursor<rows.length)observer.observe(tail);
    }
  }
  const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting))append();
  },{rootMargin:"0px 0px 240px 0px"}):null;
  append();
  if(!observer){
    if(isEmpty)addEventListener("scroll",()=>{if(tail.getBoundingClientRect().top<=innerHeight+240)append();},{passive:true});
    else while(cursor<rows.length)append();
  }
})();
