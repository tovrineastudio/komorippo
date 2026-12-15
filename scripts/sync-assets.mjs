#!/usr/bin/env node
// Official Asset Manifest Sync & Validator for Komorippo / こもりっぽ (Ver.2.0)
// Single source of truth: ASSET_MANIFEST.csv (216 new official assets + 42 reuse candidates + 3 PWA).
// Generates:
//   - assets-manifest.js (static browser manifest imported by assets-registry.js)
//   - sw-assets.js       (Service Worker asset revision & active URL list)

import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')
const CSV_PATH = path.join(ROOT, 'ASSET_MANIFEST.csv')
const APPROVALS_PATH = path.join(ROOT, 'assets', 'stimuli-approvals.json')
const OUT_MANIFEST_JS = path.join(ROOT, 'assets-manifest.js')
const OUT_SW_ASSETS_JS = path.join(ROOT, 'sw-assets.js')

const OFFICIAL_DIRS = [
  'assets/bg',
  'assets/buildings',
  'assets/props',
  'assets/animals',
  'assets/furniture',
  'assets/breads',
  'assets/items',
  'assets/icons',
  'assets/stimuli',
]

const IGNORED_FILES = new Set(['.gitkeep', '.DS_Store', 'Thumbs.db', 'stimuli-approvals.json', 'README.md'])

// Explicitly excluded under Ver.2.0 dress-up revision (12 old overlays + 9 deprecated item color variants + 6 unified/unused)
export const DEPRECATED_FILES = {
  // 12 deprecated common outfit overlays -> replaced by 9 full-body dressed player character WebPs
  'outfit_shirt_sage.webp': 'Ver.2.0で廃止（全身画像 animal_{rabbit|cat|squirrel}_shirt_sage.webp を使用）',
  'outfit_shirt_honey.webp': 'Ver.2.0で廃止（シャツはsage固定の全身画像方式へ変更）',
  'outfit_shirt_rose.webp': 'Ver.2.0で廃止（シャツはsage固定の全身画像方式へ変更）',
  'outfit_shirt_blue.webp': 'Ver.2.0で廃止（シャツはsage固定の全身画像方式へ変更）',
  'outfit_raincoat_sage.webp': 'Ver.2.0で廃止（レインコートはhoney固定の全身画像方式へ変更）',
  'outfit_raincoat_honey.webp': 'Ver.2.0で廃止（全身画像 animal_{rabbit|cat|squirrel}_raincoat_honey.webp を使用）',
  'outfit_raincoat_rose.webp': 'Ver.2.0で廃止（レインコートはhoney固定の全身画像方式へ変更）',
  'outfit_raincoat_blue.webp': 'Ver.2.0で廃止（レインコートはhoney固定の全身画像方式へ変更）',
  'outfit_hat_sage.webp': 'Ver.2.0で廃止（帽子はrose固定の全身画像方式へ変更）',
  'outfit_hat_honey.webp': 'Ver.2.0で廃止（帽子はrose固定の全身画像方式へ変更）',
  'outfit_hat_rose.webp': 'Ver.2.0で廃止（全身画像 animal_{rabbit|cat|squirrel}_hat_rose.webp を使用）',
  'outfit_hat_blue.webp': 'Ver.2.0で廃止（帽子はrose固定の全身画像方式へ変更）',
  // 9 deprecated clothing item color variants
  'item_shirt_honey.webp': 'Ver.2.0で制作対象外（item_shirt_sage.webp に統一）',
  'item_shirt_rose.webp': 'Ver.2.0で制作対象外（item_shirt_sage.webp に統一）',
  'item_shirt_blue.webp': 'Ver.2.0で制作対象外（item_shirt_sage.webp に統一）',
  'item_raincoat_sage.webp': 'Ver.2.0で制作対象外（item_raincoat_honey.webp に統一）',
  'item_raincoat_rose.webp': 'Ver.2.0で制作対象外（item_raincoat_honey.webp に統一）',
  'item_raincoat_blue.webp': 'Ver.2.0で制作対象外（item_raincoat_honey.webp に統一）',
  'item_hat_sage.webp': 'Ver.2.0で制作対象外（item_hat_rose.webp に統一）',
  'item_hat_honey.webp': 'Ver.2.0で制作対象外（item_hat_rose.webp に統一）',
  'item_hat_blue.webp': 'Ver.2.0で制作対象外（item_hat_rose.webp に統一）',
  // 6 unified / unused legacy filenames
  'item_shirt.webp': 'Ver.2.0で item_shirt_sage.webp に統合',
  'item_raincoat.webp': 'Ver.2.0で item_raincoat_honey.webp に統合',
  'item_hat.webp': 'Ver.2.0で item_hat_rose.webp に統合',
  'item_flower.webp': 'Ver.2.0で item_flower_rose.webp と兼用',
  'item_bowl.webp': '現行UI未使用のため制作対象外',
  'ui_window.svg': '現行UI未使用のため制作対象外',
  'ui_window.webp': '現行UI未使用のため制作対象外',
}

