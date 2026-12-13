import { palette,                                                                            } from './catalog.js?build=58e8cdc1ce57'

function svg(body       , box = '0 0 120 100') {
  return `<svg viewBox="${box}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
}
const shadow = '<ellipse cx="60" cy="91" rx="41" ry="7" fill="#563b28" opacity=".16"/>'
export function animalArt(kind       , clothing        ,raincoat = false, hat        ) {
  const coat = {rabbit:'#e5cbb0',cat:'#e1a870',squirrel:'#b97147',bear:'#9e684a',beaver:'#b48863',fox:'#d18c56',dog:'#bd905e',sheep:'#e9dcbb',hedgehog:'#aa7a5e',owl:'#b58d63'}[kind]
  const shirt = {rabbit:'#879e83',cat:'#7999a8',squirrel:'#d4a258',bear:'#bf8278',beaver:'#80968c',fox:'#789479',dog:'#7896ab',sheep:'#b98596',hedgehog:'#9ca271',owl:'#8a82a3'}[kind]
  const ears = kind === 'rabbit'
    ? '<ellipse cx="47" cy="20" rx="8" ry="18" transform="rotate(-12 47 20)"/><ellipse cx="69" cy="19" rx="8" ry="18" transform="rotate(10 69 19)"/><path d="M47 11l2 13m19-14-1 14" stroke="#cb9690" stroke-width="4" stroke-linecap="round"/>'
    : ['cat','squirrel','fox','owl'].includes(kind) ? '<path d="M32 42q-4-28 2-24l20 14m10 0 20-15q6 0 2 25"/><path d="m37 25 2 13 10-5m30-7-1 12-9-5" fill="#c9847a"/>'
    : '<circle cx="36" cy="33" r="11"/><circle cx="84" cy="33" r="11"/><circle cx="36" cy="33" r="5" fill="#ca9478"/><circle cx="84" cy="33" r="5" fill="#ca9478"/>';
  const tail = kind === 'squirrel' ? '<path d="M74 84C93 86 112 76 112 53C112 24 87 25 89 45C92 57 104 61 92 70Z" fill="#b97147" stroke="#8c563b" stroke-width="2"/>'
    : kind === 'beaver' ? '<ellipse cx="86" cy="83" rx="24" ry="8" transform="rotate(-23 86 83)" fill="#7c5141"/>' : kind === 'cat' ? '<path d="M75 84q33 4 30-22" fill="none" stroke="#c18657" stroke-width="8" stroke-linecap="round"/>' : '';
  return svg(`${shadow}${tail}<g fill="${coat}" stroke="#805844" stroke-width="1.5">${ears}<ellipse cx="48" cy="89" rx="10" ry="6"/><ellipse cx="73" cy="89" rx="10" ry="6"/><ellipse cx="60" cy="77" rx="24" ry="15" fill="${clothing ?? shirt}"/><ellipse class="paw" cx="83" cy="76" rx="6" ry="9"/><ellipse cx="37" cy="76" rx="6" ry="9"/><ellipse cx="60" cy="51" rx="31" ry="24"/></g>
  <ellipse cx="60" cy="60" rx="16" ry="10" fill="#ffe5ca"/><ellipse cx="39" cy="57" rx="6" ry="3.5" fill="#d79589" opacity=".8"/><ellipse cx="81" cy="57" rx="6" ry="3.5" fill="#d79589" opacity=".8"/>
  ${raincoat ? '<path d="M31 46q7-28 29-28t29 28" fill="none" stroke="#6f5540" stroke-width="10"/><path d="M31 45q7-28 29-28t29 28" fill="none" stroke="'+clothing+'" stroke-width="7"/>' : ''}<g class="eyes"  fill="#3b2c26"><ellipse cx="49" cy="48" rx="2.7" ry="3.7"/><ellipse cx="71" cy="48" rx="2.7" ry="3.7"/></g><path d="M56 55q4-3 8 0l-4 4Z" fill="#61443b"/><path d="M60 59q0 5-5 5m5-5q0 5 5 5" fill="none" stroke="#61443b" stroke-linecap="round"/>${kind === 'beaver' ? '<path d="M56 64h8v6h-8z" fill="#fff0db" stroke="#865d49"/>' : ''}<circle cx="61" cy="81" r="2.5" fill="#f1d68b"/>${hat ? '<path d="M33 30L44 12H73L87 30Z M29 30H91V36H29Z" fill="'+hat+'" stroke="#5b493d" stroke-width="3"/>' : ''}`)
}
export function breadArt(kind      , baked = false, filling                  , topping                   ) {
  const body = {
    loaf:'<path d="M30 72V44C15 23 44 15 60 21C83 14 106 29 91 45V72Q90 80 80 80H40Q30 80 30 72Z"/><path d="M39 69V42Q31 29 51 31L61 33Q76 26 85 36L81 43V70Z" fill="#f6d995" stroke="none"/>',
    bun:'<path d="M20 63Q15 31 54 26Q101 18 101 62Q98 82 59 82Q24 82 20 63Z"/><path d="m43 51 9-14m9 14 8-15m9 19 7-13" stroke="#f6d995" stroke-width="5" stroke-linecap="round"/>',
    crescent:'<path d="M16 72Q16 27 55 20Q101 15 106 72L87 59Q64 81 42 60Z"/><path d="M32 40l10 18m9-32 6 38m17-38-4 36m24-25-9 22" fill="none" stroke="#a96a38" stroke-width="4"/>',
    donut:'<path fill-rule="evenodd" d="M18 55a42 27 0 1 0 84 0a42 27 0 1 0-84 0ZM45 54a15 9 0 1 1 30 0a15 9 0 1 1-30 0Z"/><path d="M27 48q8-14 26-14m22 1q13 3 18 13" fill="none" stroke="#efad9e" stroke-width="7" stroke-linecap="round"/>',
    baguette:'<g transform="rotate(-22 60 55)"><rect x="9" y="38" width="102" height="35" rx="17"/><path d="m35 45 8 14m13-14 8 14m13-14 8 14" stroke="#f6d995" stroke-width="5" stroke-linecap="round"/></g>'
  }[kind]
  return svg(`<ellipse cx="60" cy="80" rx="47" ry="9" fill="#795538" opacity=".15"/><g fill="${baked ? '#c28143' : '#dda460'}" stroke="#945833" stroke-width="2.6" stroke-linejoin="round">${body}</g>${filling ? '<path d="M52 68h16" stroke="'+(filling === 'apple' ? '#ac4c48':'#f3a545')+'" stroke-width="7" stroke-linecap="round"/><circle cx="49" cy="68" r="4" fill="#62834f"/>' : ''}${topping ? '<g fill="'+(topping === 'berries' ? '#973b62':'#f7e3b2')+'" stroke="#874b32" stroke-width="1"><circle cx="43" cy="42" r="3"/><circle cx="56" cy="34" r="4"/><circle cx="72" cy="43" r="3"/></g>' : ''}`)
}
export function partArt(shape      , tint      = 'honey') {
  const shapePath = {round:'<ellipse cx="60" cy="55" rx="35" ry="22"/>',long:'<rect x="14" y="43" width="92" height="24" rx="7"/>',square:'<rect x="37" y="29" width="46" height="46" rx="7"/>',post:'<rect x="48" y="16" width="24" height="70" rx="7"/>'}[shape]
  return svg(`<g fill="${palette[tint]}" stroke="#704d38" stroke-width="3">${shapePath}</g>`)
}
export function furnitureArt(kind          , tint     , parts                 ) {
  const body = {
    chair:'<path d="M39 65v23m43-27v24M47 66v25m29-27v24" stroke-width="6"/><rect x="35" y="23" width="48" height="41" rx="9"/><path d="M44 32h30m-30 8h30" opacity=".35"/><path d="M34 62 48 54h37l8 13-13 8H40Z"/>',
    table:'<path d="M24 55v28m70-30v29M42 64v24m38-24v24" stroke-width="7"/><path d="M12 49 37 30h66l11 21-32 20H13Z"/><path d="M13 52h69l31-15" fill="none" opacity=".38"/>',
    shelf:'<rect x="24" y="15" width="72" height="72" rx="6"/><path d="M29 23h62v22H29zm0 29h62v25H29z" fill="#78533f"/><rect x="35" y="57" width="10" height="19" rx="2" fill="#d9ba78"/><circle cx="74" cy="68" r="8" fill="#dda68c"/>',
    bed:'<path d="M15 47v37m91-39v37M26 63v24m64-25v24" stroke-width="6"/><rect x="14" y="32" width="93" height="35" rx="12"/><rect x="19" y="34" width="26" height="24" rx="8" fill="#f4e7d2"/><path d="M49 34v30m11-29v29m12-29v29m13-29v29" stroke="#f5d9c9" opacity=".54"/>',
    sculpture:'<rect x="24" y="73" width="72" height="10" rx="4"/>'
  }[kind]
  if (kind === 'sculpture' && parts?.some(Boolean)) {
    return svg(shadow + body.replace('<rect','<rect fill="#925e47"') + parts.map((part,i) => part ? `<svg x="${14+i*28}" y="${i%2 ? 27 : 38}" width="41" height="41" viewBox="0 0 41 41">${partArt(part,tint).replace('<svg ', '<svg width="41" height="41" ')}</svg>` : '').join(''))
  }
  return svg(`${shadow}<g fill="${palette[tint]}" stroke="#714f3e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${body}</g>`)
}
export function cottage(place      ) {
  const roof = {home:'#7c9b82', bakery:'#bc755b', shop:'#668d9a'}[place]
  const wall = {home:'#f5d9a7', bakery:'#edbc8b', shop:'#dfb589'}[place]
  const symbol = place === 'home' ? '<path d="M100 82q-17-10-10-18q6-6 10 1q6-7 11-1q6 9-11 18" fill="#955a47"/>'
    : place === 'bakery' ? '<path d="M84 78q-4-5 1-10l22-7q8-1 8 6q1 5-8 8l-17 6Z" fill="#a16b46"/><path d="m93 67 3 4m5-7 3 5" stroke="#f6d898" stroke-width="2"/>' : '<path d="M89 74h21v6H89zM98 61h4v14h-4zM87 60h27v6H87z" fill="#956044"/>';
  return svg(`<ellipse cx="107" cy="161" rx="83" ry="13" fill="#344837" opacity=".2"/>
  <path d="M29 87 98 37l76 48v64l-30 15H30Z" fill="${wall}" stroke="#744d38" stroke-width="2.6"/>
  <path d="M144 88h30v61l-30 15Z" fill="#ab7957" opacity=".42"/>
  <path d="M45 118h91m-105 17h105m-104 14h104" stroke="#b98560" opacity=".52"/>
  <path d="M125 29V15h16v38" fill="#b57c5a" stroke="#764e39" stroke-width="2"/>
  ${place === 'bakery' ? '<g class="smoke" fill="#fff1d7"><circle cx="136" cy="7" r="5"/><circle cx="146" cy="2" r="4"/></g>' : ''}
  <path d="M16 89 94 22q7-7 16-1l77 55-13 16-29 7-48-51-65 53Z" fill="${roof}" stroke="#624c3c" stroke-width="3" stroke-linejoin="round"/>
  <path d="m102 25 69 52m-60-36 69 42M30 87l65-54" fill="none" stroke="#fff0c7" opacity=".42" stroke-width="3" stroke-linecap="round"/>
  <path d="M76 161v-39q1-24 22-24t23 24v39Z" fill="#9f664b" stroke="#644934" stroke-width="3"/>
  <path d="M83 160v-37q0-17 15-17t15 17v37Z" fill="#b6805e"/><circle cx="107" cy="137" r="3" fill="#f8d786"/>
  <path d="M37 101h31v32H37z" rx="5" fill="#694936"/><rect x="40" y="104" width="25" height="25" rx="3" fill="#f6df9c"/>
  <path d="M52 104v25m-12-12h25" stroke="#99744e" stroke-width="2"/>
  <rect x="33" y="127" width="39" height="8" rx="3" fill="#96634a"/>
  <path d="M41 128q2-11 6 0m3 0q3-13 7 0m2 0q4-10 7 0" fill="none" stroke="#779361" stroke-width="3"/>
  <rect x="79" y="59" width="42" height="26" rx="9" fill="#f5d399" stroke="#734d38" stroke-width="2"/>${symbol}
  <path d="M70 162h58l7 7H62Z" fill="#b99372" stroke="#795440" stroke-width="2"/>`, '0 0 200 180')
}
export function tree() {
  return svg('<ellipse cx="60" cy="89" rx="46" ry="8" fill="#40503b" opacity=".16"/><path d="M53 89 57 48h12l3 41Z" fill="#9d7052"/><path d="M35 63Q7 57 18 37Q19 22 40 19Q57-3 77 15Q100 17 103 36Q121 58 88 67Z" fill="#6e9174" stroke="#5a765e" stroke-width="2"/><path d="M31 40q7-11 16-8m24-8q13 1 15 9M59 44q9-5 15 2" fill="none" stroke="#a2b58c" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="52" r="4" fill="#d9a282"/><circle cx="85" cy="51" r="4" fill="#d9a282"/>')
}
export function flowers() {
  return svg('<g fill="none" stroke="#55745a" stroke-width="4" stroke-linecap="round"><path d="M43 84 37 46m19 40 6-52m1 54 23-34"/><path d="m42 70-11-6m28 6 16-8m-12 19-11-10"/></g><g stroke="#a46b60" stroke-width="1.8"><circle cx="36" cy="43" r="12" fill="#e7a396"/><circle cx="63" cy="34" r="14" fill="#f7e5c0"/><circle cx="88" cy="52" r="11" fill="#e9ad81"/></g><g fill="#ce9458"><circle cx="36" cy="43" r="4"/><circle cx="63" cy="34" r="4"/><circle cx="88" cy="52" r="4"/></g>')
}
const icons                       = {
  play:'<path d="m9 5 13 8-13 8Z" fill="currentColor"/>', back:'<path d="m15 5-8 8 8 8m-8-8h15"/>', basket:'<path d="M5 11h20l-3 11H8ZM10 11l5-7 5 7M12 14l1 5m5-5-1 5"/>',
  tray:'<path d="M4 16h22l-3 5H7Z"/><path d="M9 13q0-5 6-5t6 5"/>', oven:'<rect x="6" y="6" width="18" height="17" rx="3"/><rect x="9" y="12" width="12" height="8" rx="2"/><path d="M10 9h1m7 0h2"/>',
  order:'<path d="M8 4h14v20l-4-2-3 2-3-2-4 2Z"/><path d="M12 9h6m-6 5h6m-6 4h3"/>', hint:'<path d="M11 18v-3a7 7 0 1 1 8 0v3m-8 3h8m-6 3h4"/>',
  check:'<path d="m6 14 6 6L24 8"/>', stop:'<path d="M7 6h13v18H7zM16 15h1m3-8 5 2v13l-5 2"/>',
  adult:'<circle cx="15" cy="9" r="4"/><path d="M6 24v-3a9 9 0 0 1 18 0v3"/>', lamp:'<path d="M9 5h12l4 11H5Zm6 11v8m-6 0h12"/>',
  window:'<rect x="5" y="5" width="20" height="19" rx="2"/><path d="M15 5v19M5 14h20"/>', bag:'<path d="M7 11h16l2 13H5Zm4 0V8a4 4 0 0 1 8 0v3"/>',
  feed:'<path d="M5 15h20q-2 8-10 8T5 15Zm8-3V6m5 6 2-4"/>', bench:'<path d="M5 9h20v9H5zm0 4h20M3 18h24M7 18v7m16-7v7"/>',
  close:'<path d="m8 8 14 14m0-14L8 22"/>', moon:'<path d="M21 21A10 10 0 0 1 12 4a9 9 0 0 0 12 12Z"/>'
}
export function icon(name       ) {
  return svg(`<g stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round">${icons[name] ?? ''}</g>`,'0 0 30 28')
}
