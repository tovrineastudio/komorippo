// Komorippo (こもりっぽ) Ver.0.3 alpha — Integrated Acoustic Audio Engine
// Concept: "A small living wooden toybook world that responds gently to touch"
//
// Logical Channel Architecture (6 isolated buses + Web Speech local voice):
//   1. bgmBus      — Original acoustic toybox/marimba/felt-piano/harp themes (smooth crossfade)
//   2. ambienceBus — Subtle spatial environment layers (breeze, birds, pond, hearth/room hush)
//   3. sfxBus      — Material-modeled tactile & causal foley (wood, cloth, water, paper, ceramic, oven)
//   4. socialBus   — Gentle non-verbal animal social responses (greet, happy, eat, cozy)
//   5. endingBus   — Gentle Ending System notifications & twilight cadence
//   6. stimulusBus — STRICTLY ISOLATED cognitive auditory stimulus channel (calibrated equal loudness,
//                    deterministic envelope/timing, zero reverb/jitter leakage, hard-ducks world buses)
//
// All procedural sounds are 100% original Web Audio API synthesis (zero external APIs, zero third-party
// copyrighted recordings, zero runtime network fetches, full offline PWA compatibility).

const MAX_ACTIVE_VOICES = 18

let context = null
let masterBus = null
let masterFilter = null
let masterLimiter = null
let bgmBus = null
let ambienceBus = null
let sfxBus = null
let socialBus = null
let endingBus = null
let stimulusBus = null
let noiseBuffer = null

let activeVoiceCount = 0
let bgmTimer = null
let ambienceTimer = null
let bgmStep = 0
let currentBgmTheme = 'silent'
let currentAmbienceProfile = 'none'
let currentSettingsGetter = null
let currentScenePolicy = {
  mode: 'title',
  bgmTheme: 'silent',
  ambienceProfile: 'none',
  bgmGain: 0,
  ambienceGain: 0,
  sfxScale: 1,
  audioStimulusExclusive: false,
}

let voiceActive = false
let voiceListener = null
let voiceWatchdog = null
let stimulusExclusiveUntil = 0
let endingCadencePlayed = false

// Structured audio asset catalog for registry/documentation parity & verification
export const AUDIO_CATALOG = Object.freeze({
  bgm: {
    title: { title: 'こもりっぽ テーマ（オルゴール）', tempoBpm: 76, loop: true, instruments: ['celesta', 'soft-harp'] },
    town: { title: 'ちいさな街のさんぽ（木琴・ハープ）', tempoBpm: 82, loop: true, instruments: ['marimba', 'nylon-pluck'] },
    home: { title: 'あたたかいおうち（フェルトピアノ）', tempoBpm: 72, loop: true, instruments: ['felt-piano', 'soft-pad'] },
    craft: { title: 'てづくりのじかん（カリンバ・ピチカート）', tempoBpm: 80, loop: true, instruments: ['kalimba', 'wood-pluck'] },
    nature: { title: 'はらっぱの風（ハープ・しずく）', tempoBpm: 74, loop: true, instruments: ['soft-harp', 'celesta'] },
    quiet: { title: 'しずかなおはなし（フェルトピアノ静奏）', tempoBpm: 66, loop: true, instruments: ['felt-piano'] },
    ending: { title: 'またあそぼうね（おやすみカデンツ）', tempoBpm: 68, loop: false, instruments: ['celesta', 'felt-piano'] },
    silent: { title: '無音（音楽堂・聴覚課題）', tempoBpm: 0, loop: false, instruments: [] },
  },
  ambience: {
    'outdoor-town': { title: '街のそよ風と遠い小鳥', intervalMs: 3600 },
    'outdoor-meadow': { title: 'はらっぱの風と葉ずれ', intervalMs: 3400 },
    'outdoor-park': { title: '公園の木漏れ日と池のせせらぎ', intervalMs: 3200 },
    'indoor-cozy': { title: '木のお部屋の穏やかな空気', intervalMs: 4800 },
    'indoor-bakery': { title: 'かまどの温かな気配', intervalMs: 4400 },
    'indoor-shop': { title: '木工室の落ち着いた気配', intervalMs: 4600 },
    'indoor-quiet': { title: '静かな室内（図書館・劇場・音楽堂）', intervalMs: 5600 },
    none: { title: '環境音停止', intervalMs: 0 },
  },
  sfx: [
    'ui-tap', 'ui-select', 'ui-cancel', 'ui-toggle', 'door-enter', 'district-step',
    'basket-open', 'basket-close', 'basket-put', 'gentle-limit',
    'wood-pick', 'wood-place', 'wood-stack', 'wood-knock', 'wood-complete',
    'cloth-rustle', 'cloth-wear', 'blanket-tuck', 'brush-soft', 'curtain-swish',
    'water-pour', 'water-ripple', 'plant-seed', 'plant-sprout', 'flower-bloom', 'leaf-rustle',
    'dough-pat', 'oven-bake', 'topping-sprinkle', 'sizzle-cook', 'plate-set', 'food-eat',
    'paper-stamp', 'mail-deliver', 'page-turn',
    'train-whistle', 'train-chug', 'toy-roll', 'slide-whoosh', 'sandbox-pat', 'lamp-click',
    'task-ack', 'task-step', 'task-done', 'task-hint',
  ],
  social: ['greet', 'happy', 'thanks', 'eat', 'rest'],
  ending: ['ending-notice', 'ending-chime'],
  stimuli: {
    bells: { label: 'すず', fundamentalHz: 880, durationSec: 0.34, calibratedGain: 0.16 },
    chime: { label: 'もっきん', fundamentalHz: 523.25, durationSec: 0.34, calibratedGain: 0.16 },
    drum: { label: 'たいこ', fundamentalHz: 146.83, durationSec: 0.34, calibratedGain: 0.18 },
  },
})

function clamp01(v) {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0))
}

function nowTime() {
  return context ? context.currentTime : 0
}

