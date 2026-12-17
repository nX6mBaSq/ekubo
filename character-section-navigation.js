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
  if(document.body.classList.contains("character-directory-page")){
    top.addEventListener("click",event=>{
      if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      window.scrollTo({top:0,behavior:"instant"});
    });
  }
})();
