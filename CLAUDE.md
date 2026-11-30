# そらたび手帖 — 編集方針と作業ルール

このリポジトリは Astro 製の旅行・飛行機情報サイトです。記事は `src/content/posts/` の Markdown ファイルです。
このファイルは、記事を書くエージェント(Claude Code の定期実行)と開発者の両方が読みます。

## 記事ファイルの作り方

- パス: `src/content/posts/YYYY-MM-DD-slug.md`(日付は作成日、slug は英小文字とハイフンのみ)
- URL は日付を除いた `/posts/slug/` になる。slug は他の記事と重複させない
- frontmatter はスキーマ(`src/content.config.ts`)に厳密に従う

```yaml
---
title: "32〜60 字。検索意図が分かる具体的なタイトル"
description: "80〜120 字。記事の要点。meta description と一覧カードに使う"
pubDate: 2026-09-04
category: lounge        # lounge | miles | aircraft | domestic | overseas | goods
tags: ["タグ1", "タグ2"]
affiliate: ["rakuten-travel"]   # 本文で使ったプレースホルダーの provider を列挙
---
```

## 本文のルール

- 3,000〜4,000 字。です・ます調。1 文は短く
- 構成: 導入(2〜3 文) → h2 を 4〜6 個(必要なら h3) → 「まとめ」h2(箇条書き 3〜5 個)
- 必ず入れる節: (a) 読者が実際につまずく場面を挙げる h2(「よくある失敗」など。箇条書き 4〜6 個、各項目に対処を添える)、(b) 判断の目安や手順を示す節(早見表、時系列の手順、チェックリストのいずれか)、(c) 「よくある質問」の h3(3 問、質問は太字、答えは 2〜3 文)。一般論の羅列ではなく、具体的な場面と対処を書く
- 比較や条件の整理には Markdown の表を使う
- 体験談風の断定(「私は〜しました」「実際に行ってみたら」)は書かない
- **書かないこと**: 具体的な価格、運賃、キャンペーン期限、運航スケジュール、特定日の空席状況、特定便の遅延実績。これらは変動して誤りになる
- **書くこと**: 仕組みの解説、比較の観点、選び方、チェックリスト、用語解説、注意点
- 事実に自信がない箇所は本文で断定せず、PR 本文の「事実確認が必要な箇所」に列挙する
- 記事末尾の AI 注記はレイアウトが自動で付けるので本文には書かない
- h1 は書かない(タイトルはレイアウトが出す)
- 本文に `![]()` や画像パスを書かない。写真は下記「記事写真」の手順で frontmatter に登録し、先頭写真はレイアウトが本文の前に表示、本文中の写真は `[[photo:id]]` の位置に展開される

## 記事写真(先頭 1 枚 + 本文中 1〜2 枚)

Wikimedia Commons の自由ライセンス写真を `scripts/photo.mjs` で取り込む。

1. `node scripts/photo.mjs search "<英語の検索語>"` を実行する。検索語は「具体的な物や場所」を 1〜3 語で(例: `airport lounge`、`economy class seats`、`Haneda airport`)。候補が 0 件なら語を減らす
2. 表示されたサムネイル(`.photo-candidates/N.jpg`)を Read で実際に見て選ぶ。選ばないもの: 人物の顔が主役、ロゴや商品名が主役、事故・災害・不快な場面、暗すぎる・ぼけている・縦長、記事の題材と無関係
3. `node scripts/photo.mjs pick <番号> <slug> --alt "<写真の内容を表す日本語 20〜60 字>"` を実行する。`public/photos/posts/<slug>.webp` が作られ、frontmatter に貼る `photo:` ブロックが表示される
4. その `photo:` ブロックを frontmatter の末尾に貼る。`author` `license` `source` は書き換えない(クレジット表示に使う)
5. 本文中の写真も 1〜2 枚入れる。`node scripts/photo.mjs pick <番号> <slug> --id <id> --alt "<説明>"` で取り込むと(id は `seats` `lounge-food` のような短い英字)、frontmatter の `photos:` に足す項目と、本文に書く `[[photo:<id>]]` が表示される。`[[photo:<id>]]` は写真が説明を助ける h2 の最初の段落の直後に、単独の段落として置く。登録していない id を本文に書くとビルドが失敗する
6. 良い候補が見つからない場合は写真なしで進めてよい(`photo` も `photos` も任意)。無理に関係の薄い写真を使わない。1 記事の写真は合計 3 枚まで

## アフィリエイト枠と広告枠

本文中に、単独の段落として次のプレースホルダーを書く。レイアウトがリンクボックスに展開する。

```
[[affiliate:rakuten-travel|検索語(任意)|リンクの文言(任意)]]
[[affiliate:jalan]]
[[affiliate:expedia|バンコク ホテル|バンコクのホテルを Expedia で探す]]
[[affiliate:amazon|ネックピロー|ネックピローを Amazon で探す]]
[[ad]]
```

- provider は `rakuten-travel` `jalan` `expedia` `amazon` の 4 つだけ
- 1 記事に 1〜3 個。本文の流れに沿った場所(「〜を探すなら」の直後など)に置く
- 国内ホテル系は `rakuten-travel` を優先、海外ホテルは `expedia`、旅行グッズは `amazon`
- `[[ad]]` は任意。入れるなら本文中盤の h2 直前に 1 つまで

## 内部リンク

- 既存記事(`src/content/posts/` を `ls` して確認)への内部リンクを最低 2 本入れる
- 書き方: `[記事タイトル](/posts/slug/)`(ルート相対。base はレイアウトが付ける。slug はファイル名から日付を除いたもの)
- 関連が薄い記事に無理に貼らない。「あわせて読みたい」の h2 を末尾に置いてまとめても良い

## ネタ帳(`topics/backlog.md`)

- 「未消化」から 1 件選び、書き終えたら「消化済み」に日付付きで移す
- 未消化が 5 件未満になったら、サイトのカテゴリに合う新ネタを 10 件追記する
- ビルドが失敗して記事を出せなかった場合は「失敗メモ」に日付と理由を書く

## 作業手順(定期実行エージェント向け)

1. `npm ci`
2. `CLAUDE.md`(このファイル)と `topics/backlog.md` を読む
3. ネタを 1 件選び、`src/content/posts/` の既存記事と題材が重複しないことを確認する
4. 記事を書く。`topics/backlog.md` を更新する
5. `npm test && npm run build` を実行し、成功を確認する
6. ブランチ `post/YYYY-MM-DD-slug` を作り、コミットし、PR を作る
7. PR 本文に「要約」「事実確認が必要な箇所」「使ったアフィリエイト枠」「内部リンク先」「写真の出典」を列挙する

## 開発者向けメモ

- `npm run dev` でローカル確認、`npm test` で単体テスト、`npm run build` でビルド
- 設定は `site.config.ts` に集約。アフィリエイト ID や AdSense ID はここに書く
- 道具箱(計算ツール)は `src/pages/tools/` と `src/lib/tools/`。計算ロジックは `src/lib/tools/*.ts` の純関数に置き、`tests/tools-*.test.ts` でテストする。ツールの一覧は `src/lib/tools/index.ts` の `TOOLS`。定期実行の記事エージェントはここを触らない
- 内部リンクは必ず `withBase()` を通す(GitHub Pages のサブパス配信)
- Astro 7 の Rust コンパイラは閉じタグ必須。`.astro` では void 要素以外を必ず閉じる
- Git Bash(Windows)で `BASE_PATH=/ad_web npm run build` のように環境変数を渡すときは `MSYS_NO_PATHCONV=1` を先頭に付ける(パス変換で `/ad_web` が壊れるため)
