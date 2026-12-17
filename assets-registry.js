// Asset Registry & Abstraction Layer for Komorippo / こもりっぽ (formerly Little Woodland) Ver.0.3 alpha (Rev. 2.0)
// Single source of truth: ASSET_MANIFEST.csv -> scripts/sync-assets.mjs -> assets-manifest.js
// - World / free-play / UI art (EXTERNAL_ASSETS) is strictly separated from cognitive task
//   stimuli (EXTERNAL_STIMULUS_ASSETS) so decorative art can NEVER alter cognitive task conditions.
// - Dress-up uses full-body dressed character images (3 player animals × 3 fixed-color outfits = 9)
//   rather than common outfit overlays. Care-venue blanket overlay remains independent.

import {
  ASSETS_REVISION,
  ASSET_LEDGER,
  REGISTERED_WORLD_ASSETS,
  REGISTERED_STIMULUS_ASSETS,
  PWA_ASSET_URLS,
} from './assets-manifest.js?build=7f42b9c8e1d5'

export { ASSETS_REVISION, ASSET_LEDGER, PWA_ASSET_URLS }

export const PLAYER_ANIMALS = ['rabbit', 'cat', 'squirrel']

export const OUTFIT_COLORS = {
  shirt: 'sage',
  raincoat: 'honey',
  hat: 'rose',
}

export const FIXED_OUTFIT_ITEM_KEYS = {
  shirt: 'item:shirt:sage',
  raincoat: 'item:raincoat:honey',
  hat: 'item:hat:rose',
}

// Legacy item keys safely mapped to Ver.2.0 unified fixed-color item assets
export const LEGACY_WORLD_KEY_ALIASES = {
  'item:shirt': 'item:shirt:sage',
  'item:shirt:honey': 'item:shirt:sage',
  'item:shirt:rose': 'item:shirt:sage',
  'item:shirt:blue': 'item:shirt:sage',
  'item:raincoat': 'item:raincoat:honey',
  'item:raincoat:sage': 'item:raincoat:honey',
  'item:raincoat:rose': 'item:raincoat:honey',
  'item:raincoat:blue': 'item:raincoat:honey',
  'item:hat': 'item:hat:rose',
  'item:hat:sage': 'item:hat:rose',
  'item:hat:honey': 'item:hat:rose',
  'item:hat:blue': 'item:hat:rose',
  'item:flower': 'item:flower:rose',
}

export const ASSET_ANCHORS = {
  'center-bottom': { x: 0.5, y: 0.9, objectPosition: 'center bottom' },
  center: { x: 0.5, y: 0.5, objectPosition: 'center center' },
  building: { x: 0.5, y: 0.92, objectPosition: 'center bottom' },
  furniture: { x: 0.5, y: 0.88, objectPosition: 'center bottom' },
  item: { x: 0.5, y: 0.85, objectPosition: 'center bottom' },
  food: { x: 0.5, y: 0.82, objectPosition: 'center bottom' },
}

// Controlled stimulus contracts per cognitive task kind (Section 15 & 16)
export const STIMULUS_CONSTRAINTS = {
  sort: { target: 'color_or_shape', control: 'zero_color_shape_correlation_unless_intended' },
  switch: { target: 'rule_shift', control: 'bivalent_conflict_maintained_between_color_and_shape' },
  quantity: { target: 'numerosity', control: 'uniform_item_area_and_non_overlapping_layout' },
  size: { target: 'relative_scale', control: 'strict_canvas_occupancy_ratio_across_sm_md_lg_xl' },
  memory: { target: 'short_term_retention', control: 'no_residual_visual_cues_during_respond_phase' },
  update: { target: 'working_memory_update', control: 'distinct_change_phase_no_early_answer_leak' },
  audio: { target: 'auditory_discrimination', control: 'no_visual_cue_predicting_target_sound' },
  signal: { target: 'inhibitory_control', control: 'high_contrast_go_stop_shape_and_color_distinct' },
  sequence: { target: 'serial_order', control: 'equal_salience_across_options' },
  route: { target: 'planning_correspondence', control: 'clear_non_occluding_state_markers' },
}