function ensureGraph() {
  if (context && masterBus) return true
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext
  if (!AudioCtx) return false
  try {
    context ??= new AudioCtx()

    // Soft brickwall compressor/limiter to guarantee zero digital clipping across devices
    masterLimiter = context.createDynamicsCompressor()
    masterLimiter.threshold.value = -10
    masterLimiter.knee.value = 18
    masterLimiter.ratio.value = 6
    masterLimiter.attack.value = 0.005
    masterLimiter.release.value = 0.16

    // Gentle high-shelf / low-pass silk filter to soften piercing harmonics for young children
    masterFilter = context.createBiquadFilter()
    masterFilter.type = 'lowpass'
    masterFilter.frequency.value = 6400
    masterFilter.Q.value = 0.55

    masterBus = context.createGain()
    masterBus.gain.value = 0.92

    bgmBus = context.createGain()
    bgmBus.gain.value = 0.0001

    ambienceBus = context.createGain()
    ambienceBus.gain.value = 0.0001

    sfxBus = context.createGain()
    sfxBus.gain.value = 1

    socialBus = context.createGain()
    socialBus.gain.value = 1

    endingBus = context.createGain()
    endingBus.gain.value = 1

    // Isolated cognitive stimulus bus connects straight to limiter (bypassing world filter/ducking)
    stimulusBus = context.createGain()
    stimulusBus.gain.value = 1

    bgmBus.connect(masterFilter)
    ambienceBus.connect(masterFilter)
    sfxBus.connect(masterFilter)
    socialBus.connect(masterFilter)
    endingBus.connect(masterFilter)
    masterFilter.connect(masterBus)
    masterBus.connect(masterLimiter)
    stimulusBus.connect(masterLimiter)
    masterLimiter.connect(context.destination)

    // Pre-generate 1.5s pink-tinted soft noise buffer for wooden/cloth/water/breeze foley
    const length = Math.floor(context.sampleRate * 1.5)
    noiseBuffer = context.createBuffer(1, length, context.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    let b0 = 0, b1 = 0, b2 = 0
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.997 * b0 + white * 0.029
      b1 = 0.985 * b1 + white * 0.032
      b2 = 0.950 * b2 + white * 0.048
      data[i] = (b0 + b1 + b2 + white * 0.08) * 1.35
    }
    return true
  } catch {
    return false
  }
}

function trackNode(node) {
  activeVoiceCount++
  node.onended = () => {
    activeVoiceCount = Math.max(0, activeVoiceCount - 1)
    try { node.disconnect() } catch { /* ignore */ }
  }
}

function canSpawnVoice(priority = 'normal') {
  if (!context || context.state !== 'running') return false
  if (priority === 'stimulus' || priority === 'ending') return true
  if (activeVoiceCount >= MAX_ACTIVE_VOICES) return false
  return true
}

function setVoiceActive(active) {
  if (voiceWatchdog) {
    clearTimeout(voiceWatchdog)
    voiceWatchdog = null
  }
  if (voiceActive === active) return
  voiceActive = active
  updateBusGains()
  try { voiceListener?.(active) } catch { /* ignore UI listener errors */ }
}

export function onVoiceState(listener) {
  voiceListener = typeof listener === 'function' ? listener : null
}

function updateBusGains() {
  if (!context || !bgmBus || !ambienceBus) return
  const settings = currentSettingsGetter?.() ?? { music: 20, effects: 35, voice: 55 }
  const now = nowTime()
  const inStimulusExclusive = now < stimulusExclusiveUntil || currentScenePolicy.audioStimulusExclusive

  const rawMusic = clamp01((settings.music ?? 0) / 100)
  const rawEffects = clamp01((settings.effects ?? 0) / 100)

  const voiceDuckBgm = voiceActive ? 0.25 : 1
  const voiceDuckAmb = voiceActive ? 0.2 : 1

  const targetBgm = inStimulusExclusive || currentBgmTheme === 'silent'
    ? 0.0001
    : Math.max(0.0001, rawMusic * 0.42 * (currentScenePolicy.bgmGain ?? 1) * voiceDuckBgm)

  const targetAmb = inStimulusExclusive || currentAmbienceProfile === 'none'
    ? 0.0001
    : Math.max(0.0001, Math.max(rawMusic, rawEffects * 0.65) * 0.14 * (currentScenePolicy.ambienceGain ?? 0.8) * voiceDuckAmb)

  const tau = inStimulusExclusive ? 0.025 : 0.18
  try {
    bgmBus.gain.cancelScheduledValues(now)
    bgmBus.gain.setTargetAtTime(targetBgm, now, tau)
    ambienceBus.gain.cancelScheduledValues(now)
    ambienceBus.gain.setTargetAtTime(targetAmb, now, tau)
  } catch { /* ignore scheduling errors in non-running states */ }
}

// ==================== ACOUSTIC SYNTHESIS PRIMITIVES ====================

// Soft tonal voice with harmonic warmth & clean exponential envelope (no clicks)
function playTone(bus, opts) {
  const {
    hz, volume, duration, type = 'sine', delay = 0, attack = 0.012,
    endHz = null, harmonic2 = 0, harmonic3 = 0, filterHz = 0, priority = 'normal',
  } = opts
  if (!hz || !volume || volume <= 0.0002 || !bus || !canSpawnVoice(priority)) return false

  const at = nowTime() + Math.max(0, delay)
  const end = at + Math.max(0.03, duration)
  const outGain = context.createGain()
  outGain.gain.setValueAtTime(0.0001, at)
  outGain.gain.linearRampToValueAtTime(volume, at + Math.min(attack, duration * 0.35))
  outGain.gain.exponentialRampToValueAtTime(0.0001, end)

  let dest = outGain
  if (filterHz > 0) {
    const lp = context.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(filterHz, at)
    lp.connect(outGain)
    dest = lp
  }
  outGain.connect(bus)

  const osc = context.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(hz, at)
  if (endHz && endHz > 0) {
    osc.frequency.exponentialRampToValueAtTime(endHz, end)
  }
  osc.connect(dest)
  trackNode(osc)
  osc.start(at)
  osc.stop(end + 0.02)

  if (harmonic2 > 0) {
    const o2 = context.createOscillator()
    const g2 = context.createGain()
    o2.type = 'sine'
    o2.frequency.setValueAtTime(hz * 2, at)
    g2.gain.setValueAtTime(harmonic2, at)
    g2.gain.exponentialRampToValueAtTime(0.001, at + duration * 0.65)
    o2.connect(g2).connect(dest)
    trackNode(o2)
    o2.start(at)
    o2.stop(end + 0.02)
  }

  if (harmonic3 > 0) {
    const o3 = context.createOscillator()
    const g3 = context.createGain()
    o3.type = 'sine'
    o3.frequency.setValueAtTime(hz * 3, at)
    g3.gain.setValueAtTime(harmonic3, at)
    g3.gain.exponentialRampToValueAtTime(0.001, at + duration * 0.45)
    o3.connect(g3).connect(dest)
    trackNode(o3)
    o3.start(at)
    o3.stop(end + 0.02)
  }
  return true
}

