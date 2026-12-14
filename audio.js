// Audio channels: bgm (music), sfx (effect), voice (speak), stimulus (playInstrument)
// Ducks BGM while spoken instructions play and exposes voice-active state for attention focus.

let context
let musicTimer
let noteIndex = 0
let voiceActive = false
let voiceListener = null
const melody = [262,330,392,330,294,349,440,349,330,392,494,392,294,330,392,0]

function setVoiceActive(active) {
  if (voiceActive === active) return
  voiceActive = active
  try { voiceListener?.(active) } catch { /* ignore UI listener errors */ }
}

export function onVoiceState(listener) {
  voiceListener = typeof listener === 'function' ? listener : null
}

function tone(hz, volume, duration, type = 'sine', delay = 0) {
  if (!hz || !volume || !context || context.state !== 'running') return
  const source = context.createOscillator()
  const gain = context.createGain()
  const at = context.currentTime + delay
  source.type = type
  source.frequency.value = hz
  gain.gain.setValueAtTime(.0001,at)
  gain.gain.exponentialRampToValueAtTime(volume,at+.025)
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
  source.connect(gain).connect(context.destination)
  source.start(at)
  source.stop(at+duration+.01)
}
export function unlockAudio() {
  try {
    context ??= new AudioContext()
    void context.resume().catch(() => {})
  } catch { /* The visual controls remain available. */ }
}
export function effect(settings, warm = false) {
  // Gently lower non-essential UI click SFX while spoken guidance is playing
  const scale = voiceActive ? .45 : 1
  tone(warm ? 440 : 290, settings.effects * .0006 * scale, .17, 'triangle')
  if (warm) tone(587, settings.effects * .0005 * scale, .22, 'sine', .065)
}
export function music(settings, enabled) {
  window.clearInterval(musicTimer)
  if (!enabled) return
  musicTimer = window.setInterval(() => {
    if (document.hidden) return
    // Duck BGM to 25% while spoken voice guidance is active so instructions stay clear
    const duck = voiceActive ? .25 : 1
    tone(melody[noteIndex++ % melody.length], settings().music * .00045 * duck, .62)
  },650)
}
export function speak(settings, text) {
  if (!settings.voice || !('speechSynthesis' in window) || document.hidden) return
  const voice = speechSynthesis.getVoices().find(candidate => candidate.localService && /^ja\b/i.test(candidate.lang))
  if (!voice) return
  speechSynthesis.cancel()
  const message = new SpeechSynthesisUtterance(text)
  message.voice = voice
  message.lang = 'ja-JP'
  message.volume = settings.voice/100
  message.rate = .83
  message.onstart = () => setVoiceActive(true)
  message.onend = () => setVoiceActive(false)
  message.onerror = () => setVoiceActive(false)
  speechSynthesis.speak(message)
}
export function stopVoice() {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
  setVoiceActive(false)
}

const instrumentNotes = {
  bells:{hz:880,type:'sine',length:.32},
  drum:{hz:116,type:'triangle',length:.19},
  chime:{hz:494,type:'triangle',length:.28}
}
export function playInstrument(settings, key, delay = 0) {
  const sound = instrumentNotes[key]
  if (!sound || !settings.effects || context?.state !== 'running') return false
  tone(sound.hz,settings.effects*.0007,sound.length,sound.type,delay)
  return true
}
export function audioReady(settings) {
  return Boolean(settings.effects && context?.state === 'running')
}
