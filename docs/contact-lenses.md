# カラコン専用一覧
商品は contact-lenses-catalog.js の products に一度だけ登録。コスメ商品台帳のカラコンも表示されます。
id・name・brand・image・addedAt・lensCategory (one-day / monthly / solution / case)・color または colors (brown / beige / black / gray / hazel / green / blue / pink)・graphicDiameter（着色直径mm、DIAではない）・design または designs (natural / no-rim / soft-rim / thin-rim / thick-rim / clear)・sale・rakutenAffiliateUrl・amazonAffiliateUrl。着色直径やカラー、デザインは確認済みの値だけ設定してください。
保存液・洗浄液とケースはカラーなどを適用しません。商品未登録時の見本は台帳に追加されず、購入リンク・集計なし。実商品は既存コスメ集計先の商品ID別の楽天クリック数で人気順を表示します。
写真は大きな正方形として元の写真欄に収めます。レース、リボン、カラーイラストとカード枠は元の参考画像を利用しています。

各絞り込み・並び順には個別のURLがあり、同じテンプレートで対象の一覧を表示します（例：`contact-lenses.html?color=brown#results`）。URLで期間 `kind`、`sale=1`、`color`、`diameter`（`d0`〜`d5`）、`design`、`sort=popular`、検索 `q` を組み合わせられます。「すべて」は初期一覧に戻ります。