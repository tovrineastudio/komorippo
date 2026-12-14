// Asset Registry & Abstraction Layer for Ver.0.3 alpha
// Single source of truth: ASSET_MANIFEST.csv -> scripts/sync-assets.mjs -> assets-manifest.js
// Separates world/free-play/UI art (EXTERNAL_ASSETS) from controlled cognitive task stimuli
// (EXTERNAL_STIMULUS_ASSETS) so replacing decorative artwork can NEVER alter cognitive task
// conditions or touch hitboxes.

import {
  ASSETS_REVISION,
  ASSET_LEDGER,
  REGISTERED_WORLD_ASSETS,
  REGISTERED_STIMULUS_ASSETS,
  PWA_ASSET_URLS,
} from './assets-manifest.js?build=802df13e420c'

export { ASSETS_REVISION, ASSET_LEDGER, PWA_ASSET_URLS }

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
// Entry shape: { src: './assets/...webp?v=...', anchor?: keyof ASSET_ANCHORS }
export const EXTERNAL_ASSETS = { ...REGISTERED_WORLD_ASSETS }

// Cognitive task stimulus registry — STRICTLY isolated from decorative world artwork
// Entry shape: { src: './assets/stimuli/...webp?v=...', anchor?: keyof ASSET_ANCHORS, verified: true }
export const EXTERNAL_STIMULUS_ASSETS = { ...REGISTERED_STIMULUS_ASSETS }

const DEFAULT_ITEM_TINT_FALLBACK = {
  shirt: 'item:shirt:sage',
  raincoat: 'item:raincoat:blue',
  hat: 'item:hat:honey',
  flower: 'item:flower:rose',
}

export function registerExternalAsset(key, spec) {
  if (key && spec?.src) EXTERNAL_ASSETS[key] = spec
}

// Cognitive stimuli require explicit verified: true (no silent unverified registration)
export function registerStimulusAsset(key, spec) {
  if (!key || !spec?.src) return false
  if (spec.verified !== true) return false
  EXTERNAL_STIMULUS_ASSETS[key] = spec
  return true
}

export function hasExternalAsset(key) {
  return Boolean(key && EXTERNAL_ASSETS[key]?.src)
}

export function hasStimulusAsset(key) {
  return Boolean(key && EXTERNAL_STIMULUS_ASSETS[key]?.src && EXTERNAL_STIMULUS_ASSETS[key]?.verified === true)
}