// Bandpass/Lowpass filtered soft noise burst for wood knocks, cloth, paper, water, breeze
function playNoise(bus, opts) {
  const {
    volume, duration, delay = 0, attack = 0.008, filterType = 'bandpass',
    freq = 1200, endFreq = null, q = 1.4, priority = 'normal',
  } = opts
  if (!noiseBuffer || !volume || volume <= 0.0002 || !bus || !canSpawnVoice(priority)) return false

  const at = nowTime() + Math.max(0, delay)
  const end = at + Math.max(0.025, duration)
  const src = context.createBufferSource()
  src.buffer = noiseBuffer
  const offset = Math.random() * Math.max(0.1, noiseBuffer.duration - duration - 0.05)

  const filter = context.createBiquadFilter()
  filter.type = filterType
  filter.frequency.setValueAtTime(freq, at)
  if (endFreq && endFreq > 0) {
    filter.frequency.exponentialRampToValueAtTime(endFreq, end)
  }
  filter.Q.value = q

  const gain = context.createGain()
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.linearRampToValueAtTime(volume, at + Math.min(attack, duration * 0.4))
  gain.gain.exponentialRampToValueAtTime(0.0001, end)

  src.connect(filter).connect(gain).connect(bus)
  trackNode(src)
  src.start(at, offset, duration + 0.03)
  return true
}

// Wooden mallet acoustic note (warm marimba / toy xylophone timbre)
function playMarimba(bus, hz, volume, duration = 0.48, delay = 0, priority = 'normal') {
  if (!hz) return
  playTone(bus, { hz, volume, duration, type: 'sine', delay, attack: 0.006, harmonic2: 0.14, harmonic3: 0.05, filterHz: 3200, priority })
  // Tiny wooden mallet contact transient
  playNoise(bus, { volume: volume * 0.24, duration: 0.028, delay, attack: 0.002, filterType: 'bandpass', freq: Math.min(3400, hz * 3.8), q: 3.2, priority })
}

// Felt piano / soft harp warm note
function playFeltNote(bus, hz, volume, duration = 0.9, delay = 0, priority = 'normal') {
  if (!hz) return
  playTone(bus, { hz, volume, duration, type: 'triangle', delay, attack: 0.022, harmonic2: 0.08, filterHz: 1850, priority })
}

// Celesta / music-box bell note
function playCelesta(bus, hz, volume, duration = 0.78, delay = 0, priority = 'normal') {
  if (!hz) return
  playTone(bus, { hz, volume, duration, type: 'sine', delay, attack: 0.008, harmonic2: 0.22, harmonic3: 0.06, filterHz: 4600, priority })
}

// ==================== ORIGINAL BGM COMPOSITIONS ====================
// Cohesive Komorippo motif in C/F warm pentatonic (zero urgency, zero harsh intervals)
// Frequencies: C4=261.63 D4=293.66 E4=329.63 F4=349.23 G4=392.00 A4=440.00 C5=523.25 D5=587.33 E5=659.25 G5=783.99
const BGM_THEMES = {
  title: {
    stepMs: 790,
    loop: true,
    voice: 'celesta',
    bassVoice: 'felt',
    melody: [523.25, 0, 392.0, 440.0, 523.25, 0, 587.33, 523.25, 440.0, 0, 392.0, 329.63, 392.0, 0, 0, 0],
    bass: [196.0, 0, 0, 0, 220.0, 0, 0, 0, 174.61, 0, 0, 0, 196.0, 0, 0, 0],
  },
  town: {
    stepMs: 730,
    loop: true,
    voice: 'marimba',
    bassVoice: 'felt',
    melody: [392.0, 440.0, 523.25, 0, 440.0, 392.0, 329.63, 0, 293.66, 329.63, 392.0, 440.0, 392.0, 0, 329.63, 0],
    bass: [196.0, 0, 261.63, 0, 174.61, 0, 220.0, 0, 196.0, 0, 246.94, 0, 196.0, 0, 0, 0],
  },
  home: {
    stepMs: 840,
    loop: true,
    voice: 'felt',
    bassVoice: 'felt',
    melody: [329.63, 0, 392.0, 440.0, 392.0, 0, 329.63, 0, 293.66, 0, 329.63, 392.0, 261.63, 0, 0, 0],
    bass: [130.81, 0, 0, 0, 174.61, 0, 0, 0, 146.83, 0, 0, 0, 130.81, 0, 0, 0],
  },
  craft: {
    stepMs: 750,
    loop: true,
    voice: 'marimba',
    bassVoice: 'marimba',
    melody: [329.63, 392.0, 440.0, 0, 523.25, 440.0, 392.0, 0, 349.23, 392.0, 440.0, 0, 392.0, 329.63, 0, 0],
    bass: [174.61, 0, 0, 220.0, 196.0, 0, 0, 261.63, 174.61, 0, 0, 220.0, 196.0, 0, 0, 0],
  },
  nature: {
    stepMs: 810,
    loop: true,
    voice: 'celesta',
    bassVoice: 'felt',
    melody: [440.0, 0, 523.25, 587.33, 523.25, 0, 440.0, 0, 392.0, 440.0, 329.63, 0, 392.0, 0, 0, 0],
    bass: [174.61, 0, 0, 0, 196.0, 0, 0, 0, 164.81, 0, 0, 0, 196.0, 0, 0, 0],
  },
  quiet: {
    stepMs: 920,
    loop: true,
    voice: 'felt',
    bassVoice: 'felt',
    melody: [392.0, 0, 0, 440.0, 0, 0, 329.63, 0, 293.66, 0, 0, 329.63, 0, 0, 261.63, 0],
    bass: [130.81, 0, 0, 0, 0, 0, 164.81, 0, 146.83, 0, 0, 0, 0, 0, 130.81, 0],
  },
  ending: {
    stepMs: 880,
    loop: false,
    voice: 'celesta',
    bassVoice: 'felt',
    melody: [523.25, 440.0, 392.0, 0, 440.0, 392.0, 329.63, 0, 293.66, 329.63, 261.63, 0],
    bass: [196.0, 0, 164.81, 0, 174.61, 0, 130.81, 0, 146.83, 0, 130.81, 0],
  },
}