// World / free-play / UI external artwork registry (auto-populated at build/sync time)
export const EXTERNAL_ASSETS = { ...REGISTERED_WORLD_ASSETS }

// Cognitive task stimulus registry — STRICTLY isolated from decorative world artwork
export const EXTERNAL_STIMULUS_ASSETS = { ...REGISTERED_STIMULUS_ASSETS }

// Runtime broken-URL tracker so failed image loads automatically fall back to SVG/CSS
const FAILED_ASSET_URLS = new Set()
let fallbackListenerInstalled = false

export function markAssetFailed(src) {
  if (!src || FAILED_ASSET_URLS.has(src)) return false
  FAILED_ASSET_URLS.add(src)
  return true
}

export function clearFailedAssets() {
  FAILED_ASSET_URLS.clear()
}

export function installAssetErrorFallback(rootEl, onFallback) {
  if (!rootEl || fallbackListenerInstalled) return
  fallbackListenerInstalled = true
  rootEl.addEventListener(
    'error',
    event => {
      const target = event.target
      if (!target || target.tagName !== 'IMG') return
      if (!target.classList.contains('asset-img') && !target.classList.contains('stage-bg-img')) return
      const src = target.getAttribute('src')
      if (markAssetFailed(src) && typeof onFallback === 'function') {
        onFallback(src)
      }
    },
    true
  )
}

function normalizeWorldKey(key) {
  return LEGACY_WORLD_KEY_ALIASES[key] ?? key
}

export function registerExternalAsset(key, spec) {
  const normalized = normalizeWorldKey(key)
  if (normalized && spec?.src) EXTERNAL_ASSETS[normalized] = spec
}

// Cognitive stimuli require explicit verified: true (no silent unverified registration)
export function registerStimulusAsset(key, spec) {
  if (!key || !spec?.src) return false
  if (spec.verified !== true) return false
  EXTERNAL_STIMULUS_ASSETS[key] = spec
  return true
}

function isUsableEntry(entry) {
  return Boolean(entry?.src && !FAILED_ASSET_URLS.has(entry.src))
}

export function hasExternalAsset(key) {
  const normalized = normalizeWorldKey(key)
  return Boolean(normalized && isUsableEntry(EXTERNAL_ASSETS[normalized]))
}

export function hasStimulusAsset(key) {
  return Boolean(key && isUsableEntry(EXTERNAL_STIMULUS_ASSETS[key]) && EXTERNAL_STIMULUS_ASSETS[key]?.verified === true)
}

function resolveWorldEntry(primaryKey, fallbackKeys = []) {
  for (const rawKey of [primaryKey, ...fallbackKeys]) {
    if (!rawKey) continue
    const key = normalizeWorldKey(rawKey)
    if (isUsableEntry(EXTERNAL_ASSETS[key])) return { key, entry: EXTERNAL_ASSETS[key] }
  }
  return null
}

function buildImgTag(entry, anchor = 'center', extraClass = '') {
  const resolvedAnchor = entry.anchor ?? anchor
  const anchorSpec = ASSET_ANCHORS[resolvedAnchor] ?? ASSET_ANCHORS.center
  const cls = extraClass ? `asset-img ${extraClass}` : 'asset-img'
  return `<img class="${cls}" src="${entry.src}" alt="" draggable="false" style="object-position:${anchorSpec.objectPosition}">`
}

export function renderAssetFrame(key, fallbackSvg, anchor = 'center', extraClass = '', fallbackKeys = []) {
  const normalizedKey = normalizeWorldKey(key)
  const found = resolveWorldEntry(normalizedKey, fallbackKeys)
  const resolvedAnchor = found?.entry.anchor ?? anchor
  const media = found ? buildImgTag(found.entry, resolvedAnchor) : fallbackSvg
  const resolvedAttr = found ? ` data-asset-resolved="${found.key}"` : ''
  const cls = extraClass ? `asset-frame ${extraClass}` : 'asset-frame'
  return `<span class="${cls}" data-asset-domain="world" data-asset-key="${normalizedKey}"${resolvedAttr} data-anchor="${resolvedAnchor}">${media}</span>`
}

