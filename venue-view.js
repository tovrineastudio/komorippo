import { animals, breads, palette, colorNames } from './catalog.js?build=7f42b9c8e1d5'
import { animalArt, animalOutfitSvg, breadArt, furnitureArt, partArt, cottage, icon, reactionArt } from './art.js?build=7f42b9c8e1d5'
import { itemArt } from './town-art.js?build=7f42b9c8e1d5'
import { activities, availableAnswers, sortingPrompt } from './activities.js?build=7f42b9c8e1d5'
import { districts, storyPages, townItems, venues, OUTFIT_COLORS } from './town.js?build=7f42b9c8e1d5'
import { townAvailable } from './town-state.js?build=7f42b9c8e1d5'
import { DISTRICT_NAV_EMBLEMS } from './scene-config.js?build=7f42b9c8e1d5'
import {
  renderAssetFrame,
  renderStimulusFrame,
  renderBackgroundLayer,
  hasBackgroundArt,
  renderPropFrame,
  hasExternalAsset,
  renderAnimalFrame,
  hasAnimalBlanketOverlay,
  renderFurnitureFrame,
  renderBreadFrame,
  renderItemFrame,
  activityIconKey,
} from './assets-registry.js?build=7f42b9c8e1d5'

export function newVenuePlay() {
  return {
    choice: '', stage: 0, layout: [], tint: 'sage', page: 0, book: null,
    moving: false, ingredientIds: [], blooms: [],
    paletteOpen: false, lastPlacedId: '', fullKind: '', lastCue: null
  }
}

const captions = {
  hat:'ぼうし', undo:'もどす', train:'きしゃ', carry:'かごへ', send:'わたす', harvest:'かごへ', eat:'たべる', clear:'かたづける',
  seed:'たね', water:'おみず', leaf:'はっぱ', wave:'いけ', umbrella:'かさ', go:'すすむ', halt:'とまる', emptyPlate:'おさら',
  round:'まる', triangle:'さんかく', square:'しかく', star:'ほし', heart:'ハート', bowl:'ボウル', stove:'りょうり',
  together:'いっしょに', brush:'ブラシ', bench:'ベンチ', slide:'すべりだい', sandbox:'すなば', sun:'おひさま'
}
const sizeMap = { sm: .62, md: .82, lg: 1, xl: 1.14 }
const sizeNames = { sm: 'ちいさい', md: 'まんなか', lg: 'おおきい', xl: 'とても おおきい' }

export function renderDistrictEmblem(districtKey) {
  const spec = DISTRICT_NAV_EMBLEMS[districtKey]
  if (spec?.type === 'building') {
    return renderAssetFrame('building:' + spec.key, cottage(spec.key), 'building')
  }
  return playArt(spec?.key ?? 'train')
}

export function playLabel(key) {
  const [prefix, token] = key.includes(':') ? key.split(':') : ['', key]
  const cNames = { rose:'ももいろ', blue:'あお', sage:'みどり', honey:'きいろ' }
  const adjective = sizeNames[prefix] ?? cNames[prefix]
  const name = townItems[token]?.label ?? animals[token] ?? breads[token] ?? captions[token] ?? 'あそびの どうぐ'
  return adjective ? adjective + 'の ' + name : name
}

function sampleLabel(trialId, key) {
  if ((trialId === 'clothesRain' || trialId === 'careClues') && key === 'wave') return 'あめ'
  return playLabel(key)
}

export function playArt(key, chosenTint) {
  if (!key) return ''
  const [prefix, token] = key.includes(':') ? key.split(':') : ['', key]
  if (Object.hasOwn(animals, token)) return renderAnimalFrame(token, { fallbackSvg: animalArt(token) })
  if (Object.hasOwn(breads, token)) return renderBreadFrame(token, false, undefined, undefined, breadArt(token))
  const fixedOutfitTint = Object.hasOwn(OUTFIT_COLORS, token) ? OUTFIT_COLORS[token] : ''
  const effectiveTint = fixedOutfitTint || chosenTint || (Object.hasOwn(palette, prefix) ? prefix : '')
  const color = effectiveTint ? palette[effectiveTint] : ({
    apple:'#c77b67', leaf:'#83a16f', carrot:'#d89b57', go:'#7ba27b', halt:'#ad716c',
    flower:'#ce8791', emptyPlate:'#f3e3ba', wave:'#6e969e', water:'#83acb9'
  })[token]
  const raw = itemArt(token, color, sizeMap[prefix] ?? 1)
  return renderItemFrame(token, effectiveTint, raw)
}

// Controlled cognitive stimulus renderer — isolated from decorative world asset overrides
export function stimulusArt(key, taskKind = '') {
  const [prefix, token] = key.includes(':') ? key.split(':') : ['', key]
  if (Object.hasOwn(animals, token)) return renderStimulusFrame('animal:' + token, animalArt(token), 'center-bottom', taskKind)
  if (Object.hasOwn(breads, token)) return renderStimulusFrame('bread:' + token, breadArt(token), 'food', taskKind)
  const color = palette[prefix] ?? ({
    apple:'#c77b67', leaf:'#83a16f', carrot:'#d89b57', go:'#7ba27b', halt:'#ad716c',
    flower:'#ce8791', emptyPlate:'#f3e3ba', wave:'#6e969e', water:'#83acb9'
  })[token]
  const raw = itemArt(token, color, sizeMap[prefix] ?? 1)
  return renderStimulusFrame(key, raw, 'center', taskKind)
}

export function reactionBubble(reactKey) {
  if (!reactKey) return ''
  const map = {
    eat: 'meal', feed: 'meal',
    water: 'water', wave: 'water',
    blanket: 'heart', friend: 'heart', waveHand: 'heart', neighbor: 'heart', together: 'heart', bench: 'heart',
    music: 'music', bells: 'music', drum: 'music', chime: 'music',
    letter: 'mail', send: 'mail',
    brush: 'sparkle', bake: 'sparkle', shirt: 'sparkle', raincoat: 'sparkle', hat: 'sparkle', flower: 'sparkle', leaf: 'sparkle', pot: 'sparkle',
    car: 'happy', blocks: 'happy', seat: 'happy', slide: 'happy', sandbox: 'happy', bear: 'heart', beaver: 'sparkle',
    flowers: 'sparkle', tree: 'happy', sun: 'sparkle', curtain: 'sparkle', harvest: 'sparkle', stove: 'meal', plate: 'meal'
  }
  const kind = map[reactKey] ?? 'sparkle'
  return `<div class="reaction-bubble" aria-hidden="true">${reactionArt(kind)}</div>`
}