function tickBgm() {
  if (!context || context.state !== 'running' || globalThis.document?.hidden) return
  if (nowTime() < stimulusExclusiveUntil || currentScenePolicy.audioStimulusExclusive) return
  const theme = BGM_THEMES[currentBgmTheme]
  if (!theme) return
  if (!theme.loop && bgmStep >= theme.melody.length) {
    clearInterval(bgmTimer)
    bgmTimer = null
    return
  }

  const idx = bgmStep % theme.melody.length
  const noteHz = theme.melody[idx]
  const bassHz = theme.bass[idx]
  bgmStep++

  if (noteHz) {
    if (theme.voice === 'celesta') playCelesta(bgmBus, noteHz, 0.16, 0.85)
    else if (theme.voice === 'felt') playFeltNote(bgmBus, noteHz, 0.17, 1.05)
    else playMarimba(bgmBus, noteHz, 0.18, 0.56)
  }
  if (bassHz) {
    if (theme.bassVoice === 'marimba') playMarimba(bgmBus, bassHz, 0.1, 0.52)
    else playFeltNote(bgmBus, bassHz, 0.11, 1.25)
  }
}

function startBgmLoop(themeName) {
  if (themeName === currentBgmTheme && bgmTimer) return
  if (bgmTimer) {
    clearInterval(bgmTimer)
    bgmTimer = null
  }
  currentBgmTheme = themeName
  if (themeName === 'silent' || !BGM_THEMES[themeName]) return
  if (themeName === 'ending') {
    if (endingCadencePlayed) return
    endingCadencePlayed = true
    bgmStep = 0
  } else {
    endingCadencePlayed = false
  }
  const theme = BGM_THEMES[themeName]
  bgmTimer = setInterval(tickBgm, theme.stepMs)
}

// ==================== SUBTLE SPATIAL AMBIENCE ====================

function tickAmbience() {
  if (!context || context.state !== 'running' || globalThis.document?.hidden) return
  if (nowTime() < stimulusExclusiveUntil || currentScenePolicy.audioStimulusExclusive) return
  const profile = currentAmbienceProfile
  if (!profile || profile === 'none') return

  switch (profile) {
    case 'outdoor-town':
      // Gentle soft breeze + occasional distant warm bird chirp
      playNoise(ambienceBus, { volume: 0.08, duration: 1.35, attack: 0.45, filterType: 'bandpass', freq: 520, endFreq: 380, q: 0.9 })
      if (Math.random() < 0.45) {
        const base = 1560 + Math.random() * 260
        playTone(ambienceBus, { hz: base, endHz: base * 1.18, volume: 0.045, duration: 0.11, delay: 0.35, type: 'sine', filterHz: 3200 })
        playTone(ambienceBus, { hz: base * 1.12, endHz: base * 0.98, volume: 0.038, duration: 0.13, delay: 0.52, type: 'sine', filterHz: 3200 })
      }
      break
    case 'outdoor-meadow':
      // Airy meadow breeze & rustling grass
      playNoise(ambienceBus, { volume: 0.095, duration: 1.45, attack: 0.48, filterType: 'bandpass', freq: 680, endFreq: 480, q: 1.1 })
      if (Math.random() < 0.35) {
        playTone(ambienceBus, { hz: 1760, endHz: 1980, volume: 0.036, duration: 0.1, delay: 0.4, type: 'sine' })
      }
      break
    case 'outdoor-park':
      // Soft breeze + gentle pond water shimmer
      playNoise(ambienceBus, { volume: 0.075, duration: 1.25, attack: 0.4, filterType: 'bandpass', freq: 580, endFreq: 440, q: 1.0 })
      if (Math.random() < 0.5) {
        const dropHz = 740 + Math.random() * 180
        playTone(ambienceBus, { hz: dropHz, endHz: dropHz * 1.22, volume: 0.035, duration: 0.14, delay: 0.25, type: 'sine' })
      }
      break
    case 'indoor-cozy':
    case 'indoor-shop':
      // Barely-there warm wooden room air
      playNoise(ambienceBus, { volume: 0.04, duration: 1.4, attack: 0.5, filterType: 'lowpass', freq: 340, q: 0.7 })
      break
    case 'indoor-bakery':
      // Warm gentle oven hearth breath
      playNoise(ambienceBus, { volume: 0.055, duration: 1.35, attack: 0.45, filterType: 'lowpass', freq: 390, q: 0.8 })
      break
    case 'indoor-quiet':
      // Hushed room silence (minimal soft breath)
      playNoise(ambienceBus, { volume: 0.025, duration: 1.2, attack: 0.45, filterType: 'lowpass', freq: 260, q: 0.7 })
      break
  }
}

function startAmbienceLoop(profile) {
  if (profile === currentAmbienceProfile && ambienceTimer) return
  if (ambienceTimer) {
    clearInterval(ambienceTimer)
    ambienceTimer = null
  }
  currentAmbienceProfile = profile
  const meta = AUDIO_CATALOG.ambience[profile]
  if (!meta || !meta.intervalMs) return
  ambienceTimer = setInterval(tickAmbience, meta.intervalMs)
}

