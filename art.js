import { palette } from './catalog.js?build=7f42b9c8e1d5'
import { renderUiIconFrame, renderReactionFrame } from './assets-registry.js?build=7f42b9c8e1d5'

function svg(body, box = '0 0 120 100') {
  return `<svg viewBox="${box}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
}
const shadow = '<ellipse cx="60" cy="91" rx="41" ry="7" fill="#563b28" opacity=".16"/>'

// 9-layer composite order (back -> front):
// 1.shadow 2.tail 3.body/feet 4.outfit 5.arms/paws 6.head/ears 7.raincoat-hood 8.face 9.hat
export function animalArt(kind, clothing, raincoat = false, hat) {
  const coat = {rabbit:'#e5cbb0',cat:'#e1a870',squirrel:'#b97147',bear:'#9e684a',beaver:'#b48863',fox:'#d18c56',dog:'#bd905e',sheep:'#e9dcbb',hedgehog:'#aa7a5e',owl:'#b58d63'}[kind]
  const shirt = {rabbit:'#879e83',cat:'#7999a8',squirrel:'#d4a258',bear:'#bf8278',beaver:'#80968c',fox:'#789479',dog:'#7896ab',sheep:'#b98596',hedgehog:'#9ca271',owl:'#8a82a3'}[kind]
  const ears = kind === 'rabbit'
    ? '<ellipse cx="47" cy="20" rx="8" ry="18" transform="rotate(-12 47 20)"/><ellipse cx="69" cy="19" rx="8" ry="18" transform="rotate(10 69 19)"/><path d="M47 11l2 13m19-14-1 14" stroke="#cb9690" stroke-width="4" stroke-linecap="round"/>'
    : ['cat','squirrel','fox','owl'].includes(kind) ? '<path d="M32 42q-4-28 2-24l20 14m10 0 20-15q6 0 2 25"/><path d="m37 25 2 13 10-5m30-7-1 12-9-5" fill="#c9847a"/>'
    : '<circle cx="36" cy="33" r="11"/><circle cx="84" cy="33" r="11"/><circle cx="36" cy="33" r="5" fill="#ca9478"/><circle cx="84" cy="33" r="5" fill="#ca9478"/>'
  const tail = kind === 'squirrel' ? '<path d="M74 84C93 86 112 76 112 53C112 24 87 25 89 45C92 57 104 61 92 70Z" fill="#b97147" stroke="#8c563b" stroke-width="2"/>'
    : kind === 'beaver' ? '<ellipse cx="86" cy="83" rx="24" ry="8" transform="rotate(-23 86 83)" fill="#7c5141"/>'
    : kind === 'cat' ? '<path d="M75 84q33 4 30-22" fill="none" stroke="#c18657" stroke-width="8" stroke-linecap="round"/>' : ''
  return svg(`${shadow}${tail}<g fill="${coat}" stroke="#805844" stroke-width="1.5">${ears}<ellipse cx="48" cy="89" rx="10" ry="6"/><ellipse cx="73" cy="89" rx="10" ry="6"/><ellipse cx="60" cy="77" rx="24" ry="15" fill="${clothing ?? shirt}"/><ellipse class="paw" cx="83" cy="76" rx="6" ry="9"/><ellipse cx="37" cy="76" rx="6" ry="9"/><ellipse cx="60" cy="51" rx="31" ry="24"/></g>
  <ellipse cx="60" cy="60" rx="16" ry="10" fill="#ffe5ca"/><ellipse cx="39" cy="57" rx="6" ry="3.5" fill="#d79589" opacity=".8"/><ellipse cx="81" cy="57" rx="6" ry="3.5" fill="#d79589" opacity=".8"/>
  ${raincoat ? '<path d="M31 46q7-28 29-28t29 28" fill="none" stroke="#6f5540" stroke-width="10"/><path d="M31 45q7-28 29-28t29 28" fill="none" stroke="'+(clothing ?? shirt)+'" stroke-width="7"/>' : ''}<g class="eyes" fill="#3b2c26"><ellipse cx="49" cy="48" rx="2.7" ry="3.7"/><ellipse cx="71" cy="48" rx="2.7" ry="3.7"/></g><path d="M56 55q4-3 8 0l-4 4Z" fill="#61443b"/><path d="M60 59q0 5-5 5m5-5q0 5 5 5" fill="none" stroke="#61443b" stroke-linecap="round"/>${kind === 'beaver' ? '<path d="M56 64h8v6h-8z" fill="#fff0db" stroke="#865d49"/>' : ''}<circle cx="61" cy="81" r="2.5" fill="#f1d68b"/>${hat ? '<path d="M33 30L44 12H73L87 30Z M29 30H91V36H29Z" fill="'+hat+'" stroke="#5b493d" stroke-width="3"/>' : ''}`)
}

export function animalOutfitSvg(kind, outfit) {
  if (!outfit?.kind) return animalArt(kind)
  if (outfit.kind === 'shirt') return animalArt(kind, palette.sage, false, undefined)
  if (outfit.kind === 'raincoat') return animalArt(kind, palette.honey, true, undefined)
  if (outfit.kind === 'hat') return animalArt(kind, undefined, false, palette.rose)
  return animalArt(kind)
}

export function breadArt(kind, baked = false, filling, topping) {
  const body = {
    loaf:'<path d="M30 72V44C15 23 44 15 60 21C83 14 106 29 91 45V72Q90 80 80 80H40Q30 80 30 72Z"/><path d="M39 69V42Q31 29 51 31L61 33Q76 26 85 36L81 43V70Z" fill="#f6d995" stroke="none"/>',
    bun:'<path d="M20 63Q15 31 54 26Q101 18 101 62Q98 82 59 82Q24 82 20 63Z"/><path d="m43 51 9-14m9 14 8-15m9 19 7-13" stroke="#f6d995" stroke-width="5" stroke-linecap="round"/>',
    crescent:'<path d="M16 72Q16 27 55 20Q101 15 106 72L87 59Q64 81 42 60Z"/><path d="M32 40l10 18m9-32 6 38m17-38-4 36m24-25-9 22" fill="none" stroke="#a96a38" stroke-width="4"/>',
    donut:'<path fill-rule="evenodd" d="M18 55a42 27 0 1 0 84 0a42 27 0 1 0-84 0ZM45 54a15 9 0 1 1 30 0a15 9 0 1 1-30 0Z"/><path d="M27 48q8-14 26-14m22 1q13 3 18 13" fill="none" stroke="#efad9e" stroke-width="7" stroke-linecap="round"/>',
    baguette:'<g transform="rotate(-22 60 55)"><rect x="9" y="38" width="102" height="35" rx="17"/><path d="m35 45 8 14m13-14 8 14m13-14 8 14" stroke="#f6d995" stroke-width="5" stroke-linecap="round"/></g>'
  }[kind]
  const steam = baked ? '<g fill="none" stroke="#fff4d6" stroke-width="2.5" stroke-linecap="round" opacity=".8"><path d="M44 19q-3-6 2-11"/><path d="M60 16q-3-6 2-11"/><path d="M76 19q-3-6 2-11"/></g>' : ''
  return svg(`<ellipse cx="60" cy="80" rx="47" ry="9" fill="#795538" opacity=".15"/>${steam}<g fill="${baked ? '#c28143' : '#dda460'}" stroke="#945833" stroke-width="2.6" stroke-linejoin="round">${body}</g>${filling ? '<path d="M52 68h16" stroke="'+(filling === 'apple' ? '#ac4c48':'#f3a545')+'" stroke-width="7" stroke-linecap="round"/><circle cx="49" cy="68" r="4" fill="#62834f"/>' : ''}${topping ? '<g fill="'+(topping === 'berries' ? '#973b62':'#f7e3b2')+'" stroke="#874b32" stroke-width="1"><circle cx="43" cy="42" r="3"/><circle cx="56" cy="34" r="4"/><circle cx="72" cy="43" r="3"/></g>' : ''}`)
}

export function partArt(shape, tint = 'honey') {
  const shapePath = {round:'<ellipse cx="60" cy="55" rx="35" ry="22"/>',long:'<rect x="14" y="43" width="92" height="24" rx="7"/>',square:'<rect x="37" y="29" width="46" height="46" rx="7"/>',post:'<rect x="48" y="16" width="24" height="70" rx="7"/>'}[shape]
  return svg(`<g fill="${palette[tint]}" stroke="#704d38" stroke-width="3">${shapePath}</g>`)
}

export function furnitureArt(kind, tint, parts) {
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

// Single-signboard cottage: renders exactly ONE emblem inside the wooden signboard plate.
// Never overlays an icon on top of another icon.
export function cottage(place, customEmblemSvg = '') {
  const roof = {home:'#7c9b82', bakery:'#bc755b', shop:'#668d9a'}[place] ?? '#7c9b82'
  const wall = {home:'#f5d9a7', bakery:'#edbc8b', shop:'#dfb589'}[place] ?? '#f5d9a7'
  const builtInSymbol = place === 'home'
    ? '<path d="M100 81q-15-9-9-16q5-5 9 1q5-6 10-1q5 8-10 16" fill="#955a47"/>'
    : place === 'bakery'
    ? '<path d="M85 77q-4-4 1-9l20-6q7-1 7 5q1 5-7 7l-16 5Z" fill="#a16b46"/><path d="m93 67 3 4m5-6 3 4" stroke="#f6d898" stroke-width="2"/>'
    : '<path d="M89 74h21v6H89zM98 62h4v13h-4zM88 61h24v6H88z" fill="#956044"/>'
  const innerEmblem = customEmblemSvg ? (customEmblemSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i)?.[1] ?? '') : ''
  const signboardContent = innerEmblem
    ? `<svg x="82" y="60" width="36" height="24" viewBox="0 0 120 100" preserveAspectRatio="xMidYMid meet">${innerEmblem}</svg>`
    : builtInSymbol
  return svg(`<ellipse cx="107" cy="161" rx="83" ry="13" fill="#344837" opacity=".2"/>
  <path d="M29 87 98 37l76 48v64l-30 15H30Z" fill="${wall}" stroke="#744d38" stroke-width="2.6"/>
  <path d="M144 88h30v61l-30 15Z" fill="#ab7957" opacity=".42"/>
  <path d="M45 118h91m-105 17h105m-104 14h104" stroke="#b98560" opacity=".52"/>
  <path d="M125 29V15h16v38" fill="#b57c5a" stroke="#764e39" stroke-width="2"/>
  ${place === 'bakery' && !customEmblemSvg ? '<g class="smoke" fill="#fff1d7"><circle cx="136" cy="7" r="5"/><circle cx="146" cy="2" r="4"/></g>' : ''}
  <path d="M16 89 94 22q7-7 16-1l77 55-13 16-29 7-48-51-65 53Z" fill="${roof}" stroke="#624c3c" stroke-width="3" stroke-linejoin="round"/>
  <path d="m102 25 69 52m-60-36 69 42M30 87l65-54" fill="none" stroke="#fff0c7" opacity=".42" stroke-width="3" stroke-linecap="round"/>
  <path d="M76 161v-39q1-24 22-24t23 24v39Z" fill="#9f664b" stroke="#644934" stroke-width="3"/>
  <path d="M83 160v-37q0-17 15-17t15 17v37Z" fill="#b6805e"/><circle cx="107" cy="137" r="3" fill="#f8d786"/>
  <path d="M37 101h31v32H37z" fill="#694936"/><rect x="40" y="104" width="25" height="25" rx="3" fill="#f6df9c"/>
  <path d="M52 104v25m-12-12h25" stroke="#99744e" stroke-width="2"/>
  <rect x="33" y="127" width="39" height="8" rx="3" fill="#96634a"/>
  <path d="M41 128q2-11 6 0m3 0q3-13 7 0m2 0q4-10 7 0" fill="none" stroke="#779361" stroke-width="3"/>
  <rect x="78" y="57" width="44" height="30" rx="9" fill="#f9e6bc" stroke="#734d38" stroke-width="2.2"/>
  ${signboardContent}
  <path d="M70 162h58l7 7H62Z" fill="#b99372" stroke="#795440" stroke-width="2"/>`, '0 0 200 180')
}

export function tree() {
  return svg('<ellipse cx="60" cy="89" rx="46" ry="8" fill="#40503b" opacity=".16"/><path d="M53 89 57 48h12l3 41Z" fill="#9d7052"/><path d="M35 63Q7 57 18 37Q19 22 40 19Q57-3 77 15Q100 17 103 36Q121 58 88 67Z" fill="#6e9174" stroke="#5a765e" stroke-width="2"/><path d="M31 40q7-11 16-8m24-8q13 1 15 9M59 44q9-5 15 2" fill="none" stroke="#a2b58c" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="52" r="4" fill="#d9a282"/><circle cx="85" cy="51" r="4" fill="#d9a282"/>')
}

export function flowers() {
  return svg('<g fill="none" stroke="#55745a" stroke-width="4" stroke-linecap="round"><path d="M43 84 37 46m19 40 6-52m1 54 23-34"/><path d="m42 70-11-6m28 6 16-8m-12 19-11-10"/></g><g stroke="#a46b60" stroke-width="1.8"><circle cx="36" cy="43" r="12" fill="#e7a396"/><circle cx="63" cy="34" r="14" fill="#f7e5c0"/><circle cx="88" cy="52" r="11" fill="#e9ad81"/></g><g fill="#ce9458"><circle cx="36" cy="43" r="4"/><circle cx="63" cy="34" r="4"/><circle cx="88" cy="52" r="4"/></g>')
}

// 1-function-1-icon UI iconography (chunky rounded wooden-toy style matching concept art)
const icons = {
  play:'<path d="M9 5.5 23 14 9 22.5Z" fill="currentColor" stroke="currentColor" stroke-width="2.4"/>',
  back:'<path d="M14.5 6.5 6.5 14l8 7.5M8 14h15.5" stroke-width="3.2"/>',
  basket:'<path d="M5.5 12.5h19l-2.6 10.5H8.1Z" fill="currentColor" opacity=".24"/><path d="M5.5 12.5h19l-2.6 10.5H8.1ZM10 12.5l5-7 5 7M12 16l.8 4.2m5.2-4.2-.8 4.2"/>',
  tray:'<path d="M4.5 17h21l-2.8 5H7.3Z" fill="currentColor" opacity=".26"/><path d="M4.5 17h21l-2.8 5H7.3Z"/><path d="M9 14q0-5.5 6-5.5t6 5.5"/>',
  oven:'<rect x="5.5" y="5.5" width="19" height="17.5" rx="4" fill="currentColor" opacity=".18"/><rect x="5.5" y="5.5" width="19" height="17.5" rx="4"/><rect x="9" y="12.5" width="12" height="7.5" rx="2.5" fill="currentColor" opacity=".28"/><path d="M10 9h1.2m6.8 0h2"/>',
  order:'<path d="M7.5 4.5h15v19.5l-3.8-2.2-3.7 2.2-3.7-2.2-3.8 2.2Z" fill="currentColor" opacity=".2"/><path d="M7.5 4.5h15v19.5l-3.8-2.2-3.7 2.2-3.7-2.2-3.8 2.2Z"/><path d="M11.5 9.5h7m-7 4.5h7m-7 4h4"/>',
  hint:'<path d="M10.8 18v-2.6a7.2 7.2 0 1 1 8.4 0V18Z" fill="currentColor" opacity=".24"/><path d="M10.8 18v-2.6a7.2 7.2 0 1 1 8.4 0V18m-8 3.2h7.6m-5.8 3h4"/>',
  check:'<path d="m6.5 14.5 5.5 5.8L23.5 8" stroke-width="3.6"/>',
  stop:'<path d="M6.5 13.5 15 6l8.5 7.5v10h-6.2v-5.8h-4.6v5.8H6.5Z" fill="currentColor" opacity=".24"/><path d="M6.5 13.5 15 6l8.5 7.5v10h-6.2v-5.8h-4.6v5.8H6.5Z"/>',
  adult:'<circle cx="15" cy="9.2" r="4.2" fill="currentColor" opacity=".28"/><path d="M6.2 23.5v-2.5a8.8 8.8 0 0 1 17.6 0v2.5Z" fill="currentColor" opacity=".24"/><circle cx="15" cy="9.2" r="4.2"/><path d="M6.2 23.5v-2.5a8.8 8.8 0 0 1 17.6 0v2.5"/>',
  lamp:'<path d="M9 5.5h12l4 10.5H5Z" fill="currentColor" opacity=".25"/><path d="M9 5.5h12l4 10.5H5Zm6 10.5v7.5m-5.5 0h11"/>',
  window:'<rect x="5" y="5" width="20" height="19" rx="4" fill="currentColor" opacity=".16"/><rect x="5" y="5" width="20" height="19" rx="4"/><path d="M15 5v19M5 14.5h20"/>',
  bag:'<path d="M6.8 11.2h16.4l1.8 12.3H5Z" fill="currentColor" opacity=".24"/><path d="M6.8 11.2h16.4l1.8 12.3H5Zm4.2 0V8.2a4 4 0 0 1 8 0v3"/>',
  feed:'<path d="M5 15.2h20q-2 8.2-10 8.2T5 15.2Z" fill="currentColor" opacity=".26"/><path d="M5 15.2h20q-2 8.2-10 8.2T5 15.2Zm8-3.4V6.2m5 5.6 2-4.2"/>',
  bench:'<rect x="5" y="9" width="20" height="9" rx="2" fill="currentColor" opacity=".22"/><path d="M5 9h20v9H5zm0 4.5h20M3.5 18h23M7.5 18v6.5m15-6.5v6.5"/>',
  close:'<path d="m8 8 14 13m0-13L8 21" stroke-width="3.2"/>',
  moon:'<path d="M21 21A9.8 9.8 0 0 1 12 4.5a9 9 0 0 0 12 12Z" fill="currentColor" opacity=".28"/><path d="M21 21A9.8 9.8 0 0 1 12 4.5a9 9 0 0 0 12 12Z"/>',
  undo:'<path d="M10.5 7 5 12.2l5.5 5.3" stroke-width="3"/><path d="M6.2 12.2h11a5.8 5.8 0 1 1 0 11.3h-4.2" stroke-width="3"/>',
  clear:'<rect x="6" y="13" width="18" height="11" rx="3" fill="currentColor" opacity=".22"/><rect x="6" y="13" width="18" height="11" rx="3"/><path d="M15 4.5v9.5m-4-4 4 4 4-4"/>',
  speaker:'<path d="M5 11h5.2l6-5v16l-6-5H5Z" fill="currentColor" opacity=".3"/><path d="M5 11h5.2l6-5v16l-6-5H5Z"/><path d="M20 9.8a5.2 5.2 0 0 1 0 8.4M23.2 6.8a9.2 9.2 0 0 1 0 14.4"/>',
  eye:'<path d="M3 14q12-10 24 0-12 10-24 0Z" fill="currentColor" opacity=".18"/><path d="M3 14q12-10 24 0-12 10-24 0Z"/><circle cx="15" cy="14" r="3.8" fill="currentColor"/>',
  hand:'<path d="M10 14V7a1.7 1.7 0 0 1 3.4 0v5m0-6a1.7 1.7 0 0 1 3.4 0v6m0-5a1.7 1.7 0 0 1 3.4 0v6m0-3a1.7 1.7 0 0 1 3.4 0v5c0 4-3 7-7 7h-2c-3 0-6-2.5-6-6v-3a1.7 1.7 0 0 1 3.4 0" fill="currentColor" opacity=".2"/><path d="M10 14V7a1.7 1.7 0 0 1 3.4 0v5m0-6a1.7 1.7 0 0 1 3.4 0v6m0-5a1.7 1.7 0 0 1 3.4 0v6m0-3a1.7 1.7 0 0 1 3.4 0v5c0 4-3 7-7 7h-2c-3 0-6-2.5-6-6v-3a1.7 1.7 0 0 1 3.4 0"/>',
  swap:'<path d="M6 10h16m-4-4 4 4-4 4M24 18.5H8m4-4-4 4 4 4" stroke-width="2.9"/>',
  drop:'<path d="M15 5v14.5m-6-5.8 6 5.8 6-5.8M7 23h16" stroke-width="3"/>',
  star:'<path d="M15 4l3.3 6.6 7.3 1.1-5.3 5.1 1.3 7.2L15 20.5 8.4 24l1.3-7.2-5.3-5.1 7.3-1.1Z" fill="currentColor" opacity=".35"/><path d="M15 4l3.3 6.6 7.3 1.1-5.3 5.1 1.3 7.2L15 20.5 8.4 24l1.3-7.2-5.3-5.1 7.3-1.1Z"/>',
  store:'<path d="M6 14h18l-2 9.5H8Z" fill="currentColor" opacity=".24"/><path d="M6 14h18l-2 9.5H8Z"/><path d="M15 4.2v9m-3.6-3.5L15 13.2l3.6-3.5"/>',
  pin:'<circle cx="15" cy="14" r="8.5" fill="currentColor" opacity=".28"/><path d="m10.8 14.2 3 3.2 5.4-6.2" stroke-width="3"/>',
  blocks:'<rect x="4.8" y="14.2" width="9.2" height="9.2" rx="2.2" fill="currentColor" opacity=".24"/><rect x="16" y="14.2" width="9.2" height="9.2" rx="2.2" fill="currentColor" opacity=".24"/><rect x="10.4" y="4.8" width="9.2" height="9.2" rx="2.2" fill="currentColor" opacity=".24"/><rect x="4.8" y="14.2" width="9.2" height="9.2" rx="2.2"/><rect x="16" y="14.2" width="9.2" height="9.2" rx="2.2"/><rect x="10.4" y="4.8" width="9.2" height="9.2" rx="2.2"/>'
}

export function icon(name) {
  return renderUiIconFrame(name, svg(`<g stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round">${icons[name] ?? ''}</g>`, '0 0 30 28'))
}

