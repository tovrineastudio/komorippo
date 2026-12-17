import { districts, venues, storyPages, household, OUTFIT_COLORS } from './town.js?build=7f42b9c8e1d5'
import { activities, domains, beginTrial, proceedTrial, tryTrial, recordTrial, availableAnswers, showReview, sortingPrompt } from './activities.js?build=7f42b9c8e1d5'
import { districtFor, townAvailable } from './town-state.js?build=7f42b9c8e1d5'
import { venueScene, newVenuePlay, renderTrial, taskMenu, storyPanel, townPalette, worldDisplay, playArt, reactionBubble, renderDistrictEmblem } from './venue-view.js?build=7f42b9c8e1d5'
import { freeAction, useTownObject } from './venue-play.js?build=7f42b9c8e1d5'
import { animals, breads, furniture, palette, colorNames, places, recipes, shapes } from './catalog.js?build=7f42b9c8e1d5'
import { SAVE_KEY, newWorld, decodeWorld, moveObject, setPlate, remaining } from './world.js?build=7f42b9c8e1d5'
import { newOrder, giveBread, visibleOptions } from './challenge.js?build=7f42b9c8e1d5'
import {
  unlockAudio, music, effect, speak, stopVoice,
  playInstrument, playStimulus, clearStimulusWindow,
  playSfx, playSocialSfx, setAudioScene, suspendAudio, resumeAudio,
  audioReady, onVoiceState,
} from './audio.js?build=7f42b9c8e1d5'
import { computePresentationState, applyPresentationDOM } from './presentation-director.js?build=7f42b9c8e1d5'
import { DISTRICT_SCENES, BUILDING_SIGN_EMBLEMS } from './scene-config.js?build=7f42b9c8e1d5'
import { icon, animalArt, animalOutfitSvg, breadArt, furnitureArt, partArt, cottage, tree, flowers } from './art.js?build=7f42b9c8e1d5'
import {
  renderAssetFrame,
  renderStimulusFrame,
  renderBackgroundLayer,
  hasBackgroundArt,
  renderPropFrame,
  hasExternalAsset,
  renderAnimalFrame,
  renderFurnitureFrame,
  renderPartFrame,
  renderBreadFrame,
  installAssetErrorFallback,
} from './assets-registry.js?build=7f42b9c8e1d5'

const BUILD_ID = '7f42b9c8e1d5'
const buildInformation = '<p class="build-information">こもりっぽ ～ちいさなどうぶつの街～（Komorippo） · Tovrinea Studio · Ver. 0.3.0-alpha.5 · ビルド 7f42b9c8e1d5 · <time datetime="2026-12-17T23:10:00.000Z">2026-12-17T23:10:00.000Z</time></p>'
const IDLE_REPROMPT_MS = 11000
const IDLE_MAX_PROMPTS = 1
const developerBuild = 'production' === 'development'
const saveKey = developerBuild ? SAVE_KEY + '.developer' : SAVE_KEY
const app = document.querySelector('#app')

let world = newWorld()
let persistenceError = ''
let incompatible = false
try {
  const stored = localStorage.getItem(saveKey)
  if (stored) world = decodeWorld(stored)
} catch {
  persistenceError = '保存データを読み込めませんでした。元のデータを保持しています。'
  incompatible = true
}
let screen = world.session?.ended || remaining(world, Date.now()) === 0 ? 'end' : 'title'
let panel = null
let gateAnswer = 0
let gateQuestion = ''
let gateNote = ''
let gateTarget = 'parent'
let note = ''
let notice = ''
let order = null
let build = freeBuild()
let part = null
let fromCell = null
let tint = 'sage'
let freeProduct = 'sculpture'
let pickedFurniture = null
let pickedFood = null
let bread = 'bun'
let tray = []
let trayFocus = null
let topping
let baked = false
let travel = null
let bench = false
let reaction = ''
let reactionUntil = 0
let serial = 0
let armed = false
let suppressClickUntil = 0
let district = 'square'
let venuePlay = newVenuePlay()
let trial = null
let audioPlaying = false
let audioGeneration = 0
let importWorld = null
let importGeneration = 0
let dataNote = ''
let offlineStatus = 'この環境ではオフライン準備を確認できません。'
const difficultyOptions = [['auto','自動調整'],['bounded','基本・発展の範囲で調整'],['basic','基本固定'],['expanded','発展固定']]