function piece(action, value, art, label, extra = '', attrs = '') {
  return `<button type="button" data-act="${action}" data-value="${value}" class="play-piece ${extra}" aria-label="${label}" ${attrs}>${art}<span>${label}</span></button>`
}

function tool(action, value, art, label, extra = '', attrs = '') {
  return `<button type="button" data-act="${action}" data-value="${value}" class="chip ${extra}" aria-label="${label}" ${attrs}>${art}<span class="caption">${label}</span></button>`
}

// Disambiguated 1-function-1-icon action buttons (no shared 'bowl' aliasing)
function actionTile(key, label = playLabel(key), extra = '', attrs = '', tint) {
  const iconMap = {
    undo: icon('undo'),
    clear: icon('clear'),
    carry: icon('basket'),
    harvest: icon('basket'),
    eat: icon('feed'),
    send: playArt('letter')
  }
  const art = iconMap[key] ?? playArt(key, tint)
  const roleClass = key === 'undo' ? 'action-undo' : key === 'clear' ? 'action-clear' : (key === 'carry' || key === 'harvest') ? 'action-carry' : ''
  return piece('local', key, art, label, `${roleClass} ${extra}`.trim(), attrs)
}

function colorSwatches(colors, activeTint, action = 'local', labelPrefix = '') {
  return `<div class="color-swatch-bar" role="group" aria-label="いろを えらぶ">${colors.map(color => {
    const active = activeTint === color
    return `<button type="button" data-act="${action}" data-value="${color}" class="paint ${active ? 'selected' : ''}" aria-label="${labelPrefix}${colorNames[color]}" aria-pressed="${active}"><i style="--paint:${palette[color]}">${active ? icon('check') : ''}</i><span class="caption">${colorNames[color]}</span></button>`
  }).join('')}</div>`
}

function capacityDots(count, max, label, full = false) {
  const dots = Array.from({ length: max }, (_, i) => `<i class="${i < count ? 'filled' : ''}"></i>`).join('')
  return `<div class="capacity-dots ${full || count >= max ? 'is-full' : ''}" aria-label="${label} ${count}/${max}" title="${label} ${count}/${max}">${dots}<span class="cap-num">${count}/${max}</span></div>`
}

function stepBar(steps, currentIndex) {
  return `<div class="step-bar" aria-hidden="true">${steps.map((s, i) =>
    `<span class="step-node ${i < currentIndex ? 'done' : i === currentIndex ? 'active' : ''}">${s}</span>${i < steps.length - 1 ? '<span class="step-arrow">▸</span>' : ''}`
  ).join('')}</div>`
}

function objectAppearance(item) {
  const fragments = (item.detail ?? '').split(':').filter(Boolean).slice(0, 4)
  const blooms = item.blooms?.map(bloom => playArt(bloom.kind, bloom.tint))
  const detailArt = item.kind === 'plate' ? fragments.filter(key => ['apple','carrot'].includes(key))
    : item.kind === 'letter' ? fragments.filter(key => ['star','heart','round'].includes(key))
    : item.kind === 'flower' || item.kind === 'pot' ? fragments.filter(key => ['flower','pot'].includes(key)) : []
  const recipientBadge = item.kind === 'letter' && item.recipient && venues[item.recipient]
    ? `<span class="recipient-stamp" aria-hidden="true">${playArt(venues[item.recipient].emblem)}</span>` : ''
  return `<span class="object-appearance">${playArt(item.kind, item.tint)}${recipientBadge}${blooms?.length || detailArt.length
    ? `<span class="object-detail">${blooms?.join('') ?? detailArt.map(key => playArt(key, item.kind === 'plate' ? undefined : item.tint)).join('')}</span>`
    : ''}</span>`
}

// Picture-first Activity Launcher (neutral wooden request cue, zero evaluation stars)
export function taskMenu(place) {
  const list = Object.keys(activities).filter(key => activities[key].place === place)
  if (!list.length) return ''
  return `<div class="activity-menu" role="group" aria-label="おねがい・あそび">
    ${list.map(task => {
      const data = activities[task]
      return `<button type="button" data-act="activity" data-value="${task}" class="chip activity-chip icon-only" aria-label="${data.title}">
        <span class="activity-cue-tab" aria-hidden="true">${icon('order')}</span>
        <span class="activity-thumb">${playArt(activityIconKey(task))}</span>
        <span class="caption">${data.title}</span>
      </button>`
    }).join('')}
  </div>`
}

