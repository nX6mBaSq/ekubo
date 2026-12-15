# コスメ商品一覧
実商品は cosme-catalog.js の products に追加。見本画像の商品は登録しない。
各商品: id（安定した英数字ID）、name、brand、genre または genres、image（掲載可能な画像）、addedAt（ISO 8601）。絞り込み: sale、limited、collab。楽天・Amazonアフィリエイトには rakutenAffiliateUrl、amazonAffiliateUrl。両方とも任意。
ジャンルID: lip, eye-makeup, base-makeup, cheek, skincare, haircare, fragrance, bodycare, nail, contact-lens, beauty-tools, cosme-sets。
集計サーバーのHTTPSベースURLを clickEndpoint に設定。GET /counts は JSON { counts: { id: count } }。POST /click は text/plain の JSON { id } を受領。集計済みの数は rakutenClickTotals に読み込み可能。未接続時は人気順に参考値を表示しない。
集計対象はこの商品一覧の楽天アフィリエイトリンクのみ。送るのは商品IDのみ。
既存ホームの商品データファイルおよび見た目は変更しない。

商品は一度だけ登録し、genre / genres でジャンル一覧、brand でブランド一覧に反映。既存のブランド名は公式表記・登録済み別名の完全一致で判定する。ジャンル未指定時は明確な種類名のみ自動分類し、曖昧な品はジャンルを推測せずブランド一覧に残す。複数ジャンルは genres で明示する。カラコンの既存ルートと分類は変更しない。
新ジャンルは window.ekuboBeautyCatalog.extraGenres に { slug, label, keywords } を追加し、そのジャンルボタンの href を cosme-products.html?genre=<slug> にする。商品は同じ products に登録し、HTMLを増やさない。
写真枠は既確認のリップ参考デザインと同じ横長。