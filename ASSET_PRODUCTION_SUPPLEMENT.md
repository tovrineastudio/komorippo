# Little Woodland 画像素材一括制作向け 補足資料（ビルド `909a891c106c` 基準）

本書は、既存の `ASSET_PRODUCTION_SPEC.md` および `assets-registry.js` だけでは確定できない**個別ファイル名・実コード上のキー・色数差異・必要枚数・流用可否**を実装コード（`catalog.js`, `town.js`, `town-art.js`, `art.js`, `activities.js`, `venue-view.js`, `game.js`）と突合して補足するものである。既存仕様の再策定やゲーム実装変更は含まない。

---

## 1. 全体枚数サマリー（制作対象と必要枚数の確定）

全個別ファイルの一覧は同梱の **`ASSET_MANIFEST.csv`** に収録している。

| カテゴリ | フル制作枚数 (`909a891c106c`) | 最小構成（流用・未使用除外時） | 推奨形式 | 格納ディレクトリ |
|---|---:|---:|---|---|
| **A. 背景（街5＋基本3＋施設12）** | **20** | **16** | WebP（不透過） | `/assets/bg/` |
| **B. 建物（街マップ小屋15棟）** | **15** | **15** | WebP（透過） | `/assets/buildings/` |
| **C. ランドマーク・固定設備** | **13** | **12** | WebP（透過） | `/assets/props/` |
| **D. 動物（本体10＋表情10＋着せ替え13）** | **33** | **23** | WebP（透過） | `/assets/animals/` |
| **E. 家具完成品（17）＋工房パーツ（16）** | **33** | **21** | WebP（透過） | `/assets/furniture/` |
| **F. パン本体（10）＋装飾オーバーレイ（4）** | **14** | **9** | WebP（透過） | `/assets/breads/` |
| **G. 街アイテム・小道具・色差分** | **55** | **50** | WebP（透過） | `/assets/items/` |
| **H. UI固有アイコン（27）＋リアクション（7）** | **34** | **33** | SVG優先 / WebP | `/assets/icons/` |
| **I. 認知課題刺激（58登録キー）** | **58** | **16** | WebP（透過） | `/assets/stimuli/` |
| **ゲーム内画像素材 合計** | **275** | **195** | — | — |
| *(参考) 直近ビルド `802df13e420c` 追加分* | *+1 (`ui:blocks`)* | *+1* | SVG | `/assets/icons/` |
| *(参考) 既存PWAアプリアイコン* | *3 (既存あり)* | *0 (任意刷新)* | SVG / PNG | `/`（ルート） |

### 最小構成（195枚）の内訳（どこを流用・省略できるか）
1. **背景（-4枚）**: 街マップ5地区の遠景（`bg_town_*`）を1枚共通背景で流用する場合（20→16枚）。
2. **ランドマーク（-1枚）**: 街のベンチ（`prop:bench`）は現行 `ui:bench` と同一流用可（13→12枚）。
3. **動物表情（-10枚）**: `happy` 表情差分10枚は任意（現行アニメーションで代替可、33→23枚）。
4. **家具色差分先行（-12枚）**: 現行 `renderAssetFrame` が単色キー（`furniture:<kind>`）のため、初期差し替えを標準1色×4種＋台座1＋パーツ16に絞る場合（33→21枚）。※最終版で4色展開する場合はフル33枚が必要。
5. **パン焼成差分先行（-5枚）**: 現行 `renderAssetFrame` が状態なしキー（`bread:<kind>`）のため、焼成前後を分けず5種先行とする場合（14→9枚）。※最終版で焼成差分を出す場合はフル14枚が必要。
6. **街アイテム（-5枚）**: 現行UI未使用の `item:bowl` を除外（-1）、および色差分対象4種（`shirt`, `raincoat`, `hat`, `flower`）の標準画像を代表1色と兼用する場合（-4）（55→50枚）。
7. **UIアイコン（-1枚）**: 現行未使用の `ui:window` を除外する場合（34→33枚）。
8. **認知課題刺激（-42枚）**: 58キーのうち **16枚（サイズ比較7・二価規則切替6・色別花3）は専用制作必須**。残り42キーは `STIMULUS_CONSTRAINTS` による交絡検査に合格した通常世界素材（動物3・パン5・アイテム34）を `registerStimulusAsset(key, { src, anchor, verified: true })` へ明示登録して流用可能（58→16枚）。