let drag = null
// Auto-progression timers & per-venue activity cursor (zero text-button stalls for 3-year-olds)
let trialDoneAt = 0
let orderDoneAt = 0
const venueActivityCursor = {}
// Motor-error guards (Section 9 & 12): separate accidental double-tap / carry-over touch from cognitive wrong answers
let trialGuardUntil = 0
let orderGuardUntil = 0
let lastMutateStamp = { key: '', at: 0 }
let voiceIsActive = false
let sceneEnterUntil = 0
let lastSettle = { target: '', at: 0 }
// Separated operational idle-guidance state (strictly neutral, never highlights answers or fires in free play)
let lastInteractionAt = Date.now()
let idlePromptCount = 0
function touchInteraction(resetIdle = false) {
  lastInteractionAt = Date.now()
  if (resetIdle) idlePromptCount = 0
  app.querySelectorAll('.idle-nudge').forEach(el => el.classList.remove('idle-nudge'))
}
const DEBOUNCED_ACTIONS = new Set([
  'answer', 'bread', 'complete', 'carry', 'visit', 'bake', 'order', 'activity',
  'useTown', 'useFood', 'useProp', 'storeItem', 'storeProp', 'eatMeal', 'place', 'cell'
])
const SELF_VOICED_ACTIONS = new Set([
  'local', 'sceneObject', 'useTown', 'useFood', 'useProp', 'eatMeal', 'place', 'plate',
  'bake', 'complete', 'cell', 'answer', 'hear', 'bread', 'give', 'feed', 'lamp', 'curtain',
  'seat', 'bench', 'react', 'wave', 'friend', 'bear', 'beaver', 'hostPlay', 'togglePalette',
  'storeItem', 'storeProp', 'storyPrev', 'storyNext', 'storyTouch', 'district', 'visit',
  'ride', 'choose', 'start', 'title', 'town', 'finish', 'parentFinish', 'renew',
  'pickFurniture', 'homeItem', 'pickFood', 'part', 'unpick', 'unpickFood', 'unpickPart',
  'traySlot', 'trayAdd', 'topping', 'carry', 'openMail', 'replayItem', 'playProp',
  'orderHint', 'activityHint', 'buildHint', 'storyClose', 'activityExit'
])
function syncPresentation() {
  const reduced = Boolean(world.settings.reduce || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  const state = computePresentationState({
    screen,
    district,
    panel,
    hidden: Boolean(document.hidden),
    voiceActive: voiceIsActive,
    trial,
    trialKind: trial ? (activities[trial.id]?.kind ?? '') : '',
    audioPlaying,
    order,
    buildRecipe: build.recipe,
    operating: Boolean(pickedFurniture || pickedFood || part || drag?.moved),
    reduced,
    endingNotice: armed,
  })
  applyPresentationDOM(app, state, screen)
  setAudioScene(state, () => world.settings)
  return state
}
function markSettle(target) {
  lastSettle = { target, at: Date.now() }
}
function isFreshSettle(target) {
  return lastSettle.target === target && Date.now() - lastSettle.at < 550
}
function emitVenueCue(cue) {
  if (!cue) return
  if (cue.sfx) playSfx(world.settings, cue.sfx)
  if (cue.social) playSocialSfx(world.settings, cue.social)
}
onVoiceState(active => {
  voiceIsActive = active
  app.classList.toggle('is-speaking', active)
  syncPresentation()
})
installAssetErrorFallback(app, () => render())

function freeBuild() {
  return { recipe: null, cells: [null, null, null], support: 0, expected: [], options: ['round', 'long', 'square', 'post'] }
}
function save() {
  if (incompatible) return
  try {
    localStorage.setItem(saveKey, JSON.stringify(world))
    persistenceError = ''
  } catch {
    persistenceError = 'この端末に保存できませんでした。この画面を閉じると遊びの結果が失われる場合があります。'
  }
}
function id(prefix) {
  return prefix + '-' + Date.now().toString(36) + '-' + (serial++).toString(36)
}
function playing() {
  return ['town','home','bakery','shop'].includes(screen) || Object.hasOwn(venues, screen)
}
function sessionExpired() {
  return Boolean(world.session && (world.session.ended || remaining(world, Date.now()) === 0))
}
function start() {
  if (sessionExpired()) return finish(true)
  playSfx(world.settings, 'door-enter')
  if (!world.player) return go('choose')
  begin(world.player)
}
function begin(player) {
  if (sessionExpired()) return finish(true)
  const now = Date.now()
  world.player = player
  world.session ??= { started: now, deadline: now + world.settings.minutes * 60000, ended: false }
  save()
  playSocialSfx(world.settings, 'happy')
  go('town')
}
function finish(expired) {
  if (expired && world.session) world.session.ended = true
  save()
  panel = null
  travel = null
  audioGeneration++
  audioPlaying = false
  clearStimulusWindow()
  go('end')
  playSfx(world.settings, 'ending-chime', { bus: 'ending', priority: 'ending' })
  speak(world.settings, 'また あそぼうね')
}
function nextVenueGame(place) {
  const list = place === 'bakery'
    ? ['order', ...Object.keys(activities).filter(key => activities[key].place === 'bakery')]
    : Object.keys(activities).filter(key => activities[key].place === place)
  if (!list.length) return null
  const idx = venueActivityCursor[place] ?? 0
  venueActivityCursor[place] = (idx + 1) % list.length
  return list[idx]
}
function go(next, options = {}) {
  stopVoice()
  clearStimulusWindow()
  touchInteraction(true)
  const changed = screen !== next
  const now = Date.now()
  screen = next
  if (changed) {
    sceneEnterUntil = now + 260
    // Prevent accidental tap carry-over across screen/door transitions (R19)
    suppressClickUntil = Math.max(suppressClickUntil, now + 280)
  }
  if (Object.hasOwn(venues, next) || Object.hasOwn(places, next)) {
    district = districtFor(next)
    addHistory(next, 'visit', false)
  }
  trial = null
  trialDoneAt = 0
  orderDoneAt = 0
  audioGeneration++
  audioPlaying = false
  venuePlay = newVenuePlay()
  venuePlay.layout = (world.town.props[next] ?? []).map(item => 'prop-' + item)
  if (next === 'clothes' && world.town.outfit) {
    venuePlay.choice = world.town.outfit.kind
    venuePlay.tint = OUTFIT_COLORS[world.town.outfit.kind] ?? 'sage'
  }
  travel = null
  note = ''
  order = null
  build = freeBuild()
  freeProduct = 'sculpture'
  part = null
  fromCell = null
  pickedFurniture = null
  pickedFood = null
  reaction = ''
  reactionUntil = 0
  if (options.autoPlay && remaining(world, now) > 25000) {
    const autoGame = nextVenueGame(next)
    if (autoGame === 'order') {
      order = newOrder(world.settings.mode, now)
      orderGuardUntil = Math.max(orderGuardUntil, now + 340)
      speak(world.settings, 'みほんの パンを えらんでね')
    } else if (autoGame) {
      startActivity(autoGame)
      trialGuardUntil = Math.max(trialGuardUntil, now + 340)
    }
  }
  render()
  app.querySelector('main')?.focus({ preventScroll: true })
}
function react(target) {
  reaction = target
  reactionUntil = Date.now() + 1150
}
function openGate(target = 'parent') {
  const a = 4 + Math.floor(Math.random() * 5)
  const b = 3 + Math.floor(Math.random() * 5)
  gateAnswer = a + b
  gateQuestion = `${a} + ${b} = ?`
  gateNote = ''
  gateTarget = target === 'renew' ? 'renew' : 'parent'
  panel = 'gate'
  if (trial && activities[trial.id].kind === 'audio' && audioPlaying) {
    audioGeneration++
    audioPlaying = false
    trial.audioState = 'interrupted'
    trial.phase = 'preview'
    clearStimulusWindow()
  }
  stopVoice()
  render()
  app.querySelector('#answer')?.focus()
}
function renewToTitle() {
  world.session = null
  notice = ''
  armed = false
  panel = null
  gateTarget = 'parent'
  save()
  return go('title')
}
function button(action, label, art, cls = '', value = '', extra = '') {
  return `<button type="button" class="${cls}" data-act="${action}" data-value="${value}" aria-label="${label}" ${extra}>${art}<span class="caption">${label}</span></button>`
}
function chip(action, label, key, value = '', extra = '', extraCls = '') {
  return button(action, label, icon(key), ('chip ' + extraCls).trim(), value, extra)
}
function carryBadge(artHtml, label, cancelAction) {
  return `<div class="carry-badge" role="status" aria-label="もっているもの: ${label}">
    <span class="carry-hand" aria-hidden="true">${icon('hand')}</span>
    <span class="carry-preview" aria-hidden="true">${artHtml}</span>
    ${chip(cancelAction, 'やめる', 'close', '', '', 'carry-cancel icon-only')}
  </div>`
}
function objectButton(item, action, cls, extraCls = '') {
  const selected = pickedFurniture === item.id
  return button(
    action, furniture[item.kind],
    renderFurnitureFrame(item.kind, item.tint, item.parts, furnitureArt(item.kind, item.tint, item.parts), partArt),
    `token ${cls} ${extraCls} ${selected ? 'selected' : ''}`.trim(),
    item.id, `data-drag="object" aria-pressed="${selected}"`
  )
}
function header(title, subtitle) {
  const outfit = world.town.outfit
  const playerIcon = world.player && outfit && screen !== 'town'
    ? `<div class="equipped-player" aria-hidden="true">${renderAnimalFrame(world.player, { outfit, fallbackSvg: animalOutfitSvg(world.player, outfit) })}</div>` : ''
  const emblemIcon = Object.hasOwn(venues, screen) ? `<span class="title-emblem" aria-hidden="true">${playArt(venues[screen].emblem)}</span>` : ''
  return `<header class="topbar">
    <div class="top-left">${screen === 'town' ? chip('finish', 'おしまい', 'stop', '', '', 'icon-only') : chip('town', 'まちへ', 'back', '', '', 'icon-only')}</div>
    <div class="place-title"><small>${subtitle}</small><div class="place-heading">${emblemIcon}<h1>${title}</h1></div></div>
    <div class="top-right">${playerIcon}${chip('gate', 'おとな', 'adult', '', '', 'adult-chip')}${developerBuild ? chip('developer', '開発', 'order') : ''}</div>
  </header>`
}
function forest() {
  return `<div class="sky" aria-hidden="true"><i></i><i></i><i></i></div><div class="hills" aria-hidden="true"></div>
  <div class="forest-edge left" aria-hidden="true">${tree()}${tree()}${tree()}</div><div class="forest-edge right" aria-hidden="true">${tree()}${tree()}${tree()}</div>
  <div class="grass" aria-hidden="true"></div><div class="road road-main" aria-hidden="true"></div><div class="road road-cross" aria-hidden="true"></div><div class="plaza" aria-hidden="true"></div>`
}
function renderBuildingSignEmblem(place) {
  const spec = BUILDING_SIGN_EMBLEMS[place]
  if (!spec) return ''
  if (spec.type === 'bread') return renderBreadFrame(spec.key, true, undefined, undefined, breadArt(spec.key, true))
  if (spec.type === 'furniture') return renderFurnitureFrame(spec.key, 'honey', null, furnitureArt(spec.key, 'honey'), partArt)
  return playArt(spec.key)
}
function townScene(active, mode = '') {
  const activeDistrict = active ? district : 'square'
  const sceneCfg = DISTRICT_SCENES[activeDistrict] ?? DISTRICT_SCENES.square
  const visible = districts[activeDistrict].places
  const positions = ['home', 'bakery', 'shop']
  const outfit = world.town.outfit
  const bgKey = 'bg:town-' + activeDistrict
  const hasBg = hasBackgroundArt(bgKey, 'bg:town-square')
  const travelCfg = travel ? sceneCfg.buildings[travel] : null
  const avatarX = bench ? sceneCfg.seat.left : sceneCfg.avatar.left
  const avatarB = bench ? sceneCfg.seat.bottom : sceneCfg.avatar.bottom
  const avatarStyle = active
    ? `style="--start-x:${sceneCfg.avatar.left}%;--start-b:${sceneCfg.avatar.bottom}%;left:${avatarX}%;bottom:${avatarB}%;${travelCfg ? `--walk-x:${travelCfg.walkX}%;--walk-b:${travelCfg.walkB}%;` : ''}"`
    : ''
  const lm = sceneCfg.landmarks ?? {}
  const nb = sceneCfg.neighbor

  return `<div class="town-scene district-${activeDistrict} ${active ? '' : 'scenery ' + (mode ? 'scenery-' + mode : '')} ${hasBg ? 'has-bg-art' : ''}">${renderBackgroundLayer(bgKey, forest(), 'bg:town-square')}
  ${visible.map((place, index) => {
    const customEmblem = place in venues ? playArt(venues[place].emblem) : ''
    const hasArt = hasExternalAsset('building:' + place)
    const signHtml = hasArt ? `<span class="building-sign-emblem" aria-hidden="true">${renderBuildingSignEmblem(place)}</span>` : ''
    const houseArt = `<span class="building-visual">${renderAssetFrame('building:' + place, cottage(positions[index], customEmblem), 'building')}${signHtml}</span>`
    const label = place in venues ? venues[place].name : places[place]
    const bCfg = sceneCfg.buildings[place]
    const bStyle = active && bCfg ? `style="left:${bCfg.left}%;bottom:${bCfg.bottom}%;--b-scale:${bCfg.scale ?? 1}"` : ''
    return active
      ? button('visit', label, houseArt, 'building place-' + place + ' ' + positions[index], place, `${bStyle} ${travel ? 'disabled' : ''}`.trim())
      : `<div class="building ${place}">${houseArt}</div>`
  }).join('')}
  ${active ? `
    ${lm.oak ? `<div class="landmark-wrap oak" style="left:${lm.oak.left}%;bottom:${lm.oak.bottom}%;--l-scale:${lm.oak.scale ?? 1}">${reaction === 'tree' ? reactionBubble('tree') : ''}${button('react', 'き', renderAssetFrame('prop:tree', tree(), 'center-bottom'), 'landmark ' + (reaction === 'tree' ? 'wiggle' : ''), 'tree')}</div>` : ''}
    ${lm.bloom ? `<div class="landmark-wrap bloom" style="left:${lm.bloom.left}%;bottom:${lm.bloom.bottom}%;--l-scale:${lm.bloom.scale ?? 1}">${reaction === 'flowers' ? reactionBubble('flowers') : ''}${button('react', 'はな', renderAssetFrame('prop:flowers', flowers(), 'center-bottom'), 'landmark ' + (reaction === 'flowers' ? 'wiggle' : ''), 'flowers')}</div>` : ''}
    ${nb ? `<div class="landmark-wrap neighbor stage-animal-alive" style="left:${nb.left}%;bottom:${nb.bottom}%">${reaction === 'neighbor' ? reactionBubble('neighbor') : ''}${button('wave', nb.name, renderAnimalFrame(nb.kind, { happy: reaction === 'neighbor', fallbackSvg: animalArt(nb.kind) }), 'landmark ' + (reaction === 'neighbor' ? 'wave' : ''), 'neighbor')}</div>` : ''}
    ${lm.bench ? `<div class="landmark-wrap bench" style="left:${lm.bench.left}%;bottom:${lm.bench.bottom}%;--l-scale:${lm.bench.scale ?? 1}">${button('bench', 'ベンチ', renderPropFrame('prop:bench', icon('bench'), 'center-bottom', '', ['ui:bench']), 'landmark', '', `aria-pressed="${bench}"`)}</div>` : ''}
  ` : mode === 'title' ? `
    <div class="title-greeter stage-animal-alive" aria-hidden="true">${renderAnimalFrame('bear', { happy: true, fallbackSvg: animalArt('bear') })}</div>
  ` : ''}
  <div class="front-flowers" aria-hidden="true">${flowers()}${flowers()}</div>
  <div class="avatar stage-animal-alive ${travel ? 'walk' : ''} ${bench ? 'seated-in-town' : ''}" ${avatarStyle}>${renderAnimalFrame(world.player ?? 'rabbit', { outfit, fallbackSvg: animalOutfitSvg(world.player ?? 'rabbit', outfit) })}</div></div>`
}
function titleScene() {
  const startLabel = world.player ? 'つづける' : 'あそぶ'
  const heroAnimal = world.player ?? 'rabbit'
  const heroArt = renderAnimalFrame(heroAnimal, { outfit: world.town.outfit, happy: true, fallbackSvg: animalOutfitSvg(heroAnimal, world.town.outfit) })
  return `<main class="title-shell" tabindex="-1">
  ${townScene(false, 'title')}<div class="title-tools">${chip('gate', 'おとな', 'adult', '', '', 'adult-chip')}${developerBuild ? chip('developer', '開発', 'order') : ''}</div>
  <section class="title-card"><div class="sprig" aria-hidden="true">✿</div><h1>こもりっぽ</h1><span class="title-en" lang="en">Komorippo</span>
  <p>ちいさなどうぶつの街</p>
  <button type="button" class="primary start start-cta" data-act="start" data-value="" aria-label="${startLabel}">
    <span class="start-hero" aria-hidden="true">${heroArt}</span>
    <span class="start-label">${startLabel}</span>
    <span class="start-play-cue" aria-hidden="true">${icon('play')}</span>
  </button>
  <small>Tovrinea Studio</small></section></main>`
}
function chooseScene() {
  return `<main class="choose-shell" tabindex="-1">${townScene(false, 'choose')}
  <section class="pick-card"><h1>だれと あそぶ？</h1>
  <div class="animal-picker">${['rabbit', 'cat', 'squirrel'].map(kind =>
    button('choose', animals[kind], renderAnimalFrame(kind, { happy: true, fallbackSvg: animalArt(kind) }), 'token animal-choice stage-animal-alive', kind)
  ).join('')}</div>
  <div class="pick-actions">${chip('title', 'もどる', 'back', '', '', 'nav-cue')}</div></section></main>`
}
function roomFrame(content, foot, type, subtitle, focused = false) {
  const bgKey = 'bg:' + type
  const hasBg = hasBackgroundArt(bgKey)
  return `<main class="room ${type} ${focused ? 'focused' : ''} ${world.lamp && type === 'home' ? 'lamp-on' : ''}" tabindex="-1">
  ${header(places[type], subtitle)}
  <div class="room-stage ${hasBg ? 'has-bg-art' : ''}">${renderBackgroundLayer(bgKey, '<div class="wallpaper"></div><div class="floor"></div>')}${content}</div>
  <div class="room-dock">${foot}</div></main>`
}
function windowArt(closed) {
  const key = closed ? 'prop:window-closed' : 'prop:window-open'
  return renderPropFrame(key, `<div class="room-window ${closed ? 'closed' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b><b></b></div>`, 'center', 'window-prop')
}
function homeScene() {
  const active = world.objects.filter(item => item.slot !== null)
  const seat = active.find(item => item.id === world.seated)
  const table = active.find(item => item.kind === 'table')
  const coords = [[16, 90], [39, 95], [64, 83], [82, 91]]
  const position = (slot, dx = 0, dy = 0) => `left:${coords[slot][0] + dx}%;top:${coords[slot][1] + dy}%`
  const heldObj = pickedFurniture ? world.objects.find(o => o.id === pickedFurniture) : null
  const food = [{ id: 'basic', kind: 'bun', baked: false }, ...world.food]
  const heldFood = pickedFood ? food.find(f => f.id === pickedFood) : null

  const badgeHtml = heldObj
    ? carryBadge(renderFurnitureFrame(heldObj.kind, heldObj.tint, heldObj.parts, furnitureArt(heldObj.kind, heldObj.tint, heldObj.parts), partArt), furniture[heldObj.kind], 'unpick')
    : heldFood
    ? carryBadge(renderBreadFrame(heldFood.kind, heldFood.baked, heldFood.filling, heldFood.topping, breadArt(heldFood.kind, heldFood.baked, heldFood.filling, heldFood.topping)), breads[heldFood.kind], 'unpickFood')
    : ''

  const slots = coords.map((_, slot) => {
    const item = active.find(object => object.slot === slot)
    if (pickedFurniture) {
      const isSelf = item?.id === pickedFurniture
      const isSwap = Boolean(item && !isSelf)
      const slotArt = item
        ? `<span class="slot-art">${renderFurnitureFrame(item.kind, item.tint, item.parts, furnitureArt(item.kind, item.tint, item.parts), partArt)}${isSwap ? `<span class="slot-action-badge swap-badge" aria-hidden="true">${icon('swap')}</span>` : ''}</span>`
        : `<span class="slot-drop-cue" aria-hidden="true">${icon('drop')}</span>`
      const label = isSwap ? `${furniture[item.kind]}と いれかえる` : `ここに おく ${slot + 1}`
      return `<div class="home-slot target ${item ? 'has-furniture ' : ''}${isSwap ? 'is-swap' : 'is-empty-target'}" style="${position(slot)}" data-slot="${slot}" data-drop="home" data-value="${slot}">
        ${button('place', label, slotArt, 'token destination' + (isSelf ? ' is-self' : ''), String(slot))}
      </div>`
    }
    return `<div class="home-slot ${item ? 'has-furniture ' : ''}${isFreshSettle('home-' + slot) ? 'just-settled' : ''}" style="${position(slot)}" data-slot="${slot}" data-drop="home" data-value="${slot}">
      ${item ? objectButton(item, 'homeItem', 'on-floor')
        : button('place', `あいている ばしょ ${slot + 1}`, `<span class="slot-vacant-dot" aria-hidden="true">${icon('drop')}</span>`, 'token vacant', String(slot))}
    </div>`
  }).join('')

  const npc = `<div class="home-friend stage-animal-alive ${seat ? 'sitting' : ''}" style="${seat ? position(seat.slot, 0, -10) : 'left:52%;top:90%'}">
    ${reaction === 'eat' || reaction === 'friend' ? reactionBubble(reaction) : ''}
    ${button('friend', 'ねこさん', renderAnimalFrame('cat', { happy: reaction === 'eat' || reaction === 'friend', fallbackSvg: animalArt('cat') }), 'token ' + (reaction === 'eat' ? 'nibble' : reaction === 'friend' ? 'wave' : ''))}
  </div>`

  const plateHtml = table && (world.plate || pickedFood)
    ? `<div class="table-plate ${pickedFood ? 'is-guided' : ''} ${isFreshSettle('home-plate') ? 'just-settled' : ''}" style="${position(table.slot, 0, -21)}">
      ${button('plate', pickedFood ? 'テーブルに おく' : 'パンのおさら',
        world.plate ? renderBreadFrame(world.plate.kind, world.plate.baked, world.plate.filling, world.plate.topping, breadArt(world.plate.kind, world.plate.baked, world.plate.filling, world.plate.topping)) : icon('drop'),
        'token plate-button ' + (pickedFood ? 'destination' : ''))}
    </div>` : ''

  const lampKey = world.lamp ? 'prop:lamp-on' : 'prop:lamp-off'
  const hasLampArt = hasExternalAsset(lampKey)

  const room = `${badgeHtml}
  <div class="window-area">${button('curtain', world.curtain ? 'カーテンを あける' : 'カーテンを しめる', windowArt(world.curtain), 'window-button')}</div>
  <div class="home-shared" aria-label="かざりだな"><div class="shelf-ledge" aria-hidden="true"></div>${worldDisplay(world, 'home', venuePlay)}</div>
  <div class="lamp-area">${button('lamp', world.lamp ? 'あかりを けす' : 'あかりを つける', renderPropFrame(lampKey, icon('lamp'), 'center', 'lamp-prop'), 'lamp-button' + (hasLampArt ? ' has-prop-art' : ''))}</div>
  <div class="rug" aria-hidden="true"></div>
  ${slots}${npc}${plateHtml}
  ${!pickedFurniture && active.some(item => item.kind === 'chair') ? `<div class="seat-action">${chip('seat', seat ? 'たつ' : 'すわる', 'bench', '', `aria-pressed="${Boolean(seat)}"`, 'icon-only')}</div>` : ''}`

  const reserve = world.objects.filter(item => item.slot === null)
  const needsTable = Boolean(pickedFood && !table)
  const dock = `<div class="dock-row">
    <div class="tray-scroll food-tray" aria-label="パン">${food.map(item =>
      button('pickFood', breads[item.kind], renderBreadFrame(item.kind, item.baked, 'filling' in item ? item.filling : undefined, 'topping' in item ? item.topping : undefined, breadArt(item.kind, item.baked, 'filling' in item ? item.filling : undefined, 'topping' in item ? item.topping : undefined)),
        'token ' + (pickedFood === item.id ? 'selected' : ''), item.id, `aria-pressed="${pickedFood === item.id}"`)
    ).join('')}</div>
    ${pickedFood && table ? chip('plate', 'おさらへ', 'tray', '', '', 'is-guided icon-only') : world.plate ? chip('feed', 'あげる', 'feed', '', '', 'is-guided icon-only') : ''}
    ${townPalette(world, 'home', venuePlay)}
  </div>
  ${reserve.length ? `<div class="tray-scroll furniture-stock" aria-label="しまっている かぐ">${reserve.map(item =>
    objectButton(item, 'pickFurniture', '', needsTable && item.kind === 'table' ? 'is-guided' : '')
  ).join('')}</div>` : ''}`
  return roomFrame(room + storyPanel(venuePlay), dock, 'home', 'MY COTTAGE')
}

function bakeryScene() {
  const done = order?.phase === 'done'
  const exhibit = order && (order.phase === 'observe' || order.peekUntil === 0 || order.support > 0 || done)
  const options = order ? visibleOptions(order) : Object.keys(breads)
  const trayCount = [0, 1, 2].filter(i => tray[i] !== undefined).length
  const trayFull = trayCount >= 3
  const foodCount = world.food.length + (world.plate && world.plate.id !== 'basic' ? 1 : 0)
  const foodFull = foodCount >= 24

  const shelf = `<div class="bread-shelf">${options.map(kind => button('bread', breads[kind],
    order ? renderStimulusFrame('bread:' + kind, breadArt(kind), 'food', 'memory') : renderBreadFrame(kind, false, undefined, undefined, breadArt(kind)),
    'token ' + (!order && bread === kind ? 'selected' : '') + (order && order.support >= 2 && order.targets.includes(kind) && !order.chosen.includes(kind) ? ' glow' : ''),
    kind, order && (order.phase === 'observe' || done || order.chosen.includes(kind)) ? 'disabled' : (order ? '' : `aria-pressed="${bread === kind}"`))).join('')}</div>`

  const ovenKey = baked ? 'prop:oven-baked' : 'prop:oven-idle'
  const hasOvenArt = hasExternalAsset(ovenKey)
  const bakedBreadHtml = renderBreadFrame(bread, true, ingredient(), topping, breadArt(bread, true, ingredient(), topping))
  const ovenInner = hasOvenArt
    ? `<div class="oven-door ${baked ? 'is-baked' : ''} has-prop-art">${renderPropFrame(ovenKey, '', 'center-bottom', 'oven-prop')}${baked ? `<span class="oven-baked-bread">${bakedBreadHtml}</span>` : ''}</div>`
    : `<div class="oven-door ${baked ? 'is-baked' : ''}">${baked ? bakedBreadHtml : icon('oven')}</div>`

  const ticket = order ? `<div class="order-ticket">
    <strong class="ticket-caption">${done ? 'ありがとう！' : exhibit ? 'このパンを おねがい' : 'おぼえた パンは どれ？'}</strong>
    ${order.phase === 'observe' ? '<div class="preview-timer" aria-hidden="true"><span></span></div>' : ''}
    ${done ? '<div class="done-timer" aria-hidden="true"><span></span></div>' : ''}
    <div class="order-pictures">${exhibit ? order.targets.map(kind =>
      `<div class="${order?.chosen.includes(kind) ? 'matched' : ''}" role="img" aria-label="${breads[kind]}">${renderStimulusFrame('bread:' + kind, breadArt(kind), 'food', 'memory')}</div>`
    ).join('') : `<span class="hidden-order-cue" aria-hidden="true">${icon('eye')}</span>`}</div>
  </div>`
    : `<div class="bakery-oven">${button('bake', 'パンを やく', ovenInner, 'oven-button ' + (!baked ? 'is-guided' : ''))}</div>`

  const trayArt = `<div class="bread-tray ${trayFull ? 'is-full' : ''}">${[0, 1, 2].map((_, i) =>
    button('traySlot', tray[i] ? breads[tray[i].kind] + 'を えらぶ' : 'トレーに おく',
      tray[i] ? renderBreadFrame(tray[i].kind, tray[i].baked, tray[i].filling, tray[i].topping, breadArt(tray[i].kind, tray[i].baked, tray[i].filling, tray[i].topping)) : icon('tray'),
      'token tray-slot ' + (trayFocus === i ? 'selected' : ''), String(i))
  ).join('')}<div class="capacity-dots ${trayFull ? 'is-full' : ''}" aria-label="トレー ${trayCount}/3">${[0,1,2].map(i => `<i class="${i < trayCount ? 'filled' : ''}"></i>`).join('')}</div></div>`

  const content = `<div class="shop-window">${windowArt(false)}</div>
    <div class="merchant ${reaction === 'bear' ? 'wave' : reaction === 'eat' ? 'nibble' : ''}">
      ${reaction === 'bear' || reaction === 'eat' ? reactionBubble(reaction) : ''}
      ${button('bear', 'くまさん', renderAnimalFrame('bear', { happy: reaction === 'bear' || reaction === 'eat', fallbackSvg: animalArt('bear') }), 'token')}
    </div>
    ${ticket}${shelf}<div class="worktop"></div>${order ? '' : trayArt}`

  const tools = order ? `<div class="dock-row">
    ${!done ? chip('repeatOrderPrompt', 'きく', 'speaker', '', '', 'voice-repeat icon-only') : ''}
    ${!done ? chip('orderHint', 'ヒント', 'hint', '', order.phase === 'observe' ? 'disabled' : '', `icon-only ${order.support === 1 ? 'is-guided' : ''}`.trim()) : ''}
    ${done
      ? chip('orderExit', 'おへやで あそぶ', 'blocks', '', '', 'primary-chip nav-cue done-next')
      : chip('orderExit', 'じゆうあそび', 'blocks', '', '', 'freeplay-switch nav-cue')}
  </div>`
    : `<div class="dock-row">
      ${chip('trayAdd', 'トレーへ', 'tray', '', '', `icon-only ${trayFull ? 'is-dimmed' : ''}`.trim())}
      ${button('topping', 'ごま', playArt('seed'), 'chip icon-only ' + (topping === 'seeds' ? 'selected' : ''), 'seeds', 'aria-pressed="' + (topping === 'seeds') + '"')}
      ${button('topping', 'ベリー', playArt('apple'), 'chip icon-only ' + (topping === 'berries' ? 'selected' : ''), 'berries', 'aria-pressed="' + (topping === 'berries') + '"')}
      ${chip('carry', foodFull ? 'かご まんぱい' : 'かごへ', 'basket', '', '', `icon-only ${trayFull && !foodFull ? 'is-guided' : foodFull ? 'is-full-chip' : ''}`.trim())}
      ${chip('give', 'あげる', 'feed', '', '', 'icon-only')}
      <button type="button" data-act="order" class="chip activity-chip icon-only" aria-label="ちゅうもん"><span class="activity-host-badge" aria-hidden="true">${renderAnimalFrame('bear', { fallbackSvg: animalArt('bear') })}</span><span class="activity-thumb">${icon('order')}</span><span class="caption">ちゅうもん</span></button>
    </div>`
  const extras = venuePlay.choice ? `<div class="bakery-ingredient" aria-label="パンの なかみ">${playArt(venuePlay.choice)}</div>` : ''
  const footerExtras = order ? '' : `<div class="venue-footer-bar">${taskMenu('bakery')}${townPalette(world, 'bakery', venuePlay)}</div>`
  return roomFrame(content + extras, tools + footerExtras, 'bakery', 'BEAR’S BAKERY', !!order)
}

function shopScene() {
  const fullFurniture = world.objects.length >= 16
  const badgeHtml = part ? carryBadge(renderPartFrame(part, tint, partArt(part, tint)), shapes[part], 'unpickPart') : ''

  const cells = build.cells.map((shape, index) => {
    const outline = build.expected[index]
    const isDropTarget = Boolean(part && (!build.recipe || !shape))
    const cellFeedback = isFreshSettle('cell-' + index) ? ' just-settled' : isFreshSettle('cell-nudge-' + index) ? ' gentle-nudge' : ''
    return `<div class="assembly-cell ${build.support > 1 && !shape && outline ? 'glow' : ''} ${isDropTarget ? 'is-target' : ''}${cellFeedback}" data-drop="part" data-value="${index}">
      ${button('cell', shape ? shapes[shape] + 'を えらぶ' : `ここに おく ${index + 1}`,
        shape ? renderPartFrame(shape, tint, partArt(shape, tint)) : outline ? renderPartFrame(outline, tint, partArt(outline, tint)) : icon('drop'),
        'token ' + (shape ? 'filled' : 'outline') + (index === fromCell ? ' selected' : '') + (isDropTarget && !shape ? ' destination' : ''),
        String(index), shape && !build.recipe ? 'data-drag="cell"' : '')}
    </div>`
  }).join('')

  const parts = build.options.map(shape =>
    button('part', shapes[shape], renderPartFrame(shape, tint, partArt(shape, tint)),
      'token ' + (part === shape && fromCell === null ? 'selected' : ''),
      shape, `data-drag="part" aria-pressed="${part === shape && fromCell === null}"`)
  ).join('')

  const colors = `<div class="color-swatch-bar" role="group" aria-label="ぬる いろ">${Object.keys(palette).map(color => {
    const active = tint === color
    return `<button type="button" data-act="tint" data-value="${color}" class="paint ${active ? 'selected' : ''}" aria-label="${colorNames[color]}" aria-pressed="${active}"><i style="--paint:${palette[color]}">${active ? icon('check') : ''}</i><span class="caption">${colorNames[color]}</span></button>`
  }).join('')}</div>`

  const products = ['sculpture', 'chair', 'table', 'shelf'].map(kind =>
    button('product', furniture[kind] + 'に する', renderFurnitureFrame(kind, tint, build.cells, furnitureArt(kind, tint, build.cells), partArt),
      'token ' + (freeProduct === kind ? 'selected' : ''), kind, `aria-pressed="${freeProduct === kind}"`)
  ).join('')

  const models = `<div class="models" aria-label="みほん">${Object.keys(recipes).map(recipe =>
    button('recipe', furniture[recipe] + 'の みほん', renderFurnitureFrame(recipe, tint, null, furnitureArt(recipe, tint), partArt),
      'token ' + (build.recipe === recipe ? 'selected' : ''), recipe, `aria-pressed="${build.recipe === recipe}"`)
  ).join('')}</div>`

  const ready = build.recipe ? build.cells.every(Boolean) : build.cells.some(Boolean)
  const content = `${badgeHtml}<div class="shop-window">${windowArt(false)}</div><div class="tool-rack" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="merchant ${reaction === 'beaver' ? 'wave' : ''}">
    ${reaction === 'beaver' ? reactionBubble('beaver') : ''}
    ${button('beaver', 'ビーバーさん', renderAnimalFrame('beaver', { happy: reaction === 'beaver', fallbackSvg: animalArt('beaver') }), 'token')}
  </div>${models}
  <div class="worktop"></div><div class="assembly">${cells}</div>`

  const dock = `<div class="dock-row"><div class="parts">${parts}</div>${colors}</div>
  <div class="dock-row">
    ${build.recipe ? chip('freeBuild', 'じゆうに つくる', 'blocks', '', '', 'freeplay-switch nav-cue') + chip('repeatBuildPrompt', 'きく', 'speaker', '', '', 'voice-repeat icon-only') + chip('buildHint', 'ヒント', 'hint', '', ready ? 'disabled' : '', 'icon-only') : ''}
    ${!build.recipe && ready ? `<div class="products" aria-label="つくる もの">${products}</div>` : ''}
    ${chip('complete', fullFurniture ? 'かぐ まんぱい (16/16)' : 'できた！ もちかえる', 'check', '', ready ? '' : 'disabled', `icon-only ${ready && !fullFurniture ? 'primary-chip is-guided' : fullFurniture ? 'is-full-chip' : ''}`.trim())}
  </div>`
  return roomFrame(content, dock, 'shop', 'BEAVER’S WORKSHOP', !!build.recipe)
}

function endScene() {
  const expired = sessionExpired()
  const outfit = world.town.outfit
  return `<main class="end-shell" tabindex="-1">${townScene(false, 'end')}
  <div class="title-tools">${chip('gate', 'おとな', 'adult', '', '', 'adult-chip')}${developerBuild ? chip('developer', '開発', 'order') : ''}</div>
  <section class="pick-card ending">
    <div class="goodbye stage-animal-alive">${renderAnimalFrame(world.player ?? 'rabbit', { outfit, happy: true, fallbackSvg: animalOutfitSvg(world.player ?? 'rabbit', outfit) })}</div>
    <h1>また あそぼうね</h1>
    <p>${persistenceError ? 'おとなの ひとを よんでね' : expired ? 'じかんに なったよ。おうちは そのまま まっているよ' : 'おうちは そのまま まっているよ'}</p>
    ${expired
      ? `<p class="ending-note">もういちど あそぶときは おとなの ひとと ひらいてね</p>${chip('gate', 'おとなの ひとと タイトルへ', 'adult', 'renew', '', 'end-action')}`
      : chip('title', 'タイトルへ', 'back', '', '', 'primary-chip nav-cue end-action')}
    <small class="ending-brand">こもりっぽ · Tovrinea Studio</small>
  </section></main>`
}

function selectField(label, key, values) {
  return `<label>${label}<select name="${key}">${values.map(([value, name]) => `<option value="${value}" ${String(world.settings[key]) === String(value) ? 'selected' : ''}>${name}</option>`).join('')}</select></label>`
}

function overlay() {
  if (panel === 'gate') return `<div class="overlay"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="gate-title"><h2 id="gate-title">保護者の方へ</h2>
    <form id="gate-form"><label for="answer">計算の答えを入力してください</label><p class="equation">${gateQuestion}</p>
    <input id="answer" type="text" inputmode="numeric" autocomplete="off" maxlength="2" required><button type="submit" class="plain">${gateTarget === 'renew' ? 'タイトルへ戻る' : '開く'}</button>
    <p role="status">${gateNote}</p></form>${chip('closePanel', 'もどる', 'back')}</section></div>`
  if (panel === 'developer' && developerBuild) return developerOverlay()
  if (panel === 'restore') return restoreOverlay()
  if (panel === 'confirmClearHistory') return `<div class="overlay"><section class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="clear-hist-title"><h2 id="clear-hist-title">活動履歴を消去しますか？</h2><p>保存されている最近の活動履歴のみを消去します。家具や設定は残ります。</p><div class="dialog-actions"><button type="button" class="plain" data-act="parent">キャンセル</button><button type="button" class="plain danger" data-act="clearHistoryConfirm">消去する</button></div></section></div>`
  if (panel === 'confirmClearAdapt') return `<div class="overlay"><section class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="clear-adapt-title"><h2 id="clear-adapt-title">課題の調整記録を初期化しますか？</h2><p>難易度自動調整のための直近5回記録を初期状態に戻します。</p><div class="dialog-actions"><button type="button" class="plain" data-act="parent">キャンセル</button><button type="button" class="plain danger" data-act="clearAdaptConfirm">初期化する</button></div></section></div>`
  if (panel === 'reset') return `<div class="overlay"><section class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="reset-title"><h2 id="reset-title">保存データを消去しますか？</h2><p>家具やパン、配置、保護者設定が初期状態に戻ります。</p><div class="dialog-actions"><button type="button" class="plain" data-act="parent">キャンセル</button><button type="button" class="plain danger" data-act="resetConfirm">消去する</button></div></section></div>`
  if (panel === 'parent') return `<div class="overlay"><section class="dialog parent" role="dialog" aria-modal="true" aria-labelledby="parent-title"><div class="parent-header"><h2 id="parent-title">保護者の設定</h2>${chip('closePanel', 'もどる', 'back')}</div>
    ${sessionExpired() ? `<div class="parent-renew-banner"><p>今回の利用時間が終了しています。タイトル画面へ戻って新しく遊び始めることができます。</p>${chip('renew', '新しい利用時間でタイトルへ戻る', 'play', '', '', 'primary-chip')}</div>` : ''}
    <fieldset><legend>利用時間とあそび</legend>
    ${selectField('利用時間', 'minutes', [5, 10, 15, 20, 30].map(n => [n, n + '分']))}
    ${selectField('パン屋の注文', 'mode', [['match', '見本を見て選ぶ'], ['memory', '短く見て覚える'], ['pair', '2種類を選ぶ']])}
    <label><input name="advanced" type="checkbox" ${world.settings.advanced ? 'checked' : ''}>工房の見本に、使わない部品も出す</label>
    <label><input name="reduce" type="checkbox" ${world.settings.reduce ? 'checked' : ''}>動きを少なくする</label>
    <p>利用時間は開始からの経過時間です。画面を閉じたり別のアプリに切り替えたりした時間も含みます。</p></fieldset>
    <fieldset><legend>音量</legend>${[['music', 'BGM'], ['effects', '効果音'], ['voice', '説明音声']].map(([key, label]) => `<label>${label}<input name="${key}" type="range" min="0" max="100" value="${world.settings[key]}"><output>${world.settings[key]}</output></label>`).join('')}
    <p>日本語の端末内音声が利用できる場合に、短い説明を読み上げます。</p></fieldset>
    <section><h3>こもりっぽ ～ちいさなどうぶつの街～ について</h3><p>暮らすことそのものが、学びになる。子どもには夢中になれる遊びを。保護者には安心して渡せる時間を。</p><p>パン屋は見比べや短期記憶、工房は形の対応や組み立て、おうちは配置やごっこ遊びを経験できる場所です。プレイ結果による発達評価や学習効果の判定は行いません。</p></section>
    ${parentTownSettings()}<section><h3>端末内の保存データ</h3><p role="status">${persistenceError || '家具、食品、配置、設定をこのブラウザに保存します。'}</p><button type="button" class="plain" data-act="reset">保存データを消去…</button></section>
    <div class="parent-footer">${playing() ? chip('parentFinish', 'いま遊びを終える', 'stop') : ''}${sessionExpired() ? chip('renew', '新しい利用時間でタイトルへ戻る', 'play', '', '', 'primary-chip') : ''}</div></section></div>`
  return ''
}

function render() {
  const focus = document.activeElement instanceof HTMLElement && app.contains(document.activeElement) ? document.activeElement : null
  const previousScroll = [...app.querySelectorAll('.tray-scroll,.dialog,.shared-items')].map(element => [element.scrollLeft, element.scrollTop])
  const content = screen === 'title' ? titleScene()
    : screen === 'choose' ? chooseScene()
    : screen === 'town'
      ? `<main class="town-shell" tabindex="-1">${header(districts[district].label, 'Komorippo')}<div class="town-stage">${townScene(true)}</div>${districtNav()}</main>`
    : screen === 'home' ? homeScene()
    : screen === 'bakery' ? (trial ? '<main class="venue venue-bakery" tabindex="-1">' + header(places.bakery, 'BEAR’S BAKERY') + renderTrial(trial, reaction, 'bg:bakery') + '</main>' : bakeryScene())
    : screen === 'shop' ? shopScene()
    : Object.hasOwn(venues, screen) ? venueScene(screen, world, venuePlay, trial, header(venues[screen].name, 'Komorippo'), reaction)
    : endScene()
  app.classList.toggle('reduced', world.settings.reduce)
  app.classList.toggle('is-focused-task', Boolean(trial || order || build.recipe))
  const entering = Date.now() < sceneEnterUntil
  app.innerHTML = `<div class="game-frame ${entering ? 'scene-enter' : ''}" ${panel ? 'inert' : ''}>${content}
  <div id="session-note" class="session-note" role="status" ${!notice || !playing() ? 'hidden' : ''}>${playing() && notice ? icon('moon') + '<span>' + notice + '</span>' : ''}</div>
  <div class="feedback" role="status" ${note ? '' : 'hidden'}>${note}</div></div>${overlay()}`
  syncPresentation()
  app.querySelectorAll('.tray-scroll,.dialog,.shared-items').forEach((element, i) => {
    if (previousScroll[i]) [element.scrollLeft, element.scrollTop] = previousScroll[i]
  })
  if (focus?.dataset.act) {
    const scope = panel ? '.overlay' : '.game-frame'
    const equivalent = [...app.querySelectorAll(scope + ' [data-act]')].find(element =>
      element.dataset.act === focus.dataset.act && element.dataset.value === focus.dataset.value)
    equivalent?.focus({ preventScroll: true })
  }
}

function addFood(kind, isBaked, filling, decoration) {
  if (world.food.length + (world.plate && world.plate.id !== 'basic' ? 1 : 0) >= 24) return false
  world.food.push({ id: id('bread'), kind, baked: isBaked, ...(filling ? { filling } : {}), ...(decoration ? { topping: decoration } : {}) })
  return true
}
function placePart(index) {
  if (!part || !Number.isInteger(index) || index < 0 || index >= build.cells.length) return
  if (build.recipe && (build.cells[index] || part !== build.expected[index])) {
    build.support = Math.min(3, build.support + 1)
    note = 'かたちを くらべてみよう'
    markSettle('cell-nudge-' + index)
    playSfx(world.settings, 'gentle-limit')
    return
  }
  if (fromCell !== null) build.cells[fromCell] = build.cells[index]
  build.cells[index] = part
  part = null
  fromCell = null
  markSettle('cell-' + index)
  playSfx(world.settings, 'wood-place')
}
function feed() {
  if (!world.plate) {
    note = 'パンを おさらに のせよう'
    playSfx(world.settings, 'gentle-limit')
    return
  }
  world.plate = null
  react('eat')
  note = 'いただきます！'
  playSocialSfx(world.settings, 'eat')
  save()
}
function toggleSeat(preferred) {
  const chair = preferred ?? world.objects.find(item => item.kind === 'chair' && item.slot !== null && item.id !== 'base-chair')
    ?? world.objects.find(item => item.kind === 'chair' && item.slot !== null)
  if (!chair) return
  world.seated = world.seated === chair.id ? null : chair.id
  react('friend')
  playSfx(world.settings, 'wood-place')
  playSocialSfx(world.settings, world.seated ? 'greet' : 'rest')
  save()
}
function act(action, value) {
  if (panel && !['closePanel','parent','reset','resetConfirm','parentFinish','renew','backup','restore','clearHistory','clearHistoryConfirm','clearAdapt','clearAdaptConfirm','devVisit','devTrial','devClock'].includes(action)) return
  if (playing() && sessionExpired() && action !== 'renew') return finish(true)
  note = ''
  if (leftForNewActivity(action)) return
  if (handleTownAction(action, value)) { render(); return }
  switch (action) {
    case 'title': playSfx(world.settings, 'door-enter'); return go('title')
    case 'start': return start()
    case 'choose': return begin(value)
    case 'town': playSfx(world.settings, 'door-enter'); return go('town')
    case 'finish': return finish(false)
    case 'parentFinish': return finish(true)
    case 'gate': return openGate(value || 'parent')
    case 'closePanel':
      importGeneration++
      importWorld = null
      panel = null
      gateTarget = 'parent'
      render()
      app.querySelector('[data-act="gate"]')?.focus()
      return
    case 'parent': panel = 'parent'; break
    case 'reset': panel = 'reset'; break
    case 'resetConfirm':
      try {
        localStorage.removeItem(saveKey)
        persistenceError = ''
        incompatible = false
      } catch {
        persistenceError = '保存データを消去できませんでした。'
        panel = 'parent'
        break
      }
      world = newWorld()
      tray = []
      trayFocus = null
      bench = false
      notice = ''
      armed = false
      music(() => world.settings, false)
      panel = null
      return go('title')
    case 'renew':
      return renewToTitle()
    case 'visit': {
      if (travel || !(Object.hasOwn(places, value) || Object.hasOwn(venues, value))) return
      const place = value
      travel = place
      bench = false
      playSfx(world.settings, 'door-enter')
      render()
      setTimeout(() => {
        if (screen === 'town' && travel === place && !panel) {
          if (sessionExpired()) finish(true)
          else go(place, { autoPlay: true })
        } else if (travel === place) {
          travel = null
          render()
        }
      }, world.settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 510)
      return
    }
    case 'react':
      react(value)
      playSfx(world.settings, value === 'flowers' ? 'flower-bloom' : 'leaf-rustle')
      break
    case 'wave':
      react(value)
      playSocialSfx(world.settings, 'greet')
      break
    case 'bench':
      bench = !bench
      react('neighbor')
      playSfx(world.settings, 'wood-place')
      playSocialSfx(world.settings, bench ? 'rest' : 'greet')
      break
    case 'lamp':
      world.lamp = !world.lamp
      playSfx(world.settings, 'lamp-click')
      save()
      break
    case 'curtain':
      world.curtain = !world.curtain
      playSfx(world.settings, 'curtain-swish')
      save()
      break
    case 'seat': toggleSeat(); break
    case 'friend':
      if (world.plate) feed()
      else {
        react('friend')
        playSocialSfx(world.settings, 'greet')
      }
      break
    case 'feed': feed(); break
    case 'pickFood':
      pickedFood = pickedFood === value ? null : value
      pickedFurniture = null
      playSfx(world.settings, pickedFood ? 'ui-select' : 'ui-cancel')
      note = pickedFood ? 'おさらに のせよう' : ''
      break
    case 'unpickFood':
      pickedFood = null
      playSfx(world.settings, 'ui-cancel')
      break
    case 'plate':
      if (pickedFood) {
        if (setPlate(world, pickedFood)) {
          pickedFood = null
          markSettle('home-plate')
          playSfx(world.settings, 'plate-set')
          save()
        } else {
          note = 'テーブルを おこう'
          playSfx(world.settings, 'gentle-limit')
        }
      } else if (world.plate) feed()
      break
    case 'homeItem': {
      const item = world.objects.find(object => object.id === value)
      if (!item) return
      pickedFurniture = pickedFurniture === value ? null : value
      pickedFood = null
      playSfx(world.settings, pickedFurniture ? 'wood-pick' : 'ui-cancel')
      note = pickedFurniture ? 'おきたい ばしょを さわってね' : ''
      break
    }
    case 'pickFurniture':
      pickedFurniture = pickedFurniture === value ? null : value
      pickedFood = null
      playSfx(world.settings, pickedFurniture ? 'wood-pick' : 'ui-cancel')
      break
    case 'unpick': pickedFurniture = null; playSfx(world.settings, 'ui-cancel'); break
    case 'unpickPart': part = null; fromCell = null; playSfx(world.settings, 'ui-cancel'); break
    case 'place':
      if (pickedFurniture) {
        const slotIndex = Number(value)
        moveObject(world, pickedFurniture, slotIndex)
        pickedFurniture = null
        markSettle('home-' + slotIndex)
        playSfx(world.settings, 'wood-place')
        save()
      }
      break
    case 'bread': {
      const kind = value
      if (!order) {
        bread = kind
        baked = false
        trayFocus = null
        playSfx(world.settings, 'dough-pat')
        break
      }
      if (Date.now() < orderGuardUntil) return
      giveBread(order, kind)
      if (order.phase === 'done') {
        for (const target of order.targets) addFood(target, false)
        orderDoneAt = Date.now() + 2500
        react('bear')
        save()
        playSfx(world.settings, 'task-done')
        speak(world.settings, 'パンを ありがとう')
      } else if (order.phase === 'support') {
        playSfx(world.settings, 'task-ack')
        speak(world.settings, 'みほんと くらべてみよう')
      } else {
        playSfx(world.settings, 'task-step')
      }
      break
    }
    case 'traySlot': {
      const index = Number(value)
      const entry = tray[index]
      if (entry && trayFocus === index) {
        delete tray[index]
        trayFocus = null
        playSfx(world.settings, 'ui-cancel')
      } else if (entry) {
        bread = entry.kind
        baked = entry.baked
        venuePlay.choice = entry.filling ?? ''
        topping = entry.topping
        trayFocus = index
        playSfx(world.settings, 'ui-select')
      } else {
        tray[index] = { kind: bread, baked, filling: ingredient(), topping }
        trayFocus = index
        playSfx(world.settings, 'plate-set')
      }
      break
    }
    case 'trayAdd': {
      const index = [0, 1, 2].find(slot => tray[slot] === undefined)
      if (index !== undefined) {
        tray[index] = { kind: bread, baked, filling: ingredient(), topping }
        trayFocus = index
        playSfx(world.settings, 'plate-set')
      } else {
        note = 'トレーの パンを かごへ うつそう'
        playSfx(world.settings, 'gentle-limit')
      }
      break
    }
    case 'topping':
      topping = topping === value ? undefined : value === 'seeds' ? 'seeds' : 'berries'
      if (trayFocus !== null && tray[trayFocus]) tray[trayFocus].topping = topping
      playSfx(world.settings, topping ? 'topping-sprinkle' : 'ui-cancel')
      break
    case 'bake':
      baked = true
      if (trayFocus !== null && tray[trayFocus]) tray[trayFocus] = { kind: bread, baked: true, filling: ingredient(), topping }
      playSfx(world.settings, 'oven-bake')
      note = 'パンが やけたよ'
      break
    case 'carry': {
      let stored = 0
      if (tray.some(Boolean)) {
        tray.forEach((entry, index) => {
          if (entry && addFood(entry.kind, entry.baked, entry.filling, entry.topping)) {
            delete tray[index]
            stored++
          }
        })
        trayFocus = null
      } else if (addFood(bread, baked, ingredient(), topping)) stored++
      playSfx(world.settings, stored ? 'basket-put' : 'gentle-limit')
      note = stored ? 'おうちで パンを たべられるよ' : 'かごが いっぱい。おうちで たべよう'
      save()
      break
    }
    case 'bear':
      react('bear')
      playSocialSfx(world.settings, 'greet')
      break
    case 'give':
      if (trayFocus !== null) delete tray[trayFocus]
      trayFocus = null
      react('eat')
      playSocialSfx(world.settings, 'eat')
      note = 'くまさん、いただきます！'
      break
    case 'order':
      order = newOrder(world.settings.mode, Date.now())
      orderDoneAt = 0
      speak(world.settings, 'みほんの パンを えらんでね')
      break
    case 'repeatOrderPrompt':
      if (order && order.phase !== 'done') {
        speak(world.settings, order.phase === 'observe' || order.peekUntil === 0 || order.support > 0 ? 'みほんの パンを えらんでね' : 'おぼえた パンは どれ？')
      }
      break
    case 'orderExit':
      order = null
      orderDoneAt = 0
      stopVoice()
      break
    case 'orderHint':
      if (!order || order.phase === 'done' || order.phase === 'observe') return
      if (order.support >= 3) {
        const sample = order.targets.find(kind => !order?.chosen.includes(kind))
        if (sample) return act('bread', sample)
      }
      order.support++
      order.phase = 'support'
      playSfx(world.settings, 'task-hint')
      note = 'みほんを みてみよう'
      speak(world.settings, note)
      break
    case 'beaver':
      react('beaver')
      playSocialSfx(world.settings, 'greet')
      break
    case 'tint': tint = value; break
    case 'product': freeProduct = value; break
    case 'recipe': {
      const recipe = value
      const expected = recipes[recipe]
      if (!expected) return
      build = {
        recipe, expected, cells: expected.map(() => null), support: 0,
        options: world.settings.advanced ? [...freeBuild().options] : [...expected].reverse()
      }
      part = null
      fromCell = null
      speak(world.settings, 'おなじ かたちの ばしょに おこう')
      break
    }
    case 'repeatBuildPrompt':
      if (build.recipe) speak(world.settings, 'おなじ かたちの ばしょに おこう')
      break
    case 'freeBuild':
      freeProduct = 'sculpture'
      build = freeBuild()
      part = null
      fromCell = null
      stopVoice()
      break
    case 'part':
      part = part === value && fromCell === null ? null : value
      fromCell = null
      playSfx(world.settings, part ? 'wood-pick' : 'ui-cancel')
      break
    case 'cell': {
      const index = Number(value)
      if (part) placePart(index)
      else if (!build.recipe && build.cells[index]) {
        part = build.cells[index]
        fromCell = index
        playSfx(world.settings, 'wood-pick')
      }
      break
    }
    case 'buildHint': {
      build.support = Math.min(3, build.support + 1)
      const first = build.cells.findIndex(cell => !cell)
      if (first < 0) return
      if (build.support >= 3) {
        part = build.expected[first]
        fromCell = null
        placePart(first)
        note = 'こうやって おけるよ'
      } else {
        playSfx(world.settings, 'task-hint')
        note = 'わくと おなじ かたちを さがそう'
      }
      speak(world.settings, note)
      break
    }
    case 'complete': {
      if (build.recipe ? !build.cells.every(Boolean) : !build.cells.some(Boolean)) return
      if (world.objects.length >= 16) {
        note = 'かぐが いっぱい。いまある かぐで あそぼう'
        playSfx(world.settings, 'gentle-limit')
        break
      }
      world.objects.push({
        id: id('furniture'), kind: build.recipe || (matchesBuiltFurniture(freeProduct) ? freeProduct : 'sculpture'), tint, slot: null,
        ...(build.recipe ? {} : { parts: [...build.cells] })
      })
      build = freeBuild()
      part = null
      fromCell = null
      react('beaver')
      freeProduct = 'sculpture'
      note = 'おうちに かざろう'
      save()
      playSfx(world.settings, 'wood-complete')
      playSocialSfx(world.settings, 'happy')
      break
    }
    default: return
  }
  render()
}

app.addEventListener('click', event => {
  const target = event.target.closest('[data-act]')
  const now = Date.now()
  if (!target || target.disabled || now < suppressClickUntil) return
  touchInteraction(false)
  const action = target.dataset.act ?? ''
  const value = target.dataset.value ?? ''
  // Motor-bounce protection: prevent accidental double-tap on discrete state-mutating actions
  if (DEBOUNCED_ACTIONS.has(action)) {
    const stampKey = action + ':' + value
    if (lastMutateStamp.key === stampKey && now - lastMutateStamp.at < 240) return
    lastMutateStamp = { key: stampKey, at: now }
  }
  unlockAudio()
  const listening = trial && activities[trial.id].kind === 'audio' && ['hear','answer','activityHint'].includes(action)
  if (!listening && !SELF_VOICED_ACTIONS.has(action)) playSfx(world.settings, 'ui-tap')
  act(action, value)
})
app.addEventListener('submit', event => {
  if (panel !== 'gate' || event.target.id !== 'gate-form') return
  event.preventDefault()
  if (Number(app.querySelector('#answer')?.value) === gateAnswer) {
    if (gateTarget === 'renew') {
      renewToTitle()
      return
    }
    panel = 'parent'
    render()
    app.querySelector('.parent-header button')?.focus()
  } else {
    gateNote = '答えをもう一度ご確認ください。'
    playSfx(world.settings, 'gentle-limit')
    render()
    app.querySelector('#answer')?.focus()
  }
})
app.addEventListener('input', event => {
  const input = event.target
  if (panel !== 'parent' || input.type !== 'range') return
  const key = input.name
  world.settings[key] = Number(input.value)
  const output = input.nextElementSibling
  if (output) output.textContent = input.value
  if (key === 'voice' && !world.settings.voice) stopVoice()
  if (key === 'effects' && world.settings.effects === 0 && trial && activities[trial.id].kind === 'audio' && trial.phase !== 'done') {
    trial.audioState = 'unavailable'
    trial.phase = 'preview'
  }
  syncPresentation()
  save()
})
app.addEventListener('change', event => {
  if (panel !== 'parent' && panel !== 'developer') return
  const input = event.target
  if (input.name === 'importTown' && panel === 'parent') {
    const file = input.files?.[0]
    if (file) void readBackup(file)
    return
  }
  if (input.name === 'difficulty') world.town.difficulty = input.value
  if (input.name.startsWith('taskDifficulty:')) {
    const task = input.name.split(':')[1]
    if (input.value === 'global') delete world.town.overrides[task]
    else world.town.overrides[task] = input.value
  }
  if (input.name === 'history') {
    world.town.historyEnabled = input.checked
    if (!input.checked) world.town.history = []
    render()
  }
  switch (input.name) {
    case 'minutes':
      world.settings.minutes = Number(input.value)
      if (world.session && !world.session.ended) world.session.deadline = world.session.started + world.settings.minutes * 60000
      armed = false
      notice = ''
      break
    case 'mode': world.settings.mode = input.value; order = null; break
    case 'advanced': world.settings.advanced = input.checked; build = freeBuild(); part = null; fromCell = null; break
    case 'reduce': world.settings.reduce = input.checked; app.classList.toggle('reduced', input.checked); syncPresentation(); break
    case 'effects': playSfx(world.settings, 'ui-select'); break
    case 'music': syncPresentation(); break
    case 'voice': speak(world.settings, 'こんにちは'); break
  }
  save()
  tick()
})
app.addEventListener('keydown', event => {
  if (!panel) return
  if (event.key === 'Escape') {
    panel = null
    gateTarget = 'parent'
    render()
    app.querySelector('[data-act="gate"]')?.focus()
  }
  if (event.key !== 'Tab') return
  const controls = [...app.querySelectorAll('.dialog button,.dialog input,.dialog select')]
  const first = controls[0]
  const last = controls[controls.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
})

// Toddler-friendly Drag & Drop with 12px tap-stability threshold, upward finger offset, and 42px magnetic snap
function findSnapDropTarget(clientX, clientY, dragType) {
  const wantedDrop = dragType === 'object' ? 'home' : (dragType === 'part' || dragType === 'cell') ? 'part' : ''
  if (!wantedDrop) return null
  const direct = document.elementFromPoint(clientX, clientY)?.closest(`[data-drop="${wantedDrop}"]`)
  if (direct) return direct
  const candidates = [...app.querySelectorAll(`[data-drop="${wantedDrop}"]`)]
  let best = null
  let bestDist = 42
  for (const el of candidates) {
    const r = el.getBoundingClientRect()
    const dx = Math.max(r.left - clientX, 0, clientX - r.right)
    const dy = Math.max(r.top - clientY, 0, clientY - r.bottom)
    const dist = Math.hypot(dx, dy)
    if (dist <= bestDist) {
      bestDist = dist
      best = el
    }
  }
  return best
}

app.addEventListener('pointerdown', event => {
  const element = event.target.closest('[data-drag]')
  if (!element || !event.isPrimary || event.button !== 0) return
  // Preserve horizontal touch swiping in scrollable trays (tap-to-place handles touch cleanly)
  if (element.closest('.tray-scroll') && event.pointerType === 'touch') return
  drag = { element, x: event.clientX, y: event.clientY, pointer: event.pointerId, moved: false, hovered: null }
})
window.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.pointer) return
  if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 12) return
  if (!drag.moved) {
    drag.moved = true
    drag.element.classList.add('is-dragging-source')
    app.classList.add('is-dragging')
    app.dataset.dragKind = drag.element.dataset.drag ?? ''
    drag.ghost = document.createElement('div')
    drag.ghost.className = 'drag-ghost'
    drag.ghost.innerHTML = drag.element.querySelector('.asset-frame')?.outerHTML
      ?? drag.element.querySelector('svg')?.outerHTML ?? ''
    document.body.append(drag.ghost)
  }
  drag.ghost.style.transform = `translate(${event.clientX - 42}px,${event.clientY - 68}px)`
  const snap = findSnapDropTarget(event.clientX, event.clientY, drag.element.dataset.drag)
  if (drag.hovered !== snap) {
    drag.hovered?.classList.remove('is-snap-hover')
    snap?.classList.add('is-snap-hover')
    drag.hovered = snap
  }
})
function pointerEnd(event) {
  if (!drag || event.pointerId !== drag.pointer) return
  const gesture = drag
  drag = null
  gesture.element.classList.remove('is-dragging-source')
  app.classList.remove('is-dragging')
  delete app.dataset.dragKind
  gesture.hovered?.classList.remove('is-snap-hover')
  gesture.ghost?.remove()
  if (!gesture.moved) return
  if (event.type === 'pointercancel' || sessionExpired() || panel) return
  suppressClickUntil = Date.now() + 250
  const hit = findSnapDropTarget(event.clientX, event.clientY, gesture.element.dataset.drag)
  if (!hit) return
  const value = gesture.element.dataset.value
  if (hit.dataset.drop === 'home' && gesture.element.dataset.drag === 'object') {
    pickedFurniture = value
    act('place', hit.dataset.value)
  }
  if (hit.dataset.drop === 'part') {
    if (gesture.element.dataset.drag === 'part') {
      part = value
      fromCell = null
    } else if (gesture.element.dataset.drag === 'cell') {
      fromCell = Number(value)
      part = build.cells[fromCell]
    } else return
    act('cell', hit.dataset.value)
  }
}
window.addEventListener('pointerup', pointerEnd)
window.addEventListener('pointercancel', pointerEnd)

