# CHANGELOG

## 2026-12-17 — Ver.0.3.0-alpha.5（ビルド `7f42b9c8e1d5`）統合改善実装 Ver.4.0（5地区ジオラマ・15施設空間統合・発達適合導線・ゼロスクロール）

### 主な改善内容
- **全5地区の個別ジオラマ構図・建物看板活用・地区ナビ刷新（`scene-config.js`, `game.js`, `style.css`）**:
  - 5地区（`square`, `market`, `meadow`, `stationwalk`, `grove`）ごとに描かれた地形・道・広場へ建物・固有どうぶつ（くま／りす／うさぎ／いぬ／ふくろう）・接地小物・歩行導線を個別配置。
  - 全15建物の空看板に具体シンボル（`.building-sign-emblem`）を重ね、下部ラベルを補助プレート化。
  - 地区ナビおよび駅の行き先ボタンの「ひろば」アイコンを抽象円（`round`）から具体のおうち外観（`building:home`）へ変更し、非色依存の選択表示を強化。
- **全15施設の専用空間・什器統合・直接操作拡張（`venue-view.js`, `game.js`, `style.css`）**:
  - 共通の右上飾り枠（`.venue-prop`）および星型ランチャーバッジ（`.activity-star-badge`）を廃止し、中立な木製リクエスト印へ統一。
  - パン屋の2段木棚（カードレス陳列）・工作屋の彫り込み作業台ソケットをはじめ、全12施設へ背景整合の専用什器（郵便棚・プレイマット・木枠菜園・ビストロ台・線路・試着ラグ＋直接タップ衣類ラック・園芸台・ペットクッション＋直接タップお世話トレイ・音楽ステージ台・絵本棚・額縁整合劇場）を導入。
  - 公園（`park`）の上端はみ出し修正とカードレス芝生接地を維持。
- **タイトル・アバター選択・終了画面・発達適合型誘導と入力保護（`game.js`, `venue-view.js`, `style.css`）**:
  - タイトル開始ボタンを動物＋ラベル＋再生の具体CTAへ刷新し、終了画面に夕暮れトーンを適用（期限終了時の保護者ゲート厳守）。
  - 認知課題の自由遊び切替・次へ／おへやへボタンの曖昧アイコンを解消（K03-01正答非漏洩・全24課題のゼロスクロール構造を維持）。
  - 画面遷移直後の誤入力持越しガード（280〜340ms）と、認知課題応答中のみ1回・中立に音声再案内する分離型アイドル誘導（正答強調・誤答計上・自由探索干渉ゼロ）を実装。
- **PWAキャッシュ・ビルド世代更新**: `scene-config.js` を `sw.js` プリキャッシュに追加し、ビルドIDを `7f42b9c8e1d5`（公式WebP 216/216・`revision=dcfe746b`・`SAVE_KEY` / `PREFIX` 維持）へ更新。

---

## 2026-12-16 — Ver.0.3.0-alpha.2（ビルド `3a02c7e4b91d`）独立QA指摘 最終修正（K03-01 / K03-02 / K03-03）

### 主な修正内容
- **K03-01（認知課題タイトル装飾・UIアイコンによる正答漏洩の解消 / 全24課題横断監査）**:
  - `venue-view.js`: 認知課題ヘッダーのタイトル横装飾アイコン（`.trial-icon`）を全24課題で除去し、`clothesRain`（「あめのひの ふく」）の黄色いレインコート表示および他課題での回答候補露出を解消。
  - `venue-view.js`: 聴覚課題（`soundPair`, `soundOne`）の「おとを きく」ボタンアイコンを正答候補の `bells` から中立な `icon('speaker')` へ変更。`clothesRain`・`careClues` の雨見本 `wave` の `aria-label` を文脈どおり「あめ」に補正（`stagePlan`・公園は「いけ」を維持）。
  - `assets-registry.js`: 施設ドック内タスクランチャーの `ACTIVITY_ICON_KEYS` を全24課題横断監査し、対象課題の選択肢・正答と重複しない中立アイコンへ統一。`clothesRain` の「レインコート」「かさ」双方正答仕様は維持。
- **K03-02（おうち・洋服屋・各施設における床接地・空間配置の改善）**:
  - `game.js`, `style.css`: おうちの家具スロット4枠・ねこさん・テーブル上のおさらの基準点を下端接地（`translate(-50%, -100%)`）へ変更し、全スロットおよび立ち位置のねこさんを `bg_home.webp` の木床領域（床境界 `y≈68%` 以南）へ自然に接地。家具奥行き順の `z-index` と床接地影（`::after`）を追加し、背景アートあり時の旧CSSラグを非表示化。ドラッグ中のスナップホバー位置ずれを防止。
  - `style.css`: 洋服屋（`bg_venue_clothes.webp`）の店主・プレイヤーをはじめ、全施設の `.venue-host` / `.venue-player` / `.merchant`（パン屋・工作屋）を壁高さ浮遊から木床・地面ライン（`bottom: 13%〜16%`）へ接地し、床接地影とモバイル縦画面レイアウトを整合。