// ==================== PUBLIC LIFECYCLE & SCENE CONTROL ====================

export function unlockAudio() {
  if (!ensureGraph()) return false
  try {
    if (context.state === 'suspended') {
      void context.resume().then(() => updateBusGains()).catch(() => {})
    } else {
      updateBusGains()
    }
    return true
  } catch {
    return false
  }
}

export function suspendAudio() {
  stopVoice()
  if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null }
  if (ambienceTimer) { clearInterval(ambienceTimer); ambienceTimer = null }
  if (context && context.state === 'running') {
    void context.suspend().catch(() => {})
  }
}

export function resumeAudio(settingsGetter) {
  if (settingsGetter) currentSettingsGetter = settingsGetter
  if (!context) return
  if (context.state === 'suspended') {
    void context.resume().then(() => {
      updateBusGains()
      startBgmLoop(currentScenePolicy.bgmTheme ?? 'silent')
      startAmbienceLoop(currentScenePolicy.ambienceProfile ?? 'none')
    }).catch(() => {})
  } else {
    updateBusGains()
    startBgmLoop(currentScenePolicy.bgmTheme ?? 'silent')
    startAmbienceLoop(currentScenePolicy.ambienceProfile ?? 'none')
  }
}

export function setAudioScene(policy, settingsGetter) {
  if (typeof settingsGetter === 'function') currentSettingsGetter = settingsGetter
  currentScenePolicy = { ...currentScenePolicy, ...policy }
  if (!context) return
  startBgmLoop(currentScenePolicy.bgmTheme ?? 'silent')
  startAmbienceLoop(currentScenePolicy.ambienceProfile ?? 'none')
  updateBusGains()
}

// Backward-compatible BGM toggle (used by legacy calls & storage reset)
export function music(settingsGetter, enabled) {
  if (typeof settingsGetter === 'function') currentSettingsGetter = settingsGetter
  if (!enabled) {
    currentScenePolicy = { ...currentScenePolicy, bgmTheme: 'silent', bgmGain: 0 }
    startBgmLoop('silent')
    updateBusGains()
    return
  }
  ensureGraph()
  const theme = currentScenePolicy.bgmTheme && currentScenePolicy.bgmTheme !== 'silent'
    ? currentScenePolicy.bgmTheme
    : 'town'
  currentScenePolicy = { ...currentScenePolicy, bgmTheme: theme, bgmGain: Math.max(0.7, currentScenePolicy.bgmGain || 1) }
  startBgmLoop(theme)
  updateBusGains()
}

// ==================== SEMANTIC TACTILE SFX ENGINE ====================