function tick() {
  const now = Date.now()
  const left = remaining(world, now)
  if (left === 0 && screen !== 'end') return finish(true)
  if (!playing()) return
  if (left <= 60000 && !armed) {
    armed = true
    notice = 'もうすぐ おしまい。いまの あそびを かたづけよう'
    const ticker = app.querySelector('#session-note')
    if (ticker) {
      ticker.innerHTML = icon('moon') + '<span>' + notice + '</span>'
      ticker.hidden = false
    }
    playSfx(world.settings, 'ending-notice')
    syncPresentation()
    if (!panel) speak(world.settings, notice)
  } else if (left > 60000) {
    const ticker = app.querySelector('#session-note')
    if (ticker) ticker.hidden = true
  }
  if (trial?.phase === 'preview' && ['memory', 'update'].includes(activities[trial.id].kind) && now >= trial.readyAt) {
    proceedTrial(trial, now)
    trialGuardUntil = now + 260
    touchInteraction(true)
    if (activities[trial.id].kind === 'update') speak(world.settings, activities[trial.id].context ?? '')
    render()
  }
  if (trial?.phase === 'change' && trial.readyAt && now >= trial.readyAt) {
    proceedTrial(trial, now)
    trialGuardUntil = now + 260
    touchInteraction(true)
    speak(world.settings, spokenPromptFor(trial))
    render()
  }
  if (trial?.review && trial.reviewUntil && now >= trial.reviewUntil) {
    trial.review = false
    trial.reviewUntil = 0
    trialGuardUntil = now + 240
    touchInteraction(true)
    render()
  }
  if (trial?.phase === 'done' && trialDoneAt && now >= trialDoneAt && !panel) {
    exitTrial()
    render()
  }
  if (order?.phase === 'observe' && now >= order.peekUntil) {
    order.phase = 'choose'
    orderGuardUntil = now + 260
    touchInteraction(true)
    render()
  }
  if (order?.phase === 'done' && orderDoneAt && now >= orderDoneAt && !panel) {
    order = null
    orderDoneAt = 0
    render()
  }
  // Separated operational idle-guidance (neutral re-prompt ONLY; never highlights answers or fires in free play)
  if (!panel && !document.hidden && !audioPlaying && !voiceIsActive && idlePromptCount < IDLE_MAX_PROMPTS && now - lastInteractionAt >= IDLE_REPROMPT_MS) {
    if (trial && trial.phase === 'respond' && !trial.review && activities[trial.id].kind !== 'audio') {
      idlePromptCount++
      lastInteractionAt = now
      app.querySelector('.voice-repeat')?.classList.add('idle-nudge')
      speak(world.settings, spokenPromptFor(trial))
    } else if (order && order.phase === 'choose') {
      idlePromptCount++
      lastInteractionAt = now
      app.querySelector('.voice-repeat')?.classList.add('idle-nudge')
      speak(world.settings, order.peekUntil === 0 || order.support > 0 ? 'みほんの パンを えらんでね' : 'おぼえた パンは どれ？')
    }
  }
  if (reaction && now >= reactionUntil) {
    reaction = ''
    app.querySelectorAll('.wave,.wiggle,.nibble').forEach(element => element.classList.remove('wave', 'wiggle', 'nibble'))
    app.querySelectorAll('.reaction-bubble').forEach(element => element.remove())
  }
}
window.setInterval(tick, 300)
window.addEventListener('pagehide', () => {
  suspendAudio()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    suspendAudio()
    if (trial && activities[trial.id].kind === 'audio' && audioPlaying) {
      audioGeneration++
      audioPlaying = false
      clearStimulusWindow()
      trial.audioState = 'interrupted'
      trial.phase = 'preview'
    }
    syncPresentation()
  } else {
    resumeAudio(() => world.settings)
    syncPresentation()
    tick()
    if (trial && activities[trial.id].kind === 'audio' && trial.audioState === 'interrupted') render()
  }
})
window.addEventListener('storage', event => {
  if (event.key !== saveKey) return
  try {
    world = event.newValue ? decodeWorld(event.newValue) : newWorld()
    incompatible = false
    persistenceError = ''
    if (sessionExpired()) finish(true)
    else if (!event.newValue) {
      panel = null
      clearStimulusWindow()
      go('title')
    } else render()
  } catch { /* Leave the running game intact if a different revision wrote the key. */ }
})
if (screen === 'end' && world.session) {
  world.session.ended = true
  save()
}
if (developerBuild) panel = 'developer'
render()
if (!developerBuild && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && document.querySelector('link[rel="manifest"]')) {
  offlineStatus = 'オフライン用のファイルを準備中です。'
  const hadController = Boolean(navigator.serviceWorker.controller)
  const verifyCache = () => {
    if (!navigator.serviceWorker.controller) return
    offlineStatus = 'オフライン用のファイルを準備しました。'
    if (panel === 'parent') render()
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    verifyCache()
    try {
      if (hadController && sessionStorage.getItem('lw-sw-build') !== BUILD_ID) {
        sessionStorage.setItem('lw-sw-build', BUILD_ID)
        location.reload()
      }
    } catch { /* ignore storage errors */ }
  })
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then(reg => { reg.update().catch(() => {}); return navigator.serviceWorker.ready }).then(verifyCache)
    .catch(() => { offlineStatus = 'オフライン用のファイルを準備できませんでした。' })
}

