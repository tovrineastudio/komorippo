import { animals, breads, palette,                                    } from './catalog.js?build=58e8cdc1ce57'
import { animalArt, breadArt, furnitureArt, icon } from './art.js?build=58e8cdc1ce57'
import { itemArt } from './town-art.js?build=58e8cdc1ce57'
import { activities, availableAnswers, sortingPrompt,            } from './activities.js?build=58e8cdc1ce57'
import { districts, storyPages, townItems, venues,                           } from './town.js?build=58e8cdc1ce57'
import { townAvailable,                 } from './town-state.js?build=58e8cdc1ce57'



















export function newVenuePlay()           {
  return {choice:'',stage:0,layout:[],tint:'sage',page:0,book:null,moving:false,ingredientIds:[],blooms:[]}
}
const captions                       = {
  hat:'ぼうし',undo:'ひとつ もどす',train:'きしゃ',carry:'かご',send:'おてがみ',harvest:'かご',eat:'たべる',clear:'かたづける',

  seed:'たね',water:'おみず',leaf:'はっぱ',wave:'おみずの なみ',umbrella:'かさ',go:'すすめ',halt:'まつ',emptyPlate:'おさら',
  round:'まる',triangle:'さんかく',square:'しかく',star:'ほし',heart:'やさしい ことば',bowl:'ボウル',stove:'なべを あたためる',
  together:'そばに すわる',brush:'ブラシ',bench:'ベンチ',slide:'すべりだい',sandbox:'すなば',sun:'おひさま'
}
const sizeMap                       = {sm:.62,md:.82,lg:1,xl:1.14}
const sizeNames                       = {sm:'ちいさい',md:'まんなか',lg:'おおきい',xl:'とても おおきい'}
export function playLabel(key       ) {
  const [prefix,token] = key.includes(':') ? key.split(':') : ['',key]
  const colorNames                       = {rose:'ももいろ',blue:'あお',sage:'みどり',honey:'きいろ'}
  const adjective = sizeNames[prefix] ?? colorNames[prefix]
  const name = townItems[token            ]?.label ?? animals[token          ] ?? breads[token         ] ?? captions[token] ?? 'あそびの どうぐ'
  return adjective ? adjective+'の '+name : name
}
export function playArt(key       , chosenTint      ) {
  const [prefix,token] = key.includes(':') ? key.split(':') : ['',key]
  if (Object.hasOwn(animals,token)) return animalArt(token          )
  if (Object.hasOwn(breads,token)) return breadArt(token         )
  const color = chosenTint ? palette[chosenTint] : palette[prefix        ] ?? ({apple:'#c77b67',leaf:'#83a16f',carrot:'#d89b57',go:'#7ba27b',halt:'#ad716c',flower:'#ce8791',emptyPlate:'#f3e3ba',wave:'#6e969e',water:'#83acb9'}                         )[token]
  const aliases                       = {carry:'bowl',send:'letter',harvest:'bowl',eat:'plate',clear:'bowl',undo:'bowl',hat:'hat'}
  return itemArt(aliases[token] ?? token,color,sizeMap[prefix] ?? 1)
}
function piece(action       ,value       ,art       ,label       ,extra = '') {
  return '<button type="button" data-act="'+action+'" data-value="'+value+'" class="play-piece '+extra+'" aria-label="'+label+'">'+art+'<span>'+label+'</span></button>'
}
function tool(action       ,value       ,art       ,label       ) {
  return '<button type="button" data-act="'+action+'" data-value="'+value+'" class="chip">'+art+'<span class="caption">'+label+'</span></button>'
}
function objectAppearance(item           ) {
  const fragments = (item.detail ?? '').split(':').filter(Boolean).slice(0,4)
  const blooms = item.blooms?.map(bloom => playArt(bloom.kind,bloom.tint))
  const detailArt = item.kind === 'plate' ? fragments.filter(key => ['apple','carrot'].includes(key))
    : item.kind === 'letter' ? fragments.filter(key => ['star','heart','round'].includes(key))
    : item.kind === 'flower' || item.kind === 'pot' ? fragments.filter(key => ['flower','pot'].includes(key)) : []
  return '<span class="object-appearance">'+playArt(item.kind,item.tint)+
    (blooms?.length || detailArt.length ? '<span class="object-detail">'+(blooms?.join('') ?? detailArt.map(key =>
      playArt(key,item.kind === 'plate' ? undefined : item.tint)).join(''))+'</span>' : '')+'</span>'
}
const objectControl = (key       ,label = playLabel(key)) => piece('local',key,playArt(key),label)
const activityButton = (task       ) => tool('activity',task,icon('order'),activities[task].title)
export function taskMenu(place       ) {
  return '<div class="activity-menu">'+Object.keys(activities).filter(key => activities[key].place === place).map(activityButton).join('')+'</div>'
}
export function townPalette(world      ,place       ) {
  const stock = townAvailable(world.town,place)
  const food = ['park','diner'].includes(place) ? [{id:'basic',kind:'bun'         ,baked:false},...world.food] : []
  const furniture = ['park','diner','theater'].includes(place) ? world.objects : []
  const shown = world.town.display[place] ?? []
  const mail = world.town.mail[place]
  if (!stock.length && !food.length && !furniture.length && !shown.length && !mail) return ''
  return '<details class="town-palette"><summary>'+icon('bag')+'もちもの・あそびの どうぐ</summary><div class="shared-items">'+
    stock.map(item => piece('useTown',item.id,objectAppearance(item),playLabel(item.kind)+(item.recipient ? '・'+venues[item.recipient         ].name+' あて':''))).join('')+
    food.map(item => piece('useFood',item.id,breadArt(item.kind,item.baked,'filling' in item ? item.filling                    :undefined,'topping' in item ? item.topping                     :undefined),breads[item.kind])).join('')+
    furniture.map(item => piece('useProp',item.id,furnitureArt(item.kind,item.tint,item.parts), 'かぐを おく')).join('')+
    '</div></details>'
}
export function worldDisplay(world      ,place       ,play          ) {
  const mail = world.town.mail[place]
  const shown = world.town.display[place] ?? []
  const props = play.layout.filter(entry => entry.startsWith('prop-')).map(entry => world.objects.find(item => 'prop-'+item.id === entry)).filter(Boolean)
  const rendered = shown.map(item => {
    const meal = item.kind === 'plate' && ['home','park','diner'].includes(place)
    const selected = play.selected === item.id
    const motion = selected && ['blocks','car'].includes(item.kind) ? ' toy-step-'+(play.toyStep ?? 0) : ''
    return '<div>'+piece(meal ? 'eatMeal':'replayItem',item.id,objectAppearance(item),
      meal ? 'おりょうりを たべる':playLabel(item.kind),motion)+
      (selected && !meal ? tool('storeItem',item.id,icon('bag'),'しまう') : '')+'</div>'
  }).join('')
  return '<div class="world-display">'+rendered+
    (mail ? '<div>'+piece('openMail',mail.id,objectAppearance(mail),'とどいた おてがみ')+'</div>' : '')+
    props.map(item => item ? '<div>'+piece('playProp',item.id,
      furnitureArt(item.kind,item.tint,item.parts)+(play.seated === item.id ? animalArt('cat') : ''),
      item.kind === 'chair' || item.kind === 'bed' ? 'どうぶつを のせる':'かぐの ばしょを かえる')+
      (play.selected === 'prop-'+item.id ? tool('storeProp',item.id,icon('bag'),'しまう') : '')+'</div>' : '').join('')+'</div>'
}
export function storyPanel(play          ) {
  if (!play.book) return ''
  const page = storyPages[play.book][play.page]
  return '<section class="story-panel '+(play.storyTouch ? 'story-touched':'')+'">'+piece('storyTouch','',playArt(page[0]),'えを さわる')+'<p>'+page[1]+'</p>'+
    tool('storyPrev','',icon('back'),'まえの ページ')+tool('storyNext','',icon('play'),'つぎの ページ')+tool('storyClose','',icon('close'),'とじる')+'</section>'
}
export function renderTrial(trial      ,reaction = '') {
  const data = activities[trial.id]
  let prompt = data.prompt
  let sample = trial.sample
  const hidden = ['update','memory','audio'].includes(data.kind)
  if (hidden && (trial.phase !== 'preview' || data.kind === 'audio')) sample = []
  if (trial.phase === 'change') sample = ['rabbit','donut']
  if (data.kind === 'update' && trial.phase === 'respond') {
    prompt = trial.index ? 'ねこさんの パンを えらぼう' : 'うさぎさんの パンを えらぼう'
    if (trial.review) sample = ['donut',trial.sample[1]]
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
  const choice = trial.phase === 'respond' && !trial.review ? entries.map(key => {
    const served = trial.id === 'tableSet' && trial.chosen.includes(key)
    const hint = trial.support >= 2 && availableAnswers(trial).includes(key)
    return piece('answer',key,playArt(key)+(served ? '<i class="placed-plate">'+playArt('emptyPlate')+'</i>' : ''),playLabel(key)+(sorting ? 'の はこ':''),(hint ? 'glow ':'')+(sorting ? 'sorting-bin':''))
  }).join('') : ''
  const sampleArt = sample.map((key,i) => '<div role="img" aria-label="'+playLabel(key)+'">'+
    (data.kind === 'update' && (trial.phase === 'preview' || trial.review) ? animalArt(i ? 'cat':'rabbit') : '')+playArt(key)+'</div>').join('')
  const context = data.context && (data.kind !== 'update' || trial.phase === 'change') ? '<p class="task-context">'+data.context+'</p>' : ''
  const audioButton = data.kind === 'audio' && trial.phase !== 'done' ? tool('hear','',playArt('bells'),'おとを きく') : ''
  const advance = (trial.phase === 'preview' && data.kind !== 'audio') || trial.phase === 'change' ?
    tool('proceed','',icon('play'),trial.phase === 'change' ? 'よういする':'みほんを とじる') : ''
  const reviewButtons = trial.review ? tool('closeReview','',icon('play'),'みほんを とじて こたえる') :
    trial.phase === 'respond' && ['update','memory'].includes(data.kind) ?
      tool('review','',icon('order'),'みほんを もういちど') : ''
  const ruleCue = sorting ? '<div class="sorting-rule" data-rule="'+sorting.rule+'">'+
    (sorting.rule === 'color' ? '<i></i><i></i>' : itemArt('star','#eee1be')+itemArt('round','#eee1be'))+'</div>' : ''
  return '<section class="trial-panel"><div class="trial-header"><h2>'+data.title+'</h2>'+tool('activityExit','',icon('back'),'じゆうに あそぶ')+'</div>'+
    context+(data.kind === 'signal' ? '<div class="signal-train '+(reaction === 'train' ? 'departing':'')+'">'+playArt('train')+'</div>':'')+'<p aria-live="polite">'+prompt+'</p>'+ruleCue+'<div class="task-sample">'+sampleArt+'</div><div class="task-options">'+choice+'</div>'+
    (trial.phase === 'respond' ? '<div class="task-progress" aria-hidden="true">'+(sorting ? [] : trial.chosen).map(key => playArt(key)).join('')+'</div>' : '')+
    '<div class="task-buttons">'+advance+audioButton+reviewButtons+(trial.phase === 'respond' && !trial.review ? tool('activityHint','',icon('hint'),'ヒント') : '')+'</div></section>'
}

export function venueScene(place      ,world      ,play          ,trial           ,heading       ,react       ) {
  const venue = venues[place]
  const chosen = play.choice
  const outfit = world.town.outfit
  const rows                            = {
    post:() => objectControl('letter','カードに スタンプ')+objectControl('star','ほしの スタンプ')+objectControl('heart','ハートの スタンプ')+
      (chosen ? objectControl('undo')+['clothes','park','theater'].map(key => tool('local','to-'+key,playArt(venues[key         ].emblem),venues[key         ].name+' あて'+(play.recipient === key ? ' ✓':''))).join('')+objectControl('carry','かごへ・ほかの おみせへ')+objectControl('send','りすさんへ わたす') : ''),
    toys:() => objectControl('blocks','つみきを つむ')+objectControl('car','くるまを はしらせる')+objectControl('clear','かたづける')+(chosen ? objectControl('undo'):'')+
      (chosen ? objectControl('carry','おもちゃを もちかえる') : ''),
    farm:() => play.stage === 0 ? objectControl('carrot','にんじんの たね')+objectControl('apple','りんごの たね')
      : play.stage === 1 ? objectControl('water','おみずを やる')+objectControl('undo') : objectControl('harvest','しゅうかくして かごへ'),
    diner:() => objectControl('carrot','やさいを えらぶ')+objectControl('stove','おりょうりを つくる')+(play.stage ? objectControl('undo'):'')+
      (play.stage >= 2 ? objectControl('plate','おさらへ') : '')+(play.stage >= 3 ? objectControl('carry','おりょうりを もちかえる')+objectControl('eat','おきゃくさんに どうぞ') : ''),
    station:() => objectControl('together',chosen ? 'おきゃくさんを おろす':'おきゃくさんを のせる')+
      piece('local','seat-left',animalArt('cat'),'ねこさんの せき')+piece('local','seat-right',animalArt('squirrel'),'りすさんの せき')+
      objectControl(play.moving ? 'halt':'go',play.moving ? 'でんしゃを とめる':'でんしゃを うごかす')+
      '<div class="station-stops">'+Object.entries(districts).map(([key,value]) => tool('ride',key,playArt('train'),value.label)).join('')+'</div>',
    clothes:() => objectControl('shirt')+objectControl('raincoat')+objectControl('hat','ぼうし')+['sage','honey','rose','blue'].map(tint => piece('local',tint,playArt(chosen || 'shirt',tint        ),'この いろに する')).join(''),
    florist:() => objectControl('flower','はなを くわえる')+objectControl('leaf','はっぱを くわえる')+objectControl('pot','はなたば・はちを きりかえる')+
      ['rose','blue','honey'].map(tint => piece('local',tint,playArt('flower',tint        ),'はなの いろを えらぶ')).join('')+
      (play.blooms.length ? objectControl('undo')+objectControl('carry','はなを もちかえる') : ''),
    care:() => objectControl('water','おみずを わたす')+objectControl('blanket','もうふを かける')+objectControl('brush','ブラシを かける')+
      objectControl('bench','ひとやすみ')+objectControl('carry','もうふを もちかえる'),
    music:() => ['chime','bells','drum'].map(key => objectControl(key)).join('')+(chosen ? objectControl('together','どうぶつと ならす')+objectControl('carry','がっきを もちかえる') : ''),
    park:() => objectControl('wave','いけに さわる')+objectControl('sandbox','すなで かたちを つくる')+objectControl('slide','すべりだいで あそぶ')+objectControl('bench','ベンチで ひとやすみ'),
    library:() => objectControl('book')+objectControl('boat')+(chosen ? objectControl('carry','えほんを かりる') : ''),
    theater:() => objectControl('curtain',play.stage ? 'まくを しめる':'まくを あける')+objectControl('together','どうぶつを ぶたいへ')+
      objectControl('sun','はいけいを かえる')+(play.layout.some(key => !key.startsWith('prop-')) ? objectControl('undo'):'')+objectControl('carry','ぶたいの ぬのを もちかえる')
  }
  const current = place === 'farm' ? ['', 'seed',chosen][play.stage] :
    place === 'diner' ? play.stage >= 2 ? 'plate' : chosen :
    place === 'station' ? 'train' : place === 'park' ? chosen :
    place === 'theater' ? play.stage ? 'sun' : 'curtain' : chosen
  const directAction = place === 'farm' && play.stage ? (play.stage === 1 ? 'water':'harvest') :
    place === 'station' ? (play.moving ? 'halt':'go') :
    place === 'toys' && (current === 'car' || current === 'blocks') ? current :
    place === 'music' && ['bells','drum','chime'].includes(current) ? current : ''
  const result = place === 'florist' && play.blooms.length ?
    objectAppearance({id:'preview',kind:chosen === 'pot' ? 'pot':'flower',tint:play.tint,blooms:play.blooms}) :
    current && directAction ? piece('sceneObject',directAction,playArt(current,play.tint),playLabel(directAction)) :
    current ? playArt(current,play.tint) : ''
  const stage = '<div class="venue-stage '+(play.moving ? 'moving ':'')+(react ? 'reacting reacting-'+react:'')+'">'+
    '<div class="venue-prop">'+playArt(venue.emblem)+'</div>'+
    '<div class="venue-host">'+piece('hostPlay','',animalArt(venue.host),animals[venue.host])+'</div>'+
    '<div class="venue-result">'+result+play.layout.filter(key => !key.startsWith('prop-')).map(key => playArt(key,play.tint)).join('')+'</div>'+
    (place === 'clothes' || place === 'theater' ? '<div class="venue-player">'+animalArt(world.player ?? 'rabbit',outfit ? palette[outfit.tint]:undefined,outfit?.kind === 'raincoat',outfit?.hat ? palette[outfit.hat]:undefined)+'</div>' : '')+
    worldDisplay(world,place,play)+'</div>'
  return '<main class="venue venue-'+place+'" tabindex="-1">'+heading+
    (trial ? renderTrial(trial,react) : stage+storyPanel(play)+'<div class="venue-controls">'+rows[place]()+'</div>'+taskMenu(place)+townPalette(world,place))+'</main>'
}
