// Context-Aware Presentation Director for Komorippo / こもりっぽ Ver.0.3 alpha
// Centralizes audio/animation policy across all screens, 15 facilities, 24 cognitive tasks,
// spoken guidance, and the Gentle Ending System — never mutating game state or save data.

export const PRESENTATION_MODES = Object.freeze({
  TITLE: 'title',
  EXPLORE: 'explore',
  OPERATE: 'operate',
  GUIDE: 'guide',
  TASK_STIMULUS: 'task-stimulus',
  TASK_RESPOND: 'task-respond',
  TASK_DONE: 'task-done',
  ENDING: 'ending',
  PAUSED: 'paused',
})

// Functional classification of every presentation cue (Spec Section 6)
export const EFFECT_FUNCTIONS = Object.freeze({
  INPUT_ACK: '1_input_ack',
  ACTION_RESULT: '2_action_result',
  CAUSAL_PHYSICS: '3_causal_physics',
  SOCIAL_EMOTION: '4_social_emotion',
  GUIDANCE_SUPPORT: '5_guidance_support',
  COGNITIVE_STIMULUS: '6_cognitive_stimulus',
  AMBIENT_WORLD: '7_ambient_world',
  TRANSITION_BOUNDARY: '8_transition_boundary',
})

// Declarative audio & atmosphere profile per screen / facility (all 15 facilities + town/title/end)
export const SCENE_PROFILES = Object.freeze({
  title: { bgm: 'title', ambience: 'outdoor-town', mood: 'storybook', name: 'タイトル画面' },
  choose: { bgm: 'title', ambience: 'outdoor-town', mood: 'storybook', name: 'どうぶつ選択' },
  town: { bgm: 'town', ambience: 'outdoor-town', mood: 'village', name: 'まちマップ' },
  home: { bgm: 'home', ambience: 'indoor-cozy', mood: 'cozy', name: 'じぶんのおうち' },
  bakery: { bgm: 'craft', ambience: 'indoor-bakery', mood: 'warm', name: 'くまさんの パンや' },
  shop: { bgm: 'craft', ambience: 'indoor-shop', mood: 'tactile', name: 'ビーバーさんの こうぼう' },
  post: { bgm: 'craft', ambience: 'indoor-cozy', mood: 'tactile', name: 'りすさんの ゆうびんきょく' },
  toys: { bgm: 'craft', ambience: 'indoor-cozy', mood: 'playful', name: 'ねこさんの おもちゃや' },
  farm: { bgm: 'nature', ambience: 'outdoor-meadow', mood: 'nature', name: 'うさぎさんの のうえん' },
  diner: { bgm: 'craft', ambience: 'indoor-bakery', mood: 'warm', name: 'きつねさんの レストラン' },
  station: { bgm: 'craft', ambience: 'outdoor-town', mood: 'breezy', name: 'いぬさんの えき' },
  clothes: { bgm: 'home', ambience: 'indoor-cozy', mood: 'soft', name: 'ひつじさんの ようふくや' },
  florist: { bgm: 'nature', ambience: 'outdoor-meadow', mood: 'floral', name: 'はりねずみさんの はなや' },
  care: { bgm: 'home', ambience: 'indoor-quiet', mood: 'gentle', name: 'どうぶつの おせわ' },
  music: { bgm: 'silent', ambience: 'indoor-quiet', mood: 'acoustic', name: 'おんがくどう' },
  park: { bgm: 'nature', ambience: 'outdoor-park', mood: 'nature', name: 'こうえん' },
  library: { bgm: 'quiet', ambience: 'indoor-quiet', mood: 'hushed', name: 'ふくろうさんの としょかん' },
  theater: { bgm: 'quiet', ambience: 'indoor-quiet', mood: 'stage', name: 'ちいさな げきじょう' },
  end: { bgm: 'ending', ambience: 'none', mood: 'twilight', name: 'おしまい画面' },
})

