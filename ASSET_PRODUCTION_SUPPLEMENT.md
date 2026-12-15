# こもりっぽ ～ちいさなどうぶつの街～（Komorippo） 正式画像素材制作・運用補足資料（ASSET_PRODUCTION_SUPPLEMENT Ver.2.0）

本書は、**こもりっぽ ～ちいさなどうぶつの街～（Komorippo / 制作元: Tovrinea Studio / 旧開発名称: Little Woodland, もふりの (Mofurino)）** の改訂版 Ver.2.0（着せ替え全身画像切替方式・新規制作予定 **216枚** ＋ 認知課題流用候補 **42件**）における全カテゴリの確定枚数、新規追加ファイル名、制作対象外（廃止・除外）ファイル、保存データ移行規則、および受け入れ基盤の運用手順を一覧化したものである。名称変更に伴うファイル名・素材ID・格納先・受け入れ仕様の変更はない。

---

## 1. 全体枚数サマリー（Ver.2.0 確定）

全個別ファイルの一覧は同梱の **`ASSET_MANIFEST.csv`**（全261行＝新規制作216＋認知課題流用候補42＋既存PWAアイコン3）に収録している。

| カテゴリ | 新規制作予定数 | 推奨形式 | 容量目標 | 格納ディレクトリ | 接続状態 (`assets-registry.js`) |
|---|---:|---|---:|---|---|
| **A. 背景（街5＋基本3＋施設12）** | **20** | WebP（不透過） | `<=120KB` | `/assets/bg/` | 全件接続済み (`renderBackgroundLayer`) |
| **B. 建物（街マップ小屋15棟）** | **15** | WebP（透過） | `<=35KB` | `/assets/buildings/` | 全件接続済み (`renderAssetFrame`) |
| **C. ランドマーク・固定設備** | **13** | WebP（透過） | `<=15KB`（幕`<=35KB`） | `/assets/props/` | 全件接続済み (`renderPropFrame` / `renderAssetFrame`) |
| **D. 動物・衣装・表情**（本体10＋喜び10＋着せ替え全身9＋おせわ毛布1） | **30** | WebP（透過） | `<=35KB` | `/assets/animals/` | 全件接続済み (`renderAnimalFrame`) |
| **E. 家具完成品（17）＋工房パーツ（16）** | **33** | WebP（透過） | `<=15KB` | `/assets/furniture/` | 全件接続済み (`renderFurnitureFrame` / `renderPartFrame`) |
| **F. パン焼成差分（10）＋具材・トッピング（4）** | **14** | WebP（透過） | `<=15KB` | `/assets/breads/` | 全件接続済み (`renderBreadFrame`) |
| **G. 世界アイテム**（通常38＋固定色衣装単体3） | **41** | WebP（透過） | `<=15KB` | `/assets/items/` | 全件接続済み (`renderItemFrame`) |
| **H. UIアイコン（27）＋リアクション（7）** | **34** | SVG優先 / WebP可 | SVG `<=3KB` / WebP `<=15KB` | `/assets/icons/` | 全件接続済み (`renderUiIconFrame` / `renderReactionFrame`) |
| **I. 認知課題専用刺激（専用必須）** | **16** | WebP（透過） | `<=15KB` | `/assets/stimuli/` | 全件接続済み (`renderStimulusFrame`・独立管理) |
| **新規制作予定 合計** | **216** | — | — | — | **全216件 接続完了** |
| *(別途管理) I. 認知課題流用候補 (`reuse_verifiable`)* | *42件* | WebP（透過） | `<=15KB` | `/assets/stimuli/` または承認流用 | `assets/stimuli-approvals.json` にて明示検証登録のみ有効 |
| *(参考) J. 既存PWAアプリアイコン* | *3 (既存あり)* | SVG / PNG | — | `/`（ルート） | 既存ファイルあり（刷新は任意） |

---

## 2. Ver.2.0 新規・統一ファイル一覧（着せ替え関連）

