// Asset Registry & Abstraction Layer for Ver.0.3 alpha
// Separates world/free-play art (EXTERNAL_ASSETS) from controlled cognitive task stimuli
// (EXTERNAL_STIMULUS_ASSETS) so replacing decorative artwork can never alter cognitive task conditions
// or touch hitboxes.

export const ASSET_ANCHORS = {
  'center-bottom': { x: 0.5, y: 0.9, objectPosition: 'center bottom' },
  'center': { x: 0.5, y: 0.5, objectPosition: 'center center' },
  'building': { x: 0.5, y: 0.92, objectPosition: 'center bottom' },
  'furniture': { x: 0.5, y: 0.88, objectPosition: 'center bottom' },
  'item': { x: 0.5, y: 0.85, objectPosition: 'center bottom' },
  'food': { x: 0.5, y: 0.82, objectPosition: 'center bottom' }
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
  route: { target: 'planning_correspondence', control: 'clear_non_occluding_state_markers' }
}

// World / free-play / UI external artwork overrides
// Entry shape: { src: './assets/...webp', anchor?: keyof ASSET_ANCHORS }
export const EXTERNAL_ASSETS = {}

// Cognitive task stimulus overrides — STRICTLY isolated from decorative world artwork
// Entry shape: { src: './assets/stimuli/...webp', anchor?: keyof ASSET_ANCHORS, verified?: boolean }
export const EXTERNAL_STIMULUS_ASSETS = {}

export function registerExternalAsset(key, spec) {
  if (key && spec?.src) EXTERNAL_ASSETS[key] = spec
}

export function registerStimulusAsset(key, spec) {
  if (key && spec?.src) EXTERNAL_STIMULUS_ASSETS[key] = spec
}

export function renderAssetFrame(key, fallbackSvg, anchor = 'center', extraClass = '') {
  const external = EXTERNAL_ASSETS[key]
  const resolvedAnchor = external?.anchor ?? anchor
  const anchorSpec = ASSET_ANCHORS[resolvedAnchor] ?? ASSET_ANCHORS.center
  const media = external
    ? `<img class="asset-img" src="${external.src}" alt="" draggable="false" style="object-position:${anchorSpec.objectPosition}">`
    : fallbackSvg
  return `<span class="asset-frame ${extraClass}" data-asset-domain="world" data-asset-key="${key}" data-anchor="${resolvedAnchor}">${media}</span>`
}

// Cognitive stimuli NEVER inherit uncontrolled decorative EXTERNAL_ASSETS
export function renderStimulusFrame(key, fallbackSvg, anchor = 'center', taskKind = '') {
  const external = EXTERNAL_STIMULUS_ASSETS[key]
  const resolvedAnchor = external?.anchor ?? anchor
  const anchorSpec = ASSET_ANCHORS[resolvedAnchor] ?? ASSET_ANCHORS.center
  const media = external
    ? `<img class="asset-img" src="${external.src}" alt="" draggable="false" style="object-position:${anchorSpec.objectPosition}">`
    : fallbackSvg
  return `<span class="asset-frame stimulus-frame" data-asset-domain="stimulus" data-asset-key="stim:${key}" data-task-kind="${taskKind}" data-anchor="${resolvedAnchor}">${media}</span>`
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
  stagePlan: 'wave'
}

export function activityIconKey(taskId) {
  return ACTIVITY_ICON_KEYS[taskId] ?? 'star'
}
