import { palette } from './catalog.js?build=3a02c7e4b91d'
import { venues, townItems, OUTFIT_COLORS } from './town.js?build=3a02c7e4b91d'
import { carryTown, showTownItem, deliverTown } from './town-state.js?build=3a02c7e4b91d'
import { playInstrument } from './audio.js?build=3a02c7e4b91d'

function setCue(play, sfx, social = '', motion = '') {
  play.lastCue = { sfx, social, motion, at: Date.now() }
}

export function freeAction(world, place, play, key, makeId) {
  play.fullKind = ''
  play.lastCue = null
  const item = (kind, detail) => ({
    id: makeId(), kind, tint: play.tint,
    ...(detail ? {detail} : {}),
    ...(kind === 'letter' && play.recipient ? {recipient: play.recipient} : {}),
    ...(['flower','pot'].includes(kind) && play.blooms.length ? {blooms: play.blooms.map(bloom => ({...bloom}))} : {}),
    ...(kind === 'plate' && play.ingredientIds.length ? {ingredients: [...play.ingredientIds]} : {})
  })
  const carry = (kind, detail) => {
    const ok = carryTown(world.town, item(kind, detail))
    if (!ok) {
      play.fullKind = 'cargo'
      setCue(play, 'gentle-limit', '', 'nudge')
      return 'かごが いっぱいだよ'
    }
    setCue(play, 'basket-put', 'happy', 'settle')
    return 'かごに はいったよ'
  }
  switch (place) {
    case 'post':
      if (['to-clothes','to-park','to-theater'].includes(key)) { play.recipient = key.slice(3); setCue(play, 'ui-select'); break }
      if (key === 'undo') { play.layout.pop(); if (!play.layout.length) play.choice = ''; setCue(play, 'ui-cancel'); break }
      if (['star','heart','letter'].includes(key)) {
        play.choice = 'letter'
        play.layout = [...play.layout.slice(-2), key === 'letter' ? 'round' : key]
        setCue(play, 'paper-stamp', '', 'stamp')
      } else if (key === 'carry' && play.choice) return carry('letter', play.layout.join(':'))
      else if (key === 'send' && play.choice) {
        const delivered = deliverTown(world.town, 'post', item('letter', play.layout.join(':')))
        setCue(play, delivered ? 'mail-deliver' : 'gentle-limit', delivered ? 'thanks' : '', delivered ? 'settle' : 'nudge')
        return delivered ? 'おてがみを よんだよ' : 'あてさきの おみせへ もっていこう'
      }
      break
    case 'toys':
      if (key === 'undo') { play.layout.pop(); play.choice = play.layout.at(-1) ?? ''; setCue(play, 'ui-cancel'); break }
      if (key === 'clear') { play.layout = []; play.choice = ''; setCue(play, 'basket-close'); }
      else if (['blocks','car'].includes(key)) {
        play.choice = key
        play.layout = [...play.layout.slice(-4), key]
        setCue(play, key === 'car' ? 'toy-roll' : 'wood-stack', 'happy', key === 'car' ? 'glide' : 'settle')
      } else if (key === 'carry' && play.choice) return carry(play.choice)
      break
    case 'farm':
      if (key === 'undo' && play.stage === 1) { play.stage = 0; play.choice = ''; setCue(play, 'ui-cancel'); break }
      if (play.stage === 0 && ['carrot','apple'].includes(key)) {
        play.choice = key
        play.stage = 1
        setCue(play, 'plant-seed', '', 'settle')
        return 'たねを まいたよ'
      }
      if (play.stage === 1 && key === 'water') {
        play.stage = 2
        setCue(play, 'water-pour', 'happy', 'bloom')
        return 'おおきく なったよ'
      }
      if (play.stage === 2 && key === 'harvest') {
        const saved = carry(play.choice)
        if (saved === 'かごに はいったよ') {
          play.stage = 0
          setCue(play, 'plant-sprout', 'happy', 'settle')
        }
        return saved
      }
      break
    case 'diner':
      if (key === 'undo') {
        if (play.stage > 1) play.stage--
        else {
          const index = play.layout.findLastIndex(entry => !entry.startsWith('prop-'))
          if (index >= 0) play.layout.splice(index, 1)
          play.ingredientIds.pop()
          if (!play.layout.some(entry => !entry.startsWith('prop-'))) { play.choice = ''; play.stage = 0 }
        }
        setCue(play, 'ui-cancel')
        break
      }
      if (key === 'carrot') {
        play.choice = 'carrot'
        play.ingredientIds = ['basic-carrot']
        play.layout = [...play.layout.filter(entry => entry.startsWith('prop-')), 'carrot']
        play.stage = 1
        setCue(play, 'wood-pick', '', 'settle')
      }
      if (key === 'stove') {
        if (!play.layout.some(entry => !entry.startsWith('prop-'))) play.layout = [...play.layout.filter(entry => entry.startsWith('prop-')), 'carrot']
        play.stage = 2
        setCue(play, 'sizzle-cook', '', 'simmer')
      }
      if (key === 'plate' && play.stage === 2) {
        play.stage = 3
        setCue(play, 'plate-set', 'happy', 'settle')
      }
      if (key === 'carry' && play.stage === 3) return carry('plate', play.layout.filter(k => !k.startsWith('prop-')).join(':'))
      if (key === 'eat' && play.stage === 3) {
        play.stage = 0
        play.layout = play.layout.filter(k => k.startsWith('prop-'))
        play.ingredientIds = []
        play.choice = ''
        setCue(play, 'food-eat', 'eat', 'settle')
        return 'ごちそうさま！'
      }
      break
    case 'station':
      if (key === 'seat-left' || key === 'seat-right') {
        const passenger = key === 'seat-left' ? 'cat' : 'squirrel'
        const boarding = !play.layout.includes(passenger)
        play.layout = boarding ? [...play.layout, passenger] : play.layout.filter(row => row !== passenger)
        setCue(play, boarding ? 'wood-place' : 'ui-cancel', boarding ? 'greet' : '')
        break
      }
      if (key === 'together') {
        play.choice = play.choice ? '' : 'cat'
        play.layout = play.choice ? [play.choice] : []
        setCue(play, play.choice ? 'wood-place' : 'ui-cancel', play.choice ? 'greet' : '')
      }
      if (key === 'go' || key === 'halt') {
        play.moving = key === 'go'
        setCue(play, key === 'go' ? 'train-whistle' : 'train-chug')
      }
      break
    case 'clothes':
      if (key === 'none') {
        world.town.outfit = null
        play.choice = ''
        setCue(play, 'cloth-rustle')
        return 'もとの すがたに もどったよ'
      }
      if (key === 'shirt' || key === 'raincoat' || key === 'hat') {
        if (world.town.outfit?.kind === key) {
          world.town.outfit = null
          play.choice = ''
          setCue(play, 'cloth-rustle')
          return key === 'hat' ? 'ぼうしを とったよ' : 'もとの すがたに もどったよ'
        }
        play.choice = key
        play.tint = OUTFIT_COLORS[key]
        world.town.outfit = { kind: key, tint: OUTFIT_COLORS[key] }
        setCue(play, 'cloth-wear', 'happy', 'settle')
        return key === 'hat' ? 'ぼうしを かぶったよ' : 'きがえたよ'
      }
      break
    case 'florist':
      if (Object.hasOwn(palette, key)) { play.tint = key; setCue(play, 'ui-select') }
      if (key === 'flower' || key === 'leaf') {
        if (play.blooms.length === 4) {
          play.fullKind = 'blooms'
          setCue(play, 'gentle-limit', '', 'nudge')
          return 'ひとつ もどしてから くわえよう'
        }
        if (!play.choice) play.choice = 'flower'
        play.blooms.push({kind: key, tint: play.tint})
        setCue(play, key === 'flower' ? 'flower-bloom' : 'leaf-rustle', '', 'bloom')
      }
      if (key === 'pot') {
        play.choice = play.choice === 'pot' ? 'flower' : 'pot'
        setCue(play, 'wood-place', '', 'settle')
      }
      if (key === 'undo') { play.blooms.pop(); setCue(play, 'ui-cancel') }
      if (key === 'carry' && play.blooms.length) return carry(play.choice, play.blooms.map(b => b.kind).join(':'))
      break
    case 'care':
      if (key === 'carry') return carry('blanket')
      play.choice = key
      if (key === 'water') setCue(play, 'water-pour', 'thanks', 'ripple')
      else if (key === 'blanket') setCue(play, 'blanket-tuck', 'rest', 'sway')
      else if (key === 'brush') setCue(play, 'brush-soft', 'happy', 'sway')
      else if (key === 'bench') setCue(play, 'wood-place', 'rest')
      return key === 'bench' ? 'すこし やすもう' : 'ありがとう'
    case 'music':
      if (key === 'carry' && play.choice) return carry(play.choice)
      if (key === 'together') {
        if (play.choice) playInstrument(world.settings, play.choice)
        playInstrument(world.settings, play.choice === 'drum' ? 'bells' : 'drum', .22)
        setCue(play, '', 'happy', 'ring')
        return 'いっしょに ならそう'
      }
      play.choice = key
      playInstrument(world.settings, key)
      setCue(play, '', '', 'ring')
      break
    case 'park':
      play.choice = key
      if (key === 'sandbox') {
        const props = play.layout.filter(entry => entry.startsWith('prop-'))
        const shapes = play.layout.filter(entry => ['round','square','star'].includes(entry)).slice(-3)
        play.layout = [...props, ...shapes, ['round','square','star'][play.stage++ % 3]]
        setCue(play, 'sandbox-pat', '', 'settle')
      } else if (key === 'slide') {
        play.layout = [...play.layout.filter(entry => entry.startsWith('prop-')), 'cat']
        setCue(play, 'slide-whoosh', 'happy', 'glide')
      } else if (key === 'bench') {
        play.layout = [...play.layout.filter(entry => entry.startsWith('prop-')), 'together']
        setCue(play, 'wood-place', 'rest', 'settle')
      } else if (key === 'wave') {
        setCue(play, 'water-ripple', '', 'ripple')
      }
      break
    case 'library':
      if (key === 'carry' && (play.choice === 'book' || play.choice === 'boat')) return carry(play.choice)
      if (key === 'book' || key === 'boat') {
        play.choice = key
        play.book = key
        play.page = 0
        setCue(play, 'page-turn', '', 'page')
      }
      break
    case 'theater':
      if (key === 'undo') {
        const index = play.layout.findLastIndex(entry => !entry.startsWith('prop-'))
        if (index >= 0) play.layout.splice(index, 1)
        setCue(play, 'ui-cancel')
        break
      }
      if (key === 'curtain') {
        play.stage = play.stage ? 0 : 1
        setCue(play, 'curtain-swish', '', 'curtain')
      }
      if (key === 'together') {
        play.layout = [...play.layout.filter(entry => entry.startsWith('prop-')), ...play.layout.filter(entry => !entry.startsWith('prop-')).slice(-2), ['rabbit','cat','fox'][play.layout.filter(entry => !entry.startsWith('prop-')).length % 3]]
        setCue(play, 'wood-place', 'greet', 'settle')
      }
      if (key === 'sun') {
        play.layout = [...play.layout.filter(entry => entry !== 'sun' && entry !== 'wave'), play.layout.includes('sun') ? 'wave' : 'sun']
        setCue(play, play.layout.includes('wave') ? 'water-ripple' : 'flower-bloom', '', 'settle')
      }
      if (key === 'carry') return carry('curtain')
      break
  }
  return ''
}