// Toddler-friendly Basket Toggle + Expandable Inventory Drawer
export function townPalette(world, place, play = newVenuePlay()) {
  const stock = townAvailable(world.town, place)
  const food = ['park','diner'].includes(place) ? [{id:'basic', kind:'bun', baked:false}, ...world.food] : []
  const furniture = ['park','diner','theater'].includes(place) ? world.objects : []
  const shown = world.town.display[place] ?? []
  const props = world.town.props[place] ?? []
  const totalCount = stock.length + food.length + furniture.length
  if (!totalCount && !shown.length && !world.town.mail[place]) return ''

  const placedIds = new Set(shown.map(row => row.id))
  const placedProps = new Set(props)
  const previews = stock.slice(0, 2).map(item => `<span class="bag-peek">${playArt(item.kind, item.tint)}</span>`).join('')
  const isOpen = Boolean(play?.paletteOpen)

  const drawer = isOpen ? `<div class="inventory-drawer" role="region" aria-label="もちもの・あそびの どうぐ">
    <div class="drawer-header">
      <span class="drawer-title" aria-hidden="true">${icon('bag')}</span>
      ${shown.length ? capacityDots(shown.length, 4, 'おけるかず', play.fullKind === 'display') : ''}
      ${tool('togglePalette', '', icon('close'), 'とじる', 'drawer-close icon-only')}
    </div>
    <div class="shared-items">
      ${stock.map(item => {
        const isPlaced = placedIds.has(item.id)
        const label = playLabel(item.kind) + (item.recipient && venues[item.recipient] ? '・' + venues[item.recipient].name + ' あて' : '')
        return piece('useTown', item.id, objectAppearance(item) + (isPlaced ? `<span class="placed-pin" aria-hidden="true">${icon('pin')}</span>` : ''), label, isPlaced ? 'is-placed' : '', `aria-pressed="${isPlaced}"`)
      }).join('')}
      ${food.map(item => piece('useFood', item.id, renderBreadFrame(item.kind, item.baked, 'filling' in item ? item.filling : undefined, 'topping' in item ? item.topping : undefined, breadArt(item.kind, item.baked, 'filling' in item ? item.filling : undefined, 'topping' in item ? item.topping : undefined)), breads[item.kind])).join('')}
      ${furniture.map(item => {
        const isPlaced = placedProps.has(item.id)
        return piece('useProp', item.id, renderFurnitureFrame(item.kind, item.tint, item.parts, furnitureArt(item.kind, item.tint, item.parts), partArt) + (isPlaced ? `<span class="placed-pin" aria-hidden="true">${icon('pin')}</span>` : ''), isPlaced ? 'おいてる かぐ' : 'かぐを おく', isPlaced ? 'is-placed' : '', `aria-pressed="${isPlaced}"`)
      }).join('')}
    </div>
  </div>` : ''

  return `<div class="inventory-wrap">
    ${drawer}
    <button type="button" data-act="togglePalette" class="chip bag-toggle icon-only ${isOpen ? 'is-open' : ''}" aria-expanded="${isOpen}" aria-label="もちもの・あそびの どうぐ (${totalCount})">
      ${icon('bag')}
      <span class="bag-peeks" aria-hidden="true">${previews}</span>
      <span class="caption">もちもの</span>
      <span class="bag-count">${totalCount}</span>
    </button>
  </div>`
}

export function worldDisplay(world, place, play) {
  const mail = world.town.mail[place]
  const shown = world.town.display[place] ?? []
  const props = play.layout.filter(entry => entry.startsWith('prop-')).map(entry => world.objects.find(item => 'prop-' + item.id === entry)).filter(Boolean)
  const displayFull = shown.length >= 4 && play.fullKind === 'display'
  const propsFull = props.length >= 4 && play.fullKind === 'props'

  const rendered = shown.map(item => {
    const meal = item.kind === 'plate' && ['home','park','diner'].includes(place)
    const selected = play.selected === item.id
    const justPlaced = play.lastPlacedId === item.id ? ' just-placed' : ''
    const motion = selected && ['blocks','car'].includes(item.kind) ? ' toy-step-' + (play.toyStep ?? 0) : ''
    const showStore = (selected || displayFull) && !meal
    return `<div class="display-slot ${selected ? 'is-selected' : ''} ${displayFull ? 'is-full-cue' : ''}${justPlaced}">
      ${piece(meal ? 'eatMeal' : 'replayItem', item.id, objectAppearance(item), meal ? 'おりょうりを たべる' : playLabel(item.kind), `${motion} ${selected ? 'selected' : ''}`.trim())}
      ${showStore ? tool('storeItem', item.id, icon('store'), 'しまう', displayFull ? 'store-cue icon-only is-guided' : 'store-cue icon-only') : ''}
    </div>`
  }).join('')

  const propCards = props.map(item => {
    if (!item) return ''
    const selected = play.selected === 'prop-' + item.id
    const justPlaced = play.lastPlacedId === 'prop-' + item.id ? ' just-placed' : ''
    const showStore = selected || propsFull
    const seated = play.seated === item.id ? `<span class="prop-seated-animal" aria-hidden="true">${renderAnimalFrame('cat', { happy: true, fallbackSvg: animalArt('cat') })}</span>` : ''
    return `<div class="display-slot prop-slot ${selected ? 'is-selected' : ''} ${propsFull ? 'is-full-cue' : ''}${justPlaced}">
      ${piece('playProp', item.id, `<span class="prop-composite">${renderFurnitureFrame(item.kind, item.tint, item.parts, furnitureArt(item.kind, item.tint, item.parts), partArt)}${seated}</span>`, item.kind === 'chair' || item.kind === 'bed' ? 'どうぶつを のせる' : 'かぐの ばしょを かえる', selected ? 'selected' : '')}
      ${showStore ? tool('storeProp', item.id, icon('store'), 'しまう', propsFull ? 'store-cue icon-only is-guided' : 'store-cue icon-only') : ''}
    </div>`
  }).join('')

  const mailCard = mail ? `<div class="display-slot mail-slot">${piece('openMail', mail.id, objectAppearance(mail), 'とどいた おてがみ')}</div>` : ''
  const capBadge = (shown.length >= 4 || displayFull) ? capacityDots(shown.length, 4, 'おきば', displayFull)
    : (props.length >= 4 || propsFull) ? capacityDots(props.length, 4, 'かぐ', propsFull) : ''

  if (!rendered && !mailCard && !propCards) return '<div class="world-display is-empty"></div>'
  return `<div class="world-display ${displayFull || propsFull ? 'has-full-alert' : ''}">${capBadge}${rendered}${mailCard}${propCards}</div>`
}

export function storyPanel(play) {
  if (!play.book) return ''
  const pages = storyPages[play.book]
  const page = pages[play.page]
  const dots = pages.map((_, i) => `<i class="${i === play.page ? 'active' : ''}"></i>`).join('')
  return `<div class="story-backdrop"><section class="story-panel ${play.storyTouch ? 'story-touched' : ''}" role="dialog" aria-label="えほん">
    <div class="story-top">
      <div class="story-dots" aria-hidden="true">${dots}</div>
      ${tool('storyClose', '', icon('close'), 'とじる', 'icon-only')}
    </div>
    <div class="story-stage">
      ${piece('storyTouch', '', playArt(page[0]), 'えを さわる', `story-picture ${play.lastCue?.motion === 'page' ? 'anim-page-settle' : ''}`.trim())}
      ${play.storyTouch ? reactionBubble('sparkle') : ''}
    </div>
    <p class="story-line">${page[1]}</p>
    <div class="story-nav">
      ${tool('storyPrev', '', icon('back'), 'まえへ', 'icon-only')}
      ${tool('storyTouch', '', icon('speaker'), 'もういちど きく', 'voice-repeat icon-only')}
      ${tool('storyNext', '', icon('play'), 'つぎへ', 'primary-chip nav-cue')}
    </div>
  </section></div>`
}

