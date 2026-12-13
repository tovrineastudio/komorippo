import { districts,venues,storyPages,household,                         } from './town.js?build=58e8cdc1ce57'
import { activities,domains,beginTrial,proceedTrial,tryTrial,recordTrial,availableAnswers,showReview,sortingPrompt,                           } from './activities.js?build=58e8cdc1ce57'
import { districtFor,townAvailable } from './town-state.js?build=58e8cdc1ce57'
import { venueScene,newVenuePlay,renderTrial,taskMenu,storyPanel,townPalette,worldDisplay,playArt } from './venue-view.js?build=58e8cdc1ce57'
import { freeAction,useTownObject } from './venue-play.js?build=58e8cdc1ce57'
import { animals, breads, furniture, palette, colorNames, places, recipes, shapes,                                                                                       } from './catalog.js?build=58e8cdc1ce57'
import { SAVE_KEY, newWorld, decodeWorld, moveObject, setPlate, remaining,                                } from './world.js?build=58e8cdc1ce57'
import { newOrder, giveBread, visibleOptions,            } from './challenge.js?build=58e8cdc1ce57'
import { unlockAudio, music, effect, speak, stopVoice, playInstrument, audioReady } from './audio.js?build=58e8cdc1ce57'
import { icon, animalArt, breadArt, furnitureArt, partArt, cottage, tree, flowers } from './art.js?build=58e8cdc1ce57'

const buildInformation = '<p class="build-information">Ver. 0.2.0-alpha.2 · ビルド 58e8cdc1ce57 · <time datetime="2026-12-12T00:14:24.399Z">2026-12-12T00:14:24.399Z</time></p>'
const developerBuild = 'production' === 'development'
const saveKey = developerBuild ? SAVE_KEY+'.developer':SAVE_KEY
const app = document.querySelector             ('#app')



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
let screen        = world.session?.ended || remaining(world,Date.now()) === 0 ? 'end' : 'title'
let panel       = null
let gateAnswer = 0
let gateQuestion = ''
let gateNote = ''
let note = ''
let notice = ''
let order            = null
let build                                                                                                        = freeBuild()
let part            = null
let fromCell             = null
let tint      = 'sage'
let freeProduct           = 'sculpture'
let pickedFurniture             = null
let pickedFood             = null
let bread       = 'bun'
let tray                                                                                               = []
let trayFocus             = null
let topping
let baked = false
let travel                  = null
let bench = false
let reaction = ''
let reactionUntil = 0
let serial = 0
let armed = false
let suppressClickUntil = 0
let district          = 'square'
let venuePlay = newVenuePlay()
let trial            = null
let audioPlaying = false
let audioGeneration = 0
let importWorld            = null
let importGeneration = 0
let dataNote = ''
let offlineStatus = 'この環境ではオフライン準備を確認できません。'
const difficultyOptions                   = [['auto','自動調整'],['bounded','基本・発展の範囲で調整'],['basic','基本固定'],['expanded','発展固定']]

let drag                                                                                              = null