export function useTownObject(world, place, play, item) {
  play.fullKind = ''
  play.lastCue = null
  switch (item.kind) {
    case 'letter':
      if (place !== 'home') {
        const delivered = deliverTown(world.town, place, item)
        setCue(play, delivered ? 'mail-deliver' : 'gentle-limit', delivered ? 'thanks' : '', delivered ? 'settle' : 'nudge')
        return delivered ? 'おてがみを よんだよ' : 'あてさきの おみせへ もっていこう'
      }
      break
    case 'shirt': case 'raincoat': case 'hat':
      world.town.outfit = { kind: item.kind, tint: OUTFIT_COLORS[item.kind] }
      setCue(play, 'cloth-wear', 'happy', 'settle')
      return 'きがえたよ'
    case 'bells': case 'drum': case 'chime':
      playInstrument(world.settings, item.kind)
      setCue(play, '', 'happy', 'ring')
      break
    case 'book': case 'boat':
      play.book = item.kind
      play.page = 0
      setCue(play, 'page-turn', '', 'page')
      break
    case 'carrot': case 'apple':
      if (place === 'diner') {
        play.choice = item.kind
        if (play.stage > 1) {
          play.layout = play.layout.filter(entry => entry.startsWith('prop-'))
          play.ingredientIds = []
        }
        if (play.ingredientIds.length === 4) {
          play.fullKind = 'ingredients'
          setCue(play, 'gentle-limit', '', 'nudge')
          return 'ひとつ もどしてから いれよう'
        }
        play.layout.push(item.kind)
        play.ingredientIds.push(item.id)
        play.stage = 1
        setCue(play, 'wood-pick', '', 'settle')
        return 'ざいりょうを えらんだよ'
      }
      if (place === 'bakery') {
        play.choice = item.kind
        setCue(play, 'dough-pat', '', 'settle')
        return 'パンに いれよう'
      }
      break
  }
  if (!showTownItem(world.town, place, item)) {
    play.fullKind = 'display'
    setCue(play, 'gentle-limit', '', 'nudge')
    return 'ひとつ しまうと おけるよ'
  }
  play.lastPlacedId = item.id
  if (!play.lastCue) {
    const materialSfx = item.kind === 'flower' || item.kind === 'pot' ? 'flower-bloom'
      : item.kind === 'blanket' || item.kind === 'curtain' ? 'cloth-rustle'
      : item.kind === 'plate' ? 'plate-set'
      : item.kind === 'car' ? 'toy-roll'
      : 'wood-place'
    setCue(play, materialSfx, 'happy', 'settle')
  }
  if (!(place in venues) && place !== 'home') return ''
  return item.kind === 'plate' || item.kind === 'apple' || item.kind === 'carrot' ? 'いっしょに たべよう' : 'ここで つかえるよ'
}