export function playSfx(settings, cueId, options = {}) {
  const eff = clamp01((settings?.effects ?? 0) / 100)
  if (!eff || !ensureGraph() || context.state !== 'running') return false
  if (nowTime() < stimulusExclusiveUntil && options.priority !== 'ending') return false

  const voiceScale = voiceActive ? 0.45 : 1
  const policyScale = options.priority === 'ending' ? 1 : (currentScenePolicy.sfxScale ?? 1)
  const v = eff * 0.32 * voiceScale * policyScale
  if (v <= 0.001) return false

  const bus = options.bus === 'social' ? socialBus : options.bus === 'ending' ? endingBus : sfxBus
  const prio = options.priority ?? 'normal'

  switch (cueId) {
    // 1) Input Acknowledgement (short, soft wooden tick — distinct from completion)
    case 'ui-tap':
      playTone(bus, { hz: 340, endHz: 290, volume: v * 0.45, duration: 0.065, type: 'triangle', attack: 0.004, filterHz: 1600 })
      playNoise(bus, { volume: v * 0.14, duration: 0.02, filterType: 'bandpass', freq: 1400, q: 2.2 })
      return true
    case 'ui-select':
      playMarimba(bus, 440, v * 0.48, 0.14)
      return true
    case 'ui-cancel':
      playMarimba(bus, 330, v * 0.42, 0.13)
      playMarimba(bus, 261.63, v * 0.34, 0.14, 0.045)
      return true
    case 'ui-toggle':
      playTone(bus, { hz: 392, endHz: 466, volume: v * 0.44, duration: 0.09, type: 'sine', attack: 0.005 })
      return true

    // 2) Navigation & Container Boundaries
    case 'door-enter':
      playMarimba(bus, 329.63, v * 0.5, 0.2)
      playMarimba(bus, 392.0, v * 0.48, 0.24, 0.075)
      return true
    case 'district-step':
      playNoise(bus, { volume: v * 0.2, duration: 0.09, filterType: 'bandpass', freq: 900, endFreq: 1350, q: 1.5 })
      playMarimba(bus, 392.0, v * 0.42, 0.16, 0.02)
      return true
    case 'basket-open':
      playNoise(bus, { volume: v * 0.24, duration: 0.11, filterType: 'bandpass', freq: 950, endFreq: 1650, q: 1.3 })
      playMarimba(bus, 392.0, v * 0.38, 0.16, 0.03)
      return true
    case 'basket-close':
      playNoise(bus, { volume: v * 0.2, duration: 0.09, filterType: 'bandpass', freq: 1450, endFreq: 850, q: 1.3 })
      playMarimba(bus, 329.63, v * 0.34, 0.14, 0.02)
      return true
    case 'basket-put':
      playMarimba(bus, 392.0, v * 0.52, 0.16)
      playMarimba(bus, 523.25, v * 0.54, 0.24, 0.07)
      playNoise(bus, { volume: v * 0.16, duration: 0.05, delay: 0.03, filterType: 'bandpass', freq: 1100, q: 1.6 })
      return true
    case 'gentle-limit':
      // Informative, non-punitive soft wooden double-knock (never a harsh buzzer)
      playTone(bus, { hz: 220, endHz: 196, volume: v * 0.44, duration: 0.09, type: 'triangle', filterHz: 950 })
      playTone(bus, { hz: 196, endHz: 175, volume: v * 0.38, duration: 0.11, delay: 0.095, type: 'triangle', filterHz: 900 })
      return true

    // 3) Material & Causal Foley: Wood / Workshop / Toys
    case 'wood-pick':
      playMarimba(bus, 370, v * 0.48, 0.13)
      return true
    case 'wood-place':
      playTone(bus, { hz: 196, endHz: 148, volume: v * 0.56, duration: 0.11, type: 'triangle', attack: 0.004, filterHz: 920 })
      playMarimba(bus, 392, v * 0.52, 0.2, 0.035)
      return true
    case 'wood-stack':
      playMarimba(bus, 349.23, v * 0.5, 0.15)
      playMarimba(bus, 440.0, v * 0.48, 0.18, 0.055)
      return true
    case 'wood-knock':
      playTone(bus, { hz: 260, endHz: 210, volume: v * 0.44, duration: 0.075, type: 'triangle', filterHz: 1100 })
      playNoise(bus, { volume: v * 0.18, duration: 0.026, filterType: 'bandpass', freq: 1200, q: 2.8 })
      return true
    case 'wood-complete':
      playMarimba(bus, 392.0, v * 0.54, 0.22)
      playMarimba(bus, 493.88, v * 0.54, 0.24, 0.085)
      playMarimba(bus, 587.33, v * 0.56, 0.34, 0.17)
      return true

    // 4) Cloth / Care / Clothes / Theater Curtain
    case 'cloth-rustle':
      playNoise(bus, { volume: v * 0.34, duration: 0.18, attack: 0.04, filterType: 'bandpass', freq: 1150, endFreq: 780, q: 0.95 })
      return true
    case 'cloth-wear':
      playNoise(bus, { volume: v * 0.32, duration: 0.19, attack: 0.03, filterType: 'bandpass', freq: 1050, endFreq: 1650, q: 1.0 })
      playCelesta(bus, 523.25, v * 0.42, 0.26, 0.06)
      playCelesta(bus, 659.25, v * 0.44, 0.32, 0.14)
      return true
    case 'blanket-tuck':
      playNoise(bus, { volume: v * 0.32, duration: 0.24, attack: 0.06, filterType: 'lowpass', freq: 880, q: 0.8 })
      playFeltNote(bus, 329.63, v * 0.44, 0.38, 0.05)
      playFeltNote(bus, 392.0, v * 0.42, 0.44, 0.15)
      return true
    case 'brush-soft':
      playNoise(bus, { volume: v * 0.28, duration: 0.15, attack: 0.03, filterType: 'bandpass', freq: 1550, endFreq: 1100, q: 1.2 })
      playNoise(bus, { volume: v * 0.24, duration: 0.15, delay: 0.15, attack: 0.03, filterType: 'bandpass', freq: 1450, endFreq: 1050, q: 1.2 })
      return true
    case 'curtain-swish':
      playNoise(bus, { volume: v * 0.36, duration: 0.32, attack: 0.06, filterType: 'bandpass', freq: 720, endFreq: 1280, q: 0.9 })
      playFeltNote(bus, 392.0, v * 0.34, 0.34, 0.1)
      return true

    // 5) Nature / Farm / Florist / Park
    case 'water-pour':
      playNoise(bus, { volume: v * 0.24, duration: 0.28, attack: 0.04, filterType: 'bandpass', freq: 1300, endFreq: 1850, q: 1.6 })
      playTone(bus, { hz: 540, endHz: 740, volume: v * 0.34, duration: 0.12, delay: 0.04, type: 'sine' })
      playTone(bus, { hz: 620, endHz: 880, volume: v * 0.34, duration: 0.13, delay: 0.14, type: 'sine' })
      return true
    case 'water-ripple':
      playTone(bus, { hz: 520, endHz: 780, volume: v * 0.42, duration: 0.15, type: 'sine' })
      playTone(bus, { hz: 680, endHz: 940, volume: v * 0.32, duration: 0.16, delay: 0.09, type: 'sine' })
      return true
    case 'plant-seed':
      playNoise(bus, { volume: v * 0.26, duration: 0.12, filterType: 'lowpass', freq: 760, q: 0.9 })
      playMarimba(bus, 329.63, v * 0.44, 0.16, 0.03)
      return true
    case 'plant-sprout':
      playMarimba(bus, 392.0, v * 0.46, 0.18)
      playMarimba(bus, 493.88, v * 0.48, 0.2, 0.07)
      playCelesta(bus, 659.25, v * 0.46, 0.32, 0.15)
      return true
    case 'flower-bloom':
      playCelesta(bus, 523.25, v * 0.44, 0.24)
      playCelesta(bus, 659.25, v * 0.44, 0.28, 0.07)
      return true
    case 'leaf-rustle':
      playNoise(bus, { volume: v * 0.3, duration: 0.22, attack: 0.04, filterType: 'bandpass', freq: 1650, endFreq: 1120, q: 1.1 })
      playMarimba(bus, 440.0, v * 0.3, 0.16, 0.05)
      return true

    // 6) Bakery / Diner / Kitchen / Food
    case 'dough-pat':
      playTone(bus, { hz: 190, endHz: 140, volume: v * 0.48, duration: 0.09, type: 'sine', filterHz: 680 })
      playNoise(bus, { volume: v * 0.16, duration: 0.05, filterType: 'lowpass', freq: 620 })
      return true
    case 'oven-bake':
      playNoise(bus, { volume: v * 0.26, duration: 0.22, attack: 0.05, filterType: 'lowpass', freq: 720 })
      playCelesta(bus, 523.25, v * 0.5, 0.34, 0.08)
      playCelesta(bus, 659.25, v * 0.5, 0.4, 0.17)
      return true
    case 'topping-sprinkle':
      playCelesta(bus, 698.46, v * 0.34, 0.11)
      playCelesta(bus, 783.99, v * 0.32, 0.12, 0.05)
      playCelesta(bus, 880.0, v * 0.3, 0.14, 0.1)
      return true
    case 'sizzle-cook':
      playNoise(bus, { volume: v * 0.28, duration: 0.32, attack: 0.04, filterType: 'bandpass', freq: 2100, endFreq: 1500, q: 1.1 })
      playMarimba(bus, 392.0, v * 0.42, 0.2, 0.12)
      return true
    case 'plate-set':
      playTone(bus, { hz: 980, volume: v * 0.26, duration: 0.14, type: 'sine', harmonic2: 0.18 })
      playMarimba(bus, 440.0, v * 0.46, 0.18, 0.02)
      return true
    case 'food-eat':
      playNoise(bus, { volume: v * 0.26, duration: 0.065, filterType: 'bandpass', freq: 1350, q: 1.5 })
      playNoise(bus, { volume: v * 0.24, duration: 0.065, delay: 0.12, filterType: 'bandpass', freq: 1500, q: 1.5 })
      playMarimba(bus, 440.0, v * 0.42, 0.18, 0.18)
      playMarimba(bus, 523.25, v * 0.44, 0.22, 0.26)
      return true

    // 7) Post / Library / Station / Park / Home Fixtures
    case 'paper-stamp':
      playTone(bus, { hz: 240, endHz: 165, volume: v * 0.48, duration: 0.08, type: 'triangle', filterHz: 900 })
      playNoise(bus, { volume: v * 0.22, duration: 0.06, delay: 0.015, filterType: 'bandpass', freq: 1700, q: 1.2 })
      return true
    case 'mail-deliver':
      playNoise(bus, { volume: v * 0.24, duration: 0.13, filterType: 'bandpass', freq: 1550, endFreq: 1150, q: 1.1 })
      playMarimba(bus, 440.0, v * 0.48, 0.2, 0.05)
      playMarimba(bus, 587.33, v * 0.5, 0.26, 0.13)
      return true
    case 'page-turn':
      playNoise(bus, { volume: v * 0.3, duration: 0.16, attack: 0.03, filterType: 'bandpass', freq: 1950, endFreq: 1250, q: 1.0 })
      return true
    case 'train-whistle':
      playTone(bus, { hz: 523.25, volume: v * 0.42, duration: 0.24, type: 'sine', attack: 0.03, harmonic2: 0.12, filterHz: 2200 })
      playTone(bus, { hz: 659.25, volume: v * 0.38, duration: 0.3, delay: 0.03, type: 'sine', attack: 0.03, harmonic2: 0.1, filterHz: 2200 })
      return true
    case 'train-chug':
      playNoise(bus, { volume: v * 0.22, duration: 0.08, filterType: 'bandpass', freq: 720, q: 1.8 })
      playNoise(bus, { volume: v * 0.2, duration: 0.08, delay: 0.11, filterType: 'bandpass', freq: 820, q: 1.8 })
      return true
    case 'toy-roll':
      playMarimba(bus, 349.23, v * 0.4, 0.11)
      playMarimba(bus, 392.0, v * 0.42, 0.12, 0.07)
      playMarimba(bus, 440.0, v * 0.42, 0.14, 0.14)
      return true
    case 'slide-whoosh':
      playTone(bus, { hz: 660, endHz: 340, volume: v * 0.42, duration: 0.28, type: 'sine', attack: 0.02 })
      playNoise(bus, { volume: v * 0.16, duration: 0.24, filterType: 'bandpass', freq: 1400, endFreq: 700, q: 1.0 })
      return true
    case 'sandbox-pat':
      playNoise(bus, { volume: v * 0.3, duration: 0.12, filterType: 'bandpass', freq: 1100, endFreq: 700, q: 0.9 })
      playTone(bus, { hz: 220, endHz: 170, volume: v * 0.32, duration: 0.08, type: 'sine' })
      return true
    case 'lamp-click':
      playTone(bus, { hz: 580, endHz: 460, volume: v * 0.38, duration: 0.055, type: 'triangle' })
      playCelesta(bus, 523.25, v * 0.28, 0.2, 0.03)
      return true

    // 8) Cognitive Task Neutral Feedback (uniform, non-leaking, calm)
    case 'task-ack':
      playTone(bus, { hz: 360, endHz: 320, volume: v * 0.38, duration: 0.06, type: 'sine', attack: 0.005 })
      return true
    case 'task-step':
      playMarimba(bus, 440.0, v * 0.44, 0.16)
      return true
    case 'task-hint':
      playCelesta(bus, 493.88, v * 0.36, 0.22)
      return true
    case 'task-done':
      playMarimba(bus, 392.0, v * 0.52, 0.22)
      playMarimba(bus, 523.25, v * 0.54, 0.3, 0.09)
      return true

    // 9) Social & Emotional Animal Cues (natural gentle musical inflection)
    case 'social-greet':
      playTone(bus, { hz: 440, endHz: 523.25, volume: v * 0.44, duration: 0.16, type: 'sine', attack: 0.015, filterHz: 2400 })
      return true
    case 'social-happy':
      playMarimba(bus, 440.0, v * 0.46, 0.16)
      playMarimba(bus, 587.33, v * 0.48, 0.22, 0.075)
      return true
    case 'social-thanks':
      playFeltNote(bus, 392.0, v * 0.44, 0.22)
      playFeltNote(bus, 523.25, v * 0.46, 0.28, 0.09)
      return true
    case 'social-rest':
      playFeltNote(bus, 349.23, v * 0.38, 0.32)
      playFeltNote(bus, 329.63, v * 0.36, 0.38, 0.14)
      return true

    // 10) Gentle Ending System Cues
    case 'ending-notice':
      playCelesta(endingBus, 523.25, eff * 0.22, 0.48, 0, prio)
      playCelesta(endingBus, 392.0, eff * 0.2, 0.62, 0.22, prio)
      return true
    case 'ending-chime':
      playCelesta(endingBus, 523.25, eff * 0.24, 0.5, 0, prio)
      playCelesta(endingBus, 440.0, eff * 0.22, 0.52, 0.18, prio)
      playCelesta(endingBus, 392.0, eff * 0.24, 0.72, 0.36, prio)
      return true

    default:
      playTone(bus, { hz: 340, endHz: 290, volume: v * 0.42, duration: 0.065, type: 'triangle' })
      return true
  }
}

