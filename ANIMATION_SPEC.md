# こもりっぽ ～ちいさなどうぶつの街～（Komorippo） アニメーション・演出仕様書（ANIMATION_SPEC）

- **対象バージョン**: Ver.0.3.0-alpha.2（ビルドID: `3a02c7e4b91d` / Ver.0.3 α 独立QA最終修正反映）
- **制作元**: Tovrinea Studio
- **実装モジュール**: `presentation-director.js`, `style.css`, `game.js`, `venue-play.js`, `venue-view.js`

---

## 1. 演出哲学：「触れると息づく、小さな粘土と木の絵本（Living Toybook）」

1. **絵本の落ち着いた時間軸**: 派手なパーティクル・画面シェイク・激しい発光・過度なバウンスは行わない。GPU負荷の低い `transform` / `opacity` のみを使用する。
2. **ヒットボックス不変の原則（最重要）**: すべてのアニメーションはボタン外枠（`<button>` / タップ領域）を動かさず、内側の `.asset-frame` / `.asset-img` / `svg` にのみ適用する。3歳児のタップ精度を損なわない。
3. **正式画像・着せ替え表現の保全**: 182枚の正式WebP素材・アンカー・着せ替え済み全身画像切替（`renderAnimalFrame`）を一切破壊せず、フレーム単位の穏やかな呼吸・因果モーションで生命感を付与する。
4. **文脈依存の自動抑止**: 認知課題の提示・回答中、音声ガイド発話中、保護者画面・非表示時、および「うごきを ひかえめに」設定時は、環境アニメーションを自動的に停止する。

---

## 2. 機能別8分類とCSSフック対応表

| 機能分類（`EFFECT_FUNCTIONS`） | 実装クラス / キーフレーム | 持続・緩急 | 役割 |
|---|---|---|---|
| 1. `input-ack`（入力受領） | `.just-settled` (`toy-settle`) / 既存ボタン押下 | 280 ms / 1回 | 触った瞬間の手応えと着地感 |
| 2. `causal-feedback`（因果表現） | `.motion-stamp`, `.motion-bloom`, `.motion-simmer`, `.motion-glide`, `.motion-ripple`, `.motion-sway`, `.motion-ring`, `.motion-curtain`, `.anim-page-settle` | 240〜380 ms / 1回 | 「押した→焼けた/咲いた/めくれた/鳴った」の直接的視覚因果 |
| 3. `spatial-life`（空間の生命感） | `.stage-animal-alive` (`clay-breathe`) | 3.8 s / 緩やかな呼吸 | 自由探索時のみの微小な存在感（`#app.allow-ambient-motion` 限定） |
| 4. `social-response`（どうぶつの応答） | `.venue-stage.reacting*`, `.reaction-bubble`, `.wave`, `.wiggle`, `.nibble` | 200〜700 ms | 挨拶・喜び・食事・毛布かけ等の社会的応答 |
| 5. `attention-guide`（注意誘導） | `.is-guided`, `.glow`（`support >= 2` のみ） | 穏やかな脈動 | 認知課題の正答漏洩を防ぎつつ必要な支援時のみ誘導 |
| 6. `scene-transition`（場面遷移） | `.scene-enter` (`scene-enter-fade`) | 220 ms / 1回 | 街⇔施設・タイトル間の自然な場面切替（重演出なし） |
| 7. `boundary-notice`（境界・上限通知） | `.gentle-nudge`, `.motion-nudge` (`gentle-limit-sway`) | 280 ms / ±4px | 4枠満杯・持ち物上限の非懲罰的な穏やか通知 |
| 8. `gentle-ending`（穏やかな終了） | `#app.is-ending-mode`, `#app[data-presentation="ending"] .game-frame::after` | 静的グラデ＋穏やかな光彩 | 終了1分前〜おしまい画面の夕暮れの温かさ（急かしなし） |

---

## 3. 全15施設＋共通画面の演出割り当てマトリクス