// Non-leaking visual situation vignettes for context-heavy tasks
function trialVignette(trial) {
  const id = trial.id
  const kind = activities[id]?.kind ?? ''
  if (id === 'careClues') {
    return `<div class="trial-vignette" role="img" aria-label="あめ と うさぎさん">${stimulusArt('wave', kind)}${stimulusArt('rabbit', kind)}</div>`
  }
  if (id === 'careThirst') {
    return `<div class="trial-vignette" role="img" aria-label="うさぎさん と おひさま">${stimulusArt('rabbit', kind)}${stimulusArt('sun', kind)}</div>`
  }
  if (id === 'theaterFriend') {
    return `<div class="trial-vignette" role="img" aria-label="ねこさん と まく">${stimulusArt('cat', kind)}${stimulusArt('curtain', kind)}</div>`
  }
  return ''
}

export function renderTrial(trial, reaction = '', bgKey = '') {
  const data = activities[trial.id]
  let prompt = data.prompt
  let sample = trial.sample
  const hidden = ['update','memory','audio'].includes(data.kind)
  if (hidden && (trial.phase !== 'preview' || data.kind === 'audio')) sample = []
  if (trial.phase === 'change') {
    sample = []
    prompt = ''
  }
  if (data.kind === 'update' && trial.phase === 'respond') {
    prompt = trial.index ? 'ねこさんの パンを えらぼう' : 'うさぎさんの パンを えらぼう'
    if (trial.review) sample = ['donut', trial.sample[1]]
  }
  if (data.kind === 'memory' && trial.phase === 'respond' && trial.review) sample = trial.sample
  if (data.kind === 'signal') {
    sample = [trial.signals[trial.index] ?? 'train']
    if (trial.index === 3) prompt = 'すすむ あいずと まつ あいずを よく みよう'
  }
  const sorting = trial.sorting?.[trial.index]
  if (sorting) {
    prompt = sortingPrompt(trial)
    sample = [sorting.card]
  }
  if (data.kind === 'route' && trial.id === 'tableSet') sample = []
  if (trial.phase === 'done') prompt = 'ありがとう。いっしょに できたね'

  let entries = trial.options
  if (data.kind === 'route' && trial.id !== 'tableSet') entries = entries.filter(value => !trial.chosen.includes(value))

  // A09: Auditory cognitive tasks must NEVER accept answers unless audio stimulus played cleanly
  const audioBlocked = data.kind === 'audio' && trial.phase !== 'done' && (trial.audioState === 'unavailable' || trial.audioState === 'interrupted')
  const audioStatusHtml = audioBlocked
    ? `<div class="audio-guard-notice" role="status"><p>${trial.audioState === 'interrupted' ? 'おとが とちゅうで とまったよ。もういちど きくか、じゆうに あそぼう' : 'いま おとが おやすみ中だよ。おとを オンにするか、じゆうに あそぼう'}</p></div>`
    : ''

  // Zero hint leakage: all options identical until support >= 2, rendered via isolated stimulus registry
  const canAnswer = trial.phase === 'respond' && !trial.review && !audioBlocked && (data.kind !== 'audio' || trial.audioState === 'ready')
  const choice = canAnswer ? entries.map(key => {
    const served = trial.id === 'tableSet' && trial.chosen.includes(key)
    const hint = trial.support >= 2 && availableAnswers(trial).includes(key)
    return piece(
      'answer', key,
      stimulusArt(key, data.kind) + (served ? `<i class="placed-plate" aria-hidden="true">${stimulusArt('emptyPlate', data.kind)}</i>` : ''),
      playLabel(key) + (sorting ? 'の はこ' : ''),
      `trial-option ${hint ? 'glow ' : ''}${sorting ? 'sorting-bin ' : ''}${served ? 'is-served' : ''}`.trim()
    )
  }).join('') : ''

  // Visual change card for orderUpdate (shows rabbit: loaf -> donut without needing reading)
  const updateChangeVisual = trial.phase === 'change'
    ? `<div class="sample-item update-change-card" aria-hidden="true">${stimulusArt('rabbit', data.kind)}<span class="old-item">${stimulusArt(trial.sample[0], data.kind)}</span><span class="change-arrow">➜</span><span class="new-item">${stimulusArt('donut', data.kind)}</span></div>`
    : ''

  // Visual cue for whose turn it is during orderUpdate respond phase (rabbit or cat portrait)
  const updateWhoVisual = data.kind === 'update' && trial.phase === 'respond' && !trial.review
    ? `<div class="sample-item update-who-card" role="img" aria-label="${trial.index ? 'ねこさん' : 'うさぎさん'}">${stimulusArt(trial.index ? 'cat' : 'rabbit', data.kind)}</div>`
    : ''

  const showContext = data.context && (data.kind !== 'update' || trial.phase === 'change')
  const vignette = trialVignette(trial)
  const context = showContext ? `<div class="task-context">${vignette}<p>${data.context}</p></div>` : ''

  const hideDuplicateSample = Boolean(showContext && vignette && !updateChangeVisual && !updateWhoVisual)
  const sampleArt = hideDuplicateSample ? '' : (updateChangeVisual || updateWhoVisual || sample.map((key, i) => `<div class="sample-item" role="img" aria-label="${sampleLabel(trial.id, key)}">${
    data.kind === 'update' && (trial.phase === 'preview' || trial.review) ? stimulusArt(i ? 'cat' : 'rabbit', data.kind) : ''
  }${stimulusArt(key, data.kind)}</div>`).join(''))

  // Clear, self-evident controls (icon + short predictable cue, zero K03-01 answer leakage):
  const needsHelpCue = trial.support === 1 && trial.phase === 'respond' && !trial.review
  const promptRepeatBtn = trial.phase !== 'done' && data.kind !== 'audio'
    ? tool('repeatPrompt', '', icon('speaker'), 'きく', 'voice-repeat icon-only') : ''
  const freePlayBtn = tool('activityExit', '', icon('blocks'), 'じゆうあそび', 'freeplay-switch nav-cue')
  const audioButton = data.kind === 'audio' && trial.phase !== 'done'
    ? tool('hear', '', icon('speaker'), 'おとを きく', `audio-hear nav-cue ${needsHelpCue ? 'is-guided' : ''}`.trim()) : ''
  const advance = (trial.phase === 'preview' && data.kind !== 'audio') || trial.phase === 'change'
    ? tool('proceed', '', icon('play'), trial.phase === 'change' ? 'こたえる' : 'つぎへ', 'primary-chip nav-cue') : ''
  const reviewButtons = trial.review
    ? tool('closeReview', '', icon('play'), 'こたえる', 'primary-chip nav-cue')
    : trial.phase === 'respond' && ['update','memory'].includes(data.kind)
      ? tool('review', '', icon('eye'), 'みほん', `memory-review nav-cue ${needsHelpCue ? 'is-guided' : ''}`.trim()) : ''
  const hintButton = trial.phase === 'respond' && !trial.review
    ? tool('activityHint', '', icon('hint'), 'ヒント', `icon-only ${needsHelpCue && !['update','memory','audio'].includes(data.kind) ? 'is-guided' : ''}`.trim()) : ''
  const doneContinue = trial.phase === 'done'
    ? tool('activityExit', '', icon('blocks'), 'おへやで あそぶ', 'primary-chip nav-cue done-next') : ''

  const previewTimer = (trial.phase === 'preview' && ['memory','update'].includes(data.kind)) || trial.phase === 'change' || trial.review
    ? `<div class="preview-timer ${trial.phase === 'change' ? 'is-change' : ''}" aria-hidden="true"><span></span></div>` : ''
  const doneTimer = trial.phase === 'done'
    ? '<div class="done-timer" aria-hidden="true"><span></span></div>' : ''

  const ruleCue = sorting ? `<div class="sorting-rule" data-rule="${sorting.rule}" aria-hidden="true">${
    sorting.rule === 'color' ? '<i class="dot-rose"></i><i class="dot-blue"></i>' : itemArt('star', '#eee1be') + itemArt('round', '#eee1be')
  }</div>` : ''

  // Progress trail with numbered slots for sequence/quantity
  let progressHtml = ''
  if (trial.phase === 'respond' && !sorting) {
    const total = trial.answers.length
    if (['sequence','quantity','route'].includes(data.kind) && total <= 5) {
      progressHtml = `<div class="task-progress sequence-slots" aria-hidden="true">${Array.from({ length: total }, (_, idx) => {
        const filled = trial.chosen[idx]
        return `<span class="progress-slot ${filled ? 'filled' : ''}">${filled ? stimulusArt(filled, data.kind) : `<b>${idx + 1}</b>`}</span>`
      }).join('')}</div>`
    } else if (trial.chosen.length) {
      progressHtml = `<div class="task-progress" aria-hidden="true">${trial.chosen.map(key => stimulusArt(key, data.kind)).join('')}</div>`
    }
  }

  const doneCelebrate = trial.phase === 'done' ? `<div class="trial-done-art" aria-hidden="true">${reactionArt('happy')}${reactionArt('sparkle')}</div>` : ''

  const hasTrialBg = Boolean(bgKey && hasBackgroundArt(bgKey))
  return `<div class="trial-stage ${hasTrialBg ? 'has-bg-art' : ''}">
    ${hasTrialBg ? renderBackgroundLayer(bgKey, '') : ''}
    <section class="trial-panel" data-kind="${data.kind}" data-phase="${trial.phase}" data-attention="task">
      <div class="trial-header">
        <div class="trial-title-wrap"><h2>${data.title}</h2></div>
        <div class="trial-header-actions">${promptRepeatBtn}${freePlayBtn}</div>
      </div>
      ${context}
      ${data.kind === 'signal' ? `<div class="signal-train ${reaction === 'train' ? 'departing' : ''}">${playArt('train')}</div>` : ''}
      <p class="trial-prompt" aria-live="polite">${prompt}</p>
      ${audioStatusHtml}
      ${previewTimer}${doneTimer}
      ${ruleCue}
      ${doneCelebrate}
      ${sampleArt ? `<div class="task-sample">${sampleArt}</div>` : ''}
      ${choice ? `<div class="task-options">${choice}</div>` : ''}
      ${progressHtml}
      <div class="task-buttons">
        ${advance}${audioButton}${reviewButtons}${hintButton}${doneContinue}
      </div>
    </section>
  </div>`
}

