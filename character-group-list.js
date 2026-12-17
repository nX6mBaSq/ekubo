(() => {
  'use strict';
  const registry = window.ekuboCharacterRegistry;
  const main = document.querySelector('main');
  if (!registry || !main) return;
  const id = main.dataset.characterGroup || new URLSearchParams(location.search).get('group');
  const group = registry.groups.find(row => row[0] === id) || registry.groups.find(row => row[0] === 'other');
  const [groupId, groupName] = group;
  main.dataset.characterGroup = groupId;
  const rows = registry.characters[groupId].map(row => [...row]);
  if(groupId !== 'sanrio') {
    if(groupId === 'other') rows.push(['その他','']);
    rows.push(['その他のキャラクター','']);
  }
  document.title = groupName + '｜えくぼの可愛いもの図鑑';
  main.innerHTML = '<header class="group-final-heading"><h1></h1></header>'
    + '<img class="group-divider" src="assets/group-final-divider.webp" width="273" height="31" alt="">'
    + '<nav class="group-final-actions" aria-label="一覧移動と絞り込み"><a href="characters.html?v=20261215-character-paper">← 戻る</a>'
    + '<button type="button" data-filter="2" aria-pressed="false">SALEのみ</button></nav>'
    + '<nav class="group-grid" aria-label="キャラクター一覧"></nav>'
    + '<img class="group-divider group-divider-tail" src="assets/group-final-divider.webp" width="273" height="31" alt="">'
    + '<div class="group-rail-container"><div id="cd-rail" class="cd-rail" role="region" tabindex="0" aria-label="グループの新着商品（横にスクロール）"></div></div>';
  const h=main.querySelector('h1');
  h.textContent=groupId==='narumiya-characters'?'ナルミヤ\nキャラクターズ':groupName;
  h.setAttribute('aria-label',groupName);
  const n=Array.from(groupName).length;
  h.style.setProperty('--title-size',Math.min(n>8?3:4.7,21/Math.ceil(n/(n>8?2:1)))+'cqw');
  h.classList.toggle('group-title-two-lines',n>8);
  const grid=main.querySelector('.group-grid');
  grid.setAttribute('aria-label',groupName+'のキャラクター');
  const tiles=['pink-pearl','pink-ribbon','blue-ribbon','blue-pearl'];
  const naturalBreaks = new Map([["ニャニィニュニェニョン", ["ニャニィニュ", "ニェニョン"]], ["リトルツインスターズ", ["リトルツイン", "スターズ"]], ["サンリオキャラクターズ", ["サンリオ", "キャラクターズ"]], ["ストロベリーうさ", ["ストロベリー", "うさ"]], ["ブルーベリーうさ", ["ブルーベリー", "うさ"]], ["シュガーバニーズ", ["シュガー", "バニーズ"]], ["その他のキャラクター", ["その他の", "キャラクター"]], ["ブルーベリエちゃん", ["ブルーベリエ", "ちゃん"]], ["ディズニープリンセス", ["ディズニー", "プリンセス"]], ["センチメンタルサーカス", ["センチメンタル", "サーカス"]], ["チャーリー・ブラウン", ["チャーリー・", "ブラウン"]], ["ペパーミント パティ", ["ペパーミント", "パティ"]], ["スノークのおじょうさん", ["スノークの", "おじょうさん"]], ["シルバニアファミリー", ["シルバニア", "ファミリー"]], ["チャイロイコグマ", ["チャイロイ", "コグマ"]], ["ひつじのメイプル", ["ひつじの", "メイプル"]], ["あひるのペックル", ["あひるの", "ペックル"]], ["まっくろくろすけ", ["まっくろ", "くろすけ"]], ["ムーミントロール", ["ムーミン", "トロール"]], ["モンチッチちゃん", ["モンチッチ", "ちゃん"]], ["パペットスンスン", ["パペット", "スンスン"]], ["ミッキーマウス", ["ミッキー", "マウス"]], ["ドナルドダック", ["ドナルド", "ダック"]], ["デイジーダック", ["デイジー", "ダック"]], ["くまのプーさん", ["くまの", "プーさん"]], ["チップとデール", ["チップと", "デール"]], ["すみっコぐらし", ["すみっコ", "ぐらし"]], ["もちもちぱんだ", ["もちもち", "ぱんだ"]], ["ウッドストック", ["ウッド", "ストック"]], ["ミムラねえさん", ["ミムラ", "ねえさん"]], ["モンチッチくん", ["モンチッチ", "くん"]], ["コウペンちゃん", ["コウペン", "ちゃん"]], ["エスターバニー", ["エスター", "バニー"]], ["チャーミーキティ", ["チャーミー", "キティ"]]]);
  for(const [i,[name]] of rows.entries()){
    const button=document.createElement('button'),icon=document.createElement('span'),label=document.createElement('span');
    button.type='button';button.dataset.choice=i;button.dataset.art=tiles[i%4];button.className='group-tile';
    icon.className='group-icon';icon.setAttribute('aria-hidden','true');
    label.className='group-name';
    const lines = naturalBreaks.get(name) || [name];
    for(const text of lines){const line=document.createElement('span');line.className='group-name-line';line.textContent=text;label.append(line);}
    button.setAttribute('aria-label',name);
    button.append(icon,label);grid.append(button);
  }
  const normalize = s => String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  const aliases = new Map(registry.groups.map(([key,name,,pattern])=>{
    const all = registry.characters[key].flatMap(([label,words])=>[label,...String(words||'').split('|')]);
    return [key,{terms:[name,...all].map(normalize).filter(x=>x&&x!=='その他'&&x!=='その他のキャラクター'),pattern:pattern?new RegExp(pattern,'i'):null}];
  }));
  const eligible = p => p && (p.name||p.title) && p.sample!==true && p.preview!==true && p.published!==false;
  const validLink = raw => {
    try {const u = new URL(raw); return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}
    catch {return '';}
  };
  const link = p => [p.rakutenAffiliateUrl,p.affiliateUrl,p.amazonAffiliateUrl,p.productUrl,p.link,p.rakutenUrl,p.rakuten,p.amazonUrl,p.amazon,p.url].map(validLink).find(Boolean);
  function belongs(p) {
    const explicit=[p.characterGroup,p.group,...(Array.isArray(p.characterGroups)?p.characterGroups:[])].filter(Boolean);
    if(explicit.length) return explicit.some(x=>x===groupId||normalize(x)===normalize(groupName));
    const words=[p.name,p.title,p.brand,p.kind,p.character,p.characters,p.tags].flat().filter(Boolean).join(' ');
    const compact=normalize(words);
    const matches = ({terms,pattern}) => pattern?.test(words) || terms.some(term=>compact.includes(term));
    if(groupId!=='other')return matches(aliases.get(groupId));
    return matches(aliases.get(groupId)) || (String(p.category)==='0' && ![...aliases.entries()].some(([key,v])=>key!=='other'&&matches(v)));
  }
  const data = [...(window.ekuboCharacterCatalog?.products||[]), ...(window.ekuboGenreCatalog?.products||[]), ...(typeof items==='undefined'?[]:items)];
  const products = data.filter(p=>eligible(p)&&link(p)&&belongs(p));
  window.ekuboScopedGroupProducts = products;
  const sale = p => p.sale===true || p.onSale===true || (Array.isArray(p.tags)&&p.tags.some(x=>/^(?:sale|セール)$/i.test(x))) || /\bSALE\b|セール|割引/i.test(p.status||'');
  const dialog=document.querySelector('#results'), list=dialog.querySelector('#result-list');
  main.querySelector('[data-filter="2"]').addEventListener('click',e=>{
    const b=e.currentTarget; b.setAttribute('aria-pressed','true');
    dialog.querySelector('#result-title').textContent=groupName+'のSALE商品';
    list.replaceChildren();
    const sales=products.filter(sale), used=new Set();
    if(sales.length) {
      const ul=document.createElement('ul');
      for(const p of sales) {
        const href=link(p); if(used.has(href))continue; used.add(href);
        const li=document.createElement('li'), a=document.createElement('a');
        a.href=href; a.rel='sponsored'; a.textContent=p.name||p.title;
        li.append(a); ul.append(li);
      }
      list.append(ul);
    } else {
      const msg=document.createElement('p');
      msg.textContent='現在掲載中のSALE商品はありません。';
      list.append(msg);
    }
    dialog.showModal();
  });
  dialog.addEventListener('close',()=>main.querySelector('[data-filter="2"]').setAttribute('aria-pressed','false'));
  main.addEventListener('click',e=>{
    const b=e.target.closest('[data-choice]'); if(!b)return;
    const row=rows[Number(b.dataset.choice)]; if(!row)return;
    const params=new URLSearchParams({group:groupId,character:row[0],v:'20261216-character-mobile'});
    location.assign('character-products.html?'+params);
  });
})();
