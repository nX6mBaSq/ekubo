# 6ジャンルの商品一覧
アパレル、インテリア、アクセサリー、文房具、バッグ・小物、その他雑貨で同じ一覧を使用します。既存の data.js は未変更です。
商品は genre-catalog.js の products に一度だけ登録します。id、name、brand、category（apparel、interior、accessories、stationery、bags、misc）、genre（入口ボタンのアイテム名）、image、addedAt、rakutenAffiliateUrl、amazonAffiliateUrl、url を利用できます。詳細種別は genres 配列でも指定でき、sale、new、collab は真偽値です。画像は任意です。
未登録の一覧は画面確認用の見本を出し、商品データや購入リンクには追加しません。人気順はこの端末での楽天アフィリエイトリンクのクリック数（見本では模擬の並び順）です。