function resolveWorldEntry(primaryKey, fallbackKeys = []) {
  for (const key of [primaryKey, ...fallbackKeys]) {
    if (key && EXTERNAL_ASSETS[key]?.src) return { key, entry: EXTERNAL_ASSETS[key] }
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
  const found = resolveWorldEntry(key, fallbackKeys)
  const resolvedAnchor = found?.entry.anchor ?? anchor
  const media = found ? buildImgTag(found.entry, resolvedAnchor) : fallbackSvg
  const resolvedAttr = found ? ` data-asset-resolved="${found.key}"` : ''
  const cls = extraClass ? `asset-frame ${extraClass}` : 'asset-frame'
  return `<span class="${cls}" data-asset-domain="world" data-asset-key="${key}"${resolvedAttr} data-anchor="${resolvedAnchor}">${media}</span>`
}

// Cognitive stimuli NEVER inherit uncontrolled decorative EXTERNAL_ASSETS
export function renderStimulusFrame(key, fallbackSvg, anchor = 'center', taskKind = '') {
  const external = EXTERNAL_STIMULUS_ASSETS[key]
  const usable = external?.src && external.verified === true ? external : null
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

// D. Animal renderer supporting happy expression variants & 9-layer aligned outfit/blanket overlays
export function hasAnimalBlanketOverlay() {
  return hasExternalAsset('outfit:blanket-overlay')
}

export function renderAnimalFrame(kind, options = {}) {
  const { outfit = null, happy = false, blanket = false, fallbackSvg = '', extraClass = '' } = options
  const primaryKey = happy ? `animal:${kind}-happy` : `animal:${kind}`
  const found = resolveWorldEntry(primaryKey, happy ? [`animal:${kind}`] : [])
  if (!found) {
    const cls = extraClass ? `asset-frame ${extraClass}` : 'asset-frame'
    return `<span class="${cls}" data-asset-domain="world" data-asset-key="${primaryKey}" data-anchor="center-bottom">${fallbackSvg}</span>`
  }

  const layers = [buildImgTag(found.entry, 'center-bottom', 'asset-layer asset-layer-base')]
  if (outfit?.tint) {
    const wearKey = outfit.kind === 'raincoat' ? `outfit:raincoat-${outfit.tint}` : `outfit:shirt-${outfit.tint}`
    const wear = EXTERNAL_ASSETS[wearKey]
    if (wear?.src) layers.push(buildImgTag(wear, 'center-bottom', 'asset-layer asset-layer-outfit'))
  }
  if (outfit?.hat) {
    const hat = EXTERNAL_ASSETS[`outfit:hat-${outfit.hat}`]
    if (hat?.src) layers.push(buildImgTag(hat, 'center-bottom', 'asset-layer asset-layer-hat'))
  }
  if (blanket) {
    const blanketAsset = EXTERNAL_ASSETS['outfit:blanket-overlay']
    if (blanketAsset?.src) layers.push(buildImgTag(blanketAsset, 'center-bottom', 'asset-layer asset-layer-blanket'))
  }

  const cls = ['asset-frame', 'animal-composite', extraClass].filter(Boolean).join(' ')
  return `<span class="${cls}" data-asset-domain="world" data-asset-key="${primaryKey}" data-asset-resolved="${found.key}" data-anchor="center-bottom">${layers.join('')}</span>`
}

// E. Furniture (4-color variants + free sculpture composite) & workshop parts
export function renderPartFrame(shape, tint = 'honey', fallbackSvg = '', extraClass = '') {
  const key = `part:${shape}:${tint}`
  return renderAssetFrame(key, fallbackSvg, 'center', extraClass, [`part:${shape}`])
}

export function renderFurnitureFrame(kind, tint = 'sage', parts = null, fallbackSvg = '', partFallbackFn = null, extraClass = '') {
  if (kind === 'sculpture') {
    const base = EXTERNAL_ASSETS['furniture:sculpture']
    if (!base?.src) {
      return renderAssetFrame('furniture:sculpture', fallbackSvg, 'furniture', extraClass)
    }
    const baseImg = buildImgTag(base, 'furniture', 'asset-layer asset-layer-base')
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
    const fillAsset = EXTERNAL_ASSETS[`bread:filling-${filling}`]
    if (fillAsset?.src) layers.push(buildImgTag(fillAsset, 'food', 'asset-layer asset-layer-filling'))
  }
  if (topping === 'seeds' || topping === 'berries') {
    const topAsset = EXTERNAL_ASSETS[`bread:topping-${topping}`]
    if (topAsset?.src) layers.push(buildImgTag(topAsset, 'food', 'asset-layer asset-layer-topping'))
  }

  const cls = ['asset-frame', 'bread-composite', extraClass].filter(Boolean).join(' ')
  return `<span class="${cls}" data-asset-domain="world" data-asset-key="${stateKey}" data-asset-resolved="${found.key}" data-anchor="food">${layers.join('')}</span>`
}

// G. World items with normalized color-variant lookup & minimal-set fallback
export function renderItemFrame(token, tint = '', fallbackSvg = '', extraClass = '') {
  if (tint) {
    return renderAssetFrame(`item:${token}:${tint}`, fallbackSvg, 'item', extraClass, [`item:${token}`])
  }
  const fallbackKeys = DEFAULT_ITEM_TINT_FALLBACK[token] ? [DEFAULT_ITEM_TINT_FALLBACK[token]] : []
  return renderAssetFrame(`item:${token}`, fallbackSvg, 'item', extraClass, fallbackKeys)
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

// Distinct subject pictogram for each of the 24 cognitive tasks (non-leaking)
export const ACTIVITY_ICON_KEYS = {
  parcel: 'letter',
  postSort: 'star',
  toysSort: 'car',
  toysSwitch: 'blocks',
  toyPattern: 'triangle',
  farmSize: 'carrot',
  farmCount: 'apple',
  farmFind: 'seed',
  tableSet: 'plate',
  cookingPlan: 'stove',
  orderUpdate: 'donut',
  breadCount: 'bun',
  stationSignal: 'train',
  clothesRain: 'raincoat',
  flowerCount: 'flower',
  flowerSize: 'pot',
  careClues: 'blanket',
  careThirst: 'water',
  soundPair: 'bells',
  soundOne: 'chime',
  storyOrder: 'book',
  storyRecall: 'boat',
  theaterFriend: 'curtain',
  stagePlan: 'wave',
}

export function activityIconKey(taskId) {
  return ACTIVITY_ICON_KEYS[taskId] ?? 'star'
}
