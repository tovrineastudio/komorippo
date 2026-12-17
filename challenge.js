import { breads,                       } from './catalog.js?build=7f42b9c8e1d5'

export const conditions = {
  match:{options:3, count:1, peekMs:0, similarity:'distinct', support:0},
  memory:{options:3, count:1, peekMs:3200, similarity:'distinct', support:0},
  pair:{options:5, count:2, peekMs:0, similarity:'mixed', support:0}
}




export function newOrder(mode     , now       , random = Math.random)       {
  const condition = conditions[mode]
  const pool = condition.similarity === 'distinct'
    ? (random() < .5 ? ['loaf','bun','baguette'] : ['loaf','crescent','donut'])
    : Object.keys(breads)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i],pool[j]] = [pool[j],pool[i]]
  }
  const options = pool.slice(0,condition.options)
  const targets = options.slice(0,condition.count)
  options.push(options.shift() )
  return {
    phase:condition.peekMs ? 'observe' : 'choose', targets, options, chosen:[],
    peekUntil:condition.peekMs ? now + condition.peekMs : 0,
    support:condition.support, similarity:condition.similarity
  }
}
export function giveBread(order      , kind      ) {
  if (order.phase === 'observe' || order.phase === 'done' || !order.options.includes(kind) || order.chosen.includes(kind)) return
  if (!order.targets.includes(kind)) {
    order.support = Math.min(3,order.support+1)
    order.phase = 'support'
    return
  }
  order.chosen.push(kind)
  order.phase = order.chosen.length === order.targets.length ? 'done' : order.support ? 'support' : 'choose'
}
export function visibleOptions(order      ) {
  return order.support >= 3 ? order.options.filter(kind => order.targets.includes(kind)) : order.options
}
