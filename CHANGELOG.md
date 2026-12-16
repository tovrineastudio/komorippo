# CHANGELOG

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
