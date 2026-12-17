(() => {
  "use strict";
  // Loaded only by the character directory, its group lists and their individual pages.
  const header=document.querySelector(".ek-fixed-top");
  if(!header)return;
  const close=header.querySelector(".ek-fixed-close");
  if(close){
    close.setAttribute("aria-label","戻る");
    for(const node of [...close.childNodes]){
      if(node.nodeType===Node.TEXT_NODE)node.remove();
    }
    close.append("戻る");
  }
  const top=[...header.querySelectorAll(".ek-fixed-top-link")].find(el=>el.textContent==="トップ");
  if(!top)return;
  top.href="characters.html";
  const svg="http://www.w3.org/2000/svg";
  const arrow=document.createElementNS(svg,"svg");
  arrow.setAttribute("viewBox","0 0 16 16");
  arrow.setAttribute("aria-hidden","true");
  arrow.setAttribute("focusable","false");
  arrow.setAttribute("class","ek-fixed-glyph");
  arrow.style.width="1em";arrow.style.height="1em";
  const path=document.createElementNS(svg,"path");
  path.setAttribute("d","M8 14.5v-13m-4.5 4.5L8 1.5 12.5 6");
  path.setAttribute("fill","none");
  path.setAttribute("stroke","currentColor");
  path.setAttribute("stroke-width","1.5");
  path.setAttribute("stroke-linecap","round");
  path.setAttribute("stroke-linejoin","round");
  arrow.append(path);top.prepend(arrow);
  if(document.body.classList.contains("character-directory-page")){
    top.addEventListener("click",event=>{
      if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      window.scrollTo({top:0,behavior:"instant"});
    });
  }
})();