// Cognitive stimuli NEVER inherit uncontrolled decorative EXTERNAL_ASSETS
export function renderStimulusFrame(key, fallbackSvg, anchor = 'center', taskKind = '') {
  const external = EXTERNAL_STIMULUS_ASSETS[key]
  const usable = isUsableEntry(external) && external.verified === true ? external : null
  const resolvedAnchor = usable?.anchor ?? anchor
  const media = usable ? buildImgTag(usable, resolvedAnchor) : fallbackSvg
  const resolvedAttr = usable ? ` data-asset-resolved="stim:${key}"` : ''
  return `<span class="asset-frame stimulus-frame" data-asset-domain="stimulus" data-asset-key="stim:${key}"${resolvedAttr} data-task-kind="${taskKind}" data-anchor="${resolvedAnchor}">${media}</span>`
}

// A. Background layer (town districts, rooms, venues) with automatic fallback to existing CSS scenery
export function hasBackgroundArt(key, fallbackKey = '') {
  return Boolean(resolveWorldEntry(key, fallbackKey ? [fallbackKey] : []))
}

export function renderBackgroundLayer(key, fallbackHtml = '', fallbackKey = '') {
  const found = resolveWorldEntry(key, fallbackKey ? [fallbackKey] : [])
  if (!found) return fallbackHtml
  return `<div class="stage-bg-layer" data-asset-domain="world" data-asset-key="${key}" data-asset-resolved="${found.key}" aria-hidden="true"><img class="stage-bg-img" src="${found.entry.src}" alt="" draggable="false"></div>`
}

// C. Fixed stage props (window, lamp, oven, curtain, farm soil/sprout, town bench)
export function renderPropFrame(key, fallbackHtml, anchor = 'center', extraClass = '', fallbackKeys = []) {
  const found = resolveWorldEntry(key, fallbackKeys)
  const resolvedAnchor = found?.entry.anchor ?? anchor
  const media = found ? buildImgTag(found.entry, resolvedAnchor) : fallbackHtml
  const resolvedAttr = found ? ` data-asset-resolved="${found.key}"` : ''
  const cls = ['asset-frame', 'prop-frame', found ? 'has-external-asset' : '', extraClass].filter(Boolean).join(' ')
  return `<span class="${cls}" data-asset-domain="world" data-asset-key="${key}"${resolvedAttr} data-anchor="${resolvedAnchor}">${media}</span>`
}

// D. Animal renderer (Ver.2.0):
// - Undressed animals: idle + happy expression variants (+ care venue blanket overlay kept separate)
// - Dressed player animals (rabbit/cat/squirrel × shirt-sage / raincoat-honey / hat-rose):
//   switches to full-body dressed image; during happy reactions keeps the dressed image intact
//   with motion/bubble feedback (outfit NEVER disappears on happy or partial fallback).
export function hasAnimalBlanketOverlay() {
  return hasExternalAsset('outfit:blanket-overlay')
}

export function dressedAnimalAssetKey(kind, outfit) {
  if (!outfit?.kind || !PLAYER_ANIMALS.includes(kind)) return ''
  const fixedTint = OUTFIT_COLORS[outfit.kind]
  if (!fixedTint) return ''
  return `animal:${kind}:${outfit.kind}-${fixedTint}`
}