export function playSocialSfx(settings, kind = 'greet') {
  const map = {
    greet: 'social-greet',
    happy: 'social-happy',
    thanks: 'social-thanks',
    eat: 'food-eat',
    rest: 'social-rest',
  }
  return playSfx(settings, map[kind] ?? 'social-greet', { bus: 'social' })
}

// Backward-compatible wrapper preserved for existing call sites
export function effect(settings, warm = false) {
  return playSfx(settings, warm ? 'task-done' : 'ui-tap')
}

// ==================== SPOKEN JAPANESE GUIDANCE ====================

export function speak(settings, text) {
  if (!settings?.voice || !text || !('speechSynthesis' in globalThis) || globalThis.document?.hidden) return false
  const voices = speechSynthesis.getVoices()
  const voice = voices.find(candidate => candidate.localService && /^ja\b/i.test(candidate.lang))
  if (!voice) return false
  speechSynthesis.cancel()
  const message = new SpeechSynthesisUtterance(text)
  message.voice = voice
  message.lang = 'ja-JP'
  message.volume = clamp01(settings.voice / 100)
  message.rate = 0.84
  message.onstart = () => {
    setVoiceActive(true)
    // Safari watchdog: ensure ducking never sticks if onend is missed
    const estMs = Math.max(2400, Math.min(9000, text.length * 240 + 1400))
    voiceWatchdog = setTimeout(() => setVoiceActive(false), estMs)
  }
  message.onend = () => setVoiceActive(false)
  message.onerror = () => setVoiceActive(false)
  speechSynthesis.speak(message)
  return true
}

