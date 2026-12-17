import { palette,           } from './catalog.js?build=7f42b9c8e1d5'
import { districts, townItems, venues, OUTFIT_COLORS } from './town.js?build=7f42b9c8e1d5'
import { activities,                 } from './activities.js?build=7f42b9c8e1d5'























export const basics                                    = {
  home:['letter','blocks','apple','flower','blanket','chime','book'],
  bakery:['apple'],
  diner:['carrot','flower'],
  park:['blocks','apple','flower','blanket'],
  theater:['raincoat','chime','flower','book'],
  care:['blanket']
}
export function newTown()           {
  return {cargo:[],outfit:null,display:{},props:{},mail:{},sortingRevision:1,progress:{},difficulty:'auto',overrides:{},historyEnabled:false,history:[]}
}
const locations = ['home','bakery','shop',...Object.keys(venues)]
export function canUse(item         ,place       ) {
  const uses                   = townItems[item].uses
  return uses.includes(place) || uses.includes('all')
}
const modes              = ['basic','expanded','bounded','auto']
export function normalizeOutfit(rawOutfit) {
  if (!rawOutfit || typeof rawOutfit !== 'object') return null
  // Deterministic migration rule (Ver.2.0):
  // 1. Legacy simultaneous wear with hat (e.g. { kind:'shirt'|'raincoat', tint, hat }) or kind:'hat' -> hat (rose)
  // 2. raincoat (any legacy tint) -> raincoat (honey)
  // 3. shirt (any legacy tint) -> shirt (sage)
  if (rawOutfit.kind === 'hat' || Object.hasOwn(palette, rawOutfit.hat)) {
    return { kind: 'hat', tint: OUTFIT_COLORS.hat }
  }
  if (rawOutfit.kind === 'raincoat') {
    return { kind: 'raincoat', tint: OUTFIT_COLORS.raincoat }
  }
  if (rawOutfit.kind === 'shirt') {
    return { kind: 'shirt', tint: OUTFIT_COLORS.shirt }
  }
  return null
}

function readItem(raw    )                 {
  if (!raw || typeof raw.id !== 'string' || !/^[\w-]{1,80}$/.test(raw.id) ||
      !Object.hasOwn(townItems,raw.kind) || !Object.hasOwn(palette,raw.tint)) return null
  const normalizedTint = Object.hasOwn(OUTFIT_COLORS, raw.kind) ? OUTFIT_COLORS[raw.kind] : raw.tint
  return {id:raw.id,kind:raw.kind,tint:normalizedTint,
    ...(raw.kind === 'letter' && Object.hasOwn(venues,raw.recipient) ? {recipient:raw.recipient}:{}),
    ...(['flower','pot'].includes(raw.kind) && Array.isArray(raw.blooms) ? {blooms:raw.blooms
      .filter((b    ) => b && ['flower','leaf'].includes(b.kind) && Object.hasOwn(palette,b.tint))
      .slice(0,4).map((b    ) => ({kind:b.kind,tint:b.tint}))}:{}),
    ...(raw.kind === 'plate' && Array.isArray(raw.ingredients) ? {ingredients:raw.ingredients.filter((id        ) =>
      typeof id === 'string' && /^[\w-]{1,80}$/.test(id)).slice(0,4)}:{}),...(typeof raw.detail === 'string' && /^[\w:-]{1,75}$/.test(raw.detail) ? {detail:raw.detail}: {})}
}
export function decodeTown(raw    )           {
  if (!raw || !Array.isArray(raw.cargo) || !raw.display || !raw.progress) throw Error('Invalid town state')
  const town = newTown()
  const ids = new Set        ()
  for (const row of raw.cargo.slice(0,64)) {
    const item = readItem(row)
    if (!item || ids.has(item.id) || item.id.startsWith('basic-')) continue
    ids.add(item.id)
    town.cargo.push(item)
  }
  town.outfit = normalizeOutfit(raw.outfit)
  for (const place of locations) {
    const display = raw.display[place]
    if (Array.isArray(display)) town.display[place] = display.slice(0,4).map(readItem).filter((item                )                    => !!item && canUse(item.kind,place))
    if (Array.isArray(raw.props?.[place])) town.props[place] = raw.props[place].slice(-4).filter((id        ) =>
      typeof id === 'string' && /^[\w-]{1,80}$/.test(id))
    const mail = readItem(raw.mail?.[place])
    if (mail?.kind === 'letter') town.mail[place] = mail
  }
  for (const task of Object.keys(activities)) {
    for (const condition of ['basic','expanded']) {
      const key = task+':'+condition
      if ((task !== 'toysSwitch' || raw.sortingRevision === 1) && Array.isArray(raw.progress[key])) town.progress[key] = raw.progress[key].slice(-5).filter((value        ) => typeof value === 'boolean')
    }
    if (modes.includes(raw.overrides?.[task])) town.overrides[task] = raw.overrides[task]
  }
  if (modes.includes(raw.difficulty)) town.difficulty = raw.difficulty
  town.historyEnabled = raw.historyEnabled === true
  if (town.historyEnabled && Array.isArray(raw.history)) {
    town.history = raw.history.slice(-40).filter((entry    ) => entry && locations.includes(entry.place) &&
      (entry.activity === 'visit' || Object.hasOwn(activities,entry.activity)) && Number.isFinite(entry.minutes))
      .map((entry    ) => ({place:entry.place,activity:entry.activity,assist:entry.assist === true,minutes:Math.min(30,Math.max(0,Math.floor(entry.minutes)))}))
  }
  return town
}

export function carryTown(town          ,item           ) {
  if (town.cargo.length >= 64 || town.cargo.some(entry => entry.id === item.id)) return false
  town.cargo.push(item)
  return true
}
export function townAvailable(town          ,place       ) {
  const start = (basics[place] ?? []).map(kind => ({id:'basic-'+kind,kind,tint:OUTFIT_COLORS[kind] ?? 'sage'}))
  return [...start,...town.cargo.filter(item => canUse(item.kind,place))]
}
export function showTownItem(town          ,place       ,item           ) {
  if (!canUse(item.kind,place)) return false
  const shown = town.display[place] ?? []
  const other = shown.filter(row => row.id !== item.id)
  if (other.length >= 4) return false
  town.display[place] = [...other,item]
  return true
}
export function deliverTown(town          ,place       ,item           ) {
  if (item.kind !== 'letter' || !locations.includes(place) || (item.recipient && item.recipient !== place)) return false
  town.mail[place] = item
  town.cargo = town.cargo.filter(row => row.id !== item.id)
  return true
}
export function districtFor(place       ) {
  return (Object.keys(districts)                              ).find(key => (districts[key].places                     ).includes(place)) ?? 'square'
}