export function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\r') {
      continue
    } else if (ch === '\n') {
      row.push(field)
      if (row.some(cell => cell.trim() !== '')) rows.push(row)
      row = []
      field = ''
    } else {
      field += ch
    }
  }
  if (field !== '' || row.length) {
    row.push(field)
    if (row.some(cell => cell.trim() !== '')) rows.push(row)
  }
  const headers = rows.shift() ?? []
  return rows.map(cells => {
    const obj = {}
    headers.forEach((h, idx) => {
      obj[h.trim()] = (cells[idx] ?? '').trim()
    })
    return obj
  })
}

export function loadManifestEntries() {
  const raw = fs.readFileSync(CSV_PATH, 'utf8')
  const rows = parseCsv(raw)
  return rows.map(r => {
    const [wStr, hStr] = (r.resolution_px || '').split('x')
    const sizeTargetKb = Number(r.size_target_kb) || 0
    return {
      no: Number(r.no),
      category: r.category,
      assetId: r.asset_id,
      domain: r.domain,
      fileName: r.file_name,
      directory: r.directory,
      fullPath: r.full_path,
      resolutionPx: r.resolution_px,
      expectedWidth: Number(wStr) || 0,
      expectedHeight: Number(hStr) || 0,
      aspectRatio: r.aspect_ratio,
      format: r.format,
      transparency: r.transparency,
      anchor: r.anchor,
      sizeTargetKb,
      variantsNotes: r.variants_notes,
      reusableRule: r.reusable_rule,
      registryWired: r.registry_wired_status || r.registry_wired_909a891c106c || 'wired',
      priorityScope: r.priority_scope,
    }
  })
}

function detectActualFormat(buf) {
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    return 'webp'
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png'
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpeg'
  }
  if (buf.length >= 6 && (buf.toString('ascii', 0, 6) === 'GIF87a' || buf.toString('ascii', 0, 6) === 'GIF89a')) {
    return 'gif'
  }
  const head = buf.subarray(0, Math.min(buf.length, 512)).toString('utf8')
  if (/<svg\b/i.test(head)) return 'svg'
  return 'unknown'
}

function inspectWebp(buf) {
  if (buf.length < 16 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') {
    return { valid: false, error: 'Invalid WebP RIFF header' }
  }
  const chunk = buf.toString('ascii', 12, 16)
  if (chunk === 'VP8X') {
    if (buf.length < 30) return { valid: false, error: 'Truncated VP8X WebP' }
    const flags = buf[20]
    const hasAlpha = Boolean(flags & 0x10)
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16))
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16))
    return { valid: true, kind: 'webp', codec: 'VP8X', width, height, hasAlpha }
  }
  if (chunk === 'VP8L') {
    if (buf.length < 25 || buf[20] !== 0x2f) return { valid: false, error: 'Invalid VP8L WebP' }
    const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24]
    const width = 1 + (b0 | ((b1 & 0x3f) << 8))
    const height = 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10))
    const hasAlpha = Boolean((b3 >> 4) & 0x01)
    return { valid: true, kind: 'webp', codec: 'VP8L', width, height, hasAlpha }
  }
  if (chunk === 'VP8 ') {
    if (buf.length < 30) return { valid: false, error: 'Truncated VP8 WebP' }
    if (buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a) {
      return { valid: false, error: 'Invalid VP8 keyframe sync code' }
    }
    const width = (buf[26] | (buf[27] << 8)) & 0x3fff
    const height = (buf[28] | (buf[29] << 8)) & 0x3fff
    return { valid: true, kind: 'webp', codec: 'VP8', width, height, hasAlpha: false }
  }
  return { valid: false, error: `Unsupported WebP chunk: ${chunk}` }
}