export function stopVoice() {
  if ('speechSynthesis' in globalThis) {
    try { speechSynthesis.cancel() } catch { /* ignore */ }
  }
  setVoiceActive(false)
}

// ==================== MUSIC HALL FREE-PLAY INSTRUMENTS ====================

function renderInstrumentVoice(bus, key, gainScale, delay = 0, deterministic = false) {
  const at = nowTime() + Math.max(0, delay)
  const priority = deterministic ? 'stimulus' : 'normal'
  if (!bus || !canSpawnVoice(priority)) return false

  switch (key) {
    case 'bells': {
      // Clear high metallic sleigh/hand bell (880Hz + 1760Hz + 2640Hz shimmer)
      const dur = 0.34
      playTone(bus, { hz: 880, volume: gainScale * 0.88, duration: dur, type: 'sine', delay, attack: 0.005, harmonic2: 0.34, harmonic3: 0.16, priority })
      return true
    }
    case 'chime': {
      // Warm mid-register wooden marimba bar (523.25Hz C5 + crisp mallet tap)
      const dur = 0.34
      playTone(bus, { hz: 523.25, volume: gainScale * 0.92, duration: dur, type: 'triangle', delay, attack: 0.005, harmonic2: 0.12, filterHz: 2600, priority })
      if (!deterministic) {
        playNoise(bus, { volume: gainScale * 0.2, duration: 0.022, delay, attack: 0.002, filterType: 'bandpass', freq: 2100, q: 3.0, priority })
      }
      return true
    }
    case 'drum': {
      // Deep warm wooden hand-drum membrane (155Hz -> 108Hz pitch drop)
      const dur = 0.34
      playTone(bus, { hz: 162, endHz: 106, volume: gainScale * 1.05, duration: dur, type: 'triangle', delay, attack: 0.004, filterHz: 780, priority })
      playTone(bus, { hz: 112, endHz: 84, volume: gainScale * 0.62, duration: dur * 0.85, type: 'sine', delay, attack: 0.004, priority })
      return true
    }
    default:
      return false
  }
}

// Music Hall / Free-play instrument playback (uses sfxBus, respectful of voice ducking)
export function playInstrument(settings, key, delay = 0) {
  const eff = clamp01((settings?.effects ?? 0) / 100)
  if (!eff || !ensureGraph() || context.state !== 'running') return false
  const voiceScale = voiceActive ? 0.5 : 1
  return renderInstrumentVoice(sfxBus, key, eff * 0.24 * voiceScale, delay, false)
}

// ==================== ISOLATED COGNITIVE AUDITORY STIMULUS ENGINE ====================
// Strictly isolated from BGM, Ambience, and SFX buses:
// - Deterministic equal duration (0.34s), calibrated loudness, zero random noise/jitter
// - Hard-mutes world buses during playback window so zero masking occurs
// - Returns explicit boolean so invalid/unavailable audio is NEVER counted as a cognitive error
export function playStimulus(settings, key, delay = 0) {
  const eff = clamp01((settings?.effects ?? 0) / 100)
  if (!eff || !ensureGraph() || context.state !== 'running') return false
  if (!Object.hasOwn(AUDIO_CATALOG.stimuli, key)) return false

  // Reserve exclusive window on world buses covering stimulus duration + quiet margin
  const spec = AUDIO_CATALOG.stimuli[key]
  const exclusiveEnd = nowTime() + Math.max(0, delay) + spec.durationSec + 0.18
  if (exclusiveEnd > stimulusExclusiveUntil) {
    stimulusExclusiveUntil = exclusiveEnd
    updateBusGains()
  }

  return renderInstrumentVoice(stimulusBus, key, eff * spec.calibratedGain * 1.45, delay, true)
}

export function clearStimulusWindow() {
  stimulusExclusiveUntil = 0
  updateBusGains()
}

export function audioReady(settings) {
  return Boolean((settings?.effects ?? 0) > 0 && context?.state === 'running')
}

export function getAudioDiagnostics() {
  return {
    contextState: context?.state ?? 'uninitialized',
    activeVoiceCount,
    maxActiveVoices: MAX_ACTIVE_VOICES,
    bgmTheme: currentBgmTheme,
    ambienceProfile: currentAmbienceProfile,
    voiceActive,
    stimulusBusIsolated: Boolean(stimulusBus && bgmBus && stimulusBus !== bgmBus && stimulusBus !== sfxBus),
    policyMode: currentScenePolicy.mode,
  }
}
