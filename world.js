import { breads, furniture, palette,                                                                           } from './catalog.js?build=3a02c7e4b91d'
import { newTown, decodeTown,                } from './town-state.js?build=3a02c7e4b91d'








export const SAVE_KEY = 'little-woodland.world'
export const defaultSettings          = { minutes:10, music:20, effects:35, voice:55, reduce:false, mode:'match', advanced:false }

export function newWorld()       {
  return {
    version:2, town:newTown(), player:null, food:[], objects:[
      {id:'base-chair', kind:'chair', tint:'sage', slot:0},
      {id:'base-table', kind:'table', tint:'honey', slot:1},
      {id:'base-bed', kind:'bed', tint:'rose', slot:2},
      {id:'base-shelf', kind:'shelf', tint:'blue', slot:null}
    ],
    plate:null, seated:null, lamp:false, curtain:false, settings:{...defaultSettings}, session:null
  }
}

export function decodeWorld(json       )       {
  const raw = JSON.parse(json)
  if (!raw || ![1,2].includes(raw.version) || !Array.isArray(raw.food) || !Array.isArray(raw.objects)) throw Error('Unknown save format')
  const world = newWorld()
  if (raw.version === 2) world.town = decodeTown(raw.town)
  const validId = (id        )              => typeof id === 'string' && /^[\w-]{1,80}$/.test(id)
  const validFood = (item     ) => item && validId(item.id) && Object.hasOwn(breads,item.kind) && typeof item.baked === 'boolean'
  const slots = new Set        ()
  const ids = new Set        ()
  world.objects = raw.objects.filter((item           ) => {
    if (!item || !validId(item.id) || ids.has(item.id) || !Object.hasOwn(furniture,item.kind) || !Object.hasOwn(palette,item.tint)) return false
    if (item.slot !== null) {
      if (![0,1,2,3].includes(item.slot) || slots.has(item.slot)) return false
      slots.add(item.slot)
    }
    ids.add(item.id)
    if (item.parts) item.parts = Array.isArray(item.parts) ? item.parts.slice(0,3).map(part => ['round','long','square','post'].includes(part) ? part : null) : undefined
    return true
  }).slice(0,16)
  if (!world.objects.some(item => item.kind === 'table') || !world.objects.some(item => item.kind === 'chair')) world.objects = newWorld().objects
  const cleanFood = (item     )      => ({id:item.id,kind:item.kind,baked:item.baked,
    ...(['apple','carrot'].includes(item.filling ?? '') ? {filling:item.filling}: {}),
    ...(['seeds','berries'].includes(item.topping ?? '') ? {topping:item.topping}: {})})
  world.plate = validFood(raw.plate) ? cleanFood(raw.plate) : null
  const foodIds = new Set(['basic',world.plate?.id])
  world.food = raw.food.filter((item     ) => {
    if (!validFood(item) || foodIds.has(item.id)) return false
    foodIds.add(item.id)
    return true
  }).slice(0,24-(world.plate && world.plate.id !== 'basic' ? 1:0)).map(cleanFood)
  world.player = ['rabbit','cat','squirrel'].includes(raw.player) ? raw.player : null
  world.lamp = raw.lamp === true
  world.curtain = raw.curtain === true
  world.seated = world.objects.some(item => item.id === raw.seated && item.kind === 'chair' && item.slot !== null) ? raw.seated : null
  const settings = raw.settings ?? {}
  for (const key of ['music','voice','effects']         ) {
    if (Number.isFinite(settings[key])) world.settings[key] = Math.max(0, Math.min(100,settings[key]))
  }
  if ([5,10,15,20,30].includes(settings.minutes)) world.settings.minutes = settings.minutes
  if (['match','memory','pair'].includes(settings.mode)) world.settings.mode = settings.mode
  world.settings.reduce = settings.reduce === true
  world.settings.advanced = settings.advanced === true
  if (Number.isFinite(raw.session?.started) && Number.isFinite(raw.session?.deadline) && raw.session.deadline >= raw.session.started) {
    world.session = {started:raw.session.started, deadline:raw.session.deadline, ended:raw.session.ended === true}
  }
  return world
}
export function moveObject(world      , id       , slot       ) {
  const item = world.objects.find(object => object.id === id)
  if (!item || ![0,1,2,3].includes(slot)) return
  const occupant = world.objects.find(object => object.slot === slot && object.id !== id)
  if (occupant) occupant.slot = item.slot
  item.slot = slot
  if (occupant?.id === world.seated && occupant.slot === null) world.seated = null
}
export function setPlate(world      , id       ) {
  if (!world.objects.some(object => object.kind === 'table' && object.slot !== null)) return false
  const index = world.food.findIndex(item => item.id === id)
  if (index === -1 && id !== 'basic') return false
  if (world.plate && world.plate.id !== 'basic') world.food.push(world.plate)
  world.plate = id === 'basic' ? {id:'basic', kind:'bun', baked:false} : world.food.splice(index,1)[0]
  return true
}
export function remaining(world      , now       ) {
  return world.session ? Math.max(0,world.session.deadline-now) : Infinity
}
