

export const domains = ['注意','視覚認知','視空間認知・構成','短期記憶・系列記憶','ワーキングメモリ','抑制制御','認知的柔軟性','分類・概念形成','系列化','数量認知','推論','計画・問題解決','聴覚認知・聴覚性記憶','社会的認知・感情理解']














export const activities                            = {
  parcel:{place:'post',title:'ポストを さがす',domain:[1,2],kind:'pick',prompt:'おなじ マークの ポストへ',sample:['star'],options:['round','star','triangle'],answers:[['star']],advanced:['square','heart']},
  postSort:{place:'post',title:'てがみを わける',domain:[1,8],kind:'sequence',prompt:'カードを ひだりから ポストへ',sample:['round','heart','star'],options:['star','round','heart'],answers:[['round'],['heart'],['star']],advanced:['square']},
  toysSort:{place:'toys',title:'おもちゃを かたづける',domain:[8],kind:'pick',prompt:'ころがして あそべる もの',sample:['round'],options:['car','blocks','book'],answers:[['car']],advanced:['flower']},
  toysSwitch:{place:'toys',title:'いろから かたちへ',domain:[7,8],kind:'switch',prompt:'つみきを はこに いれよう',sample:[],options:['rose:star','blue:round'],answers:[]},
  farmSize:{place:'farm',title:'ちいさい にんじんから',domain:[9],kind:'sequence',prompt:'ちいさい ほうから かごへ',sample:[],options:['lg:carrot','sm:carrot','md:carrot'],answers:[['sm:carrot'],['md:carrot'],['lg:carrot']],advanced:['xl:carrot']},
  farmCount:{place:'farm',title:'りんごを あつめる',domain:[10],kind:'quantity',prompt:'かごの みほんと おなじ だけ',sample:['apple','apple'],options:['apple','carrot'],answers:[['apple'],['apple']]},
  farmFind:{place:'farm',title:'はたけで みつける',domain:[1,2],kind:'sequence',prompt:'たよりを みて じゅんばんに さがそう',sample:['apple','carrot','apple'],options:['seed','carrot','apple','pot'],answers:[['apple'],['carrot'],['apple']],advanced:['leaf']},
  tableSet:{place:'diner',title:'みんなの おさら',domain:[10],kind:'route',prompt:'ひとりに いちまい。おさらを くばろう',sample:['rabbit','cat','fox'],options:['rabbit','cat','fox'],answers:[['rabbit','cat','fox'],['rabbit','cat','fox'],['rabbit','cat','fox']]},
  cookingPlan:{place:'diner',title:'スープの したく',domain:[9,12],kind:'sequence',prompt:'スープを つくろう。ざいりょう、なべ、そして おさら',sample:['carrot'],options:['plate','carrot','stove','brush'],answers:[['carrot'],['stove'],['plate']],advanced:['umbrella']},
  orderUpdate:{place:'bakery',title:'ちゅうもんの へんこう',domain:[5],kind:'update',prompt:'ふたりの パンを おぼえよう',sample:['loaf','bun'],options:['bun','donut','loaf','baguette'],answers:[['donut'],['bun']],advanced:['crescent'],context:'うさぎさんだけ ドーナツに かえてね。ねこさんは そのまま。'},
  breadCount:{place:'bakery',title:'ぱんを いくつ？',domain:[10],kind:'quantity',prompt:'みほんと おなじ だけ ふくろへ',sample:['bun','bun'],options:['bun','loaf'],answers:[['bun'],['bun']],advanced:['donut']},
  stationSignal:{place:'station',title:'あいずで うごく',domain:[6],kind:'signal',prompt:'さんかくで しゅっぱつ。はっかくの ときは まってね',sample:['go'],options:['go','halt'],answers:[['go'],['go'],['go'],['halt'],['go'],['halt'],['go']]},
  clothesRain:{place:'clothes',title:'あめのひの ふく',domain:[8,11],kind:'pick',prompt:'あめの そとで ぬれにくく するもの',sample:['wave'],options:['shirt','raincoat','umbrella'],answers:[['raincoat','umbrella']],advanced:['blanket']},
  flowerCount:{place:'florist',title:'はなたばを つくる',domain:[2,10],kind:'quantity',prompt:'おなじ はなを おなじ だけ',sample:['rose:flower','rose:flower'],options:['rose:flower','honey:flower','leaf'],answers:[['rose:flower'],['rose:flower']],advanced:['blue:flower']},
  flowerSize:{place:'florist',title:'おおきい はなから',domain:[9],kind:'sequence',prompt:'おおきい はなから ならべよう',sample:[],options:['md:flower','lg:flower','sm:flower'],answers:[['lg:flower'],['md:flower'],['sm:flower']]},
  careClues:{place:'care',title:'ぬれた ともだち',domain:[11,14],kind:'pick',prompt:'いっしょに ひとやすみ。なにを つかう？',sample:['wave','rabbit'],options:['blanket','together','drum'],answers:[['blanket','together']],advanced:['train'],context:'うさぎさんが「あめで ぬれちゃった。ここで すこし やすみたいな」って。'},
  careThirst:{place:'care',title:'おみずを どうぞ',domain:[11],kind:'pick',prompt:'なにを わたそう？',sample:['rabbit'],options:['brush','water','blanket'],answers:[['water']],advanced:['umbrella'],context:'うさぎさんが「たくさん あそんで のどが かわいたよ」と おはなししたよ。'},
  soundPair:{place:'music',title:'おとを まねる',domain:[13],kind:'audio',prompt:'きいた おとを じゅんばんに',sample:['bells','drum'],options:['drum','chime','bells'],answers:[['bells'],['drum']]},
  soundOne:{place:'music',title:'どの がっきの おと？',domain:[13],kind:'audio',prompt:'おなじ おとが なる がっきは？',sample:['chime'],options:['bells','chime','drum'],answers:[['chime']]},
  storyOrder:{place:'library',title:'えほんの じゅんばん',domain:[9],kind:'sequence',prompt:'たねの おはなしを さいしょから',sample:[],options:['flower','seed','water'],answers:[['seed'],['water'],['flower']],advanced:['leaf']},
  storyRecall:{place:'library',title:'なにが でてきた？',domain:[4],kind:'memory',prompt:'えほんの ページを おぼえよう',sample:['boat'],options:['boat','leaf','flower'],answers:[['boat']],advanced:['car']},
  theaterFriend:{place:'theater',title:'ぶたいの ともだち',domain:[14],kind:'pick',prompt:'ねこさんに どう こたえよう？',sample:['cat','curtain'],options:['together','heart','train'],answers:[['together','heart']],context:'まくが あくまえ、ねこさんが「どきどきする。そばに いてくれる？」と いったよ。'},
  stagePlan:{place:'theater',title:'ふねの おしばい',domain:[12],kind:'route',prompt:'ふねの おしばい。ふねと いけを じゅんび',sample:['boat','wave'],options:['wave','car','boat','drum'],answers:[['boat','wave'],['boat','wave']]},
  toyPattern:{place:'toys',title:'つみきの ならび',domain:[2,3],kind:'sequence',prompt:'みほんの ひだりから つみきを おこう',sample:['round','triangle','square'],options:['square','round','triangle'],answers:[['round'],['triangle'],['square']],advanced:['star']}
}

















