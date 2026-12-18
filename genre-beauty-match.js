/* Keep the proven cosmetic classification rules for registered records. */
window.ekuboBeautyGenres=(p,rows)=>{const sets={items:rows};const normal=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/\s+/g,"");const matches=(s,re)=>Boolean(re)&&re.split("|").some(x=>normal(s).includes(normal(x)));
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
return classify(p);};