function freeBuild() {
  return {recipe:null, cells:[null,null,null]                  , support:0, expected:[]           , options:['round','long','square','post']           }
}
function save() {
  if (incompatible) return
  try {
    localStorage.setItem(saveKey,JSON.stringify(world))
    persistenceError = ''
  } catch {
    persistenceError = 'この端末に保存できませんでした。この画面を閉じると遊びの結果が失われる場合があります。'
  }
}
function id(prefix       ) {
  return prefix + '-' + Date.now().toString(36) + '-' + (serial++).toString(36)
}
function playing() {
  return ['town','home','bakery','shop'].includes(screen) || Object.hasOwn(venues,screen)
}
function sessionExpired() {
  return Boolean(world.session && (world.session.ended || remaining(world,Date.now()) === 0))
}
function start() {
  if (sessionExpired()) return finish(true)
  if (!world.player) return go('choose')
  begin(world.player)
}
function begin(player       ) {
  if (sessionExpired()) return finish(true)
  const now = Date.now()
  world.player = player
  world.session ??= {started:now, deadline:now+world.settings.minutes*60000, ended:false}
  save()
  go('town')
  music(() => world.settings,true)
}
function finish(expired        ) {
  if (expired && world.session) world.session.ended = true
  save()
  panel = null
  travel = null
  music(() => world.settings,false)
  go('end')
  speak(world.settings,'また あそぼうね')
}
function go(next       ) {
  stopVoice()
  screen = next
  if (Object.hasOwn(venues,next) || Object.hasOwn(places,next)) {
    district = districtFor(next)
    addHistory(next,'visit',false)
  }
  if (trial && activities[trial.id].kind === 'audio' && next !== 'end' && next !== 'title') music(() => world.settings,true)
  trial = null
  audioGeneration++
  audioPlaying = false
  venuePlay = newVenuePlay()
  venuePlay.layout = (world.town.props[next] ?? []).map(item => 'prop-'+item)
  if (next === 'clothes' && world.town.outfit) {
    venuePlay.choice = world.town.outfit.kind
    venuePlay.tint = world.town.outfit.tint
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
  render()
  app.querySelector             ('main')?.focus({preventScroll:true})
}
function react(target       ) {
  reaction = target
  reactionUntil = Date.now()+850
}
function openGate() {
  const a = 4 + Math.floor(Math.random()*5)
  const b = 3 + Math.floor(Math.random()*5)
  gateAnswer = a + b
  gateQuestion = `${a} + ${b} = ?`
  gateNote = ''
  panel = 'gate'
  stopVoice()
  render()
  app.querySelector             ('#answer')?.focus()
}
function button(action       , label       , art       , cls = '', value = '', extra = '') {
  return `<button type="button" class="${cls}" data-act="${action}" data-value="${value}" aria-label="${label}" ${extra}>${art}<span class="caption">${label}</span></button>`
}
function chip(action       ,label       ,key       ,value = '',extra = '') {
  return button(action,label,icon(key),'chip',value,extra)
}
function objectButton(item           , action       , cls       ) {
  return button(action,furniture[item.kind],furnitureArt(item.kind,item.tint,item.parts),
    'token '+cls+(pickedFurniture === item.id ? ' selected':''),
    item.id,`data-drag="object" aria-pressed="${pickedFurniture === item.id}"`)
}
function header(title       , subtitle       ) {
  const outfit = world.town.outfit
  const playerIcon = world.player && outfit && screen !== 'town' ? '<div class="equipped-player">'+animalArt(world.player,palette[outfit.tint],outfit.kind === 'raincoat',outfit.hat ? palette[outfit.hat]:undefined)+'</div>':''

  return `<header class="topbar"><div class="top-left">${screen === 'town' ? chip('finish','おしまい','stop') : chip('town','まちへ','back')}</div><div class="place-title"><small>${subtitle}</small><h1>${title}</h1></div><div class="top-right">${playerIcon}${chip('gate','おとな','adult')}${developerBuild ? chip('developer','開発','order'):''}</div></header>`
}
function forest() {
  return `<div class="sky" aria-hidden="true"><i></i><i></i><i></i></div><div class="hills" aria-hidden="true"></div>
  <div class="forest-edge left" aria-hidden="true">${tree()}${tree()}${tree()}</div><div class="forest-edge right" aria-hidden="true">${tree()}${tree()}${tree()}</div>
  <div class="grass" aria-hidden="true"></div><div class="road road-main" aria-hidden="true"></div><div class="road road-cross" aria-hidden="true"></div><div class="plaza" aria-hidden="true"></div>`
}
function townScene(active        ) {
  const visible                   = districts[active ? district:'square'].places
  const positions = ['home','bakery','shop']
  const outfit = world.town.outfit
  return `<div class="town-scene ${active ? '' : 'scenery'}">${forest()}
  ${visible.map((place,index) => active
    ? button('visit',place in venues ? venues[place         ].name : places[place         ],
      cottage(positions[index])+(place in venues ? '<div class="building-emblem">'+playArt(venues[place         ].emblem)+'</div>':''),'building '+positions[index],place, travel ? 'disabled':'')
    : `<div class="building ${place}">${cottage(positions[index])}</div>`).join('')}
  ${active ? `${button('react','はな',flowers(),'landmark bloom '+(reaction === 'flowers' ? 'wiggle':''),'flowers')}${button('react','き',tree(),'landmark oak '+(reaction === 'tree' ? 'wiggle':''),'tree')}
  ${button('wave','くまさん',animalArt('bear'),'landmark neighbor '+(reaction === 'neighbor' ? 'wave':''),'neighbor')}${button('bench','ベンチ',icon('bench'),'landmark bench', '',`aria-pressed="${bench}"`)}` : ''}
  <div class="front-flowers" aria-hidden="true">${flowers()}${flowers()}</div>
  <div class="avatar ${travel ? 'walk to-'+positions[visible.indexOf(travel         )] : ''} ${bench ? 'seated-in-town':''}">${animalArt(world.player ?? 'rabbit',outfit ? palette[outfit.tint]:undefined,outfit?.kind === 'raincoat',outfit?.hat ? palette[outfit.hat]:undefined)}</div></div>`
}
function titleScene() {
  return `<main class="title-shell" tabindex="-1">
  ${townScene(false)}<div class="title-tools">${chip('gate','おとな','adult')}${developerBuild ? chip('developer','開発','order'):''}</div>
  <section class="title-card"><div class="sprig" aria-hidden="true">✿</div><h1>Little<br>Woodland</h1>
  <p>ちいさなどうぶつの街</p>${button('start',world.player ? 'つづける':'あそぶ',icon('play'),'primary start')}
  <small>Nox Lume Studio</small></section></main>`
}
function chooseScene() {
  return `<main class="choose-shell" tabindex="-1">${townScene(false)}
  <section class="pick-card"><h1>だれと あそぶ？</h1>
  <div class="animal-picker">${(['rabbit','cat','squirrel']         ).map(kind => button('choose',animals[kind],animalArt(kind),'token',kind)).join('')}</div>
  ${chip('choose','そのまま あそぶ','play','rabbit')}${chip('title','もどる','back')}</section></main>`
}
function roomFrame(content       , foot       , type      , subtitle       , focused = false) {
  return `<main class="room ${type} ${focused ? 'focused':''} ${world.lamp && type === 'home' ? 'lamp-on':''}" tabindex="-1">
  ${header(places[type],subtitle)}
  <div class="room-stage"><div class="wallpaper"></div><div class="floor"></div>${content}</div>
  <div class="room-dock">${foot}</div></main>`
}
function windowArt(closed        ) {
  return `<div class="room-window ${closed ? 'closed':''}" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b><b></b></div>`
}
function homeScene() {
  const active = world.objects.filter(item => item.slot !== null)
  const seat = active.find(item => item.id === world.seated)
  const table = active.find(item => item.kind === 'table')
  const coords = [[18,66],[43,67],[75,44],[76,80]]
  const position = (slot       ,dx=0,dy=0) => `left:${coords[slot][0]+dx}%;top:${coords[slot][1]+dy}%`
  const slots = coords.map((_,slot) => {
    const item = active.find(object => object.slot === slot)
    return `<div class="home-slot ${pickedFurniture ? 'target':''}" style="${position(slot)}" data-drop="home" data-value="${slot}">
    ${pickedFurniture ? button('place',`ここに おく ${slot+1}`,item ? furnitureArt(item.kind,item.tint,item.parts) : icon('check'),'token destination',String(slot))
      : item ? objectButton(item,'homeItem','on-floor') : button('place',`あいている ばしょ ${slot+1}`,icon('check'),'token vacant',String(slot))}</div>`
  }).join('')
  const npc = `<div class="home-friend ${seat ? 'sitting':''}" style="${seat ? position(seat.slot ,0,-12) : 'left:56%;top:40%'}">${button('friend','ねこさん',animalArt('cat'),'token '+(reaction === 'eat' ? 'nibble' : reaction === 'friend' ? 'wave':''))}</div>`
  const room = `<div class="home-shared">${worldDisplay(world,'home',venuePlay)}</div><div class="window-area">${button('curtain',world.curtain ? 'カーテンを あける':'カーテンを しめる',windowArt(world.curtain),'window-button')}</div>
  <div class="lamp-area">${button('lamp',world.lamp ? 'あかりを けす':'あかりを つける',icon('lamp'),'lamp-button')}</div>
  <div class="wall-print" aria-hidden="true">${flowers()}</div><div class="rug"></div>
  ${slots}${npc}
  ${table && (world.plate || pickedFood) ? `<div class="table-plate" style="${position(table.slot ,0,-8)}">${button('plate',pickedFood ? 'テーブルに おく':'パンのおさら',world.plate ? breadArt(world.plate.kind,world.plate.baked,world.plate.filling,world.plate.topping):icon('tray'),'token plate-button')}</div>` : ''}
  ${!pickedFurniture && active.some(item => item.kind === 'chair') ? `<div class="seat-action">${chip('seat',seat ? 'いすから たつ':'いすに すわる','bench')}</div>` : ''}`;
  const food = [{id:'basic',kind:'bun'         ,baked:false},...world.food]
  const reserve = world.objects.filter(item => item.slot === null)
  const dock = `<div class="dock-row"><div class="tray-scroll" aria-label="パン">${food.map(item => button('pickFood',breads[item.kind],breadArt(item.kind,item.baked,'filling' in item ? item.filling                    :undefined,'topping' in item ? item.topping                     :undefined),'token '+(pickedFood === item.id ? 'selected':''),item.id,`aria-pressed="${pickedFood === item.id}"`)).join('')}</div>
  ${pickedFood ? chip('plate','おさらに おく','tray') : world.plate ? chip('feed','パンを あげる','feed') : ''}${pickedFurniture ? chip('unpick','もどす','close') : ''}</div>
  ${reserve.length ? `<div class="tray-scroll furniture-stock" aria-label="しまっている かぐ">${reserve.map(item => objectButton(item,'pickFurniture','')).join('')}</div>` : ''}`
  return roomFrame(room,dock+townPalette(world,'home')+storyPanel(venuePlay),'home','MY COTTAGE')
}
function bakeryScene() {
  const done = order?.phase === 'done'
  const exhibit = order && (order.phase === 'observe' || order.peekUntil === 0 || order.support > 0 || done)
  const options = order ? visibleOptions(order) : Object.keys(breads)
  const shelf = `<div class="bread-shelf">${options.map(kind => button('bread',breads[kind],breadArt(kind),
    'token '+(!order && bread === kind ? 'selected' : '')+(order && order.support >= 2 && order.targets.includes(kind) && !order.chosen.includes(kind) ? ' glow':''),
    kind,order && (order.phase === 'observe' || done || order.chosen.includes(kind)) ? 'disabled' : (order ? '' : `aria-pressed="${bread === kind}"`))).join('')}</div>`
  const ticket = order ? `<div class="order-ticket"><strong>${done ? 'ありがとう！' : exhibit ? 'このパンを おねがい' : 'おぼえた パンは どれ？'}</strong>
  <div class="order-pictures">${exhibit ? order.targets.map(kind => `<div class="${order?.chosen.includes(kind) ? 'matched':''}" role="img" aria-label="${breads[kind]}">${breadArt(kind)}</div>`).join('') : icon('order')}</div></div>`
    : `<div class="bakery-oven">${button('bake','パンを やく',`<div class="oven-door">${baked ? breadArt(bread,true,ingredient(),topping) : icon('oven')}</div>`,'oven-button')}</div>`
  const trayArt = `<div class="bread-tray">${[0,1,2].map((_,i) => button('traySlot',tray[i] ? breads[tray[i] .kind]+'を えらぶ' : 'トレーに おく',tray[i] ? breadArt(tray[i] .kind,tray[i] .baked,tray[i] .filling,tray[i] .topping) : icon('tray'),'token tray-slot '+(trayFocus === i ? 'selected':''),String(i))).join('')}</div>`
  const content = `<div class="shop-window">${windowArt(false)}</div><div class="merchant ${reaction === 'bear' ? 'wave' : reaction === 'eat' ? 'nibble':''}">${button('bear','くまさん',animalArt('bear'),'token')}</div>
    ${ticket}${shelf}<div class="worktop"></div>${order ? '' : trayArt}`
  const tools = order ? `<div class="dock-row">${chip('orderExit',done ? 'じゆうあそび':'ちゅうもんを おしまい','back')}
    ${!done ? chip('orderHint','ヒント','hint','',order.phase === 'observe' ? 'disabled':'') : ''}</div>`
    : `<div class="dock-row">${chip('trayAdd','トレーに おく','tray')+button('topping','ごま',playArt('seed'),'chip','seeds','aria-pressed="'+(topping === 'seeds')+'"')+button('topping','ベリー',playArt('apple'),'chip','berries','aria-pressed="'+(topping === 'berries')+'"')}${chip('carry','かごで もちかえる','basket')}${chip('give','パンを あげる','feed')}${chip('order','ちゅうもん','order')}</div>`
  const extras = venuePlay.choice ? '<div class="bakery-ingredient">'+playArt(venuePlay.choice)+'</div>':''
  return roomFrame(content+extras,tools+(order ? '' : taskMenu('bakery')+townPalette(world,'bakery')),'bakery','BEAR’S BAKERY',!!order)
}
function shopScene() {
  const cells = build.cells.map((shape,index) => {
    const outline = build.expected[index]
    return `<div class="assembly-cell ${build.support > 1 && !shape && outline ? 'glow':''}" data-drop="part" data-value="${index}">
    ${button('cell',shape ? shapes[shape]+'を えらぶ' : `ここに おく ${index+1}`,shape ? partArt(shape,tint) : outline ? partArt(outline,tint) : icon('check'),
    'token '+(shape ? 'filled' : 'outline')+(index === fromCell ? ' selected':''),String(index),shape && !build.recipe ? 'data-drag="cell"' : '')}</div>`
  }).join('')
  const parts = build.options.map(shape => button('part',shapes[shape],partArt(shape,tint),'token '+(part === shape && fromCell === null ? 'selected':''),shape,`data-drag="part" aria-pressed="${part === shape && fromCell === null}"`)).join('')
  const colors = (Object.keys(palette)          ).map(color => button('tint',colorNames[color],`<i style="--paint:${palette[color]}"></i>`,'paint '+(tint === color ? 'selected':''),color,`aria-pressed="${tint === color}"`)).join('')
  const products = (['sculpture','chair','table','shelf']         ).map(kind =>
    button('product',furniture[kind]+'に する',furnitureArt(kind,tint,build.cells),'token '+(freeProduct === kind ? 'selected':''),kind)).join('')
  const models = `<div class="models" aria-label="みほん">${(Object.keys(recipes)            ).map(recipe => button('recipe',furniture[recipe]+'の みほん',furnitureArt(recipe,tint),'token '+(build.recipe === recipe ? 'selected':''),recipe)).join('')}</div>`
  const ready = build.recipe ? build.cells.every(Boolean) : build.cells.some(Boolean)
  const content = `<div class="shop-window">${windowArt(false)}</div><div class="tool-rack" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="merchant ${reaction === 'beaver' ? 'wave':''}">${button('beaver','ビーバーさん',animalArt('beaver'),'token')}</div>${models}
  <div class="worktop"></div><div class="assembly">${cells}</div>`
  const dock = `<div class="dock-row"><div class="parts">${parts}</div><div class="colors" aria-label="ぬる いろ">${colors}</div></div>
  <div class="dock-row">${build.recipe ? chip('freeBuild','じゆうに つくる','back')+chip('buildHint','ヒント','hint','',ready ? 'disabled':'') : ''}
  ${!build.recipe && ready ? `<div class="products" aria-label="つくる もの">${products}</div>` : ''}
  ${chip('complete','できた！ もちかえる','check','',ready ? '' : 'disabled')}</div>`
  return roomFrame(content,dock,'shop','BEAVER’S WORKSHOP',!!build.recipe)
}
function endScene() {
  const expired = sessionExpired()
  return `<main class="end-shell" tabindex="-1">${townScene(false)}
  <div class="title-tools">${chip('gate','おとな','adult')}${developerBuild ? chip('developer','開発','order'):''}</div><section class="pick-card ending">
  <div class="goodbye">${animalArt(world.player ?? 'rabbit')}</div><h1>また あそぼうね</h1>
  <p>${persistenceError ? 'おとなの ひとを よんでね' : 'おうちは そのまま まっているよ'}</p>
  ${expired ? '' : chip('title','タイトルへ','back')}</section></main>`
}
function selectField(label       ,key               ,values                         ) {
  return `<label>${label}<select name="${key}">${values.map(([value,name]) => `<option value="${value}" ${String(world.settings[key]) === String(value) ? 'selected':''}>${name}</option>`).join('')}</select></label>`
}
function overlay() {
  if (panel === 'gate') return `<div class="overlay"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="gate-title"><h2 id="gate-title">保護者の方へ</h2>
    <form id="gate-form"><label for="answer">計算の答えを入力してください</label><p class="equation">${gateQuestion}</p>
    <input id="answer" type="text" inputmode="numeric" autocomplete="off" maxlength="2" required><button type="submit" class="plain">開く</button>
    <p role="status">${gateNote}</p></form>${chip('closePanel','もどる','back')}</section></div>`
  if (panel === 'developer' && developerBuild) return developerOverlay()
  if (panel === 'restore') return restoreOverlay()
  if (panel === 'reset') return `<div class="overlay"><section class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="reset-title"><h2 id="reset-title">保存データを消去しますか？</h2><p>家具やパン、配置、保護者設定が初期状態に戻ります。</p><button type="button" class="plain" data-act="parent">キャンセル</button><button type="button" class="plain danger" data-act="resetConfirm">消去する</button></section></div>`
  if (panel === 'parent') return `<div class="overlay"><section class="dialog parent" role="dialog" aria-modal="true" aria-labelledby="parent-title"><div class="parent-header"><h2 id="parent-title">保護者の設定</h2>${chip('closePanel','もどる','back')}</div>
    <fieldset><legend>利用時間とあそび</legend>
    ${selectField('利用時間','minutes',[5,10,15,20,30].map(n => [n,n+'分']))}
    ${selectField('パン屋の注文','mode',[['match','見本を見て選ぶ'],['memory','短く見て覚える'],['pair','2種類を選ぶ']])}
    <label><input name="advanced" type="checkbox" ${world.settings.advanced ? 'checked':''}>工房の見本に、使わない部品も出す</label>
    <label><input name="reduce" type="checkbox" ${world.settings.reduce ? 'checked':''}>動きを少なくする</label>
    <p>利用時間は開始からの経過時間です。画面を閉じたり別のアプリに切り替えたりした時間も含みます。</p></fieldset>
    <fieldset><legend>音量</legend>${([['music','BGM'],['effects','効果音'],['voice','説明音声']]         ).map(([key,label]) => `<label>${label}<input name="${key}" type="range" min="0" max="100" value="${world.settings[key]}"><output>${world.settings[key]}</output></label>`).join('')}
    <p>日本語の端末内音声が利用できる場合に、短い説明を読み上げます。</p></fieldset>
    <section><h3>この街でできること</h3><p>パン屋は見比べや短期記憶、工房は形の対応や組み立て、おうちは配置やごっこ遊びを経験できる場所です。プレイ結果による発達評価や学習効果の判定は行いません。</p></section>
    ${parentTownSettings()}<section><h3>端末内の保存データ</h3><p role="status">${persistenceError || '家具、食品、配置、設定をこのブラウザに保存します。'}</p><button type="button" class="plain" data-act="reset">保存データを消去…</button></section>
    <div class="parent-footer">${playing() ? chip('parentFinish','いま遊びを終える','stop') : ''}${sessionExpired() ? chip('renew','新しい利用時間で始める','play') : ''}</div></section></div>`
  return ''
}
function render() {
  const focus = document.activeElement instanceof HTMLElement && app.contains(document.activeElement) ? document.activeElement : null
  const openPalette = app.querySelector                    ('.town-palette')?.open
  const previousScroll = [...app.querySelectorAll             ('.tray-scroll,.dialog')].map(element => [element.scrollLeft,element.scrollTop])
  const content = screen === 'title' ? titleScene() : screen === 'choose' ? chooseScene() : screen === 'town'
    ? `<main class="town-shell" tabindex="-1">${townScene(true)}${header(districts[district].label,'LITTLE WOODLAND')}${districtNav()}</main>`
    : screen === 'home' ? homeScene()
    : screen === 'bakery' ? (trial ? '<main class="venue" tabindex="-1">'+header(places.bakery,'BEAR’S BAKERY')+renderTrial(trial,reaction)+'</main>' : bakeryScene())
    : screen === 'shop' ? shopScene()
    : Object.hasOwn(venues,screen) ? venueScene(screen         ,world,venuePlay,trial,header(venues[screen         ].name,'LITTLE WOODLAND'),reaction)
    : endScene()
  app.classList.toggle('reduced',world.settings.reduce)
  app.innerHTML = `<div class="game-frame" ${panel ? 'inert':''}>${content}
  <div id="session-note" class="session-note" role="status" ${!notice || !playing() ? 'hidden':''}>${playing() ? notice : ''}</div>
  <div class="feedback" role="status" ${note ? '' : 'hidden'}>${note}</div></div>${overlay()}`
  const tools = app.querySelector                    ('.town-palette')
  if (tools && openPalette) tools.open = true
  app.querySelectorAll             ('.tray-scroll,.dialog').forEach((element,i) => {
    if (previousScroll[i]) [element.scrollLeft,element.scrollTop] = previousScroll[i]
  })
  if (focus?.dataset.act) {
    const scope = panel ? '.overlay' : '.game-frame'
    const equivalent = [...app.querySelectorAll             (scope+' [data-act]')].find(element =>
      element.dataset.act === focus.dataset.act && element.dataset.value === focus.dataset.value)
    equivalent?.focus({preventScroll:true})
  }
}
function addFood(kind      , isBaked        , filling                  , decoration                   ) {
  if (world.food.length + (world.plate && world.plate.id !== 'basic' ? 1 : 0) >= 24) return false
  world.food.push({id:id('bread'),kind,baked:isBaked,...(filling ? {filling}:{}),...(decoration ? {topping:decoration}:{})})
  return true
}
function placePart(index       ) {
  if (!part || !Number.isInteger(index) || index < 0 || index >= build.cells.length) return
  if (build.recipe && (build.cells[index] || part !== build.expected[index])) {
    build.support = Math.min(3,build.support+1)
    note = 'かたちを くらべてみよう'
    return
  }
  if (fromCell !== null) build.cells[fromCell] = build.cells[index]
  build.cells[index] = part
  part = null
  fromCell = null
  effect(world.settings,true)
}
function feed() {
  if (!world.plate) {
    note = 'パンを おさらに のせよう'
    return
  }
  world.plate = null
  react('eat')
  note = 'いただきます！'
  effect(world.settings,true)
  save()
}
function toggleSeat(preferred            ) {
  const chair = preferred ?? world.objects.find(item => item.kind === 'chair' && item.slot !== null && item.id !== 'base-chair')
    ?? world.objects.find(item => item.kind === 'chair' && item.slot !== null)
  if (!chair) return
  world.seated = world.seated === chair.id ? null : chair.id
  react('friend')
  save()
}
function act(action       , value       ) {
  if (panel && !['closePanel','parent','reset','resetConfirm','parentFinish','renew','backup','restore','clearHistory','clearAdapt','devVisit','devTrial','devClock'].includes(action)) return
  if (playing() && sessionExpired() && action !== 'renew') return finish(true)
  note = ''
  if (leftForNewActivity(action)) return
  if (handleTownAction(action,value)) { render(); return }
  switch (action) {
    case 'title': return go('title')
    case 'start': return start()
    case 'choose': return begin(value          )
    case 'town': return go('town')
    case 'finish': return finish(false)
    case 'parentFinish': return finish(true)
    case 'gate': return openGate()
    case 'closePanel':
      importGeneration++
      importWorld = null
      panel = null
      render()
      app.querySelector             ('[data-act="gate"]')?.focus()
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
      music(() => world.settings,false)
      panel = null
      return go('title')
    case 'renew':
      world.session = null
      notice = ''
      armed = false
      panel = null
      save()
      return go('title')
    case 'visit': {
      if (travel || !(Object.hasOwn(places,value) || Object.hasOwn(venues,value))) return
      const place = value
      travel = place
      bench = false
      render()
      setTimeout(() => {
        if (screen === 'town' && travel === place && !panel) {
          if (sessionExpired()) finish(true)
          else go(place)
        } else if (travel === place) {
          travel = null
          render()
        }
      },world.settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 510)
      return
    }
    case 'react': react(value); break
    case 'wave': react(value); break
    case 'bench': bench = !bench; react('neighbor'); break
    case 'lamp': world.lamp = !world.lamp; save(); break
    case 'curtain': world.curtain = !world.curtain; save(); break
    case 'seat': toggleSeat(); break
    case 'friend':
      if (world.plate) feed()
      else react('friend')
      break
    case 'feed': feed(); break
    case 'pickFood':
      pickedFood = pickedFood === value ? null : value
      pickedFurniture = null
      note = pickedFood ? 'おさらに のせよう' : ''
      break
    case 'plate':
      if (pickedFood) {
        if (setPlate(world,pickedFood)) {
          pickedFood = null
          effect(world.settings,true)
          save()
        } else note = 'テーブルを おこう'
      } else if (world.plate) feed()
      break
    case 'homeItem': {
      const item = world.objects.find(object => object.id === value)
      if (!item) return
      pickedFurniture = value
      pickedFood = null
      note = 'おきたい ばしょを さわってね'
      break
    }
    case 'pickFurniture':
      pickedFurniture = pickedFurniture === value ? null : value
      pickedFood = null
      break
    case 'unpick': pickedFurniture = null; break
    case 'place':
      if (pickedFurniture) {
        moveObject(world,pickedFurniture,Number(value))
        pickedFurniture = null
        save()
      }
      break
    case 'bread': {
      const kind = value
      if (!order) {
        bread = kind
        baked = false
        trayFocus = null
        break
      }
      giveBread(order,kind)
      if (order.phase === 'done') {
        for (const target of order.targets) addFood(target,false)
        note = 'おうちにも もっていこう'
        react('bear')
        save()
        effect(world.settings,true)
        speak(world.settings,'パンを ありがとう')
      } else if (order.phase === 'support') {
        note = 'みほんと くらべてみよう'
        speak(world.settings,note)
      }
      break
    }
    case 'traySlot': {
      const index = Number(value)
      const entry = tray[index]
      if (entry && trayFocus === index) {
        delete tray[index]
        trayFocus = null
      } else if (entry) {
        bread = entry.kind
        baked = entry.baked
        venuePlay.choice = entry.filling ?? ''
        topping = entry.topping
        trayFocus = index
      } else {
        tray[index] = {kind:bread,baked,filling:ingredient(),topping}
        trayFocus = index
      }
      break
    }
    case 'trayAdd': {
      const index = [0,1,2].find(slot => tray[slot] === undefined)
      if (index !== undefined) {
        tray[index] = {kind:bread,baked,filling:ingredient(),topping}
        trayFocus = index
      } else note = 'トレーの パンを かごへ うつそう'
      break
    }
    case 'topping':
      topping = topping === value ? undefined : value === 'seeds' ? 'seeds':'berries'
      if (trayFocus !== null && tray[trayFocus]) tray[trayFocus] .topping = topping
      break
    case 'bake':
      baked = true
      if (trayFocus !== null && tray[trayFocus]) tray[trayFocus] = {kind:bread,baked:true,filling:ingredient(),topping}
      effect(world.settings,true)
      note = 'パンが やけたよ'
      break
    case 'carry': {
      let stored = 0
      if (tray.some(Boolean)) {
        tray.forEach((entry,index) => {
          if (entry && addFood(entry.kind,entry.baked,entry.filling,entry.topping)) {
            delete tray[index]
            stored++
          }
        })
        trayFocus = null
      } else if (addFood(bread,baked,ingredient(),topping)) stored++
      note = stored ? 'おうちで パンを たべられるよ' : 'かごが いっぱい。おうちで たべよう'
      save()
      break
    }
    case 'bear': react('bear'); break
    case 'give':
      if (trayFocus !== null) delete tray[trayFocus]
      trayFocus = null
      react('eat')
      note = 'くまさん、いただきます！'
      break
    case 'order':
      order = newOrder(world.settings.mode,Date.now())
      speak(world.settings,'みほんの パンを えらんでね')
      break
    case 'orderExit':
      order = null
      stopVoice()
      break
    case 'orderHint':
      if (!order || order.phase === 'done' || order.phase === 'observe') return
      if (order.support >= 3) {
        const sample = order.targets.find(kind => !order?.chosen.includes(kind))
        if (sample) return act('bread',sample)
      }
      order.support++
      order.phase = 'support'
      note = 'みほんを みてみよう'
      speak(world.settings,note)
      break
    case 'beaver': react('beaver'); break
    case 'tint': tint = value        ; break
    case 'product': freeProduct = value             ; break
    case 'recipe': {
      const recipe = value
      const expected = recipes[recipe]
      if (!expected) return
      build = {recipe, expected, cells:expected.map(() => null), support:0,
        options: world.settings.advanced ? [...freeBuild().options] : [...expected].reverse()}
      part = null
      fromCell = null
      speak(world.settings,'おなじ かたちの ばしょに おこう')
      break
    }
    case 'freeBuild':
      freeProduct = 'sculpture'
      build = freeBuild()
      part = null
      fromCell = null
      stopVoice()
      break
    case 'part':
      part = value
      fromCell = null
      break
    case 'cell': {
      const index = Number(value)
      if (part) placePart(index)
      else if (!build.recipe && build.cells[index]) {
        part = build.cells[index]
        fromCell = index
      }
      break
    }
    case 'buildHint': {
      build.support = Math.min(3,build.support+1)
      const first = build.cells.findIndex(cell => !cell)
      if (first < 0) return
      if (build.support >= 3) {
        part = build.expected[first]
        fromCell = null
        placePart(first)
        note = 'こうやって おけるよ'
      } else note = 'わくと おなじ かたちを さがそう'
      speak(world.settings,note)
      break
    }
    case 'complete': {
      if (build.recipe ? !build.cells.every(Boolean) : !build.cells.some(Boolean)) return
      if (world.objects.length >= 16) {
        note = 'かぐが いっぱい。いまある かぐで あそぼう'
        break
      }
      world.objects.push({id:id('furniture'),kind:build.recipe || (matchesBuiltFurniture(freeProduct) ? freeProduct:'sculpture'),tint,slot:null,
        ...(build.recipe ? {} : {parts:[...build.cells]})})
      build = freeBuild()
      part = null
      fromCell = null
      react('beaver')
      freeProduct = 'sculpture'
      note = 'おうちに かざろう'
      save()
      effect(world.settings,true)
      break
    }
    default: return
  }
  render()
}

app.addEventListener('click',event => {
  const target = (event.target           ).closest                   ('[data-act]')
  if (!target || target.disabled || Date.now() < suppressClickUntil) return
  unlockAudio()
  const listening = trial && activities[trial.id].kind === 'audio' && ['hear','answer','activityHint'].includes(target.dataset.act ?? '')
  if (!listening) effect(world.settings)
  act(target.dataset.act ,target.dataset.value ?? '')
})
app.addEventListener('submit',event => {
  if (panel !== 'gate' || (event.target               ).id !== 'gate-form') return
  event.preventDefault()
  if (Number(app.querySelector                  ('#answer')?.value) === gateAnswer) {
    panel = 'parent'
    render()
    app.querySelector             ('.parent-header button')?.focus()
  } else {
    gateNote = '答えをもう一度ご確認ください。'
    render()
    app.querySelector             ('#answer')?.focus()
  }
})
app.addEventListener('input',event => {
  const input = event.target
  if (panel !== 'parent' || input.type !== 'range') return
  const key = input.name
  world.settings[key] = Number(input.value)
  const output = input.nextElementSibling
  if (output) output.textContent = input.value
  if (key === 'voice' && !world.settings.voice) stopVoice()
  save()
})
app.addEventListener('change',event => {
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
    case 'mode': world.settings.mode = input.value        ; order = null; break
    case 'advanced': world.settings.advanced = input.checked; build = freeBuild(); part = null; fromCell = null; break
    case 'reduce': world.settings.reduce = input.checked; app.classList.toggle('reduced',input.checked); break
    case 'effects': effect(world.settings,true); break
    case 'voice': speak(world.settings,'こんにちは'); break
  }
  save()
  tick()
})
app.addEventListener('keydown',event => {
  if (!panel) return
  if (event.key === 'Escape') {
    panel = null
    render()
    app.querySelector             ('[data-act="gate"]')?.focus()
  }
  if (event.key !== 'Tab') return
  const controls = [...app.querySelectorAll             ('.dialog button,.dialog input,.dialog select')]
  const first = controls[0]
  const last = controls[controls.length-1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
})
app.addEventListener('pointerdown',event => {
  const element = (event.target           ).closest             ('[data-drag]')
  if (!element || !event.isPrimary || event.button !== 0) return
  // The scrollable furniture tray uses tap-to-place on touch to preserve horizontal swiping.
  if (element.closest('.tray-scroll') && event.pointerType === 'touch') return
  drag = {element,x:event.clientX,y:event.clientY,pointer:event.pointerId,moved:false}
})
window.addEventListener('pointermove',event => {
  if (!drag || event.pointerId !== drag.pointer) return
  if (!drag.moved && Math.hypot(event.clientX-drag.x,event.clientY-drag.y) < 9) return
  if (!drag.moved) {
    drag.moved = true
    drag.ghost = document.createElement('div')
    drag.ghost.className = 'drag-ghost'
    drag.ghost.innerHTML = drag.element.querySelector('svg')?.outerHTML ?? ''
    document.body.append(drag.ghost)
  }
  drag.ghost .style.transform = `translate(${event.clientX-42}px,${event.clientY-36}px)`
})
function pointerEnd(event             ) {
  if (!drag || event.pointerId !== drag.pointer) return
  const gesture = drag
  drag = null
  gesture.ghost?.remove()
  if (!gesture.moved) return
  suppressClickUntil = Date.now()+250
  if (event.type === 'pointercancel' || sessionExpired() || panel) return
  const hit = document.elementFromPoint(event.clientX,event.clientY)?.closest             ('[data-drop]')
  if (!hit) return
  const value = gesture.element.dataset.value
  if (hit.dataset.drop === 'home' && gesture.element.dataset.drag === 'object') {
    pickedFurniture = value
    act('place',hit.dataset.value )
  }
  if (hit.dataset.drop === 'part') {
    if (gesture.element.dataset.drag === 'part') {
      part = value
      fromCell = null
    } else if (gesture.element.dataset.drag === 'cell') {
      fromCell = Number(value)
      part = build.cells[fromCell]
    } else return
    act('cell',hit.dataset.value )
  }
}
window.addEventListener('pointerup',pointerEnd)
window.addEventListener('pointercancel',pointerEnd)

function tick() {
  const now = Date.now()
  const left = remaining(world,now)
  if (left === 0 && screen !== 'end') return finish(true)
  if (!playing()) return
  if (left <= 60000 && !armed) {
    armed = true
    notice = 'もうすぐ おしまい。いまの あそびを かたづけよう'
    const ticker = app.querySelector             ('#session-note')
    if (ticker) {
      ticker.textContent = notice
      ticker.hidden = false
    }
    if (!panel) speak(world.settings,notice)
  } else if (left > 60000) {
    const ticker = app.querySelector             ('#session-note')
    if (ticker) ticker.hidden = true
  }
  if (trial?.phase === 'preview' && ['memory','update'].includes(activities[trial.id].kind) && now >= trial.readyAt) {
    proceedTrial(trial,now)
    if (activities[trial.id].kind === 'update') speak(world.settings,activities[trial.id].context ?? '')
    render()
  }
  if (order?.phase === 'observe' && now >= order.peekUntil) {
    order.phase = 'choose'
    render()
  }
  if (reaction && now >= reactionUntil) {
    reaction = ''
    app.querySelectorAll('.wave,.wiggle,.nibble').forEach(element => element.classList.remove('wave','wiggle','nibble'))
  }
}
window.setInterval(tick,300)
window.addEventListener('pagehide',stopVoice)
document.addEventListener('visibilitychange',() => {
  if (document.hidden) stopVoice()
  else tick()
})
window.addEventListener('storage',event => {
  if (event.key !== saveKey) return
  try {
    world = event.newValue ? decodeWorld(event.newValue) : newWorld()
    incompatible = false
    persistenceError = ''
    if (sessionExpired()) finish(true)
    else if (!event.newValue) {
      panel = null
      music(() => world.settings,false)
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
  const verifyCache = () => {
    if (!navigator.serviceWorker.controller) return
    offlineStatus = 'オフライン用のファイルを準備しました。'
    if (panel === 'parent') render()
  }
  navigator.serviceWorker.addEventListener('controllerchange',verifyCache)
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
    .then(() => navigator.serviceWorker.ready).then(verifyCache)
    .catch(() => { offlineStatus = 'オフライン用のファイルを準備できませんでした。' })
}

function districtNav() {
  const artwork = ['round','letter','flower','train','book']
  return '<nav class="district-nav" aria-label="まちの ちく">'+(Object.keys(districts)              ).map((key,i) =>
    button('district',districts[key].label,playArt(artwork[i]),'district-token',key,'aria-pressed="'+(district === key)+'"')).join('')+'</nav>'
}
function ingredient() {
  return venuePlay.choice === 'apple' || venuePlay.choice === 'carrot' ? venuePlay.choice : undefined
}
function matchesBuiltFurniture(kind          ) {
  const required = recipes[kind                        ]
  if (!required) return false
  const selected = build.cells.filter(Boolean).sort()
  return selected.join('|') === [...required].sort().join('|')
}
function leftForNewActivity(action       ) {
  if (!playing() || remaining(world,Date.now()) > 25000) return false
  if (!['activity','order','recipe','start','visit','ride'].includes(action)) return false
  note = 'もうすぐ おしまい。いまの あそびを かたづけよう'
  render()
  return true
}
function addHistory(place       ,activity       ,assist        ) {
  if (!world.town.historyEnabled) return
  const start = world.session?.started ?? Date.now()
  const minutes = Math.min(30,Math.max(0,Math.floor((Date.now()-start)/60000)))
  world.town.history = [...world.town.history,{place,activity,assist,minutes}].slice(-40)
  save()
}
function startActivity(key       ) {
  if (venuePlay.arriving) return
  const data = activities[key]
  if (!data || data.place !== screen) return
  order = null
  audioGeneration++
  audioPlaying = false
  const override = world.town.overrides[key]
  const mode = override ?? world.town.difficulty
  trial = beginTrial(key,mode,world.town.progress[key+':basic'] ?? [],Date.now())
  if (data.kind === 'audio') music(() => world.settings,false)
  speak(world.settings,trial.sorting ? sortingPrompt(trial) : data.context && data.kind !== 'update' ? data.context+' '+data.prompt : data.prompt)
}
function answerActivity(value       ) {
  if (!trial || audioPlaying) return
  const earlierRule = trial.sorting?.[trial.index]?.rule
  const outcome = tryTrial(trial,value)
  if (outcome === 'ignored') return
  if (value === 'go' && outcome !== 'support' && activities[trial.id].kind === 'signal') react('train')
  if (outcome === 'support') {
    const kind = activities[trial.id].kind
    note = kind === 'update' || kind === 'memory' ? '「みほんを もういちど」で たしかめられるよ' :
      kind === 'audio' ? '「おとを きく」で たしかめられるよ' : '「ヒント」で たしかめられるよ'
  }
  if (outcome === 'accepted' && earlierRule && earlierRule !== trial.sorting?.[trial.index]?.rule) speak(world.settings,sortingPrompt(trial))
  if (outcome === 'done') {
    recordTrial(trial,world.town.progress,world.town.overrides[trial.id] ?? world.town.difficulty)
    addHistory(screen,trial.id,trial.support > 0)
    save()
    effect(world.settings,true)
    speak(world.settings,'いっしょに できたね')
  }
}
function audioSample() {
  const current = trial
  if (!current || activities[current.id].kind !== 'audio' || audioPlaying) return
  if (!audioReady(world.settings)) {
    note = 'おとが ならないときは じゆうに あそぼう'
    return
  }
  if (current.phase === 'respond') {
    current.index = 0
    current.chosen = []
    current.support = Math.max(1,current.support)
  }
  stopVoice()
  const generation = ++audioGeneration
  audioPlaying = true
  current.phase = 'preview'
  current.sample.forEach((key,index) => setTimeout(() => {
    if (generation === audioGeneration && !panel && !document.hidden && !sessionExpired()) playInstrument(world.settings,key)
  },80+index*500))
  setTimeout(() => {
    if (generation !== audioGeneration) return
    audioPlaying = false
    if (panel || document.hidden) return
    proceedTrial(current,Date.now())
    render()
  },current.sample.length*500+80)
}
function isVenue(value       )                {
  return Object.hasOwn(venues,value)
}
function handleTownAction(action       ,value       ) {
  switch (action) {
    case 'district':
      if (screen === 'town' && Object.hasOwn(districts,value) && !travel) district = value
      return true
    case 'ride':
      if (screen === 'station' && !venuePlay.arriving && Object.hasOwn(districts,value)) {
        const trip = venuePlay
        trip.arriving = value
        trip.moving = true
        note = districts[value            ].label+'へ しゅっぱつ'
        setTimeout(() => {
          if (screen !== 'station' || venuePlay !== trip) return
          if (sessionExpired()) { finish(true); return }
          district = value
          go('town')
        },world.settings.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650)
      }
      return true
    case 'sceneObject':
    case 'local':
      if (isVenue(screen) && !trial && !venuePlay.arriving) {
        note = freeAction(world,screen,venuePlay,value,() => id('town'))
        react(value)
        save()
      }
      return true
    case 'hostPlay': {
      if (!isVenue(screen) || trial) return true
      if (screen === 'care') {
        const replies                       = {water:'おみず おいしい',blanket:'あったかいね',brush:'ふわふわに なったよ',bench:'となりで やすもう'}
        note = replies[venuePlay.choice] ?? 'ここで ひとやすみ しよう'
        react(venuePlay.choice || 'friend')
      } else if (screen === 'music' && venuePlay.choice) {
        note = freeAction(world,'music',venuePlay,'together',() => id('town'))
        react('music')
      } else {
        note = world.town.mail[screen] ? 'おてがみを ありがとう' : venues[screen].free
        react('friend')
      }
      return true
    }
    case 'replayItem': {
      const item = world.town.display[screen]?.find(row => row.id === value)
      if (!item) return true
      venuePlay.selected = item.id
      if (item.kind === 'car' || item.kind === 'blocks') {
        venuePlay.toyStep = ((venuePlay.toyStep ?? 0)+1)%3
        react(item.kind)
        note = item.kind === 'car' ? 'くるまが すすんだよ':'つみきを くみかえたよ'
      } else if (item.kind === 'letter') {
        react('letter')
        note = 'おてがみの スタンプを みよう'
      } else {
        note = useTownObject(world,screen,venuePlay,item)
        react(item.kind)
      }
      return true
    }
    case 'storeItem':
      world.town.display[screen] = (world.town.display[screen] ?? []).filter(row => row.id !== value)
      venuePlay.selected = undefined
      save()
      return true
    case 'openMail':
      if (world.town.mail[screen]?.id === value) {
        note = 'おてがみを ひらいたよ。ありがとう'
        react('letter')
      }
      return true
    case 'playProp': {
      const item = world.objects.find(row => row.id === value)
      const key = 'prop-'+value
      if (!item || !venuePlay.layout.includes(key)) return true
      venuePlay.selected = key
      if (item.kind === 'chair' || item.kind === 'bed') {
        venuePlay.seated = venuePlay.seated === value ? undefined:value
        react('seat')
      } else {
        const props = world.town.props[screen] ?? []
        world.town.props[screen] = [...props.filter(id => id !== value),value]
        venuePlay.layout = [...venuePlay.layout.filter(entry => entry !== key),key]
        save()
      }
      return true
    }
    case 'storeProp':
      venuePlay.layout = venuePlay.layout.filter(entry => entry !== 'prop-'+value)
      world.town.props[screen] = (world.town.props[screen] ?? []).filter(id => id !== value)
      if (venuePlay.seated === value) venuePlay.seated = undefined
      venuePlay.selected = undefined
      save()
      return true
    case 'useTown': {
      const item = townAvailable(world.town,screen).find(row => row.id === value)
      if (item) {
        note = useTownObject(world,screen,venuePlay,item)
        venuePlay.selected = item.id
        react(item.kind)
        save()
      }
      return true
    }
    case 'eatMeal': {
      const item = world.town.display[screen]?.find(row => row.id === value && row.kind === 'plate')
      if (item && ['park','diner','home'].includes(screen)) {
        world.town.display[screen] = world.town.display[screen].filter(row => row.id !== value)
        world.town.cargo = world.town.cargo.filter(row => row.id !== value)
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
      const item = index >= 0 ? world.food.splice(index,1)[0] : {kind:'bun',baked:false}
      venuePlay.choice = item.kind
      venuePlay.layout = [...venuePlay.layout.slice(-3),item.kind]
      react('eat')
      note = 'いただきます！'
      save()
      return true
    }
    case 'useProp':
      if (['park','diner','theater'].includes(screen) && world.objects.some(item => item.id === value)) {
        const savedProps = world.town.props[screen] ?? []
        if (!savedProps.includes(value) && savedProps.length >= 4) {
          note = 'かぐを ひとつ しまうと おけるよ'
          return true
        }
        const placement = 'prop-'+value
        venuePlay.layout = [...venuePlay.layout.filter(key => key !== placement),placement]
        world.town.props[screen] = venuePlay.layout.filter(key => key.startsWith('prop-')).map(key => key.slice(5))
        note = 'かぐを おいたよ'
        save()
      }
      return true
    case 'storyTouch':
      if (venuePlay.book) {
        const [picture,line] = storyPages[venuePlay.book][venuePlay.page]
        venuePlay.storyTouch = !venuePlay.storyTouch
        if (screen === 'theater') venuePlay.layout = [...venuePlay.layout.filter(key => !['seed','water','flower','leaf','boat','wave'].includes(key)),picture]
        speak(world.settings,line)
        react(picture)
      }
      return true
    case 'storyPrev':
    case 'storyNext':
      if (venuePlay.book) {
        const next = storyPages[venuePlay.book]
        venuePlay.page = (venuePlay.page+(action === 'storyPrev' ? next.length-1:1))%next.length
        venuePlay.storyTouch = false
        speak(world.settings,next[venuePlay.page][1])
      }
      return true
    case 'storyClose':
      venuePlay.book = null
      venuePlay.storyTouch = false
      stopVoice()
      return true
    case 'activity': startActivity(value); return true
    case 'proceed':
      if (trial && !audioPlaying) proceedTrial(trial,Date.now())
      return true
    case 'answer': answerActivity(value); return true
    case 'review':
      if (trial) showReview(trial)
      return true
    case 'closeReview':
      if (trial) trial.review = false
      return true
    case 'hear': audioSample(); return true
    case 'activityHint':
      if (trial?.phase === 'respond') {
        const data = activities[trial.id]
        trial.support = Math.min(3,trial.support+1)
        if (data.kind === 'audio' && trial.support < 2) audioSample()
        else if (trial.support === 3) {
          const example = availableAnswers(trial)[0]
          if (example) answerActivity(example)
        } else speak(world.settings,trial.sorting ? sortingPrompt(trial) : data.prompt)
      }
      return true
    case 'activityExit':
      if (trial?.phase === 'done') {
        if (screen === 'diner' && trial.id === 'tableSet') {
          venuePlay.layout = [...venuePlay.layout.filter(key => key.startsWith('prop-')),'rabbit','cat','fox']
          note = 'おきゃくさんが せきに ついたよ'
        } else if (screen === 'farm' && ['farmCount','farmFind'].includes(trial.id)) {
          venuePlay.choice = 'apple'
          venuePlay.stage = 2
          note = 'りんごを かごに いれよう'
        } else if (screen === 'theater' && trial.id === 'stagePlan') {
          venuePlay.layout = [...venuePlay.layout.filter(key => key.startsWith('prop-')),'boat','wave']
          note = 'ふねの ぶたいが できたよ'
        }
      }
      if (trial && activities[trial.id].kind === 'audio') music(() => world.settings,true)
      trial = null
      audioGeneration++
      audioPlaying = false
      stopVoice()
      return true
    case 'backup':
      if (panel === 'parent') exportBackup()
      return true
    case 'restore':
      if (panel === 'restore' && importWorld) applyBackup()
      return true
    case 'clearHistory':
      if (panel === 'parent' && window.confirm('活動履歴を消去しますか？')) {
        world.town.history = []
        save()
      }
      return true
    case 'clearAdapt':
      if (panel === 'parent' && window.confirm('課題の調整記録を初期化しますか？')) {
        world.town.progress = {}
        save()
      }
      return true
    case 'developer':
      if (developerBuild) panel = 'developer'
      return true
    case 'devVisit': case 'devTrial': case 'devClock':
      if (developerBuild && panel === 'developer') launchDeveloper(action,value)
      return true
    default: return false
  }
}
function difficultyInput(name       ,current       ,global = false) {
  const options = global ? [['global','全体設定に従う'],...difficultyOptions] : difficultyOptions
  return '<select name="'+name+'">'+options.map(([id,label]) => '<option value="'+id+'" '+(current === id ? 'selected':'')+'>'+label+'</option>').join('')+'</select>'
}
function parentTownSettings() {
  const history = world.town.history.map(item => {
    const title = isVenue(item.place) ? venues[item.place].name : places[item.place         ]
    return '<li>'+title+' · '+(activities[item.activity]?.title ?? '施設で遊ぶ')+' · 開始から約'+item.minutes+
      '分'+(item.assist ? ' · 支援つき':'')+'</li>'
  }).reverse().join('')
  return '<section><h3>共通の遊びと保存</h3><label>目的遊びの基本設定'+difficultyInput('difficulty',world.town.difficulty)+'</label>'+
    '<details><summary>課題ごとの条件</summary>'+Object.entries(activities).map(([key,data]) =>
      '<label>'+data.title+difficultyInput('taskDifficulty:'+key,world.town.overrides[key] ?? 'global',true)+'</label>').join('')+'</details>'+
    '<label><input name="history" type="checkbox" '+(world.town.historyEnabled ? 'checked':'')+'>活動履歴を端末に保存する</label><p>履歴を保存しない場合も、難易度調整のため各課題・条件の直近5回の完了と支援の有無を端末に保存します。下のボタンで調整記録を初期化できます。</p>'+
    '<details><summary>最近の活動</summary><ul>'+history+'</ul></details>'+
    chip('clearHistory','活動履歴を消去','close')+chip('clearAdapt','課題の調整記録を初期化','reset')+
    '<details><summary>各施設の遊びと家庭でできること</summary><ul>'+Object.values(venues).map(venue =>
      '<li>'+venue.name+' · '+venue.free+'</li>').join('')+'</ul><ul>'+household.map((idea,i) =>
      '<li>'+domains[i]+' · '+idea+'</li>').join('')+'</ul></details>'+
    chip('backup','バックアップを保存','bag')+'<label>バックアップを読み込む<input name="importTown" type="file" accept=".json,application/json"></label>'+
    buildInformation+'<p>'+offlineStatus+'</p><p role="status">'+dataNote+'</p></section>'
}
function exportBackup() {
  const data = JSON.stringify({...world,session:null},null,2)
  const location = URL.createObjectURL(new Blob([data],{type:'application/json'}))
  const a = document.createElement('a')
  a.href = location
  a.download = 'little-woodland-backup.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(location),500)
  dataNote = 'バックアップを作成しました。'
}
async function readBackup(file     ) {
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
  return '<div class="overlay"><section class="dialog" role="alertdialog" aria-modal="true" aria-label="バックアップから復元"><h2>バックアップから復元しますか？</h2><p>現在の世界、設定、履歴を読み込んだデータへ置き換えます。</p>'+
    chip('parent','キャンセル','back')+chip('restore','復元する','check')+'</section></div>'
}
function applyBackup() {
  if (!importWorld) return
  try {
    importWorld.session = world.session
    localStorage.setItem(saveKey,JSON.stringify(importWorld))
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
  const domainRows = domains.map((domain,i) => '<li>C'+String(i+1).padStart(2,'0')+' '+domain+
    ' · '+(implemented.has(i+1) ? '活動あり・エンジン試験済み':'活動未登録')+'</li>').join('')

  const list = [...Object.entries(places).map(([key,label]) => [key,label]),
    ...Object.entries(venues).map(([key,venue]) => [key,venue.name])]
  return '<div class="overlay"><section class="dialog parent developer" role="dialog" aria-modal="true" aria-label="開発者用"><h2>開発者用試遊</h2><p>開発ビルドの別セーブを使用します。受入状況は IMPLEMENTATION_STATUS.md を参照してください。</p>'+
    buildInformation+chip('closePanel','遊び画面へ','play')+chip('devClock','20秒で終了を試す','stop')+
    '<h3>施設 15</h3><ul>'+list.map(([key,label]) => '<li>'+chip('devVisit',label,'play',key)+' · '+(isVenue(key) ? venues[key].free : '既存施設・回帰試験済み')+'</li>').join('')+'</ul>'+
    '<h3>認知領域</h3><ul>'+domainRows+'</ul><h3>目的遊び</h3><ul>'+Object.entries(activities).map(([id,data]) => '<li>'+chip('devTrial',data.title,'play',id)+
      '<span> '+id+' · '+data.domain.map(index => 'C'+String(index).padStart(2,'0')).join(' / ')+' · '+data.kind+' · 選択肢 '+data.options.length+
      ' · '+data.sample.length+'刺激</span>'+difficultyInput('taskDifficulty:'+id,world.town.overrides[id] ?? 'global',true)+'</li>').join('')+
    '<li>'+chip('devTrial','パン屋の既存注文','play','legacyOrder')+'</li><li>'+chip('devTrial','工房の椅子見本','play','legacyBuild')+'</li></ul><h3>世界状態</h3><pre>'+
    JSON.stringify(world,null,2).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</pre></section></div>'
}
function launchDeveloper(action       ,value       ) {
  const activity = activities[value]
  const place = action === 'devTrial' ? activity?.place ?? (value === 'legacyOrder' ? 'bakery':'shop') : value
  world.player ??= 'rabbit'
  const now = Date.now()
  world.session = {started:now,deadline:now+(action === 'devClock' ? 20000:world.settings.minutes*60000),ended:false}
  panel = null
  notice = ''
  armed = false
  go(action === 'devClock' ? 'town' : place          )
  if (action === 'devTrial') {
    if (activity) startActivity(value)
    else if (value === 'legacyOrder') act('order','')
    else if (value === 'legacyBuild') act('recipe','chair')
  }
  save()
}
