#!/usr/bin/env node
// Official Asset Ingest CLI for Komorippo / こもりっぽ
// Accepts individual files, multiple files, or directories of official image files,
// resolves each file against ASSET_MANIFEST.csv by exact official filename,
// copies/replaces into its designated /assets/<category>/ directory,
// and immediately runs sync-assets.mjs + full validation.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadManifestEntries, syncAndValidate, DEPRECATED_FILES } from './sync-assets.mjs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT = path.resolve(__dirname, '..')

function buildFilenameLookup(entries) {
  const map = new Map()
  for (const e of entries) {
    const baseNoExt = e.fileName.replace(/\.[^.]+$/, '')
    const dirRel = e.directory.replace(/^\/+/, '').replace(/\/+$/, '')
    map.set(e.fileName, { entry: e, targetRel: dirRel ? `${dirRel}/${e.fileName}` : e.fileName })
    if (e.format === 'SVG(WebP可)') {
      const webpName = `${baseNoExt}.webp`
      map.set(webpName, { entry: e, targetRel: dirRel ? `${dirRel}/${webpName}` : webpName })
    }
  }
  return map
}

function collectInputFiles(inputs) {
  const files = []
  const visit = p => {
    const abs = path.resolve(p)
    if (!fs.existsSync(abs)) {
      console.error(`[SKIP] 見つかりません: ${p}`)
      return
    }
    const stat = fs.statSync(abs)
    if (stat.isDirectory()) {
      for (const d of fs.readdirSync(abs, { withFileTypes: true })) {
        if (d.name.startsWith('.')) continue
        visit(path.join(abs, d.name))
      }
    } else if (stat.isFile()) {
      files.push(abs)
    }
  }
  inputs.forEach(visit)
  return files
}

const args = process.argv.slice(2).filter(a => !a.startsWith('--'))
const dryRun = process.argv.includes('--dry-run')
const strict = process.argv.includes('--strict')

if (!args.length) {
  console.log('Usage: node scripts/ingest-assets.mjs [--dry-run] [--strict] <file-or-dir> [...]')
  process.exit(0)
}

const entries = loadManifestEntries()
const lookup = buildFilenameLookup(entries)
const inputs = collectInputFiles(args)

let placed = 0
let replaced = 0
const deprecated = []
const unmatched = []

for (const srcAbs of inputs) {
  const fileName = path.basename(srcAbs)
  if (Object.hasOwn(DEPRECATED_FILES, fileName)) {
    deprecated.push({ file: srcAbs, reason: DEPRECATED_FILES[fileName] })
    continue
  }
  const hit = lookup.get(fileName)
  if (!hit) {
    unmatched.push(srcAbs)
    continue
  }
  const destAbs = path.join(ROOT, hit.targetRel)
  const existed = fs.existsSync(destAbs)
  if (!dryRun) {
    fs.mkdirSync(path.dirname(destAbs), { recursive: true })
    if (path.resolve(srcAbs) !== path.resolve(destAbs)) {
      fs.copyFileSync(srcAbs, destAbs)
    }
  }
  if (existed) replaced++
  else placed++
  console.log(`${dryRun ? '[DRY]' : existed ? '[REPLACE]' : '[ADD]'} ${fileName} -> /${hit.targetRel} (${hit.entry.assetId})`)
}

if (deprecated.length) {
  console.error(`\n[DEPRECATED] Ver.2.0 で制作対象外となった旧ファイル (${deprecated.length}件):`)
  for (const d of deprecated) console.error(`  - ${d.file} (${d.reason})`)
}
if (unmatched.length) {
  console.error(`\n[UNMATCHED] ASSET_MANIFEST.csv に該当しないファイル (${unmatched.length}件):`)
  for (const f of unmatched) console.error(`  - ${f}`)
}

if (!dryRun) {
  console.log('')
  const report = syncAndValidate({ writeFiles: true })
  console.log(
    `[Ingest Complete] 追加=${placed}, 差替=${replaced}, 対象外=${deprecated.length}, 未一致=${unmatched.length}, 新規制作済=${report.newProductionPresent}/${report.newProductionTotal}, 流用承認=${report.reuseApprovedCount}/${report.reuseCandidateTotal}, revision=${report.assetsRevision}`
  )
  if (report.errors.length) {
    console.error(`検証エラー (${report.errors.length}件):`)
    for (const e of report.errors) console.error(`  - [${e.code}] ${e.message}`)
    if (strict) process.exit(1)
  }
  if (report.warnings.length) {
    console.warn(`警告 (${report.warnings.length}件):`)
    for (const w of report.warnings) console.warn(`  - [${w.code}] ${w.message}`)
  }
}
if (strict && (unmatched.length > 0 || deprecated.length > 0)) process.exit(1)