// Town district ambience refinement (maintains cohesive outdoor character without overload)
export const DISTRICT_AMBIENCE = Object.freeze({
  square: 'outdoor-town',
  market: 'outdoor-town',
  meadow: 'outdoor-meadow',
  stationwalk: 'outdoor-town',
  grove: 'outdoor-park',
})

// Compute authoritative presentation policy from current game state
export function computePresentationState(input = {}) {
  const {
    screen = 'title',
    district = 'square',
    panel = null,
    hidden = false,
    voiceActive = false,
    trial = null,
    trialKind = '',
    audioPlaying = false,
    order = null,
    buildRecipe = null,
    operating = false,
    reduced = false,
    endingNotice = false,
  } = input

  const base = SCENE_PROFILES[screen] ?? SCENE_PROFILES.town
  const ambienceProfile = screen === 'town' ? (DISTRICT_AMBIENCE[district] ?? base.ambience) : base.ambience

  // Highest priority: page hidden or modal overlay pauses ambient world activity
  if (hidden) {
    return {
      mode: PRESENTATION_MODES.PAUSED,
      bgmTheme: 'silent',
      ambienceProfile: 'none',
      bgmGain: 0,
      ambienceGain: 0,
      sfxScale: 0,
      allowAmbientMotion: false,
      allowGuidedPulse: false,
      allowSocialReaction: false,
      audioStimulusExclusive: false,
      mood: base.mood,
      reduced,
    }
  }

  if (screen === 'end') {
    return {
      mode: PRESENTATION_MODES.ENDING,
      bgmTheme: panel ? 'silent' : 'ending',
      ambienceProfile: 'none',
      bgmGain: panel ? 0 : (voiceActive ? 0.25 : 0.72),
      ambienceGain: 0,
      sfxScale: panel ? 0.6 : 0.75,
      allowAmbientMotion: !reduced && !panel,
      allowGuidedPulse: false,
      allowSocialReaction: !reduced && !panel,
      audioStimulusExclusive: false,
      mood: 'twilight',
      reduced,
    }
  }

  if (panel) {
    return {
      mode: PRESENTATION_MODES.PAUSED,
      bgmTheme: base.bgm,
      ambienceProfile: 'none',
      bgmGain: 0.16,
      ambienceGain: 0,
      sfxScale: 0.75,
      allowAmbientMotion: false,
      allowGuidedPulse: false,
      allowSocialReaction: false,
      audioStimulusExclusive: false,
      mood: base.mood,
      reduced,
    }
  }

  // Cognitive task states (priority #2: strict stimulus protection)
  const isAudioTask = Boolean(trial && trialKind === 'audio')
  if (trial || order || buildRecipe) {
    const isStimulusPhase = Boolean(
      audioPlaying ||
      trial?.phase === 'preview' ||
      trial?.phase === 'change' ||
      trial?.review ||
      order?.phase === 'observe'
    )
    const isDonePhase = Boolean(trial?.phase === 'done' || order?.phase === 'done')

    if (isStimulusPhase || isAudioTask) {
      const hardMuteWorld = isAudioTask || audioPlaying
      return {
        mode: isDonePhase ? PRESENTATION_MODES.TASK_DONE : (isStimulusPhase ? PRESENTATION_MODES.TASK_STIMULUS : PRESENTATION_MODES.TASK_RESPOND),
        bgmTheme: hardMuteWorld ? 'silent' : base.bgm,
        ambienceProfile: hardMuteWorld ? 'none' : ambienceProfile,
        bgmGain: hardMuteWorld ? 0 : (voiceActive ? 0.18 : 0.35),
        ambienceGain: 0,
        sfxScale: hardMuteWorld ? (audioPlaying ? 0 : 0.55) : (voiceActive ? 0.45 : 0.8),
        allowAmbientMotion: false,
        allowGuidedPulse: false,
        allowSocialReaction: isDonePhase && !reduced,
        audioStimulusExclusive: hardMuteWorld,
        mood: base.mood,
        reduced,
      }
    }

    if (isDonePhase) {
      return {
        mode: PRESENTATION_MODES.TASK_DONE,
        bgmTheme: base.bgm,
        ambienceProfile,
        bgmGain: voiceActive ? 0.25 : 0.65,
        ambienceGain: voiceActive ? 0.15 : 0.4,
        sfxScale: voiceActive ? 0.55 : 1,
        allowAmbientMotion: false,
        allowGuidedPulse: !reduced,
        allowSocialReaction: !reduced,
        audioStimulusExclusive: false,
        mood: base.mood,
        reduced,
      }
    }

    return {
      mode: PRESENTATION_MODES.TASK_RESPOND,
      bgmTheme: base.bgm,
      ambienceProfile,
      bgmGain: voiceActive ? 0.2 : 0.45,
      ambienceGain: 0,
      sfxScale: voiceActive ? 0.45 : 0.85,
      allowAmbientMotion: false,
      allowGuidedPulse: false,
      allowSocialReaction: false,
      audioStimulusExclusive: false,
      mood: base.mood,
      reduced,
    }
  }

  // Spoken Japanese guidance active during free exploration
  if (voiceActive) {
    return {
      mode: PRESENTATION_MODES.GUIDE,
      bgmTheme: base.bgm,
      ambienceProfile,
      bgmGain: 0.25,
      ambienceGain: 0.18,
      sfxScale: 0.45,
      allowAmbientMotion: false,
      allowGuidedPulse: false,
      allowSocialReaction: !reduced,
      audioStimulusExclusive: false,
      mood: base.mood,
      reduced,
    }
  }

  if (screen === 'title' || screen === 'choose') {
    return {
      mode: PRESENTATION_MODES.TITLE,
      bgmTheme: 'title',
      ambienceProfile: 'outdoor-town',
      bgmGain: 0.85,
      ambienceGain: 0.55,
      sfxScale: 1,
      allowAmbientMotion: !reduced,
      allowGuidedPulse: !reduced,
      allowSocialReaction: !reduced,
      audioStimulusExclusive: false,
      mood: base.mood,
      reduced,
    }
  }

  if (operating) {
    return {
      mode: PRESENTATION_MODES.OPERATE,
      bgmTheme: base.bgm,
      ambienceProfile,
      bgmGain: endingNotice ? 0.5 : 0.72,
      ambienceGain: 0.45,
      sfxScale: 1,
      allowAmbientMotion: false,
      allowGuidedPulse: !reduced,
      allowSocialReaction: !reduced,
      audioStimulusExclusive: false,
      mood: base.mood,
      reduced,
    }
  }

  return {
    mode: PRESENTATION_MODES.EXPLORE,
    bgmTheme: base.bgm,
    ambienceProfile,
    bgmGain: endingNotice ? 0.65 : 1,
    ambienceGain: endingNotice ? 0.55 : 0.85,
    sfxScale: 1,
    allowAmbientMotion: !reduced,
    allowGuidedPulse: !reduced,
    allowSocialReaction: !reduced,
    audioStimulusExclusive: false,
    mood: base.mood,
    reduced,
  }
}

// Apply declarative DOM state attributes to #app for CSS choreography & suppression
export function applyPresentationDOM(rootEl, state, screen) {
  if (!rootEl || !state) return
  rootEl.dataset.presentation = state.mode
  rootEl.dataset.sceneMood = state.mood
  rootEl.dataset.screen = screen
  rootEl.classList.toggle('allow-ambient-motion', Boolean(state.allowAmbientMotion))
  rootEl.classList.toggle('is-task-stimulus', state.mode === PRESENTATION_MODES.TASK_STIMULUS)
  rootEl.classList.toggle('is-ending-mode', state.mode === PRESENTATION_MODES.ENDING)
}