### 2.1 新規着せ替え全身画像（9枚 / 格納先 `/assets/animals/`）
全9枚とも **`512 × 428 px`**・**透過WebP**・**容量目標 `<=35KB`**・**アンカー `center-bottom (0.5, 0.90)`**。

| 対象キャラ | 衣装（固定色） | 素材ID (`asset_id`) | 正式ファイル名 | 格納先 |
|---|---|---|---|---|
| ウサギ (`rabbit`) | シャツ (`sage`) | `animal:rabbit:shirt-sage` | `animal_rabbit_shirt_sage.webp` | `/assets/animals/` |
| ウサギ (`rabbit`) | レインコート (`honey`) | `animal:rabbit:raincoat-honey` | `animal_rabbit_raincoat_honey.webp` | `/assets/animals/` |
| ウサギ (`rabbit`) | ぼうし (`rose`) | `animal:rabbit:hat-rose` | `animal_rabbit_hat_rose.webp` | `/assets/animals/` |
| ネコ (`cat`) | シャツ (`sage`) | `animal:cat:shirt-sage` | `animal_cat_shirt_sage.webp` | `/assets/animals/` |
| ネコ (`cat`) | レインコート (`honey`) | `animal:cat:raincoat-honey` | `animal_cat_raincoat_honey.webp` | `/assets/animals/` |
| ネコ (`cat`) | ぼうし (`rose`) | `animal:cat:hat-rose` | `animal_cat_hat_rose.webp` | `/assets/animals/` |
| リス (`squirrel`) | シャツ (`sage`) | `animal:squirrel:shirt-sage` | `animal_squirrel_shirt_sage.webp` | `/assets/animals/` |
| リス (`squirrel`) | レインコート (`honey`) | `animal:squirrel:raincoat-honey` | `animal_squirrel_raincoat_honey.webp` | `/assets/animals/` |
| リス (`squirrel`) | ぼうし (`rose`) | `animal:squirrel:hat-rose` | `animal_squirrel_hat_rose.webp` | `/assets/animals/` |

- 通常状態の動物本体10枚（`animal_rabbit.webp` 〜 `animal_owl.webp`）および喜び表情10枚（`animal_rabbit_happy.webp` 〜 `animal_owl_happy.webp`）は既存ファイル名を維持。
- 衣装着用中に喜び表現が発生した際は、着用済み全身画像を維持したままバウンド（`.is-happy-motion`）・揺れ・`ReactionBubble` で表現する（衣装消失禁止・衣装別喜び差分は不要）。
- おせわ施設の毛布オーバーレイ（`outfit_blanket_overlay.webp`）は独立方式として維持する。

### 2.2 統一された衣装単体アイテム画像（3枚 / 格納先 `/assets/items/`）
全3枚とも **`256 × 232 px`**・**透過WebP**・**容量目標 `<=15KB`**・**アンカー `item (0.5, 0.85)`**。

| 衣装種別 | 素材ID (`asset_id`) | 正式ファイル名 | 従来の参照キーからの自動マッピング対象 |
|---|---|---|---|
| ふく（シャツ） | `item:shirt:sage` | `item_shirt_sage.webp` | `item:shirt`, `item:shirt:honey`, `item:shirt:rose`, `item:shirt:blue` |
| レインコート | `item:raincoat:honey` | `item_raincoat_honey.webp` | `item:raincoat`, `item:raincoat:sage`, `item:raincoat:rose`, `item:raincoat:blue` |
| ぼうし | `item:hat:rose` | `item_hat_rose.webp` | `item:hat`, `item:hat:sage`, `item:hat:honey`, `item:hat:blue` |

---

## 3. 制作対象外（廃止・除外）ファイル一覧

以下のファイルは Ver.2.0 において**制作不要**であり、誤って `/assets/` に投入された場合は検証ツール（`scripts/sync-assets.mjs` / `scripts/ingest-assets.mjs`）が `DEPRECATED_ASSET_FILE` エラーとして自動検出する。