| 画面 / 施設 | 演出ムード（`sceneMood`） | 主な因果モーション | 対応効果音 / ソーシャル音 |
|---|---|---|---|
| タイトル / キャラ選択 | `warm` | `.scene-enter`, `.stage-animal-alive` | `title` BGM, `ui-select`, `social-greet` |
| 街マップ（5地区） | 地区別（`warm`/`craft`/`nature`/`quiet`） | `.scene-enter`, `.stage-animal-alive`, 歩行遷移 | `town` BGM, 地区別環境音, `district-step`, `door-enter` |
| 1. おうち（`home`） | `cozy` | 家具着地 `.just-settled`, 満杯 `.gentle-nudge`, ランプ/カーテン切替 | `home` BGM, `wood-place`, `lamp-click`, `curtain-swish`, `plate-set`, `food-eat` |
| 2. パン屋（`bakery`） | `craft` | 生地・トッピング・オーブン焼成 `.just-settled` | `craft` BGM, `indoor-bakery`, `dough-pat`, `topping-sprinkle`, `oven-bake` |
| 3. 工房（`shop`） | `craft` | パーツ配置 `.just-settled`, 完成 | `craft` BGM, `indoor-shop`, `wood-pick`, `wood-place`, `wood-complete` |
| 4. ようふく屋（`clothes`） | `craft` | 着せ替え結果 `.motion-settle`, どうぶつ喜び | `craft` BGM, `cloth-rustle`, `cloth-wear`, `social-happy` |
| 5. 食堂（`diner`） | `warm` | 調理 `.motion-simmer`, 配膳 `.motion-settle`, 食事 | `craft` BGM, `sizzle-cook`, `plate-set`, `food-eat` |
| 6. 郵便局（`post`） | `craft` | スタンプ `.motion-stamp`, 配達 | `craft` BGM, `paper-stamp`, `mail-deliver`, `social-thanks` |
| 7. おもちゃ屋（`toys`） | `craft` | 車走行 `.motion-glide`, 積木 `.motion-settle` | `craft` BGM, `toy-roll`, `wood-stack` |
| 8. 花屋（`florist`） | `nature` | 開花 `.motion-bloom`, 葉ずれ | `nature` BGM, `outdoor-meadow`, `flower-bloom`, `leaf-rustle` |
| 9. 農場・畑（`farm`） | `nature` | 種まき・水やり `.motion-ripple`, 発芽/収穫 `.motion-bloom` | `nature` BGM, `plant-seed`, `water-pour`, `plant-sprout` |
| 10. ほけんしつ（`care`） | `cozy` | おみず `.motion-ripple`, 毛布/ブラシ `.motion-sway` | `home` BGM, `water-pour`, `blanket-tuck`, `brush-soft`, `social-rest` |
| 11. 音楽堂（`music`） | `music` | 楽器鳴動 `.motion-ring` | **`silent` BGM**（演奏保護）, `playInstrument`, `social-happy` |
| 12. 駅（`station`） | `warm` | 汽車出発移動・到着 | `town` BGM, `train-whistle`, `train-chug` |
| 13. 公園（`park`） | `nature` | 芝生接地4遊具のその場反応：砂場砂型 `.motion-settle`、すべり台滑走 `.motion-glide` (`park-slide-glide`)、池波紋 `.motion-ripple` (`park-pond-ripple`)、ベンチ着席 `.motion-settle` | `nature` BGM, `outdoor-park`, `sandbox-pat`, `slide-whoosh`, `water-ripple`, `wood-place` |
| 14. 図書館（`library`） | `quiet` | 絵本ページめくり `.anim-page-settle` | `quiet` BGM, `indoor-quiet`, `page-turn`, 読み上げ音声 |
| 15. 劇場（`theater`） | `quiet` | 幕開閉 `.motion-curtain`, 絵本連動 | `quiet` BGM, `curtain-swish`, `page-turn`, `social-happy` |
| おしまい画面（`end`） | `ending` | 夕暮れ温感光彩 `.is-ending-mode` | `ending` カデンツ（非ループ）, `ending-chime` |

---

## 4. 認知課題・音声案内・Reduced Motion 時の抑止仕様

- `#app[data-presentation="task-stimulus"]` / `task-respond` / `guide` / `paused`:
  - `allow-ambient-motion` クラスを自動的に外し、`.stage-animal-alive` の呼吸を停止。
  - `.smoke`, `.eyes`, `.is-guided` の周辺アニメーションを停止。
  - 認知課題カード自体に正答を示唆する光彩やサイズ差は付与しない（`support >= 2` の既存段階支援 `.glow` のみ維持）。
  - 進行バー（`.preview-timer`, `.done-timer`）の機能表示は阻害しない。
- `world.settings.reduce === true`（保護者設定「うごきを ひかえめに」）および OS の `prefers-reduced-motion: reduce`:
  - 全アニメーション・トランジションを無効化し、駅移動・街移動の待機時間も `0ms` へ短縮する。
