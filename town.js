export const OUTFIT_COLORS = { shirt: 'sage', raincoat: 'honey', hat: 'rose' }
export const OUTFIT_KINDS = ['shirt', 'raincoat', 'hat']

export const districts = {
  square:{label:'ひろば',places:['home','bakery','shop']},
  market:{label:'おみせの みち',places:['post','toys','clothes']},
  meadow:{label:'はらっぱ',places:['farm','florist','park']},
  stationwalk:{label:'えきまえ',places:['station','diner','care']},
  grove:{label:'おはなしの もり',places:['music','library','theater']}
}

export const venues = {
  post:{name:'りすさんの ゆうびんきょく',host:'squirrel',emblem:'letter',free:'切手を貼り、カードを友だちへ届ける'},
  toys:{name:'ねこさんの おもちゃや',host:'cat',emblem:'blocks',free:'積み木や車を並べて遊ぶ'},
  farm:{name:'うさぎさんの のうえん',host:'rabbit',emblem:'carrot',free:'種を植え、水をやって収穫する'},
  diner:{name:'きつねさんの レストラン',host:'fox',emblem:'plate',free:'食材を調理し、皿に盛りつける'},
  station:{name:'いぬさんの えき',host:'dog',emblem:'train',free:'乗客を乗せて出発し、町の地区で降りる'},
  clothes:{name:'ひつじさんの ようふくや',host:'sheep',emblem:'shirt',free:'ふく・レインコート・ぼうしを選んで試着する'},
  florist:{name:'はりねずみさんの はなや',host:'hedgehog',emblem:'flower',free:'花を合わせて花束や鉢を作る'},
  care:{name:'どうぶつの おせわ',host:'rabbit',emblem:'blanket',free:'飲み物、毛布、ブラシで動物と過ごす'},
  music:{name:'おんがくどう',host:'bear',emblem:'bells',free:'木琴、鈴、太鼓を鳴らす'},
  park:{name:'こうえん',host:'cat',emblem:'leaf',free:'池、砂場、遊具、ピクニック'},
  library:{name:'ふくろうさんの としょかん',host:'owl',emblem:'book',free:'絵本をめくり、一緒に読む'},
  theater:{name:'ちいさな げきじょう',host:'fox',emblem:'curtain',free:'幕、登場人物、小道具を使ったごっこ劇'}
}


export const townItems = {
  letter:{label:'カード',source:'post',uses:['home','all']},
  blocks:{label:'つみき',source:'toys',uses:['home','park']},
  car:{label:'くるま',source:'toys',uses:['home','park']},
  carrot:{label:'にんじん',source:'farm',uses:['home','park','diner','bakery']},
  apple:{label:'りんご',source:'farm',uses:['home','park','diner','bakery']},
  plate:{label:'おりょうり',source:'diner',uses:['home','park','diner']},
  shirt:{label:'ふく',source:'clothes',uses:['all']},
  raincoat:{label:'レインコート',source:'clothes',uses:['all']},
  flower:{label:'はなたば',source:'florist',uses:['home','park','diner','theater']},
  pot:{label:'はちうえ',source:'florist',uses:['home','park','diner','theater']},
  blanket:{label:'もうふ',source:'care',uses:['home','care','park']},
  bells:{label:'すず',source:'music',uses:['home','theater','music']},
  drum:{label:'たいこ',source:'music',uses:['home','theater','music']},
  chime:{label:'もっきん',source:'music',uses:['home','theater','music']},
  book:{label:'もりの えほん',source:'library',uses:['home','library','theater']},
  boat:{label:'ちいさな ふね',source:'library',uses:['home','library','theater']},
  curtain:{label:'ぶたいの ぬの',source:'theater',uses:['home','theater']}
}

export const storyPages = {
  book:[['seed','うさぎさんは たねを まきました。'],['water','じょうろで おみずを あげました。'],['flower','おはなが さいて、ねこさんと ながめました。']],
  boat:[['leaf','りすさんが はっぱを ひろいました。'],['boat','はっぱの ふねを いけに うかべました。'],['wave','ふねが むこうぎしに つきました。']]
}
export const household = ['棚から頼んだ物を探す','同じ模様の靴下を組にする','積み木で同じ形を作る','布の下に隠した物を思い出す','二つのおつかいのうち片方だけ変更する','合図で歩き、別の合図で止まる','玩具を色で分けたあと形で分ける','食器を用途ごとにまとめる','果物を大きさ順に並べる','人の数だけ皿を並べる','濡れた物に何が役立つか話す','ごっこ料理の道具を選ぶ','二つの音を順番にまねる','絵本の登場人物の言葉を振り返る']