function districtNav() {
  return '<nav class="district-nav" aria-label="まちの ちく">' + Object.keys(districts).map(key =>
    button('district', districts[key].label, renderDistrictEmblem(key), 'district-token', key, 'aria-pressed="' + (district === key) + '"')
  ).join('') + '</nav>'
}
function ingredient() {
  return venuePlay.choice === 'apple' || venuePlay.choice === 'carrot' ? venuePlay.choice : undefined
}
function matchesBuiltFurniture(kind) {
  const required = recipes[kind]
  if (!required) return false
  const selected = build.cells.filter(Boolean).sort()
  return selected.join('|') === [...required].sort().join('|')
}
function leftForNewActivity(action) {
  if (!playing() || remaining(world, Date.now()) > 25000) return false
  if (!['activity', 'order', 'recipe', 'start', 'visit', 'ride'].includes(action)) return false
  note = 'もうすぐ おしまい。いまの あそびを かたづけよう'
  render()
  return true
}
function addHistory(place, activity, assist) {
  if (!world.town.historyEnabled) return
  const startTime = world.session?.started ?? Date.now()
  const minutes = Math.min(30, Math.max(0, Math.floor((Date.now() - startTime) / 60000)))
  world.town.history = [...world.town.history, { place, activity, assist, minutes }].slice(-40)
  save()
}
function spokenPromptFor(currentTrial) {
  const data = activities[currentTrial.id]
  if (currentTrial.sorting) return sortingPrompt(currentTrial)
  if (data.kind === 'update' && currentTrial.phase === 'respond') {
    return currentTrial.index ? 'ねこさんの パンを えらぼう' : 'うさぎさんの パンを えらぼう'
  }
  if (data.kind === 'update' && currentTrial.phase === 'change') return data.context ?? data.prompt
  if (data.context && data.kind !== 'update') return data.context + ' ' + data.prompt
  return data.prompt
}
function exitTrial() {
  if (trial?.phase === 'done') {
    if (screen === 'diner' && trial.id === 'tableSet') {
      venuePlay.layout = [...venuePlay.layout.filter(key => key.startsWith('prop-')), 'rabbit', 'cat', 'fox']
    } else if (screen === 'farm' && ['farmCount', 'farmFind'].includes(trial.id)) {
      venuePlay.choice = 'apple'
      venuePlay.stage = 2
    } else if (screen === 'theater' && trial.id === 'stagePlan') {
      venuePlay.layout = [...venuePlay.layout.filter(key => key.startsWith('prop-')), 'boat', 'wave']
    }
  }
  clearStimulusWindow()
  trial = null
  trialDoneAt = 0
  audioGeneration++
  audioPlaying = false
  stopVoice()
}
function startActivity(key) {
  if (venuePlay.arriving) return
  const data = activities[key]
  if (!data || data.place !== screen) return
  order = null
  orderDoneAt = 0
  trialDoneAt = 0
  touchInteraction(true)
  const generation = ++audioGeneration
  audioPlaying = false
  const override = world.town.overrides[key]
  const mode = override ?? world.town.difficulty
  trial = beginTrial(key, mode, world.town.progress[key + ':basic'] ?? [], Date.now())
  if (data.kind === 'audio') {
    trial.audioState = 'idle'
    speak(world.settings, spokenPromptFor(trial))
    // Automatically play the target instrument sound so 3-year-olds never stall waiting to read "おとを きく"
    setTimeout(() => {
      if (generation !== audioGeneration || panel || document.hidden || sessionExpired()) return
      if (!trial || trial.id !== key || trial.phase !== 'preview') return
      audioSample()
      render()
    }, 550)
  } else {
    speak(world.settings, spokenPromptFor(trial))
  }
}
function answerActivity(value) {
  const now = Date.now()
  // Motor-error guard + A09 auditory guard: block answers unless audio stimulus played cleanly
  if (!trial || audioPlaying || trial.review || trial.phase !== 'respond' || now < trialGuardUntil) return
  if (activities[trial.id].kind === 'audio' && trial.audioState !== 'ready') return
  const earlierRule = trial.sorting?.[trial.index]?.rule
  const earlierIndex = trial.index
  const outcome = tryTrial(trial, value)
  if (outcome === 'ignored') return
  if (outcome === 'accepted') {
    if (trial.index !== earlierIndex) {
      trialGuardUntil = now + 240
      touchInteraction(true)
    }
    playSfx(world.settings, 'task-step')
  }
  if (value === 'go' && outcome !== 'support' && activities[trial.id].kind === 'signal') react('train')
  if (outcome === 'support') {
    // Non-reading guidance: rely on pulsing help icon + gentle spoken prompt rather than Japanese text toast
    const kind = activities[trial.id].kind
    if (kind !== 'audio') {
      playSfx(world.settings, 'task-hint')
      speak(world.settings, spokenPromptFor(trial))
    }
  }
  if (outcome === 'accepted' && earlierRule && earlierRule !== trial.sorting?.[trial.index]?.rule) speak(world.settings, sortingPrompt(trial))
  if (outcome === 'done') {
    recordTrial(trial, world.town.progress, world.town.overrides[trial.id] ?? world.town.difficulty)
    addHistory(screen, trial.id, trial.support > 0)
    save()
    trialDoneAt = now + 2500
    clearStimulusWindow()
    playSfx(world.settings, 'task-done')
    speak(world.settings, 'いっしょに できたね')
  }
}
function audioSample() {
  const current = trial
  if (!current || activities[current.id].kind !== 'audio' || audioPlaying) return
  unlockAudio()
  if (!audioReady(world.settings)) {
    current.audioState = 'unavailable'
    current.phase = 'preview'
    note = 'おとが ならないときは じゆうに あそぼう'
    render()
    return
  }
  if (current.phase === 'respond') {
    current.index = 0
    current.chosen = []
    current.support = Math.max(1, current.support)
  }
  stopVoice()
  const generation = ++audioGeneration
  audioPlaying = true
  current.phase = 'preview'
  current.audioState = 'playing'
  syncPresentation()
  current.sample.forEach((key, index) => setTimeout(() => {
    if (generation !== audioGeneration) return
    if (panel || document.hidden || sessionExpired() || !audioReady(world.settings)) {
      audioGeneration++
      audioPlaying = false
      clearStimulusWindow()
      current.audioState = audioReady(world.settings) ? 'interrupted' : 'unavailable'
      current.phase = 'preview'
      render()
      return
    }
    const played = playStimulus(world.settings, key)
    if (!played) {
      audioGeneration++
      audioPlaying = false
      clearStimulusWindow()
      current.audioState = audioReady(world.settings) ? 'interrupted' : 'unavailable'
      current.phase = 'preview'
      render()
    }
  }, 100 + index * 520))
  setTimeout(() => {
    if (generation !== audioGeneration) return
    audioPlaying = false
    if (panel || document.hidden || sessionExpired() || !audioReady(world.settings)) {
      current.audioState = audioReady(world.settings) ? 'interrupted' : 'unavailable'
      current.phase = 'preview'
      render()
      return
    }
    current.audioState = 'ready'
    proceedTrial(current, Date.now())
    trialGuardUntil = Date.now() + 260
    render()
  }, current.sample.length * 520 + 200)
}
function isVenue(value) {
  return Object.hasOwn(venues, value)
}
function handleTownAction(action, value) {
  switch (action) {
    case 'togglePalette':
      venuePlay.paletteOpen = !venuePlay.paletteOpen
      playSfx(world.settings, venuePlay.paletteOpen ? 'basket-open' : 'basket-close')
      return true
    case 'repeatPrompt':
      if (trial && trial.phase !== 'done' && activities[trial.id].kind !== 'audio') {
        // Instruction repeat ONLY — does NOT increment support or reveal hidden memory stimuli
        speak(world.settings, spokenPromptFor(trial))
      }
      return true
    case 'district':
      if (screen === 'town' && Object.hasOwn(districts, value) && !travel) {
        district = value
        playSfx(world.settings, 'district-step')
      }
      return true
    case 'ride':
      if (screen === 'station' && !venuePlay.arriving && Object.hasOwn(districts, value)) {
        const trip = venuePlay
        trip.arriving = value
        trip.moving = true
        playSfx(world.settings, 'train-whistle')
        note = districts[value].label + 'へ しゅっぱつ'
        setTimeout(() => {
          if (screen !== 'station' || venuePlay !== trip) return
          if (sessionExpired()) { finish(true); return }
          district = value
          go('town')
        }, world.settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650)
      }
      return true
    case 'sceneObject':
    case 'local':
      if (isVenue(screen) && !trial && !venuePlay.arriving) {
        note = freeAction(world, screen, venuePlay, value, () => id('town'))
        emitVenueCue(venuePlay.lastCue)
        react(value)
        save()
      }
      return true
    case 'hostPlay': {
      if (!isVenue(screen) || trial) return true
      if (screen === 'care') {
        const replies = { water: 'おみず おいしい', blanket: 'あったかいね', brush: 'ふわふわに なったよ', bench: 'となりで やすもう' }
        note = replies[venuePlay.choice] ?? 'ここで ひとやすみ しよう'
        playSocialSfx(world.settings, venuePlay.choice === 'water' ? 'eat' : 'care')
        react(venuePlay.choice || 'friend')
      } else if (screen === 'music' && venuePlay.choice) {
        note = freeAction(world, 'music', venuePlay, 'together', () => id('town'))
        emitVenueCue(venuePlay.lastCue)
        react('music')
      } else {
        note = world.town.mail[screen] ? 'おてがみを ありがとう' : venues[screen].free
        playSocialSfx(world.settings, world.town.mail[screen] ? 'thanks' : 'greet')
        react('friend')
      }
      return true
    }
    case 'replayItem': {
      const item = world.town.display[screen]?.find(row => row.id === value)
      if (!item) return true
      venuePlay.selected = venuePlay.selected === item.id ? undefined : item.id
      venuePlay.fullKind = ''
      if (item.kind === 'car' || item.kind === 'blocks') {
        venuePlay.toyStep = ((venuePlay.toyStep ?? 0) + 1) % 3
        playSfx(world.settings, item.kind === 'car' ? 'toy-roll' : 'wood-stack')
        react(item.kind)
        note = item.kind === 'car' ? 'くるまが すすんだよ' : 'つみきを くみかえたよ'
      } else if (item.kind === 'letter') {
        playSfx(world.settings, 'paper-stamp')
        react('letter')
        note = 'おてがみの スタンプを みよう'
      } else {
        note = useTownObject(world, screen, venuePlay, item)
        emitVenueCue(venuePlay.lastCue)
        react(item.kind)
      }
      return true
    }
    case 'storeItem':
      world.town.display[screen] = (world.town.display[screen] ?? []).filter(row => row.id !== value)
      venuePlay.selected = undefined
      venuePlay.fullKind = ''
      playSfx(world.settings, 'basket-close')
      save()
      return true
    case 'openMail':
      if (world.town.mail[screen]?.id === value) {
        note = 'おてがみを ひらいたよ。ありがとう'
        playSfx(world.settings, 'mail-deliver')
        playSocialSfx(world.settings, 'thanks')
        react('letter')
      }
      return true
    case 'playProp': {
      const item = world.objects.find(row => row.id === value)
      const key = 'prop-' + value
      if (!item || !venuePlay.layout.includes(key)) return true
      venuePlay.selected = venuePlay.selected === key ? undefined : key
      venuePlay.fullKind = ''
      if (item.kind === 'chair' || item.kind === 'bed') {
        venuePlay.seated = venuePlay.seated === value ? undefined : value
        playSfx(world.settings, 'seat-sit')
        react('seat')
      } else {
        const props = world.town.props[screen] ?? []
        world.town.props[screen] = [...props.filter(pid => pid !== value), value]
        venuePlay.layout = [...venuePlay.layout.filter(entry => entry !== key), key]
        playSfx(world.settings, 'wood-place')
        save()
      }
      return true
    }
    case 'storeProp':
      venuePlay.layout = venuePlay.layout.filter(entry => entry !== 'prop-' + value)
      world.town.props[screen] = (world.town.props[screen] ?? []).filter(pid => pid !== value)
      if (venuePlay.seated === value) venuePlay.seated = undefined
      venuePlay.selected = undefined
      venuePlay.fullKind = ''
      playSfx(world.settings, 'basket-close')
      save()
      return true
    case 'useTown': {
      const item = townAvailable(world.town, screen).find(row => row.id === value)
      if (item) {
        note = useTownObject(world, screen, venuePlay, item)
        emitVenueCue(venuePlay.lastCue)
        venuePlay.selected = item.id
        venuePlay.paletteOpen = false
        react(item.kind)
        save()
      }
      return true
    }
    case 'eatMeal': {
      const item = world.town.display[screen]?.find(row => row.id === value && row.kind === 'plate')
      if (item && ['park', 'diner', 'home'].includes(screen)) {
        world.town.display[screen] = world.town.display[screen].filter(row => row.id !== value)
        world.town.cargo = world.town.cargo.filter(row => row.id !== value)
        venuePlay.fullKind = ''
        playSocialSfx(world.settings, 'eat')
        react('eat')
        note = 'ごちそうさま！'
        save()
      }
      return true
    }
    case 'useFood': {
      if (screen !== 'diner' && screen !== 'park') return true
      const index = world.food.findIndex(item => item.id === value)
      if (index < 0 && value !== 'basic') return true
      const item = index >= 0 ? world.food.splice(index, 1)[0] : { kind: 'bun', baked: false }
      venuePlay.choice = item.kind
      venuePlay.layout = [...venuePlay.layout.slice(-3), item.kind]
      venuePlay.paletteOpen = false
      playSocialSfx(world.settings, 'eat')
      react('eat')
      note = 'いただきます！'
      save()
      return true
    }
    case 'useProp':
      if (['park', 'diner', 'theater'].includes(screen) && world.objects.some(item => item.id === value)) {
        const savedProps = world.town.props[screen] ?? []
        if (!savedProps.includes(value) && savedProps.length >= 4) {
          venuePlay.fullKind = 'props'
          venuePlay.paletteOpen = false
          playSfx(world.settings, 'gentle-limit')
          note = 'かぐを ひとつ しまうと おけるよ'
          return true
        }
        const placement = 'prop-' + value
        venuePlay.layout = [...venuePlay.layout.filter(key => key !== placement), placement]
        world.town.props[screen] = venuePlay.layout.filter(key => key.startsWith('prop-')).map(key => key.slice(5))
        venuePlay.lastPlacedId = placement
        venuePlay.fullKind = ''
        venuePlay.paletteOpen = false
        playSfx(world.settings, 'wood-place')
        note = 'かぐを おいたよ'
        save()
      }
      return true
    case 'storyTouch':
      if (venuePlay.book) {
        const [picture, line] = storyPages[venuePlay.book][venuePlay.page]
        venuePlay.storyTouch = !venuePlay.storyTouch
        if (screen === 'theater') venuePlay.layout = [...venuePlay.layout.filter(key => !['seed', 'water', 'flower', 'leaf', 'boat', 'wave'].includes(key)), picture]
        playSfx(world.settings, 'page-turn')
        speak(world.settings, line)
        react(picture)
      }
      return true
    case 'storyPrev':
    case 'storyNext':
      if (venuePlay.book) {
        const next = storyPages[venuePlay.book]
        venuePlay.page = (venuePlay.page + (action === 'storyPrev' ? next.length - 1 : 1)) % next.length
        venuePlay.storyTouch = false
        venuePlay.lastCue = { sfx: 'page-turn', motion: 'page', at: Date.now() }
        playSfx(world.settings, 'page-turn')
        speak(world.settings, next[venuePlay.page][1])
      }
      return true
    case 'storyClose':
      venuePlay.book = null
      venuePlay.storyTouch = false
      playSfx(world.settings, 'ui-cancel')
      stopVoice()
      return true
    case 'activity': startActivity(value); return true
    case 'proceed':
      if (trial && !audioPlaying) {
        proceedTrial(trial, Date.now())
        trialGuardUntil = Date.now() + 260
      }
      return true
    case 'answer': answerActivity(value); return true
    case 'review':
      if (trial) {
        showReview(trial)
        if (trial.review) trial.reviewUntil = Date.now() + 3200
      }
      return true
    case 'closeReview':
      if (trial) {
        trial.review = false
        trial.reviewUntil = 0
        trialGuardUntil = Date.now() + 240
      }
      return true
    case 'hear': audioSample(); return true
    case 'activityHint':
      if (trial?.phase === 'respond') {
        const data = activities[trial.id]
        trial.support = Math.min(3, trial.support + 1)
        if (data.kind === 'audio' && trial.support < 2) audioSample()
        else if (trial.support === 3) {
          const example = availableAnswers(trial)[0]
          if (example) answerActivity(example)
        } else {
          playSfx(world.settings, 'task-hint')
          speak(world.settings, spokenPromptFor(trial))
        }
      }
      return true
    case 'activityExit':
      playSfx(world.settings, 'ui-cancel')
      exitTrial()
      return true
    case 'backup':
      if (panel === 'parent') exportBackup()
      return true
    case 'restore':
      if (panel === 'restore' && importWorld) applyBackup()
      return true
    case 'clearHistory':
      if (panel === 'parent') panel = 'confirmClearHistory'
      return true
    case 'clearHistoryConfirm':
      if (panel === 'confirmClearHistory') {
        world.town.history = []
        save()
        panel = 'parent'
      }
      return true
    case 'clearAdapt':
      if (panel === 'parent') panel = 'confirmClearAdapt'
      return true
    case 'clearAdaptConfirm':
      if (panel === 'confirmClearAdapt') {
        world.town.progress = {}
        save()
        panel = 'parent'
      }
      return true
    case 'developer':
      if (developerBuild) panel = 'developer'
      return true
    case 'devVisit': case 'devTrial': case 'devClock':
      if (developerBuild && panel === 'developer') launchDeveloper(action, value)
      return true
    default: return false
  }
}
function difficultyInput(name, current, global = false) {
  const options = global ? [['global', '全体設定に従う'], ...difficultyOptions] : difficultyOptions
  return '<select name="' + name + '">' + options.map(([optId, label]) => '<option value="' + optId + '" ' + (current === optId ? 'selected' : '') + '>' + label + '</option>').join('') + '</select>'
}
function parentTownSettings() {
  const history = world.town.history.map(item => {
    const title = isVenue(item.place) ? venues[item.place].name : places[item.place]
    return '<li>' + title + ' · ' + (activities[item.activity]?.title ?? '施設で遊ぶ') + ' · 開始から約' + item.minutes +
      '分' + (item.assist ? ' · 支援つき' : '') + '</li>'
  }).reverse().join('')
  return '<section><h3>共通の遊びと保存</h3><label>目的遊びの基本設定' + difficultyInput('difficulty', world.town.difficulty) + '</label>' +
    '<details><summary>課題ごとの条件</summary>' + Object.entries(activities).map(([key, data]) =>
      '<label>' + data.title + difficultyInput('taskDifficulty:' + key, world.town.overrides[key] ?? 'global', true) + '</label>').join('') + '</details>' +
    '<label><input name="history" type="checkbox" ' + (world.town.historyEnabled ? 'checked' : '') + '>活動履歴を端末に保存する</label><p>履歴を保存しない場合も、難易度調整のため各課題・条件の直近5回の完了と支援の有無を端末に保存します。下のボタンで調整記録を初期化できます。</p>' +
    '<details><summary>最近の活動</summary><ul>' + history + '</ul></details>' +
    '<div class="parent-actions">' + chip('clearHistory', '活動履歴を消去', 'close') + chip('clearAdapt', '課題の調整記録を初期化', 'undo') + '</div>' +
    '<details><summary>各施設の遊びと家庭でできること</summary><ul>' + Object.values(venues).map(venue =>
      '<li>' + venue.name + ' · ' + venue.free + '</li>').join('') + '</ul><ul>' + household.map((idea, i) =>
      '<li>' + domains[i] + ' · ' + idea + '</li>').join('') + '</ul></details>' +
    '<div class="parent-actions">' + chip('backup', 'バックアップを保存', 'bag') + '<label class="file-pick">バックアップを読み込む<input name="importTown" type="file" accept=".json,application/json"></label></div>' +
    buildInformation + '<p>' + offlineStatus + '</p><p role="status">' + dataNote + '</p></section>'
}
function exportBackup() {
  const data = JSON.stringify({ ...world, session: null }, null, 2)
  const locationUrl = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = locationUrl
  a.download = 'komorippo-backup.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(locationUrl), 500)
  dataNote = 'バックアップを作成しました。'
}
async function readBackup(file) {
  if (panel !== 'parent') return
  const generation = ++importGeneration
  try {
    if (file.size > 500000) throw Error('Backup size')
    const json = await file.text()
    if (panel !== 'parent' || generation !== importGeneration) return
    const raw = JSON.parse(json)
    if (!raw.settings || !Array.isArray(raw.objects) || !Array.isArray(raw.food) ||
      (raw.version === 2 && !raw.town)) throw Error('Backup header')
    const candidate = decodeWorld(json)
    if (candidate.objects.length !== raw.objects.length || candidate.food.length !== raw.food.length ||
      (raw.plate !== null && !candidate.plate) ||
      (raw.version === 2 && candidate.town.cargo.length !== raw.town.cargo.length)) throw Error('Backup contents')
    importWorld = candidate
    panel = 'restore'
  } catch {
    if (generation !== importGeneration) return
    dataNote = 'バックアップを読み込めません。保存データは保持されています。'
  }
  render()
}
function restoreOverlay() {
  return '<div class="overlay"><section class="dialog" role="alertdialog" aria-modal="true" aria-label="バックアップから復元"><h2>バックアップから復元しますか？</h2><p>現在の世界、設定、履歴を読み込んだデータへ置き換えます。</p><div class="dialog-actions">' +
    chip('parent', 'キャンセル', 'back') + chip('restore', '復元する', 'check') + '</div></section></div>'
}
function applyBackup() {
  if (!importWorld) return
  try {
    importWorld.session = world.session
    localStorage.setItem(saveKey, JSON.stringify(importWorld))
    world = importWorld
    incompatible = false
    persistenceError = ''
    dataNote = 'バックアップを復元しました。'
    go(playing() ? 'town' : screen)
  } catch { dataNote = '復元に失敗しました。現在の世界は保持されています。' }
  importWorld = null
  panel = 'parent'
}
function developerOverlay() {
  const implemented = new Set(Object.values(activities).flatMap(task => task.domain))
  const domainRows = domains.map((domain, i) => '<li>C' + String(i + 1).padStart(2, '0') + ' ' + domain +
    ' · ' + (implemented.has(i + 1) ? '活動あり・エンジン試験済み' : '活動未登録') + '</li>').join('')
  const list = [...Object.entries(places).map(([key, label]) => [key, label]),
    ...Object.entries(venues).map(([key, venue]) => [key, venue.name])]
  return '<div class="overlay"><section class="dialog parent developer" role="dialog" aria-modal="true" aria-label="開発者用"><h2>開発者用試遊</h2><p>開発ビルドの別セーブを使用します。</p>' +
    buildInformation + chip('closePanel', '遊び画面へ', 'play') + chip('devClock', '20秒で終了を試す', 'stop') +
    '<h3>施設 15</h3><ul>' + list.map(([key, label]) => '<li>' + chip('devVisit', label, 'play', key) + ' · ' + (isVenue(key) ? venues[key].free : '既存施設・回帰試験済み') + '</li>').join('') + '</ul>' +
    '<h3>認知領域</h3><ul>' + domainRows + '</ul><h3>目的遊び</h3><ul>' + Object.entries(activities).map(([tid, data]) => '<li>' + chip('devTrial', data.title, 'play', tid) +
      '<span> ' + tid + ' · ' + data.domain.map(index => 'C' + String(index).padStart(2, '0')).join(' / ') + ' · ' + data.kind + ' · 選択肢 ' + data.options.length +
      ' · ' + data.sample.length + '刺激</span>' + difficultyInput('taskDifficulty:' + tid, world.town.overrides[tid] ?? 'global', true) + '</li>').join('') +
    '<li>' + chip('devTrial', 'パン屋の既存注文', 'play', 'legacyOrder') + '</li><li>' + chip('devTrial', '工房の椅子見本', 'play', 'legacyBuild') + '</li></ul><h3>世界状態</h3><pre>' +
    JSON.stringify(world, null, 2).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</pre></section></div>'
}
function launchDeveloper(action, value) {
  const activity = activities[value]
  const place = action === 'devTrial' ? activity?.place ?? (value === 'legacyOrder' ? 'bakery' : 'shop') : value
  world.player ??= 'rabbit'
  const now = Date.now()
  world.session = { started: now, deadline: now + (action === 'devClock' ? 20000 : world.settings.minutes * 60000), ended: false }
  panel = null
  notice = ''
  armed = false
  go(action === 'devClock' ? 'town' : place)
  if (action === 'devTrial') {
    if (activity) startActivity(value)
    else if (value === 'legacyOrder') act('order', '')
    else if (value === 'legacyBuild') act('recipe', 'chair')
  }
  save()
}