export const ADAPT_MIN = 5
export const ADAPT_CLEAN = 4
export function beginTrial(id       ,mode           , recent          ,now       ,newSeed = Math.random)       {
  const data = activities[id]
  const expanded = mode === 'expanded' || ((mode === 'auto' || mode === 'bounded') && recent.length >= ADAPT_MIN &&
    recent.slice(-ADAPT_MIN).filter(Boolean).length >= (mode === 'bounded' ? ADAPT_MIN : ADAPT_CLEAN))
  const options = expanded && data.advanced ? [...data.options,...data.advanced] : [...data.options]
  for (let i=options.length-1;i>0;i--) {
    const j = Math.floor(newSeed()*(i+1))
    const swap = options[i]
    options[i] = options[j]
    options[j] = swap
  }
  const sample = [...data.sample]
  const answers = data.answers.map(group => [...group])
  if (data.kind === 'update' && newSeed() < .5) {
    sample[1] = 'baguette'
    answers[1] = ['baguette']
  }
  if (data.kind === 'signal') {
    const stops = expanded ? ['halt','go','halt','go','halt','go'] : ['halt','go','halt','go']
    for (let i=stops.length-1;i>0;i--) {
      const j = Math.floor(newSeed()*(i+1))
      const swap = stops[i]
      stops[i] = stops[j]
      stops[j] = swap
    }
    answers.splice(3,answers.length-3,...stops.map(key => [key]))
  }
  if (expanded && data.kind === 'quantity') {
    sample.push(sample[0])
    answers.push([sample[0]])
  }
  if (expanded && id === 'soundPair') {
    sample.push('chime')
    answers.push(['chime'])
  }
  let sorting
  if (data.kind === 'switch') {
    // Keep the box markers and sorting cards constant across the two rule blocks.
    const cards = expanded ? ['rose:round','blue:star'] : ['rose:star','blue:round']
    sorting = [
      {card:'rose:triangle',rule:'color',practice:true},
      {card:'sage:round',rule:'shape',practice:true},
      ...(['color','shape']         ).flatMap(rule => cards.map(card => ({card,rule,practice:false})))
    ]
    for (const step of sorting) {
      const part = step.rule === 'color' ? 0 : 1
      answers.push(options.filter(bin => bin.split(':')[part] === step.card.split(':')[part]))
    }
  }
  const signals = [...answers.map(answer => answer[0])]
  return {id,phase:['update','memory','audio'].includes(data.kind) ? 'preview':'respond',index:0,support:0,errors:0,chosen:[],
    expanded,readyAt:now+3200,signals,options,sample,answers,sorting}
}
export function proceedTrial(trial      ,now       ) {
  const kind = activities[trial.id].kind
  if (trial.phase === 'preview' && kind !== 'audio' && now < trial.readyAt) return
  if (trial.phase === 'preview') {
    trial.phase = kind === 'update' ? 'change':'respond'
    if (trial.phase === 'change') trial.readyAt = now + 3400
  } else if (trial.phase === 'change') trial.phase = 'respond'
}
export function availableAnswers(trial      ) {
  const kind = activities[trial.id].kind
  const expected = trial.answers[trial.index] ?? []
  return kind === 'route' ? expected.filter(value => !trial.chosen.includes(value)) : expected
}
export function tryTrial(trial      ,answer       ) {
  if (trial.phase !== 'respond' || trial.review || !trial.options.includes(answer)) return 'ignored'
  if (!availableAnswers(trial).includes(answer)) {
    trial.errors++
    trial.support = Math.max(1,trial.support)
    return 'support'
  }
  trial.chosen.push(answer)
  trial.index++
  if (trial.index === trial.answers.length) {
    trial.phase = 'done'
    return 'done'
  }
  return 'accepted'
}
export function showReview(trial      ) {
  if (trial.phase !== 'respond' || !['memory','update'].includes(activities[trial.id].kind)) return
  trial.support = Math.max(2,trial.support)
  trial.review = true
}
export function sortingPrompt(trial      ) {
  const step = trial.sorting?.[trial.index]
  if (!step) return ''
  return (step.practice ? 'れんしゅう。' : '')+(step.rule === 'color' ? 'おなじ いろの はこへ':'おなじ かたちの はこへ')
}
export function recordTrial(trial      , progress                         ,mode            = 'basic') {
  if (trial.phase !== 'done') return
  const key = trial.id+(trial.expanded ? ':expanded' : ':basic')
  progress[key] = [...(progress[key] ?? []),trial.support === 0].slice(-ADAPT_MIN)
  if ((mode === 'auto' || mode === 'bounded') && trial.expanded &&
      progress[key].length >= 2 && progress[key].slice(-2).every(result => !result)) {
    progress[trial.id+':basic'] = []
    progress[key] = []
  }
}
