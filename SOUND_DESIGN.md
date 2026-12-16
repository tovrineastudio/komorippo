# こもりっぽ ～ちいさなどうぶつの街～（Komorippo） 音響設計書（SOUND_DESIGN）

- **対象バージョン**: Ver.0.3.0-alpha.1（ビルドID: `802df13e420c` / 音響・アニメーション・演出 総合整備 Ver.2.0）
- **制作元**: Tovrinea Studio
- **実装モジュール**: `audio.js`, `presentation-director.js`, `game.js`, `venue-play.js`, `venue-view.js`

---

## 1. 音響コンセプトと世界観

**「触れるとやさしく応えてくれる、ちいさな木と絵本の街」**

1. **聴覚的やさしさ**: 3〜4歳児の耳に負担をかけない温かなアコースティック音色（マリンバ、フェルトピアノ、チェレスタ、やわらかなハープ・ノイズフォーリー）を基調とし、金属的・甲高い倍音や急激なアタックを抑制する。
2. **意味のある因果音**: すべての操作を単一の汎用ビープ音で済ませず、「木」「布」「水」「紙」「土・砂」「オーブン・料理」など素材と行為に応じた手触り（フォーリー）を提供する。
3. **静けさと余白**: 音楽堂（自由演奏）や図書館・劇場、認知課題の提示中は意図的にBGMや環境音を引き、幼児の集中・演奏・音声理解を妨げない。
4. **外発的報酬・罰則の排除**: ファンファーレ乱用、コイン獲得音、威圧的な不正解ブザーは一切設けない。満杯や上限も柔らかな木琴の2音（`gentle-limit`）で知らせる。
5. **100% オフライン・著作権安全**: すべてのBGM・環境音・効果音・聴覚刺激は Web Audio API による独自プロシージャル合成で構成し、外部通信・外部音源・有料APIを一切使用しない。

---

## 2. 論理チャンネル（6バス＋ローカル音声）アーキテクチャ

`audio.js` は論理的に分離された6つの Web Audio バスと端末ローカルの `SpeechSynthesis` で構成される。

```text
bgmBus ──────┐
ambienceBus ─┼─▶ masterFilter (6.4kHz Silk Lowpass) ─▶ masterBus ─▶ masterLimiter ─▶ destination
sfxBus ──────┤                                                            ▲
socialBus ───┤                                                            │
endingBus ───┘                                                            │
                                                                          │
stimulusBus (完全独立：ワールドフィルター・ダッキング非経由) ──────────────┘
```

| バス / 系統 | 役割 | 音量設定連動 | ダッキング・遮断制御 |
|---|---|---|---|
| `bgmBus` | 空間テーマBGM（8種） | `world.settings.music` | 音声案内中 `×0.28`、認知課題中減衰、聴覚刺激・保護者画面・非表示時 `0`（完全遮断） |
| `ambienceBus` | 控えめな空間環境音（8種） | `world.settings.music` | 音声案内中 `×0.22`、聴覚刺激・保護者画面・非表示時 `0`（完全遮断） |
| `sfxBus` | 素材フォーリー・操作確認・自由演奏楽器 | `world.settings.effects` | 音声案内中 `×0.45`、聴覚刺激ウィンドウ中は再生抑止 |
| `socialBus` | どうぶつ達の非言語的な挨拶・喜び・食事 | `world.settings.effects` | 音声案内中 `×0.45`、聴覚刺激ウィンドウ中は再生抑止 |
| `endingBus` | 終了予告（1分前）・おしまいチャイム | `world.settings.effects` | 終了優先度で穏やかに鳴動 |
| `stimulusBus` | **聴覚認知課題専用の独立刺激チャンネル** | `world.settings.effects` | ワールドのローパス・ダッキングをバイパスし `masterLimiter` へ直結。再生中＋前後マージンで世界側バスを完全無音化 |
| `SpeechSynthesis` | 日本語ローカル音声ガイド（`ja-JP`, `rate: 0.84`） | `world.settings.voice` | 発話中は `onVoiceState(true)` 経由で演出ディレクターへ通知しダッキング＋周辺アニメ抑止。Safari向け `voiceWatchdog` で固着を防止 |