- **K03-03（公園の遊具空間統合と直接操作・その場フィードバック強化）**:
  - `venue-view.js`, `venue-play.js`, `style.css`: 公園（`bg_venue_park.webp`）のカード枠4列グリッド（空位置浮遊）を廃止し、すべりだい・すなば・いけ・ベンチを背景の芝生・小道ラインへカードレスで直接接地配置。
  - 各遊具を直接タップ（または下部ドックから操作）した際、すべりだい上のねこさん滑走・すなば内の砂型生成・いけ水面の波紋・ベンチ上のなかよし着席といった視覚変化と短尺アニメーション・効果音が対象遊具のその場で発生するように改善（Reduced Motion 時は静かに抑止）。
- **公開バージョン・ビルドID・PWAキャッシュ世代更新**:
  - `build-info.json`, `package.json`, `index.html`, `sw.js`, 各ESモジュールクエリ文字列、保護者画面ビルド表示を `Ver. 0.3.0-alpha.2` / ビルドID `3a02c7e4b91d` へ統一（`PREFIX = 'little-woodland-'`、`SAVE_KEY = 'little-woodland.world'`、公式WebP素材182枚・`revision=b806c6bc`・認知課題流用承認 `0/42`、およびK03-04の施設入室時自動開始仕様はすべて維持）。

---

## 2026-12-16 — 音響・アニメーション・演出 総合整備 Ver.2.0（Ver.0.3.0-alpha.1 最終工程）

### 主な追加・変更内容
- **演出ディレクター（`presentation-director.js` 新設）**: 9つの文脈モード（`title`, `explore`, `operate`, `guide`, `task-stimulus`, `task-respond`, `task-done`, `ending`, `paused`）と全15施設＋共通画面の空間プロファイルを一元管理し、DOM属性（`data-presentation`, `data-scene-mood`, `allow-ambient-motion`, `is-task-stimulus`, `is-ending-mode`）と音響ポリシーを同期。
- **統合プロシージャル音響エンジン（`audio.js` 刷新）**:
  - 論理的に分離された6バス（`bgmBus`, `ambienceBus`, `sfxBus`, `socialBus`, `endingBus`, 完全独立 `stimulusBus`）＋6.4kHzシルク・ローパス＋`DynamicsCompressorNode` クリッピング防止リミッター＋同時発音数制限（上限18）を実装。
  - 100% Web Audio API 独自合成により、BGM 8テーマ（音楽堂 `silent`・終了非ループ子守唄 `ending` 含む）、空間環境音 8プロファイル、素材フォーリー／操作効果音 45種、どうぶつソーシャル応答 5種、Gentle Ending 2種、聴覚認知課題専用の決定論的独立刺激 3種（`bells`, `chime`, `drum` 各0.34秒）を整備。
  - Safari/PWA向け `suspendAudio()` / `resumeAudio()` および `SpeechSynthesis` ダッキング固着防止ウォッチドッグを追加。
- **聴覚認知課題のA09音声ガード（`game.js`, `venue-view.js`）**: 聴覚課題（`kind === 'audio'`）では `stimulusBus` 再生中に世界BGM・環境音を完全無音化し、音声未設定・中断時（`audioState !== 'ready'`）は回答入力をブロックして誤答・支援回数を記録せず、非懲罰的な案内（`.audio-guard-notice`）を表示。
- **Living Toybook アニメーション・因果演出（`style.css`, `venue-play.js`, `venue-view.js`, `game.js`）**:
  - ボタンヒットボックスを一切動かさず内側 `.asset-frame` / `.asset-img` のみを動かす因果マイクロモーション（着地・開花・調理・波紋・スタンプ・幕開閉・絵本めくり・上限の穏やかな揺れ・自由探索時のみの控えめな呼吸）と穏やかな場面遷移（220ms）を実装。
  - 認知課題中・音声案内中・保護者画面・Reduced Motion 時は周辺アニメーションを自動抑止。
- **オフラインPWA更新（`sw.js`）**: `presentation-director.js` をプリキャッシュ対象へ追加し、キャッシュ世代サフィックスを `-p2` へ更新（既存プレフィックス `little-woodland-`・ビルドID `802df13e420c`・セーブキー `little-woodland.world`・公式WebP素材182枚は完全維持）。
- **設計・台帳ドキュメント整備**: `SOUND_DESIGN.md`, `AUDIO_ASSET_REGISTRY.md`, `ANIMATION_SPEC.md` を新設し、`UI_UX_SPEC.md` に参照を追記。