// Architectural furniture & ground fixtures tailored to each facility's painted interior
function venueFixture(place) {
  switch (place) {
    case 'post':    return '<div class="venue-fixture fixture-post-desk" aria-hidden="true"><span></span><span></span><span></span></div>'
    case 'toys':    return '<div class="venue-fixture fixture-toys-mat" aria-hidden="true"></div>'
    case 'farm':    return '<div class="venue-fixture fixture-farm-bed" aria-hidden="true"><i></i><i></i></div>'
    case 'diner':   return '<div class="venue-fixture fixture-diner-counter" aria-hidden="true"></div>'
    case 'station': return '<div class="venue-fixture fixture-station-tracks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>'
    case 'clothes': return '<div class="venue-fixture fixture-clothes-rug" aria-hidden="true"></div>'
    case 'florist': return '<div class="venue-fixture fixture-florist-bench" aria-hidden="true"></div>'
    case 'care':    return '<div class="venue-fixture fixture-care-cushion" aria-hidden="true"></div>'
    case 'music':   return '<div class="venue-fixture fixture-music-riser" aria-hidden="true"></div>'
    case 'library': return '<div class="venue-fixture fixture-library-nook" aria-hidden="true"></div>'
    default:        return ''
  }
}

export function venueScene(place, world, play, trial, heading, react) {
  const venue = venues[place]
  const chosen = play.choice
  const outfit = world.town.outfit
  const nonPropLayout = play.layout.filter(key => !key.startsWith('prop-'))

  // Controls per facility (disambiguated icons, color swatches, clear step progression)
  const rows = {
    post: () => {
      const stamps = actionTile('letter', 'まる', play.layout.at(-1) === 'round' ? 'selected' : '') +
        actionTile('star', 'ほし', play.layout.at(-1) === 'star' ? 'selected' : '') +
        actionTile('heart', 'ハート', play.layout.at(-1) === 'heart' ? 'selected' : '')
      if (!chosen) return stamps
      const recipients = `<div class="recipient-bar" role="group" aria-label="あてさき">${['clothes','park','theater'].map(key => {
        const active = play.recipient === key
        return tool('local', 'to-' + key, playArt(venues[key].emblem), venues[key].name + ' あて', `icon-only ${active ? 'selected' : ''}`.trim(), `aria-pressed="${active}"`)
      }).join('')}</div>`
      return stamps + actionTile('undo', 'もどす') + recipients + actionTile('carry', 'かごへ', 'is-guided') + actionTile('send', 'わたす')
    },
    toys: () =>
      actionTile('blocks', 'つみき', chosen === 'blocks' ? 'selected' : '') +
      actionTile('car', 'くるま', chosen === 'car' ? 'selected' : '') +
      (nonPropLayout.length ? actionTile('undo', 'もどす') + actionTile('clear', 'かたづける') : '') +
      (chosen ? actionTile('carry', 'かごへ') : ''),
    farm: () =>
      play.stage === 0 ? actionTile('carrot', 'にんじん', 'is-guided') + actionTile('apple', 'りんご', 'is-guided')
      : play.stage === 1 ? actionTile('water', 'おみず', 'is-guided') + actionTile('undo', 'もどす')
      : actionTile('harvest', 'かごへ', 'is-guided'),
    diner: () => {
      const fullIng = play.ingredientIds.length >= 4
      return actionTile('carrot', 'やさい', play.stage === 0 ? 'is-guided' : '') +
        actionTile('stove', 'りょうり', play.stage === 1 ? 'is-guided' : '') +
        (play.stage ? actionTile('undo', 'もどす', fullIng && play.fullKind === 'ingredients' ? 'is-guided' : '') : '') +
        (play.stage >= 2 ? actionTile('plate', 'おさらへ', play.stage === 2 ? 'is-guided' : '') : '') +
        (play.stage >= 3 ? actionTile('carry', 'かごへ', 'is-guided') + actionTile('eat', 'どうぞ') : '')
    },
    station: () =>
      actionTile('together', chosen ? 'おろす' : 'のせる', chosen ? 'selected' : '') +
      piece('local', 'seat-left', renderAnimalFrame('cat', { happy: play.layout.includes('cat'), fallbackSvg: animalArt('cat') }), 'ねこさん', play.layout.includes('cat') ? 'selected' : '', `aria-pressed="${play.layout.includes('cat')}"`) +
      piece('local', 'seat-right', renderAnimalFrame('squirrel', { happy: play.layout.includes('squirrel'), fallbackSvg: animalArt('squirrel') }), 'りすさん', play.layout.includes('squirrel') ? 'selected' : '', `aria-pressed="${play.layout.includes('squirrel')}"`) +
      actionTile(play.moving ? 'halt' : 'go', play.moving ? 'とめる' : 'うごかす', play.moving ? 'selected' : 'is-guided') +
      `<div class="station-stops" role="group" aria-label="いきさき">${Object.entries(districts).map(([key, value]) =>
        tool('ride', key, renderDistrictEmblem(key), value.label, 'icon-only')).join('')}</div>`,
    clothes: () => {
      const wearKind = outfit?.kind ?? ''
      const playerKind = world.player ?? 'rabbit'
      return piece('local', 'none', renderAnimalFrame(playerKind, { outfit: null, fallbackSvg: animalArt(playerKind) }), 'そのまま', !wearKind ? 'selected' : '', `aria-pressed="${!wearKind}"`) +
        actionTile('shirt', 'ふく', wearKind === 'shirt' ? 'selected' : '', `aria-pressed="${wearKind === 'shirt'}"`, 'sage') +
        actionTile('raincoat', 'レインコート', wearKind === 'raincoat' ? 'selected' : '', `aria-pressed="${wearKind === 'raincoat'}"`, 'honey') +
        actionTile('hat', 'ぼうし', wearKind === 'hat' ? 'selected' : '', `aria-pressed="${wearKind === 'hat'}"`, 'rose')
    },
    florist: () => {
      const fullBlooms = play.blooms.length >= 4
      return actionTile('flower', 'はな', fullBlooms ? 'is-dimmed' : '', '', play.tint) +
        actionTile('leaf', 'はっぱ', fullBlooms ? 'is-dimmed' : '') +
        actionTile('pot', chosen === 'pot' ? 'はちうえ' : 'はなたば', chosen === 'pot' ? 'selected' : '', `aria-pressed="${chosen === 'pot'}"`) +
        colorSwatches(['rose','blue','honey'], play.tint, 'local', 'はなの いろ ') +
        (play.blooms.length ? actionTile('undo', 'もどす', fullBlooms ? 'is-guided' : '') + actionTile('carry', 'かごへ') : '')
    },
    care: () =>
      actionTile('water', 'おみず', chosen === 'water' ? 'selected' : '') +
      actionTile('blanket', 'もうふ', chosen === 'blanket' ? 'selected' : '') +
      actionTile('brush', 'ブラシ', chosen === 'brush' ? 'selected' : '') +
      actionTile('bench', 'やすむ', chosen === 'bench' ? 'selected' : '') +
      actionTile('carry', 'かごへ'),
    music: () =>
      ['chime','bells','drum'].map(key => actionTile(key, playLabel(key), chosen === key ? 'selected' : '')).join('') +
      (chosen ? actionTile('together', 'いっしょに') + actionTile('carry', 'かごへ') : ''),
    park: () =>
      actionTile('wave', 'いけ', chosen === 'wave' ? 'selected' : '') +
      actionTile('sandbox', 'すなば', chosen === 'sandbox' ? 'selected' : '') +
      actionTile('slide', 'すべりだい', chosen === 'slide' ? 'selected' : '') +
      actionTile('bench', 'ベンチ', chosen === 'bench' ? 'selected' : ''),
    library: () =>
      actionTile('book', 'もりのえほん', chosen === 'book' ? 'selected' : '') +
      actionTile('boat', 'ちいさなふね', chosen === 'boat' ? 'selected' : '') +
      (chosen ? actionTile('carry', 'かりる') : ''),
    theater: () =>
      actionTile('curtain', play.stage ? 'まくをしめる' : 'まくをあける', play.stage ? 'selected' : 'is-guided') +
      actionTile('together', 'どうぶつ') +
      actionTile('sun', 'はいけい') +
      (nonPropLayout.length ? actionTile('undo', 'もどす') : '') +
      actionTile('carry', 'かごへ')
  }

  // Stage-specific visual enhancements & direct-tap areas
  let stageHeader = ''
  if (place === 'farm') stageHeader = stepBar([playArt('seed'), playArt('water'), icon('basket')], play.stage)
  if (place === 'diner') {
    stageHeader = stepBar([playArt('carrot'), playArt('stove'), playArt('plate')], Math.min(2, play.stage)) +
      (play.ingredientIds.length ? capacityDots(play.ingredientIds.length, 4, 'ざいりょう', play.fullKind === 'ingredients') : '')
  }
  if (place === 'florist' && play.blooms.length) {
    stageHeader = capacityDots(play.blooms.length, 4, 'はな', play.fullKind === 'blooms')
  }

  let centerStageHtml = ''
  if (place === 'music') {
    // 3 directly tappable cardless instruments grounded on the curved wooden recital riser
    centerStageHtml = `<div class="music-bench">${['chime','bells','drum'].map(key =>
      piece('sceneObject', key, playArt(key), playLabel(key), `stage-instrument ${chosen === key ? 'is-active' : ''}`)
    ).join('')}</div>`
  } else if (place === 'library') {
    // 2 directly tappable upright storybooks resting on the wooden reading shelf
    centerStageHtml = `<div class="library-shelf">${['book','boat'].map(key =>
      piece('sceneObject', key, playArt(key), playLabel(key), `stage-book ${chosen === key ? 'is-active' : ''}`)
    ).join('')}</div>`
  } else if (place === 'clothes') {
    // Boutique wooden clothing rack with directly-tappable Shirt, Raincoat, and Hat right in the room
    const wearKind = outfit?.kind ?? ''
    centerStageHtml = `<div class="clothes-rack" role="group" aria-label="ようふくかけ">
      <div class="rack-bar" aria-hidden="true"></div>
      ${[
        ['shirt', 'ふく', 'sage'],
        ['raincoat', 'レインコート', 'honey'],
        ['hat', 'ぼうし', 'rose'],
      ].map(([key, label, t]) =>
        piece('sceneObject', key, playArt(key, t), label, `rack-garment ${wearKind === key ? 'is-active' : ''}`, `aria-pressed="${wearKind === key}"`)
      ).join('')}
    </div>`
  } else if (place === 'care') {
    // Low wooden care tray right beside Rabbit with directly-tappable Water, Blanket, and Brush
    centerStageHtml = `<div class="care-stage-tray" role="group" aria-label="おせわの どうぐ">
      ${[
        ['water', 'おみず'],
        ['blanket', 'もうふ'],
        ['brush', 'ブラシ'],
      ].map(([key, label]) =>
        piece('sceneObject', key, playArt(key), label, `care-stage-tool ${chosen === key ? 'is-active' : ''}`, `aria-pressed="${chosen === key}"`)
      ).join('')}
    </div>`
  } else if (place === 'park') {
    // Spatially integrated lawn attractions with in-place causal visual feedback
    const sandShapes = nonPropLayout.filter(k => ['round', 'square', 'star'].includes(k))
    const slideHasRider = nonPropLayout.includes('cat')
    const benchHasFriends = nonPropLayout.includes('together')
    const pondFx = chosen === 'wave'
      ? `<span class="park-zone-fx fx-pond" aria-hidden="true"><i class="pond-ring r1"></i><i class="pond-ring r2"></i></span>${react === 'wave' ? reactionBubble('wave') : ''}`
      : ''
    const slideFx = slideHasRider
      ? `<span class="park-zone-fx fx-slide" aria-hidden="true">${renderAnimalFrame('cat', { happy: true, fallbackSvg: animalArt('cat') })}</span>${chosen === 'slide' && react === 'slide' ? reactionBubble('slide') : ''}`
      : ''
    const sandboxFx = sandShapes.length
      ? `<span class="park-zone-fx fx-sandbox" aria-hidden="true">${sandShapes.map((k, idx) => `<span class="sand-mold${idx === sandShapes.length - 1 ? ' is-newest' : ''}">${playArt(k, play.tint)}</span>`).join('')}</span>${chosen === 'sandbox' && react === 'sandbox' ? reactionBubble('sandbox') : ''}`
      : ''
    const benchFx = benchHasFriends
      ? `<span class="park-zone-fx fx-bench" aria-hidden="true">${playArt('together')}</span>${chosen === 'bench' && react === 'bench' ? reactionBubble('bench') : ''}`
      : ''
    centerStageHtml = `<div class="park-zones">
      ${piece('sceneObject', 'slide', playArt('slide') + slideFx, 'すべりだい', `park-zone park-slide ${chosen === 'slide' ? 'is-active' : ''}${slideHasRider ? ' has-fx' : ''}`)}
      ${piece('sceneObject', 'sandbox', playArt('sandbox') + sandboxFx, 'すなば', `park-zone park-sandbox ${chosen === 'sandbox' ? 'is-active' : ''}${sandShapes.length ? ' has-fx' : ''}`)}
      ${piece('sceneObject', 'wave', playArt('wave') + pondFx, 'いけ', `park-zone park-pond ${chosen === 'wave' ? 'is-active' : ''}`)}
      ${piece('sceneObject', 'bench', playArt('bench') + benchFx, 'ベンチ', `park-zone park-bench ${chosen === 'bench' ? 'is-active' : ''}${benchHasFriends ? ' has-fx' : ''}`)}
    </div>`
  } else if (place === 'theater') {
    const backdropKey = nonPropLayout.find(k => ['sun','wave','seed','water','flower','leaf','boat'].includes(k))
    const actors = nonPropLayout.filter(k => ['rabbit','cat','fox'].includes(k))
    const curtainKey = play.stage ? 'prop:curtain-open' : 'prop:curtain-closed'
    const hasCurtainArt = hasExternalAsset(curtainKey)
    centerStageHtml = `<div class="theater-box ${play.stage ? 'curtain-open' : 'curtain-closed'} ${hasCurtainArt ? 'has-curtain-art' : ''}">
      ${hasCurtainArt
        ? `<div class="theater-curtain-art" aria-hidden="true">${renderPropFrame(curtainKey, '', 'center', 'curtain-frame')}</div>`
        : '<div class="theater-curtain-left" aria-hidden="true"></div><div class="theater-curtain-right" aria-hidden="true"></div>'}
      <button type="button" data-act="sceneObject" data-value="curtain" class="theater-curtain-hit" aria-label="${play.stage ? 'まくを しめる' : 'まくを あける'}"></button>
      <div class="theater-backdrop">${backdropKey ? playArt(backdropKey, play.tint) : playArt('sun')}</div>
      <div class="theater-actors">${actors.map(k => `<span class="theater-actor">${playArt(k)}</span>`).join('')}</div>
    </div>`
  } else {
    const current = place === 'farm' ? ['', 'seed', chosen][play.stage]
      : place === 'diner' ? (play.stage >= 2 ? 'plate' : chosen)
      : place === 'station' ? 'train'
      : chosen
    const directAction = place === 'farm' ? (play.stage === 0 ? 'carrot' : play.stage === 1 ? 'water' : 'harvest')
      : place === 'station' ? (play.moving ? 'halt' : 'go')
      : place === 'toys' && (current === 'car' || current === 'blocks') ? current
      : place === 'diner' && play.stage === 1 ? 'stove'
      : place === 'diner' && play.stage === 2 ? 'plate'
      : place === 'post' && chosen ? 'send'
      : ''
    const postPreview = place === 'post' && chosen
      ? piece('sceneObject', 'send', objectAppearance({ id: 'preview', kind: 'letter', tint: play.tint, detail: nonPropLayout.join(':'), recipient: play.recipient }), 'おてがみを わたす', 'stage-direct post-letter-card')
      : ''
    const farmIdleSoil = place === 'farm' && play.stage === 0
      ? piece('sceneObject', 'carrot', hasExternalAsset('prop:farm-soil') ? renderPropFrame('prop:farm-soil', '', 'center-bottom', 'farm-plot-art') : playArt('seed'), 'たねを まく', 'stage-direct farm-soil-btn')
      : ''
    const directArt = place === 'farm' && play.stage === 1
      ? renderPropFrame('prop:farm-sprout', playArt('seed'), 'center-bottom')
      : current ? playArt(current, play.tint) : ''
    const result = place === 'florist' && play.blooms.length
      ? objectAppearance({ id: 'preview', kind: chosen === 'pot' ? 'pot' : 'flower', tint: play.tint, blooms: play.blooms })
      : postPreview
      ? postPreview
      : farmIdleSoil
      ? farmIdleSoil
      : current && directAction
      ? piece('sceneObject', directAction, directArt, playLabel(directAction), 'stage-direct is-guided')
      : current ? playArt(current, play.tint) : ''
    const layoutArt = place === 'post' ? '' : nonPropLayout.map(key => playArt(key, play.tint)).join('')
    centerStageHtml = `<div class="venue-result">${result}${layoutArt}</div>`
  }

  const blanketOnHost = place === 'care' && chosen === 'blanket'
  const useCompositeBlanket = blanketOnHost && hasExternalAsset('animal:' + venue.host) && hasAnimalBlanketOverlay()
  const hostArt = renderAnimalFrame(venue.host, {
    happy: Boolean(react),
    blanket: useCompositeBlanket,
    fallbackSvg: animalArt(venue.host),
  })
  const hostOverlay = blanketOnHost && !useCompositeBlanket
    ? `<span class="care-blanket-overlay" aria-hidden="true">${playArt('blanket')}</span>` : ''

  const venueBgKey = 'bg:venue-' + place
  const hasBg = hasBackgroundArt(venueBgKey)
  const freshCue = play.lastCue && (Date.now() - play.lastCue.at < 900) ? play.lastCue.motion : ''
  const motionCls = freshCue ? ' motion-' + freshCue : ''

  const stage = `<div class="venue-stage ${hasBg ? 'has-bg-art ' : ''}${play.moving ? 'moving ' : ''}${react ? 'reacting reacting-' + react : ''}${motionCls}">
    ${renderBackgroundLayer(venueBgKey, '')}
    ${venueFixture(place)}
    ${stageHeader ? `<div class="stage-meta">${stageHeader}</div>` : ''}
    <div class="venue-host stage-animal-alive">
      ${react ? reactionBubble(react) : ''}
      ${piece('hostPlay', '', hostArt + hostOverlay, animals[venue.host])}
    </div>
    ${centerStageHtml}
    ${place === 'clothes' || place === 'theater'
      ? `<div class="venue-player stage-animal-alive">${react && place === 'clothes' ? reactionBubble('sparkle') : ''}${renderAnimalFrame(world.player ?? 'rabbit', { outfit, happy: Boolean(react), fallbackSvg: animalOutfitSvg(world.player ?? 'rabbit', outfit) })}</div>`
      : ''}
    ${worldDisplay(world, place, play)}
  </div>`

  const dock = `<div class="venue-dock">
    <div class="venue-controls">${rows[place]()}</div>
    <div class="venue-footer-bar">${taskMenu(place)}${townPalette(world, place, play)}</div>
  </div>`

  return `<main class="venue venue-${place}" tabindex="-1">${heading}${
    trial ? renderTrial(trial, react, venueBgKey) : stage + storyPanel(play) + dock
  }</main>`
}