export function renderAnimalFrame(kind, options = {}) {
  const { outfit = null, happy = false, blanket = false, fallbackSvg = '', extraClass = '' } = options
  const dressedKey = dressedAnimalAssetKey(kind, outfit)

  if (dressedKey) {
    const found = resolveWorldEntry(dressedKey)
    const happyCls = happy ? 'is-happy-motion' : ''
    const cls = ['asset-frame', 'animal-dressed', happyCls, extraClass].filter(Boolean).join(' ')
    if (!found) {
      // Never fall back to undressed animal_<kind>.webp when wearing clothes
      return `<span class="${cls}" data-asset-domain="world" data-asset-key="${dressedKey}" data-anchor="center-bottom">${fallbackSvg}</span>`
    }
    return `<span class="${cls}" data-asset-domain="world" data-asset-key="${dressedKey}" data-asset-resolved="${found.key}" data-anchor="center-bottom">${buildImgTag(found.entry, 'center-bottom')}</span>`
  }

  const primaryKey = happy ? `animal:${kind}-happy` : `animal:${kind}`
  const found = resolveWorldEntry(primaryKey, happy ? [`animal:${kind}`] : [])
  if (!found) {
    const cls = extraClass ? `asset-frame ${extraClass}` : 'asset-frame'
    return `<span class="${cls}" data-asset-domain="world" data-asset-key="${primaryKey}" data-anchor="center-bottom">${fallbackSvg}</span>`
  }

  if (blanket) {
    const blanketFound = resolveWorldEntry('outfit:blanket-overlay')
    if (blanketFound) {
      const layers = [
        buildImgTag(found.entry, 'center-bottom', 'asset-layer asset-layer-base'),
        buildImgTag(blanketFound.entry, 'center-bottom', 'asset-layer asset-layer-blanket'),
      ]
      const cls = ['asset-frame', 'animal-composite', extraClass].filter(Boolean).join(' ')
      return `<span class="${cls}" data-asset-domain="world" data-asset-key="${primaryKey}" data-asset-resolved="${found.key}" data-anchor="center-bottom">${layers.join('')}</span>`
    }
  }

  const cls = ['asset-frame', extraClass].filter(Boolean).join(' ')
  return `<span class="${cls}" data-asset-domain="world" data-asset-key="${primaryKey}" data-asset-resolved="${found.key}" data-anchor="center-bottom">${buildImgTag(found.entry, 'center-bottom')}</span>`
}

// E. Furniture (4-color variants + free sculpture composite) & workshop parts
export function renderPartFrame(shape, tint = 'honey', fallbackSvg = '', extraClass = '') {
  const key = `part:${shape}:${tint}`
  return renderAssetFrame(key, fallbackSvg, 'center', extraClass, [`part:${shape}`])
}

export function renderFurnitureFrame(kind, tint = 'sage', parts = null, fallbackSvg = '', partFallbackFn = null, extraClass = '') {
  if (kind === 'sculpture') {
    const baseFound = resolveWorldEntry('furniture:sculpture')
    if (!baseFound) {
      return renderAssetFrame('furniture:sculpture', fallbackSvg, 'furniture', extraClass)
    }
    const baseImg = buildImgTag(baseFound.entry, 'furniture', 'asset-layer asset-layer-base')
    const partLayers = Array.isArray(parts)
      ? parts
          .map((shape, idx) => {
            if (!shape) return ''
            const leftPct = ((14 + idx * 28) / 120) * 100
            const topPct = ((idx % 2 ? 27 : 38) / 100) * 100
            const partFallback = partFallbackFn ? partFallbackFn(shape, tint) : ''
            return `<span class="sculpture-part-layer" style="left:${leftPct.toFixed(2)}%;top:${topPct.toFixed(2)}%">${renderPartFrame(shape, tint, partFallback)}</span>`
          })
          .join('')
      : ''
    const cls = ['asset-frame', 'furniture-composite', extraClass].filter(Boolean).join(' ')
    return `<span class="${cls}" data-asset-domain="world" data-asset-key="furniture:sculpture" data-asset-resolved="furniture:sculpture" data-anchor="furniture">${baseImg}${partLayers}</span>`
  }

  const colorKey = tint ? `furniture:${kind}:${tint}` : `furniture:${kind}`
  return renderAssetFrame(colorKey, fallbackSvg, 'furniture', extraClass, [`furniture:${kind}`])
}