1. **廃止した旧衣装オーバーレイ（12枚）**:
   - `outfit_shirt_sage.webp`, `outfit_shirt_honey.webp`, `outfit_shirt_rose.webp`, `outfit_shirt_blue.webp`
   - `outfit_raincoat_sage.webp`, `outfit_raincoat_honey.webp`, `outfit_raincoat_rose.webp`, `outfit_raincoat_blue.webp`
   - `outfit_hat_sage.webp`, `outfit_hat_honey.webp`, `outfit_hat_rose.webp`, `outfit_hat_blue.webp`
2. **廃止した衣装単体アイテム色差分（9枚）**:
   - `item_shirt_honey.webp`, `item_shirt_rose.webp`, `item_shirt_blue.webp`
   - `item_raincoat_sage.webp`, `item_raincoat_rose.webp`, `item_raincoat_blue.webp`
   - `item_hat_sage.webp`, `item_hat_honey.webp`, `item_hat_blue.webp`
3. **統合・現行UI未使用により新規制作対象外としたファイル（6枚）**:
   - `item_shirt.webp`（`item_shirt_sage.webp` へ統合）
   - `item_raincoat.webp`（`item_raincoat_honey.webp` へ統合）
   - `item_hat.webp`（`item_hat_rose.webp` へ統合）
   - `item_flower.webp`（`item_flower_rose.webp` と兼用）
   - `item_bowl.webp`（現行UI未使用）
   - `ui_window.svg`（現行UI未使用）

---

## 4. 保存データの移行規則（旧データ互換）

`town-state.js` の `decodeTown()` が読み込み時に以下を自動・決定的に適用する。既存アイテム・家具・食品・施設状態・遊び記録・保護者設定は一切消失しない。

| 旧保存データの内容 | 移行後の値 | 理由 |
|---|---|---|
| `outfit: null` | `null` | 通常状態を維持 |
| `outfit: { kind: 'shirt' \| 'raincoat', tint: <任意>, hat: <任意> }` | `{ kind: 'hat', tint: 'rose' }` | 旧UIで帽子は明示的な追加操作で付与されていたため帽子を優先し単独着用へ移行 |
| `outfit: { kind: 'raincoat', tint: <任意> }` | `{ kind: 'raincoat', tint: 'honey' }` | レインコート固定色へ変換 |
| `outfit: { kind: 'shirt', tint: <任意> }` | `{ kind: 'shirt', tint: 'sage' }` | シャツ固定色へ変換 |
| `cargo` / `display` 内の `shirt`（旧任意色） | `tint: 'sage'` へ正規化 | 所持・展示を維持したまま固定色へ統一 |
| `cargo` / `display` 内の `raincoat`（旧任意色） | `tint: 'honey'` へ正規化 | 所持・展示を維持したまま固定色へ統一 |

---

## 5. 素材提出・検証・認知課題流用承認の運用手順

1. **素材の投入・差し替え（単体・複数・カテゴリー一括対応）**:
   - 正式ファイル名の画像を配置・提出し、`npm run assets:ingest -- <投入元パス>`（または `/assets/<カテゴリ>/` へ直接配置後に `npm run assets:sync`）を実行する。
   - `assets-manifest.js` と `sw-assets.js` が自動更新され、PWA キャッシュのリビジョンも自動ローテーションされる。
2. **検証項目の確認**:
   - `npm run assets:verify`（および `npm run build` / `npm run lint`）が、正式ファイル名・格納先・実バイナリ形式・ピクセル解像度・透過有無・容量目標・重複・廃止ファイル・状態差分グループの欠落を一括検証する。
3. **認知課題刺激の流用承認（42件対象）**:
   - `EXTERNAL_ASSETS` から `EXTERNAL_STIMULUS_ASSETS` への自動継承は無効。
   - 交絡検査に合格した流用候補（例：`apple`, `shirt`, `raincoat` 等）のみ、`assets/stimuli-approvals.json` の `approvals` へ `{ "apple": { "reuseFrom": "item:apple", "verified": true } }` の形式で明示登録するか、専用ファイル `/assets/stimuli/stim_*.webp` を配置する。専用必須16枚に対する流用承認は検証エラー（`FORBIDDEN_STIMULUS_REUSE`）としてブロックされる。