### 安全装置
- **クリッピング防止**: `DynamicsCompressorNode`（`threshold: -10dB`, `knee: 18`, `ratio: 6`, `attack: 5ms`, `release: 160ms`）を最終段に常設。
- **同時発音数制限**: `MAX_ACTIVE_VOICES = 18` を設定。上限超過時は背景音を落とし、聴覚刺激（`priority === 'stimulus'`）と終了音を優先保護する。
- **ノード解放**: 発音終了 `onended` ごとに `disconnect()` とカウンタ減算を行い、長時間プレイでのリークを防止。

---

## 3. コンテキスト別ダッキング・優先順位（`presentation-director.js` 連携）

`computePresentationState()` が現在の画面・課題フェーズ・発話状態・保護者モーダル・バックグラウンド状態から9つの演出モード（`title`, `explore`, `operate`, `guide`, `task-stimulus`, `task-respond`, `task-done`, `ending`, `paused`）を算出し、`setAudioScene()` へ音響ポリシーを一元供給する。

| モード | BGM倍率 | 環境音倍率 | SFX倍率 | 聴覚刺激専有 |
|---|---|---|---|---|
| `title` / `explore` / `operate` | `1.0`（音楽堂は `silent`） | `1.0` | `1.0` | `false` |
| `guide`（音声案内中） | `0.26` | `0.20` | `0.70` | `false` |
| `task-stimulus`（視覚/記憶提示） | `0.25` | `0.15` | `0.85` | 聴覚課題時 `true`（BGM/環境音 `0`） |
| `task-respond`（回答待ち） | `0.35`（聴覚課題は `0`） | `0.20`（聴覚課題は `0`） | `0.90` | 聴覚課題時 `true` |
| `task-done`（完了余韻） | `0.45` | `0.25` | `0.95` | `false` |
| `ending`（終了1分前・おしまい） | `ending`（非ループ子守唄カデンツ） | `0.20` / `0` | `0.85` | `false` |
| `paused`（保護者画面 / 非表示） | `0.16`（音量調整確認可） / 非表示時 `0` | `0` | `0.75` / 非表示時 `0` | `false` |

---

## 4. 聴覚認知課題の完全分離とA09音声ガード

- **対象課題**: `activities.js` の `kind === 'audio'`（音楽堂の聴覚模倣・聴覚系列課題）。
- **決定論的刺激（`playStimulus`）**: `bells`（880Hz すず）・`chime`（523.25Hz もっきん）・`drum`（162→106Hz たいこ）の3刺激を、同一長 `0.34s`・較正済みゲイン・ランダムノイズなし・揺らぎなしで `stimulusBus` から再生する。
- **A09 音声利用不可・中断ガード**:
  - `effects === 0`、AudioContext未起動/中断、バックグラウンド遷移、保護者ゲート開放などで聴覚刺激が完全に再生できなかった場合、`trial.audioState` を `'unavailable'` または `'interrupted'` に遷移し、`trial.phase` を `'preview'` に留める。
  - `renderTrial()` および `answerActivity()` は `trial.audioState === 'ready'` でない限り回答ボタンを無効化・非表示とし、誤答や支援回数を記録しない。代わりに非懲罰的な案内（`.audio-guard-notice`）を表示し、再聴取（`hear`）または自由遊びへの離脱（`activityExit`）へ穏やかに誘導する。

---

## 5. モバイル Safari / iPad / PWA ライフサイクル

- **初回アンロック**: ユーザー操作（`click` / `pointerdown`）起点で `unlockAudio()` を実行し、`AudioContext.resume()` を安全に呼ぶ。
- **バックグラウンド停止・復帰**: `pagehide` および `visibilitychange`（`document.hidden`）で `suspendAudio()` を呼び出し、タイマー停止・発話停止・AudioContext一時停止を行う。復帰時は `resumeAudio()` と `syncPresentation()` で現在画面に整合した状態へ復帰させる（聴覚課題の中断時は `interrupted` として再聴取を促す）。
- **音声合成の環境依存性**: `SpeechSynthesis` は端末ローカルの `ja` ボイス存在時のみ発話する。端末に日本語音声がない環境やサイレントモードでも、視覚UI・テキスト補助・自由遊びを破綻させない。

---

## 6. 既知の制約と実機確認事項

- 本工程の検証はコード検証・Node自動検証・ローカルHTTP確認の範囲であり、**iPad実機スピーカー／Safari物理消音スイッチ環境での主観的聴感バランス・実音量測定・3歳児の反応観察は未検証**である。独立QAおよび実機試聴でゲイン微調整を行う前提とする。