---

## 2. 既存 `ASSET_PRODUCTION_SPEC.md` に対するコード突合補足（重要差異）

制作着手前に必ず共有すべき、既存仕様書と実装コードの差分・不足情報は以下の6点である。

1. **カラーパレット実数は「6色」ではなく「4色」**
   - `ASSET_PRODUCTION_SPEC.md` 5.2節には6色（`sage`, `honey`, `rose`, `blue`, `terracotta`, `cream`）と記載があるが、実装コード `catalog.js` の `palette` は **`sage`, `honey`, `rose`, `blue` の4色のみ** である。
   - 服屋は4色、工房は4色、花屋は3色（`rose`, `blue`, `honey`）を使用する。`terracotta` / `cream` は未定義のため制作不要（家具・衣装・パーツとも4色基準で確定）。
2. **`town-art.js` の描画アイテムは17種ではなく全40種**
   - `ASSET_PRODUCTION_SPEC.md` 5.5節の「17種」は `townItems`（持ち運び可能アイテム）の抜粋であり、しかも `ball` は未実装（実コードの `townItems` は `letter, blocks, car, carrot, apple, plate, shirt, raincoat, flower, pot, blanket, bells, drum, chime, book, boat, curtain` の17種）。
   - 施設タイル・公園遊具・絵本・図形・駅合図・地区ナビ等で `playArt()` が呼び出す `town-art.js` の総キー数は **全40種**（うち `bowl` のみ現行未使用）である。`ASSET_MANIFEST.csv` に全40種＋色差分15種を網羅した。
3. **認知課題刺激（`EXTERNAL_STIMULUS_ASSETS`）の自動継承禁止**
   - `assets-registry.js` は `renderStimulusFrame(key, ...)` 専用の `EXTERNAL_STIMULUS_ASSETS` を持ち、通常世界用の `EXTERNAL_ASSETS` を自動継承しない。
   - したがって、動物（`animal:rabbit`, `animal:cat`, `animal:fox`）・パン5種・単体アイテム34種を課題側へ流用する場合でも、**交絡検査完了後に `registerStimulusAsset()` へ個別登録する運用**が必要（画像ファイル自体の重複制作は不要）。
4. **着せ替えオーバーレイの流用条件**
   - プレイヤー選択動物3種（`rabbit`, `cat`, `squirrel`）の胴体幅・肩位置・頭頂位置を同一キャンバス（`512×428`, `center-bottom`）上で揃えて制作すれば、衣装オーバーレイは共通 **12枚（`shirt`/`raincoat`/`hat` × 4色）＋おせわ毛布1枚＝計13枚** で全動物に流用可能。動物別体格差で作り分ける場合のみ 3種×12色＝36枚＋毛布1枚（+24枚）となる。
5. **ビルド `909a891c106c` 時点の `renderAssetFrame` 接続状況（`registry_wired_909a891c106c` 列）**
   - **接続済み（登録のみで即差替可）**: 建物15棟（`building:*`）、街ランドマーク2種（`prop:tree`, `prop:flowers`）、動物主要箇所（`animal:*`）、アイテム全種＋色差分（`item:<key>` / `item:<key>:<tint>`）、認知課題刺激全58キー（`registerStimulusAsset`）。
   - **キー拡張または組込接続が必要（次工程の組込フェーズ対応）**: 背景20枚（現行CSS描画）、施設固定設備10枚（窓・ランプ・窯・幕・畑）、家具の色別キー（現行は `furniture:<kind>` 単一キー）、工房パーツ16枚（現行 `partArt` 直接呼出）、パンの焼成/装飾別キー（現行は `bread:<kind>` 単一キー）、動物表情 `happy`・衣装レイヤー合成・一部ホスト動物表示、UIアイコン/リアクション（現行 `icon()`/`reactionArt()` 直接呼出）。
6. **ビルドID注記（`909a891c106c` と最新ワークスペース `802df13e420c`）**
   - 同梱の `ASSET_PRODUCTION_SPEC.md` および `assets-registry.js` はビルド `909a891c106c` と完全同一である。
   - なお直前のUI改善（ビルド `802df13e420c`）にて、ゲームから自由遊びへ切り替える固有UIアイコン **`ui:blocks`**（`/assets/icons/ui_blocks.svg`, `96×96`, SVG透過）が1点のみ追加されているため、`ASSET_MANIFEST.csv` に参考行として明記している。