// F. Breads (raw/baked states + filling/topping overlays)
export function renderBreadFrame(kind, baked = false, filling = undefined, topping = undefined, fallbackSvg = '', extraClass = '') {
  const stateKey = `bread:${kind}:${baked ? 'baked' : 'raw'}`
  const found = resolveWorldEntry(stateKey, baked ? [`bread:${kind}:raw`, `bread:${kind}`] : [`bread:${kind}`])
  if (!found) {
    const cls = extraClass ? `asset-frame ${extraClass}` : 'asset-frame'
    return `<span class="${cls}" data-asset-domain="world" data-asset-key="${stateKey}" data-anchor="food">${fallbackSvg}</span>`
  }

  const layers = [buildImgTag(found.entry, 'food', 'asset-layer asset-layer-base')]
  if (filling === 'apple' || filling === 'carrot') {
    const fillFound = resolveWorldEntry(`bread:filling-${filling}`)
    if (fillFound) layers.push(buildImgTag(fillFound.entry, 'food', 'asset-layer asset-layer-filling'))
  }
  if (topping === 'seeds' || topping === 'berries') {
    const topFound = resolveWorldEntry(`bread:topping-${topping}`)
    if (topFound) layers.push(buildImgTag(topFound.entry, 'food', 'asset-layer asset-layer-topping'))
  }

  const cls = ['asset-frame', 'bread-composite', extraClass].filter(Boolean).join(' ')
  return `<span class="${cls}" data-asset-domain="world" data-asset-key="${stateKey}" data-asset-resolved="${found.key}" data-anchor="food">${layers.join('')}</span>`
}

// G. World items with Ver.2.0 unified fixed-color clothing mapping & flower color lookup
export function renderItemFrame(token, tint = '', fallbackSvg = '', extraClass = '') {
  if (Object.hasOwn(FIXED_OUTFIT_ITEM_KEYS, token)) {
    return renderAssetFrame(FIXED_OUTFIT_ITEM_KEYS[token], fallbackSvg, 'item', extraClass)
  }
  if (token === 'flower') {
    const key = tint ? `item:flower:${tint}` : 'item:flower:rose'
    return renderAssetFrame(key, fallbackSvg, 'item', extraClass, ['item:flower:rose'])
  }
  if (tint) {
    return renderAssetFrame(`item:${token}:${tint}`, fallbackSvg, 'item', extraClass, [`item:${token}`])
  }
  return renderAssetFrame(`item:${token}`, fallbackSvg, 'item', extraClass)
}

// H. UI Icons & Reaction Bubbles (SVG or WebP)
export function renderUiIconFrame(name, fallbackSvg, extraClass = '') {
  const key = `ui:${name}`
  const found = resolveWorldEntry(key)
  const media = found ? buildImgTag(found.entry, 'center') : fallbackSvg
  const resolvedAttr = found ? ` data-asset-resolved="${found.key}"` : ''
  const cls = ['asset-frame', 'ui-icon-frame', found ? 'has-external-asset' : '', extraClass].filter(Boolean).join(' ')
  return `<span class="${cls}" data-asset-domain="ui" data-asset-key="${key}"${resolvedAttr} data-anchor="center">${media}</span>`
}

export function renderReactionFrame(kind, fallbackSvg, extraClass = '') {
  const key = `reaction:${kind}`
  const found = resolveWorldEntry(key)
  const media = found ? buildImgTag(found.entry, 'center') : fallbackSvg
  const resolvedAttr = found ? ` data-asset-resolved="${found.key}"` : ''
  const cls = ['asset-frame', 'reaction-frame', found ? 'has-external-asset' : '', extraClass].filter(Boolean).join(' ')
  return `<span class="${cls}" data-asset-domain="ui" data-asset-key="${key}"${resolvedAttr} data-anchor="center">${media}</span>`
}

// Distinct subject pictogram for each of the 24 cognitive tasks (strictly non-leaking: never matches any task option/answer)
export const ACTIVITY_ICON_KEYS = {
  parcel: 'letter',
  postSort: 'squirrel',
  toysSort: 'round',
  toysSwitch: 'blocks',
  toyPattern: 'cat',
  farmSize: 'sun',
  farmCount: 'pot',
  farmFind: 'rabbit',
  tableSet: 'plate',
  cookingPlan: 'pot',
  orderUpdate: 'rabbit',
  breadCount: 'plate',
  stationSignal: 'train',
  clothesRain: 'hat',
  flowerCount: 'pot',
  flowerSize: 'sun',
  careClues: 'rabbit',
  careThirst: 'sun',
  soundPair: 'star',
  soundOne: 'heart',
  storyOrder: 'book',
  storyRecall: 'owl',
  theaterFriend: 'curtain',
  stagePlan: 'sun',
}

export function activityIconKey(taskId) {
  return ACTIVITY_ICON_KEYS[taskId] ?? 'star'
}
