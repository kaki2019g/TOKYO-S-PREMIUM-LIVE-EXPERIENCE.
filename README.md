# LIVE SCHEDULE

ブルーノート東京、コットンクラブ、ビルボードライブ東京の公演を横断して表示する非公式スケジュールサイトです。

## セットアップ

```bash
npm install
npm start
```

ブラウザで `http://localhost:4173` を開きます。

## データ更新

サーバー起動時と、その後6時間ごとに3会場の公式公開情報を取得し、`data/events.json` に保存します。手動更新は次のコマンドです。

```bash
npm run scrape
```

更新間隔はミリ秒単位で変更できます。

```bash
REFRESH_INTERVAL_MS=10800000 npm start
```

サーバーには `POST /api/refresh` もあります。`REFRESH_TOKEN` を設定した環境では、`Authorization: Bearer <token>` が必要です。トークン未設定時はローカルホストからのリクエストだけを許可します。

## 静的サイトのビルドと公開

公開用ファイルだけを `dist` に生成します。

```bash
npm run build
```

Cloudflare Pagesでは、ビルドコマンドを `npm run build`、出力ディレクトリを `dist` に
設定してください。画面は `data/events.json` を直接読み込むため、本番環境でNodeサーバーを
常時稼働させる必要はありません。

ビルドでは、キャッシュから会場別3ページと今週末の公演ページを静的HTMLとして生成します。
週末は東京時間の土曜・日曜です。日曜に生成した場合は日曜分を表示します。
本番ドメインを変える場合は `lib/schedule-guides.js` の `siteUrl` を更新してください。

`.github/workflows/update-events.yml` は6時間ごと、およびGitHub Actions画面からの手動実行時に
公演データを更新します。取得とテストに成功してデータが変更された場合だけ、`main` ブランチへ
自動コミットします。公開用のUser-Agentは、GitHubリポジトリのActions variable
`SCRAPER_USER_AGENT` にサイトURLと連絡先を含めて設定してください。

## 検索流入と閲覧数の計測

1. Google Search Console の所有権確認には `index.html` の確認用メタタグを使います。本番用サイトマップは `https://tokyo-s-premium-live-experience.pages.dev/sitemap.xml` です。
2. 公開前後の各28日間で、Cloudflare Web Analytics のページビューと参照元を比較します。Search Console では検索クリック・表示回数・CTRを、会場名と「東京」「ジャズ」「週末」の検索語、およびランディングページ別に確認します。
3. 金曜の告知には継続して使える `/guide/weekend/` のリンクを使用します。告知文例は「今週末、東京で生演奏を聴くなら。ブルーノート東京・コットンクラブ・ビルボードライブ東京の公演を、日にちと開演時刻で見比べられます。」です。

## 取得元

- Blue Note Tokyo: 公式月別予約スケジュール
- Cotton Club: 公式月別予約スケジュール
- Billboard Live Tokyo: 公式サイトが使用する公開スケジュールAPI

取得失敗時は、失敗した会場だけ直近のキャッシュを維持します。画面には最終更新日時と会場別取得状態が表示されます。

## 注意

本サイトは各会場の非公式な横断検索サービスです。料金、空席状況、開演時刻は変更される可能性があるため、予約前に必ず各会場の公式ページで確認してください。

公開運用前には各サイトの利用規約を確認し、適切な取得間隔と連絡先を `USER_AGENT` に設定してください。

## テスト

```bash
npm test
```

## 変更のコミットとプッシュ

`origin` から現在のブランチをリベース形式でプルした後、現在の変更をまとめてコミットし、
プッシュ直前にもう一度最新状態を取り込んでからプッシュします。

```bash
npm run push
```

直接実行する場合は次の形式も利用できます。

```bash
./scripts/commit-and-push.js
```

変更ファイルの種類からコミットメッセージを自動生成します。任意のメッセージを指定したい場合は
`npm run push -- "コミットメッセージ"` のように上書きできます。`.env`、`node_modules`、`dist`
などは `.gitignore` により対象外です。開始時のプルでは `--autostash` を使用するため、未コミットの
追跡済み変更は一時退避され、プル完了後に復元されます。変更がない場合も未送信コミットをプッシュします。
競合が発生した場合は処理を停止し、強制プッシュは行いません。
