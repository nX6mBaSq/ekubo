(() => {
  "use strict";
  const rail = document.getElementById("cd-rail");
  if(!rail) return;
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
  const rows = (window.ekuboScopedGroupProducts || [...primary,...secondary]).flatMap((p,originalIndex) => {
    if(!p || p.id == null || !String(p.id).trim() || !(p.name || p.title) || p.sample===true || p.preview===true || p.published===false) return [];
    const src = safeLink(p.image || p.imageUrl || p.images?.[0],true);
    const href = [p.rakutenAffiliateUrl,p.affiliateUrl,p.amazonAffiliateUrl,p.productUrl,p.link,p.rakutenUrl,p.rakuten,p.amazonUrl,p.amazon,p.url].map(u=>safeLink(u)).find(Boolean);
    if(!src || !href || seen.has(href)) return [];
    seen.add(href);return [{p,src,href,originalIndex}];
  }).sort((a,b) => date(b.p)-date(a.p) || a.originalIndex-b.originalIndex);
  const empty = rows.length === 0;
  if(empty) rail.setAttribute("aria-label","新着商品の表示枠（現在登録なし・横にスクロール）");
  // Placeholders exist only in the visual rail, never in any catalogue.
  const tiles = empty ? [null,null,null,null] : rows.length === 1 ? [rows[0],rows[0],rows[0]] : rows;
  for(const cycle of [-2,-1,0,1,2]){
    for(const [index,tile] of tiles.entries()){
      if(!tile){
        const blank=document.createElement("div");
        blank.className="cd-card cd-frame cd-placeholder";
        blank.setAttribute("aria-hidden","true");
        rail.append(blank);
        continue;
      }
      const {p,src,href}=tile;
      const link=document.createElement("a");
      link.className="cd-card cd-frame";
      link.href=href;
      link.rel="sponsored";
      if(cycle !== 0 || rows.length === 1 && index !== 0){link.tabIndex=-1;link.setAttribute("aria-hidden","true");}
      const img=new Image();img.src=src;img.alt=p.name||p.title;img.loading="lazy";img.decoding="async";img.draggable=false;
      link.append(img);rail.append(link);
    }
  }
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  const hover=matchMedia("(hover: hover)");
  let period=0,start=0,position=0,stamp=0,last=0,pausedUntil=0,held=false,visible=false,expected=0,raf=0;
  const step=()=>rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  const normalized = x => start + ((((x-start)%period)+period)%period);
  function measure(){
    const phase=period?(normalized(rail.scrollLeft)-start)/period:0;
    period=rail.children[tiles.length].offsetLeft-rail.children[0].offsetLeft;
    start=rail.children[tiles.length*2].offsetLeft-rail.children[0].offsetLeft;
    position=start+phase*period;rail.scrollLeft=position;expected=rail.scrollLeft;
  }
  function endScroll(){
    if(!period || held || (rail.matches(":focus-within") && document.activeElement!==rail)) return;
    const x=rail.scrollLeft;
    if(x<start || x>=start+period){position=normalized(x);rail.scrollLeft=position;expected=rail.scrollLeft;}
  }
  rail.addEventListener("scroll",()=>{
    if(Math.abs(rail.scrollLeft-expected)<1) return;
    position=rail.scrollLeft;pausedUntil=performance.now()+2200;
    clearTimeout(last);last=setTimeout(endScroll,180);
  },{passive:true});
  rail.addEventListener("scrollend",endScroll);
  const pause=()=>{pausedUntil=performance.now()+2400;};
  rail.addEventListener("pointerdown",()=>{held=true;pause();},{passive:true});
  for(const event of ["pointerup","pointercancel"]){addEventListener(event,()=>{if(held){held=false;pause();}},{passive:true});}
  rail.addEventListener("touchstart",()=>{held=true;pause();},{passive:true});
  for(const event of ["touchend","touchcancel"]){rail.addEventListener(event,()=>{held=false;pause();},{passive:true});}
  rail.addEventListener("wheel",pause,{passive:true});
  rail.addEventListener("keydown",e=>{
    if(e.target!==rail||!["ArrowLeft","ArrowRight"].includes(e.key))return;
    e.preventDefault();pause();rail.scrollBy({left:step()*(e.key==="ArrowRight"?1:-1),behavior:motion.matches?"instant":"smooth"});
  });
  function tick(now){
    raf=0;
    if(!visible || motion.matches || document.hidden) return;
    const elapsed=stamp?Math.min(now-stamp,32):0;
    stamp=now;
    if(period && !held && now>pausedUntil && !rail.matches(":focus-within") && !(hover.matches && rail.matches(":hover"))){
      position=normalized(position+elapsed*.018);
      rail.scrollLeft=position;expected=rail.scrollLeft;
    }
    raf=requestAnimationFrame(tick);
  }
  function restart(){if(raf)cancelAnimationFrame(raf);raf=0;stamp=0;if(visible&&!motion.matches&&!document.hidden)raf=requestAnimationFrame(tick);}
  measure();new ResizeObserver(measure).observe(rail);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart();}).observe(rail);
  motion.addEventListener("change",restart);document.addEventListener("visibilitychange",restart);
})();
