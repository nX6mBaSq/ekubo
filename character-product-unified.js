(() => {
 "use strict";
 const list=v=>(Array.isArray(v)?v:[v]).flat().filter(v=>typeof v==="string");
 const isGacha=p=>p?.gacha===true || /ガチャ(?:ガチャ|ポン)?|ガシャポン|ガシャ|カプセルトイ|カプセル玩具|gashapon|gachapon|gacha|capsule[ -]?toy/i.test(
   ["name","title","tags","genres","genre","kind","category","categoryLabel","categories","type","productType"].flatMap(k=>list(p?.[k])).join(" ").normalize("NFKC"));
 function setup(controls, onChange) {
   const button=controls.querySelector(".gp-gacha");
   const heading=controls.querySelector(".gp-toolbar h2");
   const label=button.querySelector("span");
   const base=heading.textContent;
   let active=new URLSearchParams(location.search).get("gacha")==="1";
   const sync=()=>{
     button.setAttribute("aria-pressed",String(active));
     label.textContent=active?"すべての商品を見る":"ガチャガチャ一覧";
     heading.textContent=active?"ガチャガチャ一覧":base;
   };
   button.addEventListener("click",()=>{
     active=!active;
     const u=new URL(location.href);
     if(active)u.searchParams.set("gacha","1");else u.searchParams.delete("gacha");
     try{history.replaceState(history.state,"",u)}catch{}
     sync();onChange();
   });
   if("ResizeObserver" in window)new ResizeObserver(()=>document.body.style.setProperty("--gp-controls-h",controls.offsetHeight+"px")).observe(controls);
   sync();
   return ()=>active;
 }
 window.ekuboUnifiedProducts={isGacha,setup};
})();