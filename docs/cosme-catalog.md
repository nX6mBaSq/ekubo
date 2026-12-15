# コスメ商品一覧
実商品は cosme-catalog.js の products に追加。見本画像の商品は登録しない。
各商品: id（安定した英数字ID）、name、brand、genre または genres、image（掲載可能な画像）、addedAt（ISO 8601）。絞り込み: sale、limited、collab。楽天・Amazonアフィリエイトには rakutenAffiliateUrl、amazonAffiliateUrl。両方とも任意。
ジャンルID: lip, eye-makeup, base-makeup, cheek, skincare, haircare, fragrance, bodycare, nail, contact-lens, beauty-tools, cosme-sets。
集計サーバーのHTTPSベースURLを clickEndpoint に設定。GET /counts は JSON { counts: { id: count } }。POST /click は text/plain の JSON { id } を受領。集計済みの数は rakutenClickTotals に読み込み可能。未接続時は人気順に参考値を表示しない。
集計対象はこの商品一覧の楽天アフィリエイトリンクのみ。送るのは商品IDのみ。
既存ホームの商品データファイルおよび見た目は変更しない。