---

## 2026-12-15 — 正式名称および制作元表記の変更（Ver.0.3.0-alpha.1 継続）

### ブランド・表示名称の変更
- **正式商品名**: `こもりっぽ ～ちいさなどうぶつの街～`
- **日本語略称**: `こもりっぽ`
- **英語表記**: `Komorippo`
- **日本語副題**: `ちいさなどうぶつの街`
- **制作元表記**: `Tovrinea Studio`（旧表記: `NoxlumeStudio` / `Nox Lume Studio` から統一）
- **キャッチコピー**: `暮らすことそのものが、学びになる。`
- **コンセプトコピー**: `子どもには夢中になれる遊びを。保護者には安心して渡せる時間を。`
- **旧開発名称の記録**: 過去の開発資料および外部画像制作資料における旧名称は `Little Woodland` および `もふりの (Mofurino)`。商標登録表記（`®` 等）は付与していない。

### 変更対象ファイル
- `index.html`: `<title>`, `<meta name="description">`, `<meta name="author">`, `<meta name="application-name">`, `<meta name="apple-mobile-web-app-title">`, OGP (`og:site_name`, `og:title`, `og:description`), 起動画面テキスト (`<main class="loading">`) を更新。
- `manifest.webmanifest`: `name` を `こもりっぽ ～ちいさなどうぶつの街～`、`short_name` を `こもりっぽ`、`description` を新コピーへ更新（`id`, `start_url`, `scope`, `icons` は変更なし）。
- `game.js`: タイトル画面（主名称 `こもりっぽ`・補助英語表記 `Komorippo`・副題 `ちいさなどうぶつの街`・制作元 `Tovrinea Studio`）、街・施設トップバー補助表記（`Komorippo`）、終了画面クレジット（`こもりっぽ · Tovrinea Studio`）、保護者向け画面のアプリ情報・ビルド情報、バックアップ出力ファイル名（`komorippo-backup.json`、旧バックアップJSONの読込互換維持）を更新。
- `style.css`: 日本語主名称 `こもりっぽ`・補助表記 `Komorippo`・制作元表記 `Tovrinea Studio`・終了画面クレジットのタイポグラフィのみ調整（画面構成・タッチ判定・発達適合型UI仕様は不変）。
- `UI_UX_SPEC.md`, `ASSET_PRODUCTION_SPEC.md`, `ASSET_PRODUCTION_SUPPLEMENT.md`: 正式名称・制作元表記・旧名称素材との互換性方針を反映（過去の検証記録・Ver.0.2互換仕様は改変なし）。
- `assets-registry.js`, `scripts/sync-assets.mjs`, `scripts/ingest-assets.mjs`: ヘッダコメントおよびCLIログ見出しのみ更新（素材ID・ファイル名・検証仕様は不変）。

### 互換性維持のため変更せず残した旧内部識別子・資産
- `world.js`: `SAVE_KEY = 'little-woodland.world'`（既存セーブデータ・家具・衣装・持ち物・施設状態・履歴・保護者設定の完全保護）
- `sw.js`: `PREFIX = 'little-woodland-'`, `BUILD = '802df13e420c'`, `self.LW_ASSETS_REVISION`, `self.LW_ASSET_URLS`（PWAキャッシュ世代管理とオフライン動作の維持）
- `manifest.webmanifest`: `id: "./"`, `start_url: "./"`, `scope: "./"`（既存インストール状態の維持）
- `package.json` / `bun.lock`: `name: "little-woodland"`（パッケージ・プロジェクト内部識別子維持）
- `ASSET_MANIFEST.csv` および `/assets/**`: 全261行の台帳・ファイル名・素材ID・格納先・解像度・アンカー・着せ替え仕様・投入済み正式素材48枚を無改変で維持
- `build-info.json`: バージョン `0.3.0-alpha.1` およびビルド体系を維持
- （注記）本ワークスペース内に未配置の外部管理資料（`MASTER_DESIGN.md`, `README.md`, `WORLD_DESIGN.md`, `IMPLEMENTATION_STATUS.md`）は本リポジトリ対象外。

### 確認結果
- 旧名称（`Little Woodland` / `もふりの` / `Mofurino` / `NoxlumeStudio` / `Nox Lume Studio`）のユーザー向け表示残存ゼロを確認。
- `npm run build` / `npm run lint`（`scripts/sync-assets.mjs --verify-only --strict` および全JS構文検査）通過、`新規制作対象: 48 / 216`, `revision=9f9ac198` の不変を確認。
- 旧セーブキー（`little-woodland.world`）および旧バックアップJSONのデコード互換性、PWAオフラインマニフェスト・Service Worker設定の正常性を確認。
