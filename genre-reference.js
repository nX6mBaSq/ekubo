(() => {
"use strict";
const p=new URLSearchParams(location.search), body=document.body;
const group=body.dataset.genre||p.get("group"), meta=window.ekuboGenreReference;
const q=(s)=>document.querySelector(s), main=q("main");
const E=(tag,cls="",text="")=>{const a=document.createElement(tag);a.className=cls;a.textContent=text;return a;};
const L=(href,text="",cls="")=>Object.assign(E("a",cls,text),{href});
if(!Object.hasOwn(meta,group)){main.append(E("h1","","商品一覧が見つかりません"),L("./#category","カテゴリーに戻る"));return;}
const cfg=meta[group], mode=body.dataset.genreView;
const normalize=x=>String(x??"").normalize("NFKC").toLowerCase().replace(/\s+/g,"");
const list=x=>[x??[]].flat().filter(v=>typeof v==="string"&&v.trim());
const bound=(data)=>Array.isArray(data)?data:[];
const itemRows=cfg.items.map((r,i)=>row(r,i));
for(const extra of group==="cosme"?bound(window.ekuboBeautyCatalog?.extraGenres):[]){
 if(extra&&typeof extra.label==="string"&&extra.label.trim()&&extra.label.length<=40&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(extra.slug)&&!itemRows.some(r=>r.id===extra.slug)){
  itemRows.push({name:extra.label.trim(),alt:list(extra.keywords).join("|"),id:extra.slug,art:-1});
 }
}
const beauty=group==="cosme"?(window.ekuboBeautyCatalog||{}):{};
const genreMatch=(x)=>x.category===group||String(x.category)===String(cfg.id)||list(x.categories).some(v=>v===group||v===cfg.label);
const eligible=x=>x&&(x.name||x.title)&&x.sample!==true&&x.preview!==true&&x.published!==false;
const base=[
 ...bound(beauty.products).filter(eligible),
 ...bound(window.ekuboGenreCatalog?.products).filter(x=>eligible(x)&&genreMatch(x)),
 ...((typeof items!=="undefined"&&Array.isArray(items))?items.filter(x=>eligible(x)&&genreMatch(x)&&(x.affiliateUrl||x.rakutenAffiliateUrl||x.amazonAffiliateUrl||x.url||x.image)):[])
];
const contactRow=itemRows.find(x=>x.id==="contact-lens");
const contact=(x)=>contactRow&&(list([x.genre,x.kind,...list(x.genres)]).some(v=>[contactRow.id,contactRow.name].map(normalize).includes(normalize(v)))||/カラコン|カラーコンタクト|カラーレンズ|contact[- ]?lens/i.test(x.name||x.title||""));
const records=base.filter(x=>group!=="cosme"||!contact(x));
const brandRows=(cfg.brands||[["その他のブランド",""]]).map((r,i)=>row(r,i));
const seenBrands=new Set();
for(const record of records){
 if(typeof record.brand!=="string")continue;
 const label=record.brand.trim(), v=normalize(label);if(!v||label.length>80||seenBrands.has(v)||brandRows.some(x=>x.alt&&sameBrand(record,x)))continue;
 seenBrands.add(v);brandRows.splice(brandRows.length-1,0,{name:label,id:"brand:"+label,alt:label,art:-1});
}
const colRows=(cfg.collabs||[]).map((r,i)=>row(r,i));
function row(r,i){return {name:r[0],alt:r[1],id:r[2]||String(i),art:i};}
function tokens(r){return [r.name,r.id,...r.alt.split("|")].filter(Boolean).map(normalize);}
function sameBrand(x,r){return tokens(r).includes(normalize(x.brand));}
const types={items:itemRows,brands:brandRows,collabs:colRows};
const labels={items:"アイテム",brands:"ブランド",collabs:"キャラクターコラボ"};
const modeType=mode==="brands"||mode==="collabs"?mode:p.get("type")==="brands"?"brands":"items";
const productType=p.has("brand")?"brands":p.has("collab")?"collabs":"items";
const choiceParam=productType==="brands"?"brand":productType==="collabs"?"collab":group==="cosme"?"genre":"item";
const requested=p.get(choiceParam);
const active=types[productType].find(r=>r.id===requested||(productType==="brands"&&r.art===-1&&normalize(r.name)===normalize(requested)));
const root=group+".html";
const selector=(t)=>t==="items"?"genre-select.html?"+new URLSearchParams({group,type:"items"}):t==="collabs"?"food-collabs.html":group+"-brands.html";
function results(t,r,filter=""){
 const a=new URLSearchParams({group});
 if(r)a.set(t==="brands"?"brand":t==="collabs"?"collab":group==="cosme"?"genre":"item",r.id);
 if(!r&&t!=="items")a.set("from",t);
 if(filter)a.set("filter",filter);
 return "genre-products.html?"+a;
}
function asset(file,w,h,cls){
 const img=new Image();img.src="assets/"+file;img.width=w;img.height=h;img.alt="";img.className=cls;img.decoding="async";return img;
}
const legacyArts={"cosme":["assets/genre-legacy/cosme.jpg",768,1536,[["リップ",4.55729,30.01302,44.79167,7.42188,13.75521],["アイメイク",50.52083,30.01302,44.79167,7.42188,14.53646],["ベースメイク",4.55729,38.34635,44.79167,7.42188,13.36458],["チーク",50.52083,38.34635,44.79167,7.42188,14.53646],["スキンケア",4.55729,46.48438,44.79167,7.42188,13.88542],["ヘアケア",50.52083,46.48438,44.79167,7.42188,14.66667],["香水・フレグランス",4.55729,54.6224,44.79167,7.42188,13.88542],["ボディケア",50.52083,54.6224,44.79167,7.42188,14.92709],["ネイル",4.55729,62.76042,44.79167,7.42188,13.88542],["カラコン",50.52083,62.76042,44.79167,7.42188,14.92709],["美容グッズ",4.55729,70.89844,44.79167,7.42188,14.27604],["コスメセット",50.52083,70.89844,44.79167,7.42188,14.92709]]],"cosme-brands":["assets/genre-legacy/cosme-brands.jpg",768,1536,[["JILL STUART",4.55729,30.01302,44.79167,7.42188,13.625],["CANMAKE",50.52083,30.01302,44.79167,7.42188,14.27604],["CEZANNE",4.55729,38.34635,44.79167,7.42188,13.75521],["rom&nd",50.52083,38.34635,44.79167,7.42188,14.40625],["dasique",4.55729,46.48438,44.79167,7.42188,13.88542],["Flower Knows",50.52083,46.48438,44.79167,7.42188,14.40625],["CipiCipi",4.55729,54.6224,44.79167,7.42188,13.75521],["ETUDE",50.52083,54.6224,44.79167,7.42188,14.53646],["CLIO",4.55729,62.76042,44.79167,7.42188,13.75521],["MAJOLICA MAJORCA",50.52083,62.76042,44.79167,7.42188,14.40625],["Dior",4.55729,70.89844,44.79167,7.42188,14.14583],["その他のブランド",50.52083,70.89844,44.79167,7.42188,14.53646]]],"apparel":["assets/genre-legacy/apparel.jpg",768,1536,[["トップス（ブラウス）",4.55729,30.01302,44.79167,7.42188,14.14583],["ワンピース",50.52083,30.01302,44.79167,7.42188,14.66667],["スカート",4.55729,38.34635,44.79167,7.42188,14.01563],["パンツ",50.52083,38.34635,44.79167,7.42188,14.66667],["アウター",4.55729,46.48438,44.79167,7.42188,13.75521],["カーディガン",50.52083,46.48438,44.79167,7.42188,14.53646],["ルームウェア（パジャマ）",4.55729,54.6224,44.79167,7.42188,14.14583],["インナー（キャミソール）",50.52083,54.6224,44.79167,7.42188,14.79688],["シューズ（メリージェーン）",4.55729,62.76042,44.79167,7.42188,10.97396],["靴下・タイツ",50.52083,62.76042,44.79167,7.42188,14.79688],["セットアップ",4.55729,70.89844,44.79167,7.42188,14.27604],["その他",50.52083,70.89844,44.79167,7.42188,14.66667]]],"apparel-brands":["assets/genre-legacy/apparel-brands.jpg",768,1536,[["SNIDEL",4.55729,30.01302,44.79167,7.42188,14.01563],["gelato pique",50.52083,30.01302,44.79167,7.42188,14.14584],["Lily Brown",4.55729,38.34635,44.79167,7.42188,14.01563],["FRAY I.D",50.52083,38.34635,44.79167,7.42188,14.27604],["FURFUR",4.55729,46.48438,44.79167,7.42188,14.14583],["ank rouge",50.52083,46.48438,44.79167,7.42188,14.27604],["axes femme",4.55729,54.6224,44.79167,7.42188,14.01563],["ROJITA",50.52083,54.6224,44.79167,7.42188,10.97396],["LOWRYS FARM",4.55729,62.76042,44.79167,7.42188,14.01563],["GU",50.52083,62.76042,44.79167,7.42188,14.27604],["UNIQLO",4.55729,70.89844,44.79167,7.42188,14.27604],["その他のブランド",50.52083,70.89844,44.79167,7.42188,14.40625]]],"interior":["assets/genre-legacy/interior.jpg",768,1536,[["クッション",4.55729,30.01302,44.79167,7.42188,16.34896],["寝具・ブランケット",50.52083,30.01302,44.79167,7.42188,16.34896],["カーテン",4.55729,38.34635,44.79167,7.42188,16.34896],["ラグ・マット",50.52083,38.34635,44.79167,7.42188,16.34896],["照明・ライト",4.55729,46.48438,44.79167,7.42188,16.09896],["収納・かご",50.52083,46.48438,44.79167,7.42188,15.45313],["家具",4.55729,54.6224,44.79167,7.42188,16.09896],["ミラー・時計",50.52083,54.6224,44.79167,7.42188,16.34896],["食器・キッチン",4.55729,62.76042,44.79167,7.42188,16.22917],["インテリア雑貨",50.52083,62.76042,44.79167,7.42188,15.96875],["ルームフレグランス",4.55729,70.89844,44.79167,7.42188,16.22917],["その他",50.52083,70.89844,44.79167,7.42188,16.34896]]],"interior-brands":["assets/genre-legacy/interior-brands.jpg",768,1536,[["Francfranc",4.55729,30.01302,44.79167,7.42188,12.71354],["gelato pique",50.52083,30.01302,44.79167,7.42188,13.49479],["SNIDEL HOME",4.55729,38.34635,44.79167,7.42188,12.84375],["Afternoon Tea",50.52083,38.34635,44.79167,7.42188,13.88542],["Maison de FLEUR",4.55729,46.48438,44.79167,7.42188,12.84375],["Cath Kidston",50.52083,46.48438,44.79167,7.42188,13.75521],["Laura Ashley",4.55729,54.6224,44.79167,7.42188,13.10417],["IKEA",50.52083,54.6224,44.79167,7.42188,14.14584],["無印良品",4.55729,62.76042,44.79167,7.42188,12.84375],["ニトリ",50.52083,62.76042,44.79167,7.42188,14.01563],["3COINS",4.55729,70.89844,44.79167,7.42188,12.84375],["その他のブランド",50.52083,70.89844,44.79167,7.42188,14.01563]]],"accessories":["assets/genre-legacy/accessories.jpg",768,1536,[["ピアス",4.55729,30.01302,44.79167,7.42188,15.45313],["イヤリング",50.52083,30.01302,44.79167,7.42188,15.45313],["ネックレス",4.55729,38.34635,44.79167,7.42188,16.34896],["リング",50.52083,38.34635,44.79167,7.42188,16.34896],["ブレスレット",4.55729,46.48438,44.79167,7.42188,16.34896],["ヘアアクセサリー",50.52083,46.48438,44.79167,7.42188,16.09896],["ブローチ",4.55729,54.6224,44.79167,7.42188,15.45313],["アンクレット",50.52083,54.6224,44.79167,7.42188,16.34896],["イヤーカフ",4.55729,62.76042,44.79167,7.42188,16.34896],["腕時計",50.52083,62.76042,44.79167,7.42188,16.34896],["チャーム",4.55729,70.89844,44.79167,7.42188,16.34896],["その他",50.52083,70.89844,44.79167,7.42188,16.34896]]],"accessories-brands":["assets/genre-legacy/accessories-brands.jpg",768,1536,[["JILL STUART",4.55729,30.01302,44.79167,7.42188,12.71354],["Maison de FLEUR",50.52083,30.01302,44.79167,7.42188,13.23438],["4℃",4.55729,38.34635,44.79167,7.42188,12.84375],["agete",50.52083,38.34635,44.79167,7.42188,13.75521],["ete",4.55729,46.48438,44.79167,7.42188,12.84375],["NOJESS",50.52083,46.48438,44.79167,7.42188,13.75521],["Canal 4℃",4.55729,54.6224,44.79167,7.42188,12.71354],["ANEMONE",50.52083,54.6224,44.79167,7.42188,13.75521],["Lattice",4.55729,62.76042,44.79167,7.42188,13.10417],["Heartdance",50.52083,62.76042,44.79167,7.42188,13.75521],["SWAROVSKI",4.55729,70.89844,44.79167,7.42188,12.84375],["その他のブランド",50.52083,70.89844,44.79167,7.42188,13.88542]]],"food":["food-items-reference.jpg",768,1536,[["クッキー・焼き菓子",4.55729,30.40365,44.66146,7.29167,16.30143],["チョコレート",50.52083,30.40365,44.66146,7.29167,16.30143],["キャンディ・グミ",4.55729,38.47656,44.66146,7.29167,16.30143],["ケーキ・スイーツ",50.52083,38.47656,44.66146,7.29167,16.30143],["缶入りお菓子",4.55729,46.48438,44.66146,7.29167,16.30143],["和菓子",50.52083,46.48438,44.66146,7.29167,16.30143],["紅茶・コーヒー",4.55729,54.36198,44.66146,7.29167,16.30143],["ドリンク",50.52083,54.36198,44.66146,7.29167,16.30143],["パン・ジャム",4.55729,62.30469,44.66146,7.29167,16.30143],["食品・調味料",50.52083,62.30469,44.66146,7.29167,16.30143],["お菓子ギフト",4.55729,70.50781,44.66146,7.29167,16.30143],["その他",50.52083,70.50781,44.66146,7.29167,16.30143]]],"food-collabs":["food-collabs-reference.jpg",768,1536,[["サンリオ",4.55729,30.14323,44.66146,7.29167,15.58659],["ディズニー",50.52083,30.14323,44.66146,7.29167,15.4082],["ちいかわ",4.55729,38.28125,44.66146,7.29167,15.7168],["サンエックス",50.52083,38.28125,44.66146,7.29167,15.4082],["ナルミヤキャラクターズ",4.55729,46.41927,44.66146,7.29167,15.58659],["スヌーピー",50.52083,46.41927,44.66146,7.29167,15.4082],["ミッフィー",4.55729,54.55729,44.66146,7.29167,16.30143],["ジブリ",50.52083,54.55729,44.66146,7.29167,15.45638],["ムーミン",4.55729,62.69531,44.66146,7.29167,15.58659],["モンチッチ",50.52083,62.69531,44.66146,7.29167,15.4082],["食玩・おまけ付き",4.55729,70.83333,44.66146,7.29167,16.30143],["その他のコラボ",50.52083,70.83333,44.66146,7.29167,16.30143]]],"stationery":["stationery-items-reference.jpg",768,1536,[["シール・ステッカー",4.42708,30.40365,44.79167,7.42188,16.34896],["マスキングテープ",50.26042,30.40365,44.79167,7.42188,16.34896],["ペン・筆記具",4.42708,38.34635,44.79167,7.42188,16.34896],["ノート・メモ帳",50.26042,38.34635,44.79167,7.42188,16.34896],["手帳・スケジュール帳",4.42708,46.35417,44.79167,7.42188,16.34896],["付箋",50.26042,46.35417,44.79167,7.42188,16.34896],["レターセット",4.42708,54.23177,44.79167,7.42188,16.34896],["ペンケース",50.26042,54.23177,44.79167,7.42188,16.34896],["ファイル・収納",4.42708,62.10938,44.79167,7.42188,16.34896],["スタンプ",50.26042,62.10938,44.79167,7.42188,16.34896],["デコレーション用品",4.42708,70.3776,44.79167,7.42188,16.34896],["その他の文房具",50.26042,70.3776,44.79167,7.42188,16.34896]]],"stationery-brands":["stationery-brands-reference.jpg",768,1536,[["カミオジャパン",4.42708,30.01302,44.79167,7.42188,14.79688],["クラックス",50.26042,30.01302,44.79167,7.42188,10.97396],["クーリア",4.42708,38.21615,44.79167,7.42188,15.57813],["サンスター文具",50.26042,38.21615,44.79167,7.42188,14.79687],["マインドウェイブ",4.42708,46.41927,44.79167,7.42188,14.53646],["サンエックス",50.26042,46.41927,44.79167,7.42188,14.79687],["サンリオ",4.42708,54.49219,44.79167,7.42188,15.57813],["デルフォニックス",50.26042,54.49219,44.79167,7.42188,10.97396],["マークス",4.42708,62.63021,44.79167,7.42188,15.70834],["サクラクレパス",50.26042,62.63021,44.79167,7.42188,14.79687],["セリア",4.42708,70.70312,44.79167,7.42188,15.83854],["その他のブランド",50.26042,70.70312,44.79167,7.42188,16.34896]]],"bags":["bags-items-reference.jpg",768,1536,[["ハンドバッグ",4.42708,30.40365,44.79167,7.42188,16.34896],["ショルダーバッグ",50.26042,30.40365,44.79167,7.42188,16.34896],["トートバッグ",4.42708,38.34635,44.79167,7.42188,16.34896],["リュック",50.26042,38.34635,44.79167,7.42188,16.34896],["ポーチ",4.42708,46.35417,44.79167,7.42188,16.34896],["財布",50.26042,46.35417,44.79167,7.42188,16.34896],["キーホルダー・チャーム",4.42708,54.23177,44.79167,7.42188,16.34896],["パスケース",50.26042,54.23177,44.79167,7.42188,16.34896],["スマホケース",4.42708,62.10938,44.79167,7.42188,16.34896],["エコバッグ",50.26042,62.10938,44.79167,7.42188,16.34896],["ハンカチ・タオル",4.42708,70.3776,44.79167,7.42188,16.34896],["その他の小物",50.26042,70.3776,44.79167,7.42188,15.45313]]],"bags-brands":["bags-brands-reference.jpg",768,1536,[["Maison de FLEUR",4.42708,30.01302,44.79167,7.42188,15.44792],["Samantha Thavasa",50.26042,30.01302,44.79167,7.42188,15.1875],["JILL by JILL STUART",4.42708,38.21615,44.79167,7.42188,15.1875],["PAUL & JOE",50.26042,38.21615,44.79167,7.42188,15.44791],["gelato pique",4.42708,46.41927,44.79167,7.42188,15.57813],["Kate Spade",50.26042,46.41927,44.79167,7.42188,15.96875],["Cath Kidston",4.42708,54.49219,44.79167,7.42188,15.57813],["FURLA",50.26042,54.49219,44.79167,7.42188,16.09895],["FEILER",4.42708,62.63021,44.79167,7.42188,15.83854],["COACH",50.26042,62.63021,44.79167,7.42188,16.34896],["Afternoon Tea",4.42708,70.70312,44.79167,7.42188,15.70834],["その他のブランド",50.26042,70.70312,44.79167,7.42188,10.97396]]],"misc":["misc-reference.jpg",768,1536,[["ぬいぐるみ・マスコット",4.42708,25.26042,45.05208,7.8776,16.21224],["ガチャガチャ",50.52083,25.26042,45.05208,7.8776,16.44401],["スクイーズ",4.42708,33.91927,45.05208,7.8776,16.44401],["フィギュア",50.52083,33.91927,45.05208,7.8776,16.44401],["スマホ・PC周辺雑貨",4.42708,42.57812,45.05208,7.8776,16.44401],["旅行グッズ",50.52083,42.57812,45.05208,7.8776,16.44401],["推し活グッズ",4.42708,51.17188,45.05208,7.8776,16.44401],["ハンドメイド雑貨",50.52083,51.17188,45.05208,7.8776,15.54297],["ペット用品",4.42708,59.83073,45.05208,7.8776,16.44401],["生活便利グッズ",50.52083,59.83073,45.05208,7.8776,16.44401],["季節限定雑貨",4.42708,68.42448,45.05208,7.8776,15.54297],["その他",50.52083,68.42448,45.05208,7.8776,15.54297]]]};
const artName=s=>String(s||"").normalize("NFKC").replace(/\s+/g,"");
function cosmeNewArt(type,r){
 if(group!=="cosme"||r.art<0)return null;
 if(type==="items"&&r.id==="contact-lens")return null;
 if(type!=="items"&&type!=="brands")return null;
 const stem=(type==="items"?"item-":"brand-")+String(r.art).padStart(2,"0")+(type==="items"&&r.art===0?"-lip":"");
 return asset("cosme-glass-icons/"+stem+".png",768,768,"gr-art");
}
function priorArt(type,row){
 const source=legacyArts[type==="items"?group:group+"-"+type];
 const blank=E("span","gr-art gr-legacy-holder");
 blank.setAttribute("aria-hidden","true");
 if(!source||row.art<0)return blank;
 const [file,W,H,rows]=source;
 const match=rows.find(a=>artName(a[0])===artName(row.name));
 if(!match)return blank;
 const [name,L,T,w,h,cw]=match;
 const ch=h*.88,x=L+w*.065,y=T+h*.06;
 const piece=E("span","gr-legacy-slice");
 piece.dataset.existingIcon=type+":"+row.art;
 piece.style.aspectRatio=(W*cw)+"/"+(H*ch);
 piece.style.backgroundImage="url("+JSON.stringify(file)+")";
 piece.style.backgroundSize=(10000/cw)+"% "+(10000/ch)+"%";
 piece.style.backgroundPosition=(100*x/(100-cw))+"% "+(100*y/(100-ch))+"%";
 blank.append(piece);
 return blank;
}
function heading(text,style){
 document.title=text+"｜えくぼの可愛いもの図鑑";
 const h=E("h1","",text);h.setAttribute("aria-label",text);
 const box=E("header",style);box.append(h);
 if(style!=="cd-title"){
   const clean=Array.from(text).reduce((n,x)=>n+(/[ -~]/.test(x)?.57:1),0);
   box.classList.toggle("gr-long-heading",clean>7.8);
 }
 return box;
}
const safe=(u,media=false)=>{
 if(typeof u!=="string"||!u.trim())return "";
 try{const url=new URL(u,media?document.baseURI:undefined);
 return !url.username&&!url.password&&(url.protocol==="https:"||media&&url.protocol==="http:"&&url.origin===location.origin)?url.href:"";
 }catch{return "";}
};
const linkKeys=["rakutenAffiliateUrl","affiliateUrl","amazonAffiliateUrl","productUrl","link","rakutenUrl","rakuten","amazonUrl","amazon","url"];
const links=x=>[...new Set(linkKeys.map(k=>safe(x[k])).filter(Boolean))];
const photo=x=>safe(x.image||x.photo||x.imageUrl||x.images?.[0],true);
const date=x=>Date.parse(x.addedAt||x.publishedAt||x.registeredAt||x.createdAt||(/^\d{4}-\d\d-\d\d/.test(x.date||"")?x.date:""))||0;
const newest=(a,b)=>date(b)-date(a);
const sale=x=>x.sale===true||x.onSale===true||/sale|セール|割引/i.test([x.status,x.tags].flat().join(" "));
function dedupe(rows){
 const ids=new Set(),keys=new Set();
 return rows.filter(v=>{
 const id=String(v.id??normalize(v.name||v.title)), key=[v.brand,v.name||v.title,v.variant].map(normalize).join("|");
 if(ids.has(id)||keys.has(key))return false;ids.add(id);keys.add(key);return true;
 });
}
function fits(x,r){
 if(productType==="brands")return sameBrand(x,r);
 if(productType==="collabs"){
 const str=normalize([x.name,x.title,x.brand,x.character,x.tags].flat().join(" "));
 return r.alt.split("|").filter(Boolean).some(v=>str.includes(normalize(v)));
 }
 if(group==="cosme"){
 const rows=itemRows.map(i=>[i.name,i.alt,i.id]);
 return window.ekuboBeautyGenres(x,rows).includes(r.id);
 }
 const explicit=[x.genre,x.kind,...list(x.genres)].filter(Boolean).map(normalize);
 const text=normalize(x.name||x.title);
 return tokens(r).some(v=>explicit.includes(v))||r.alt.split("|").filter(Boolean).some(v=>text.includes(normalize(v)));
}
function seenInScope(x){
 if(!active)return productType!=="collabs"||x.collab===true||/コラボ/.test(String(x.tags||""));
 if(active.alt)return fits(x,active);
 return !types[productType].some(r=>r.alt&&fits(x,r))&&(productType!=="collabs"||x.collab===true||/コラボ/.test(String(x.tags||"")));
}
function entryCard(type){
 const a=L(selector(type),"","cd-group cd-frame");
 const left=E("span","cd-icon");left.setAttribute("aria-hidden","true");
 if(group==="cosme")left.append(asset("cosme-glass-icons/entry-"+type+".png",768,768,"gr-entry-icon"));
 else if(type==="items")left.append(asset("home-genre-glass/"+group+".webp",100,90,"gr-entry-icon"));
 a.append(left,E("span","cd-label",labels[type]+"から探す"));return a;
}
function tile(x,cls,shim=false){
 const href=x&&links(x)[0], box=href?L(href,"",cls):E("div",cls);
 if(!x){box.setAttribute("aria-hidden","true");return box;}
 if(href){box.rel="sponsored noopener";box.setAttribute("aria-label",x.name||x.title);}
 const src=photo(x);if(src){const img=new Image();img.src=src;img.alt="";img.loading="lazy";img.decoding="async";img.onerror=()=>img.remove();box.append(img);}
 return box;
}
function batchGrid(grid,tail,rows,card,counts){
 let index=0;
 const o="IntersectionObserver" in window?new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting))more();},{rootMargin:"0px 0px 240px 0px"}):null;
 function more(){
  const f=document.createDocumentFragment();
  if(!rows.length)for(let i=0;i<counts[0];i++)f.append(card(null));
  else for(const end=Math.min(index+counts[1],rows.length);index<end;index++)f.append(card(rows[index]));
  grid.append(f);
  o?.unobserve(tail);
  if(rows.length>index)o?.observe(tail);
 }
 more();
 if(!o)while(rows.length>index)more();
 return ()=>o?.disconnect();
}
if(mode==="entry"){
 main.append(heading(cfg.label+"から探す","cd-title"));
 const nav=E("nav","cd-groups");nav.setAttribute("aria-label","探し方");nav.append(entryCard("items"),entryCard("brands"));main.append(nav);
 const div=E("div","cd-ribbon-sticky");div.setAttribute("aria-hidden","true");div.append(asset("directory-glass/divider.webp",642,51,"cd-ribbon"));
 const wrap=E("section","cd-products");wrap.setAttribute("aria-label",cfg.label+"の新着商品");
 const grid=E("div","cd-product-grid"),tail=E("div","gr-tail");wrap.append(grid,tail);main.append(div,wrap);
 batchGrid(grid,tail,dedupe(records).filter(x=>photo(x)&&links(x).length).sort(newest),x=>tile(x,"cd-card cd-frame"),[8,12]);
 return;
}
if(mode!=="product"){
 const title=cfg.label, type=modeType;
 main.append(heading(title,"group-final-heading"),asset("group-final-divider.webp",273,31,"group-divider"));
 const actions=E("nav","group-final-actions gr-select-actions");actions.setAttribute("aria-label","一覧移動と絞り込み");
 const other=type==="items"?"brands":"items";
 actions.append(L(root,"← 戻る"),L(selector(other),labels[other]+"から探す","gr-select-switch"),L(results(type,null,"1"),"SALEのみ"));
 main.append(actions);
 const grid=E("nav","group-grid");grid.setAttribute("aria-label",title+"の"+labels[type]+"一覧");
 const look=["pink-pearl","pink-ribbon","blue-ribbon","blue-pearl"];
 for(const [i,r] of types[type].entries()){
  const direct=group==="cosme"&&type==="items"&&r.id==="contact-lens";
  const a=L(direct?"contact-lenses.html?v=20261215-contact-lenses":results(type,r),"","group-tile");
  a.dataset.art=look[i%4];a.setAttribute("aria-label",r.name);
  const im=cosmeNewArt(type,r)||priorArt(type,r);
  const label=E("span","group-name");const ink=E("span");
  const breaks={"香水・フレグランス":["香水・","フレグランス"],"ルームフレグランス":["ルーム","フレグランス"],"キーホルダー・チャーム":["キーホルダー・","チャーム"],"ナルミヤキャラクターズ":["ナルミヤ","キャラクターズ"]};
  const segments=breaks[r.name]||r.name.match(/[^・＆（）\s]+[・＆]?|[（）]|\s+/gu)||[r.name];
  if(segments.length>1&&!segments.some(x=>/[（）]/.test(x))){for(const word of segments){ink.append(word.trim()?E("span","gr-name-part",word):document.createTextNode(word));ink.append(document.createElement("wbr"));}}
  else ink.textContent=r.name;
  if(segments.some(x=>Array.from(x).length>=9&&!/[ -~]/.test(x)))a.classList.add("gr-tile-long");
  label.append(ink);a.append(im,label);grid.append(a);
 }
 main.append(grid,asset("group-final-divider.webp",273,31,"group-divider group-divider-tail"));
 const holder=E("div","group-rail-container");const rail=E("div","cd-rail gr-rail");rail.setAttribute("aria-label",cfg.label+"の新着商品");rail.setAttribute("role","region");rail.tabIndex=0;
 const fresh=dedupe(records).filter(x=>photo(x)&&links(x).length).sort(newest);
 for(const x of fresh.length?fresh:Array(8).fill(null))rail.append(tile(x,"cd-card"));
 holder.append(rail);main.append(holder);
 if(group==="food"&&type!=="collabs"&&colRows.length){
  const foot=E("p","gr-switch");foot.append(L(selector("collabs"),labels.collabs));main.append(foot);
 }
 return;
}
if(group==="cosme"&&requested==="contact-lens"&&productType==="items"){location.replace("cosme-products.html?genre=contact-lens");return;}
const productTitle=active?.name||cfg.label, origin=p.get("from")==="brands"?"brands":p.get("from")==="collabs"?"collabs":productType;
main.append(heading(productTitle,"group-final-heading"),asset("character-listing-ribbon.png",385,50,"group-divider"));
const controls=E("div","gp-controls");
const nav=E("nav","group-final-actions");nav.setAttribute("aria-label","一覧移動と絞り込み");
const choose=L(selector(origin));const cap=E("span");cap.append(E("span","gp-character-caption",labels[origin]),E("span","gp-chevron"));choose.append(cap);
const saleButton=E("button","","SALEのみ");saleButton.type="button";
nav.append(L(active?results(origin,null):root,"← 戻る"),choose,saleButton);
const bar=E("div","gp-toolbar"), h2=E("h2","","商品一覧");h2.id="gr-product-title";
const sortLabel=E("label","gp-sort"), sort=E("select");sort.setAttribute("aria-label","商品の並べ替え");
sort.append(new Option("新着順","new"),new Option("人気順","popular"));sortLabel.append(sort,E("span","gp-chevron"));
bar.append(h2,sortLabel);controls.append(nav,bar);main.append(controls);
const section=E("section","gp-list");section.setAttribute("aria-labelledby",h2.id);
const status=E("p","gp-visually-hidden");status.setAttribute("role","status");
const grid=E("div","gp-grid"), tail=E("div","gr-tail");tail.setAttribute("aria-hidden","true");
section.append(status,grid,tail);main.append(section);
if("ResizeObserver" in window)new ResizeObserver(()=>body.style.setProperty("--gp-controls-h",controls.offsetHeight+"px")).observe(controls);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f;}catch{return f;}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
const favoriteKey="ekubo.favorites.v1", clickKey="ekubo.genre-local-clicks.v1";
const stored=read(favoriteKey,[]), fav=new Set(Array.isArray(stored)?stored.map(String):[]);
const clicks=Object.assign(Object.create(null),read(clickKey,{}));
const totals=Object.assign(Object.create(null),beauty.rakutenClickTotals||{});
const endpoint=safe(beauty.clickEndpoint).replace(/\/$/,"");
let saleOnly=p.get("filter")==="1"||p.get("sale")==="1", stop=null;
const heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 3.9 12.7C-1.3 7.8 5.6.8 12 7.1c6.4-6.3 13.3.7 8.1 5.6Z"/></svg>';
const rows=dedupe(records.filter(seenInScope));
function note(x,href){
 const id=String(x.id), key=group+"-"+id;clicks[key]=(Number(clicks[key])||0)+1;write(clickKey,clicks);
 if(endpoint&&x.id!=null&&["a.r10.to","hb.afl.rakuten.co.jp","r10.to"].includes(new URL(href).hostname))fetch(endpoint+"/click",{method:"POST",body:JSON.stringify({id}),headers:{"Content-Type":"text/plain;charset=UTF-8"},credentials:"omit",keepalive:true}).catch(()=>{});
}
function labelFor(u){const h=new URL(u).hostname;return /(^|\.)rakuten\.co\.jp$|^a\.r10\.to$|^hb\.afl\.rakuten\.co\.jp$/.test(h)?"楽天市場で見る":/amazon|amzn/.test(h)?"Amazonで見る":"商品ページを見る";}
function productCard(x){
 const a=E(x?"article":"div","gp-item");a.append(tile(x,"gp-photo"));
 if(!x){a.setAttribute("aria-hidden","true");return a;}
 const name=x.name||x.title, id=String(x.id??normalize(name)), oldId=group+"-"+id;
 a.dataset.productId=id;const href=links(x);
 if(href.length){const image=a.firstElementChild;image.target="_blank";image.addEventListener("click",()=>note(x,href[0]));image.addEventListener("auxclick",e=>{if(e.button===1)note(x,href[0]);});}
 const label=E("p","gp-name",name);label.title=name;
 if(href.length>1){
   const other=E("button","",name);other.type="button";label.replaceChildren(other);
   other.addEventListener("click",()=>{
     const d=E("dialog","gr-retail-menu"), title=E("h2","",name), ul=E("ul"), close=E("button","","閉じる");
     close.type="button";close.addEventListener("click",()=>d.close());
     for(const url of href){const li=E("li"), link=L(url,labelFor(url));link.rel="sponsored noopener";link.target="_blank";link.addEventListener("click",()=>note(x,url));li.append(link);ul.append(li);}
     d.append(title,ul,close);d.addEventListener("close",()=>d.remove(),{once:true});document.body.append(d);d.showModal();
   });
 }
 const b=E("button","gp-favorite");b.type="button";b.innerHTML=heart;
 function sync(){const on=fav.has(id)||fav.has(oldId);b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",name+(on?"をお気に入りから外す":"をお気に入りに追加"));}
 b.addEventListener("click",()=>{if(fav.has(id)||fav.has(oldId)){fav.delete(id);fav.delete(oldId);}else fav.add(id);write(favoriteKey,[...fav]);sync();});sync();
 a.append(b,label);return a;
}
function render(){
 stop?.();grid.replaceChildren();saleButton.setAttribute("aria-pressed",String(saleOnly));
 const filter=p.get("filter");
 const shown=rows.filter(x=>(!saleOnly||sale(x))&&(filter!=="2"||x.new===true||x.limited===true||/新着|新作|限定|new|本日発売/i.test(x.status||""))&&(filter!=="3"||(group==="food"?x.gift===true||/ギフト|詰め合わせ|贈り物/.test(x.name||""):x.collab===true||/コラボ/.test(x.name||""))));
 const rank=x=>Number(totals[x.id]??x.popularity??x.clickCount??clicks[group+"-"+x.id])||0;
 shown.sort((a,b)=>(sort.value==="popular"?rank(b)-rank(a):0)||newest(a,b));status.textContent=shown.length?shown.length+"件の商品":"掲載中の商品はありません。";
 stop=batchGrid(grid,tail,shown,productCard,[8,12]);
}
saleButton.addEventListener("click",()=>{saleOnly=!saleOnly;render();});
sort.addEventListener("change",()=>{render();if(sort.value==="popular"&&endpoint&&!sort.dataset.fetched){
 sort.dataset.fetched="1";fetch(endpoint+"/counts",{credentials:"omit",cache:"no-store",headers:{Accept:"application/json"}}).then(r=>{if(!r.ok)throw 0;return r.json();}).then(x=>{Object.assign(totals,x.counts??x);if(sort.value==="popular")render();}).catch(()=>{delete sort.dataset.fetched;});
}});
render();
})();