// Non-verbal pictogram art for NPC & object ReactionBubbles
export function reactionArt(kind) {
  const map = {
    heart:'<path d="M20 32Q6 23 9.5 13.5q3.5-6.5 10.5 1 7-7.5 10.5-1Q34 23 20 32Z" fill="#ef8588" stroke="#8a4448" stroke-width="2.4" stroke-linejoin="round"/>',
    music:'<path d="M15 26V11.5l13-3V23" fill="none" stroke="#6c4932" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="12" cy="27" rx="5" ry="3.5" fill="#f3b254" stroke="#6c4932" stroke-width="2.2"/><ellipse cx="25" cy="24" rx="5" ry="3.5" fill="#82b8d4" stroke="#6c4932" stroke-width="2.2"/>',
    sparkle:'<path d="M20 5l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z" fill="#ffcf4e" stroke="#9d6b24" stroke-width="2.2" stroke-linejoin="round"/>',
    meal:'<path d="M7.5 21.5h25q-2 9.5-12.5 9.5t-12.5-9.5Z" fill="#f0b164" stroke="#784f32" stroke-width="2.4"/><path d="M14.5 16q-1.5-4 1-7M20.5 15q-1.5-4 1-7M26.5 16q-1.5-4 1-7" fill="none" stroke="#9e6d48" stroke-width="2.4" stroke-linecap="round"/>',
    water:'<path d="M20 7c5.5 7.5 9.5 11.5 9.5 16.5a9.5 9.5 0 1 1-19 0C10.5 18.5 14.5 14.5 20 7Z" fill="#7fc6e4" stroke="#457188" stroke-width="2.4"/>',
    mail:'<rect x="6.5" y="10.5" width="27" height="19" rx="4" fill="#fff3d2" stroke="#8a603e" stroke-width="2.4"/><path d="M7.5 12l12.5 10 12.5-10" fill="none" stroke="#8a603e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="22" r="3.4" fill="#ea7e82"/>',
    happy:'<circle cx="20" cy="20" r="12" fill="#ffd978" stroke="#93632e" stroke-width="2.4"/><circle cx="15.8" cy="18" r="1.9" fill="#533725"/><circle cx="24.2" cy="18" r="1.9" fill="#533725"/><path d="M14.8 23.2q5.2 5.2 10.4 0" fill="none" stroke="#533725" stroke-width="2.4" stroke-linecap="round"/>'
  }
  const resolved = Object.hasOwn(map, kind) ? kind : 'sparkle'
  return renderReactionFrame(resolved, svg(map[resolved], '0 0 40 40'))
}