function inspectPng(buf) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  if (buf.length < 33 || !buf.subarray(0, 8).equals(sig)) {
    return { valid: false, error: 'Invalid PNG signature' }
  }
  if (buf.toString('ascii', 12, 16) !== 'IHDR') {
    return { valid: false, error: 'Missing PNG IHDR chunk' }
  }
  const width = buf.readUInt32BE(16)
  const height = buf.readUInt32BE(20)
  const colorType = buf[25]
  let hasAlpha = colorType === 4 || colorType === 6
  if (!hasAlpha) {
    let offset = 8
    while (offset + 8 <= buf.length) {
      const len = buf.readUInt32BE(offset)
      const type = buf.toString('ascii', offset + 4, offset + 8)
      if (type === 'tRNS') {
        hasAlpha = true
        break
      }
      if (type === 'IDAT' || type === 'IEND') break
      offset += 12 + len
    }
  }
  return { valid: true, kind: 'png', width, height, hasAlpha }
}

function inspectSvg(buf) {
  const text = buf.toString('utf8')
  const tagMatch = text.match(/<svg\b[^>]*>/i)
  if (!tagMatch) return { valid: false, error: 'Missing <svg> root element' }
  const tag = tagMatch[0]
  let width = 0
  let height = 0
  const vb = tag.match(/viewBox\s*=\s*["']([^"']+)["']/i)
  if (vb) {
    const nums = vb[1].trim().split(/[\s,]+/).map(Number)
    if (nums.length === 4 && nums[2] > 0 && nums[3] > 0) {
      width = nums[2]
      height = nums[3]
    }
  }
  if (!width || !height) {
    const wm = tag.match(/\bwidth\s*=\s*["']([\d.]+)/i)
    const hm = tag.match(/\bheight\s*=\s*["']([\d.]+)/i)
    if (wm && hm) {
      width = Number(wm[1])
      height = Number(hm[1])
    }
  }
  return { valid: true, kind: 'svg', width, height, hasAlpha: true, hasViewBox: Boolean(vb) }
}

export function inspectImageFile(absPath) {
  const ext = path.extname(absPath).toLowerCase()
  const buf = fs.readFileSync(absPath)
  const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8)
  const actualFormat = detectActualFormat(buf)
  const expectedByExt = ext === '.webp' ? 'webp' : ext === '.png' ? 'png' : ext === '.svg' ? 'svg' : 'unknown'

  if (actualFormat !== 'unknown' && actualFormat !== expectedByExt) {
    return {
      valid: false,
      formatMismatch: true,
      actualFormat,
      expectedFormat: expectedByExt,
      error: `拡張子は ${ext} ですが実ファイル形式は ${actualFormat.toUpperCase()} です`,
      ext,
      bytes: buf.length,
      hash,
    }
  }

  let info
  if (ext === '.webp') info = inspectWebp(buf)
  else if (ext === '.png') info = inspectPng(buf)
  else if (ext === '.svg') info = inspectSvg(buf)
  else info = { valid: false, error: `Unsupported extension: ${ext}` }
  return { ...info, actualFormat, ext, bytes: buf.length, hash }
}

function allowedExtensionsFor(entry) {
  const fmt = entry.format
  if (fmt.startsWith('WebP')) return ['.webp']
  if (fmt === 'SVG(WebP可)') return ['.svg', '.webp']
  if (fmt === 'SVG') return ['.svg']
  if (fmt === 'PNG') return ['.png']
  return [path.extname(entry.fileName).toLowerCase()]
}

function resolveDiskCandidates(entry) {
  const dirRel = entry.directory.replace(/^\/+/, '').replace(/\/+$/, '')
  const baseNoExt = entry.fileName.replace(/\.[^.]+$/, '')
  const exts = allowedExtensionsFor(entry)
  const found = []
  for (const ext of exts) {
    const candidateName = baseNoExt + ext
    const rel = dirRel ? `${dirRel}/${candidateName}` : candidateName
    const abs = path.join(ROOT, rel)
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      found.push({ fileName: candidateName, relPath: rel, absPath: abs, ext })
    }
  }
  return found
}

function ensureOfficialDirs() {
  for (const dirRel of OFFICIAL_DIRS) {
    const abs = path.join(ROOT, dirRel)
    fs.mkdirSync(abs, { recursive: true })
  }
  if (!fs.existsSync(APPROVALS_PATH)) {
    const template = {
      $comment:
        'Cognitive task stimulus explicit reuse approval ledger. Never auto-inherit from EXTERNAL_ASSETS. Only reuse_verifiable keys may be approved here with verified: true after STIMULUS_CONSTRAINTS inspection.',
      approvals: {},
    }
    fs.writeFileSync(APPROVALS_PATH, JSON.stringify(template, null, 2) + '\n', 'utf8')
  }
}

function scanAssetsTree() {
  const found = []
  const walk = relDir => {
    const absDir = path.join(ROOT, relDir)
    if (!fs.existsSync(absDir)) return
    for (const dirent of fs.readdirSync(absDir, { withFileTypes: true })) {
      if (dirent.name.startsWith('.') || IGNORED_FILES.has(dirent.name)) continue
      const childRel = `${relDir}/${dirent.name}`
      if (dirent.isDirectory()) walk(childRel)
      else if (dirent.isFile()) found.push({ relPath: childRel, fileName: dirent.name, dirRel: relDir })
    }
  }
  walk('assets')
  return found
}

function domainKey(entry) {
  return entry.domain === 'stimulus' ? `stim:${entry.assetId}` : entry.assetId
}

function buildStateGroups(entries) {
  const byKey = new Map(entries.map(e => [domainKey(e), e]))
  const groups = [
    { name: '窓の状態差分', severity: 'error', keys: ['prop:window-open', 'prop:window-closed'] },
    { name: 'ランプの状態差分', severity: 'error', keys: ['prop:lamp-off', 'prop:lamp-on'] },
    { name: 'オーブンの状態差分', severity: 'error', keys: ['prop:oven-idle', 'prop:oven-baked'] },
    { name: '劇場幕の状態差分', severity: 'error', keys: ['prop:curtain-open', 'prop:curtain-closed'] },
    { name: '農園畑の状態差分', severity: 'warn', keys: ['prop:farm-soil', 'prop:farm-sprout'] },
    { name: '衣装単体アイテム3種', severity: 'warn', keys: ['item:shirt:sage', 'item:raincoat:honey', 'item:hat:rose'] },
    { name: 'アイテム色差分 (flower)', severity: 'warn', keys: ['item:flower:rose', 'item:flower:blue', 'item:flower:honey'] },
    { name: '認知刺激: にんじん大きさ比較4段階', severity: 'error', keys: ['stim:sm:carrot', 'stim:md:carrot', 'stim:lg:carrot', 'stim:xl:carrot'] },
    { name: '認知刺激: はな大きさ比較3段階', severity: 'error', keys: ['stim:sm:flower', 'stim:md:flower', 'stim:lg:flower'] },
    { name: '認知刺激: 規則切替二価カード6枚', severity: 'error', keys: ['stim:rose:star', 'stim:blue:round', 'stim:rose:round', 'stim:blue:star', 'stim:rose:triangle', 'stim:sage:round'] },
    { name: '認知刺激: はな数量比較3色', severity: 'error', keys: ['stim:rose:flower', 'stim:honey:flower', 'stim:blue:flower'] },
  ]
  for (const player of ['rabbit', 'cat', 'squirrel']) {
    groups.push({
      name: `着せ替え全身画像3種 (${player})`,
      severity: 'warn',
      keys: [`animal:${player}:shirt-sage`, `animal:${player}:raincoat-honey`, `animal:${player}:hat-rose`],
    })
  }
  for (const kind of ['loaf', 'bun', 'crescent', 'donut', 'baguette']) {
    groups.push({ name: `パン焼成差分 (${kind})`, severity: 'warn', keys: [`bread:${kind}:raw`, `bread:${kind}:baked`] })
  }
  for (const kind of ['chair', 'table', 'shelf', 'bed']) {
    groups.push({
      name: `家具4色差分 (${kind})`,
      severity: 'warn',
      keys: ['sage', 'honey', 'rose', 'blue'].map(c => `furniture:${kind}:${c}`),
    })
  }
  for (const shape of ['round', 'long', 'square', 'post']) {
    groups.push({
      name: `工房パーツ4色差分 (${shape})`,
      severity: 'warn',
      keys: ['sage', 'honey', 'rose', 'blue'].map(c => `part:${shape}:${c}`),
    })
  }
  return groups.filter(g => g.keys.every(k => byKey.has(k)))
}

export function syncAndValidate({ writeFiles = true } = {}) {
  ensureOfficialDirs()
  const entries = loadManifestEntries()

  const errors = []
  const warnings = []
  const expectedRelPaths = new Set()
  const fileNameToEntry = new Map()
  const seenKeys = new Set()

  // 1. Validate manifest ledger integrity
  for (const entry of entries) {
    const key = domainKey(entry)
    if (seenKeys.has(key)) {
      errors.push({ code: 'DUPLICATE_MANIFEST_ID', assetId: key, message: `台帳内の素材ID重複: ${key}` })
    }
    seenKeys.add(key)
    const dirRel = entry.directory.replace(/^\/+/, '').replace(/\/+$/, '')
    const baseNoExt = entry.fileName.replace(/\.[^.]+$/, '')
    for (const ext of allowedExtensionsFor(entry)) {
      const candidateName = baseNoExt + ext
      const rel = dirRel ? `${dirRel}/${candidateName}` : candidateName
      expectedRelPaths.add(rel)
      if (!fileNameToEntry.has(candidateName)) fileNameToEntry.set(candidateName, entry)
    }
  }

  // 2. Scan /assets/** for deprecated, unknown, misplaced, or duplicate files
  const diskAssetFiles = scanAssetsTree()
  const seenDiskNames = new Map()
  for (const file of diskAssetFiles) {
    if (seenDiskNames.has(file.fileName)) {
      errors.push({
        code: 'DUPLICATE_FILENAME',
        file: file.relPath,
        message: `重複ファイル名: ${file.relPath} と ${seenDiskNames.get(file.fileName)}`,
      })
    } else {
      seenDiskNames.set(file.fileName, file.relPath)
    }
    if (!expectedRelPaths.has(file.relPath)) {
      if (Object.hasOwn(DEPRECATED_FILES, file.fileName)) {
        errors.push({
          code: 'DEPRECATED_ASSET_FILE',
          file: file.relPath,
          message: `制作対象外の旧素材ファイル: ${file.relPath} — ${DEPRECATED_FILES[file.fileName]}`,
        })
      } else {
        const matchedByName = fileNameToEntry.get(file.fileName)
        if (matchedByName) {
          errors.push({
            code: 'WRONG_DIRECTORY',
            file: file.relPath,
            expected: matchedByName.fullPath,
            message: `格納先不一致: ${file.relPath} は ${matchedByName.fullPath} に配置してください`,
          })
        } else {
          errors.push({
            code: 'UNKNOWN_ASSET_FILE',
            file: file.relPath,
            message: `ASSET_MANIFEST.csv に未登録のファイル: ${file.relPath}`,
          })
        }
      }
    }
  }

  // 3. Inspect every manifest entry on disk & build registered maps
  const registeredWorld = {}
  const registeredStimulus = {}
  const presentKeys = new Set()
  const pwaAssetUrls = []
  const categoryStats = {}
  const hashInputs = []

  for (const entry of entries) {
    const key = domainKey(entry)
    if (!categoryStats[entry.category]) {
      categoryStats[entry.category] = { total: 0, present: 0, requiredTotal: 0, requiredPresent: 0 }
    }
    const stat = categoryStats[entry.category]
    stat.total++
    if (entry.priorityScope === 'required') stat.requiredTotal++

    const matches = resolveDiskCandidates(entry)
    if (matches.length > 1) {
      errors.push({
        code: 'DUPLICATE_FORMAT_VARIANT',
        assetId: key,
        files: matches.map(m => m.relPath),
        message: `同一素材IDに複数形式が重複配置: ${key} (${matches.map(m => m.relPath).join(', ')})`,
      })
    }
    if (!matches.length) continue

    const chosen = matches[0]
    const inspected = inspectImageFile(chosen.absPath)
    if (!inspected.valid) {
      errors.push({
        code: inspected.formatMismatch ? 'FORMAT_MISMATCH' : 'INVALID_IMAGE_FILE',
        assetId: key,
        file: chosen.relPath,
        message: `${inspected.formatMismatch ? '実ファイル形式不一致' : '破損または不正形式'} (${key}): ${chosen.relPath} — ${inspected.error}`,
      })
      continue
    }

    // Dimension validation
    if (inspected.kind === 'webp' || inspected.kind === 'png') {
      if (entry.expectedWidth && entry.expectedHeight) {
        if (inspected.width !== entry.expectedWidth || inspected.height !== entry.expectedHeight) {
          errors.push({
            code: 'RESOLUTION_MISMATCH',
            assetId: key,
            file: chosen.relPath,
            actual: `${inspected.width}x${inspected.height}`,
            expected: entry.resolutionPx,
            message: `解像度不一致 (${key}): 実寸 ${inspected.width}x${inspected.height} != 仕様 ${entry.resolutionPx}`,
          })
        }
      }
    } else if (inspected.kind === 'svg') {
      if (!inspected.hasViewBox) {
        warnings.push({
          code: 'SVG_MISSING_VIEWBOX',
          assetId: key,
          file: chosen.relPath,
          message: `SVGにviewBoxがありません: ${chosen.relPath}`,
        })
      } else if (entry.expectedWidth && entry.expectedHeight && inspected.width && inspected.height) {
        const expectedRatio = entry.expectedWidth / entry.expectedHeight
        const actualRatio = inspected.width / inspected.height
        if (Math.abs(expectedRatio - actualRatio) > 0.05) {
          warnings.push({
            code: 'SVG_ASPECT_MISMATCH',
            assetId: key,
            file: chosen.relPath,
            message: `SVGアスペクト比差異 (${key}): viewBox ${inspected.width}x${inspected.height} vs 仕様 ${entry.aspectRatio}`,
          })
        }
      }
    }

    // Transparency validation
    if (entry.transparency === 'transparent' && !inspected.hasAlpha) {
      errors.push({
        code: 'TRANSPARENCY_MISSING',
        assetId: key,
        file: chosen.relPath,
        message: `透過必須素材にアルファチャンネルがありません (${key}): ${chosen.relPath}`,
      })
    } else if (entry.transparency === 'opaque' && inspected.hasAlpha) {
      warnings.push({
        code: 'UNEXPECTED_ALPHA_ON_OPAQUE',
        assetId: key,
        file: chosen.relPath,
        message: `不透過仕様の背景にアルファチャンネルが含まれています (${key}): ${chosen.relPath}`,
      })
    }

    // File size target validation
    const effectiveTargetKb =
      entry.format === 'SVG(WebP可)' && inspected.kind === 'webp' ? 15 : entry.sizeTargetKb
    if (effectiveTargetKb > 0 && inspected.bytes > effectiveTargetKb * 1024) {
      const actualKb = (inspected.bytes / 1024).toFixed(1)
      warnings.push({
        code: 'FILE_SIZE_OVER_TARGET',
        assetId: key,
        file: chosen.relPath,
        bytes: inspected.bytes,
        targetKb: effectiveTargetKb,
        message: `ファイル容量が目標値を超過しています (${key}): ${actualKb}KB > 目標 ${effectiveTargetKb}KB (${chosen.relPath})`,
      })
    }

    presentKeys.add(key)
    stat.present++
    if (entry.priorityScope === 'required') stat.requiredPresent++

    if (entry.domain === 'pwa') continue

    const versionedSrc = `./${chosen.relPath}?v=${inspected.hash}`
    pwaAssetUrls.push(versionedSrc)
    hashInputs.push(`${key}:${chosen.relPath}:${inspected.hash}`)

    if (entry.domain === 'stimulus') {
      registeredStimulus[entry.assetId] = {
        src: versionedSrc,
        anchor: entry.anchor,
        verified: true,
        source: 'dedicated',
        width: inspected.width || entry.expectedWidth,
        height: inspected.height || entry.expectedHeight,
        bytes: inspected.bytes,
      }
    } else {
      registeredWorld[entry.assetId] = {
        src: versionedSrc,
        anchor: entry.anchor,
        domain: entry.domain,
        width: inspected.width || entry.expectedWidth,
        height: inspected.height || entry.expectedHeight,
        format: inspected.kind,
        bytes: inspected.bytes,
      }
    }
  }

  // 4. Process explicitly approved cognitive stimulus reuses (ZERO automatic inheritance)
  let reuseApprovedCount = 0
  if (fs.existsSync(APPROVALS_PATH)) {
    try {
      const approvalDoc = JSON.parse(fs.readFileSync(APPROVALS_PATH, 'utf8'))
      const approvals = approvalDoc?.approvals ?? {}
      const stimulusById = new Map(entries.filter(e => e.domain === 'stimulus').map(e => [e.assetId, e]))
      for (const [stimKey, rule] of Object.entries(approvals)) {
        const stimEntry = stimulusById.get(stimKey)
        if (!stimEntry) {
          errors.push({
            code: 'INVALID_STIMULUS_APPROVAL_KEY',
            assetId: stimKey,
            message: `stimuli-approvals.json に不正な刺激キー: ${stimKey}`,
          })
          continue
        }
        if (stimEntry.priorityScope !== 'reuse_verifiable') {
          errors.push({
            code: 'FORBIDDEN_STIMULUS_REUSE',
            assetId: stimKey,
            message: `専用必須刺激 (${stimKey}) は世界素材からの流用承認不可です`,
          })
          continue
        }
        if (registeredStimulus[stimKey]) continue
        if (rule?.verified !== true) {
          warnings.push({
            code: 'UNVERIFIED_STIMULUS_APPROVAL',
            assetId: stimKey,
            message: `未検証の刺激流用エントリをスキップしました: ${stimKey} (verified: true が必要)`,
          })
          continue
        }
        const sourceWorld = registeredWorld[rule.reuseFrom]
        if (!sourceWorld) {
          warnings.push({
            code: 'MISSING_REUSE_SOURCE',
            assetId: stimKey,
            message: `刺激流用元 (${rule.reuseFrom}) が未配置のためスキップ: ${stimKey}`,
          })
          continue
        }
        registeredStimulus[stimKey] = {
          src: sourceWorld.src,
          anchor: stimEntry.anchor,
          verified: true,
          source: 'verified-reuse',
          reuseFrom: rule.reuseFrom,
          width: sourceWorld.width,
          height: sourceWorld.height,
        }
        presentKeys.add(`stim:${stimKey}`)
        categoryStats[stimEntry.category].present++
        reuseApprovedCount++
        hashInputs.push(`stim-reuse:${stimKey}:${sourceWorld.src}`)
      }
    } catch (err) {
      errors.push({
        code: 'INVALID_APPROVALS_JSON',
        file: 'assets/stimuli-approvals.json',
        message: `stimuli-approvals.json のJSON構文エラー: ${err.message}`,
      })
    }
  }

  // 5. State & variant completeness checks (trigger when a group is partially populated)
  for (const group of buildStateGroups(entries)) {
    const presentInGroup = group.keys.filter(k => presentKeys.has(k))
    const missingInGroup = group.keys.filter(k => !presentKeys.has(k))
    if (presentInGroup.length > 0 && missingInGroup.length > 0) {
      const target = group.severity === 'error' ? errors : warnings
      target.push({
        code: 'INCOMPLETE_VARIANT_GROUP',
        group: group.name,
        present: presentInGroup,
        missing: missingInGroup,
        message: `${group.name} が一部欠落しています (配置済: ${presentInGroup.join(', ')} / 未配置: ${missingInGroup.join(', ')})`,
      })
    }
  }

  // 6. Compute deterministic assets revision hash
  hashInputs.sort()
  const assetsRevision = hashInputs.length
    ? crypto.createHash('sha256').update(hashInputs.join('\n')).digest('hex').slice(0, 8)
    : '00000000'

  const ledger = {}
  for (const e of entries) {
    ledger[domainKey(e)] = {
      no: e.no,
      assetId: e.assetId,
      category: e.category,
      domain: e.domain,
      fileName: e.fileName,
      fullPath: e.fullPath,
      resolution: e.resolutionPx,
      format: e.format,
      transparency: e.transparency,
      anchor: e.anchor,
      sizeTargetKb: e.sizeTargetKb || null,
      priorityScope: e.priorityScope,
    }
  }

  const uniquePwaUrls = [...new Set(pwaAssetUrls)].sort()

  if (writeFiles) {
    const manifestJs = `// AUTO-GENERATED by scripts/sync-assets.mjs from ASSET_MANIFEST.csv (Ver.2.0) — do not edit manually.
export const ASSETS_REVISION = ${JSON.stringify(assetsRevision)}

export const ASSET_LEDGER = ${JSON.stringify(ledger, null, 2)}

export const REGISTERED_WORLD_ASSETS = ${JSON.stringify(registeredWorld, null, 2)}

export const REGISTERED_STIMULUS_ASSETS = ${JSON.stringify(registeredStimulus, null, 2)}

export const PWA_ASSET_URLS = ${JSON.stringify(uniquePwaUrls, null, 2)}
`
    fs.writeFileSync(OUT_MANIFEST_JS, manifestJs, 'utf8')

    const swAssetsJs = `// AUTO-GENERATED by scripts/sync-assets.mjs — loaded by sw.js via importScripts
self.LW_ASSETS_REVISION = ${JSON.stringify(assetsRevision)}
self.LW_ASSET_URLS = ${JSON.stringify(uniquePwaUrls, null, 2)}
`
    fs.writeFileSync(OUT_SW_ASSETS_JS, swAssetsJs, 'utf8')
  }

  const newProductionEntries = entries.filter(e => e.domain !== 'pwa' && e.priorityScope !== 'reuse_verifiable')
  const newProductionPresent = newProductionEntries.filter(e => presentKeys.has(domainKey(e))).length
  const reuseCandidateEntries = entries.filter(e => e.priorityScope === 'reuse_verifiable')
  const reuseDedicatedPresent = reuseCandidateEntries.filter(
    e => registeredStimulus[e.assetId]?.source === 'dedicated'
  ).length

  const inGameEntries = entries.filter(e => e.domain !== 'pwa')
  const inGamePresent = inGameEntries.filter(e => presentKeys.has(domainKey(e))).length

  return {
    assetsRevision,
    totalLedgerRows: entries.length,
    newProductionTotal: newProductionEntries.length,
    newProductionPresent,
    newProductionMissing: newProductionEntries.length - newProductionPresent,
    reuseCandidateTotal: reuseCandidateEntries.length,
    reuseApprovedCount,
    reuseDedicatedPresent,
    inGameTotal: inGameEntries.length,
    inGamePresent,
    inGameMissing: inGameEntries.length - inGamePresent,
    registeredWorldCount: Object.keys(registeredWorld).length,
    registeredStimulusCount: Object.keys(registeredStimulus).length,
    categoryStats,
    errors,
    warnings,
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename
if (isMain) {
  const args = new Set(process.argv.slice(2))
  const verifyOnly = args.has('--verify-only')
  const strict = args.has('--strict')
  const jsonOut = args.has('--json')

  const report = syncAndValidate({ writeFiles: !verifyOnly })

  if (jsonOut) {
    console.log(JSON.stringify(report, null, 2))
  } else {
    console.log(`[Komorippo (こもりっぽ) Asset Sync Ver.2.0] revision=${report.assetsRevision}`)
    console.log(
      `  新規制作対象: ${report.newProductionPresent} / ${report.newProductionTotal} (未制作フォールバック: ${report.newProductionMissing})`
    )
    console.log(
      `  認知課題流用候補: ${report.reuseApprovedCount + report.reuseDedicatedPresent} / ${report.reuseCandidateTotal} (承認流用: ${report.reuseApprovedCount}, 専用投入: ${report.reuseDedicatedPresent})`
    )
    console.log(
      `  登録済み計: 世界/UI=${report.registeredWorldCount}, 認知課題刺激=${report.registeredStimulusCount}`
    )
    if (report.errors.length) {
      console.error(`  検証エラー (${report.errors.length}件):`)
      for (const e of report.errors) console.error(`    - [${e.code}] ${e.message}`)
    }
    if (report.warnings.length) {
      console.warn(`  警告 (${report.warnings.length}件):`)
      for (const w of report.warnings) console.warn(`    - [${w.code}] ${w.message}`)
    }
    if (!report.errors.length && !report.warnings.length) {
      console.log('  検証結果: エラー・警告なし (OK)')
    }
  }

  if (strict && report.errors.length > 0) process.exit(1)
}
