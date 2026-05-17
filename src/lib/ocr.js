// ── Label alias map ──────────────────────────────────────────────────────────
const LABEL_ALIASES = {
  // Shoulder
  '어깨': 'shoulder', '어깨너비': 'shoulder', '어깨단면': 'shoulder', 'shoulder': 'shoulder',
  // Chest / Bust
  '가슴': 'chest', '가슴단면': 'chest', 'bust': 'chest', 'chest': 'chest',
  // Sleeve length
  '소매': 'sleeve', '소매길이': 'sleeve', 'sleeve': 'sleeve',
  // Total length
  '총장': 'length', '총기장': 'length', '기장': 'length', '총길이': 'length', '전체기장': 'length',
  'length': 'length', 'totallength': 'length',
  // Waist
  '허리': 'waist', '허리단면': 'waist', 'waist': 'waist',
  // Hip
  '엉덩이': 'hip', '엉덩이단면': 'hip', '힙': 'hip', 'hip': 'hip',
  // Thigh
  '허벅지': 'thigh', '허벅지단면': 'thigh', 'thigh': 'thigh',
  // Rise
  '밑위': 'rise', 'rise': 'rise',
  // Hem
  '밑단': 'hem', 'hem': 'hem',
  // Armhole
  '암홀': 'armhole', '암홀단면': 'armhole', 'armhole': 'armhole',
  // Sleeve width (circumference)
  '소매단면': 'sleeveWidth', 'sleevewidth': 'sleeveWidth',
  // Shoes
  '발길이': 'footLength', 'footlength': 'footLength',
  '발볼': 'width',
  // Bag
  '가로': 'width', '세로': 'height',
  '폭': 'depth', 'depth': 'depth',
  '스트랩길이': 'strapLength', 'straplength': 'strapLength',
  // Catch-all
  '길이': 'length',
}

const MEASUREMENT_KEYWORDS = [
  '어깨', '가슴', '소매', '총장', '총기장', '기장', '허리', '엉덩이', '힙',
  '허벅지', '밑위', '밑단', '암홀', '발길이', '발볼', '스트랩',
  'shoulder', 'chest', 'sleeve', 'length', 'waist', 'hip', 'thigh', 'rise', 'hem', 'armhole',
]

// ── Text normalisation ────────────────────────────────────────────────────────
export function normalizeOcrText(text) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[|｜]/g, '|')
    .replace(/\t/g, ' ')
    .replace(/ {2,}/g, ' ')
    .trim()
}

// ── Number normaliser ─────────────────────────────────────────────────────────
// Handles: "45/5" → 45.5  "47 5" → 47.5  "32cm" → 32  "45.5" → 45.5
export function normalizeMeasurementNumber(str) {
  if (str == null) return null
  let s = String(str).trim()
  s = s.replace(/cm$/i, '').trim()
  s = s.replace(/^(\d{1,3})\/(\d)$/, '$1.$2')   // slash → decimal
  s = s.replace(/^(\d{1,3})\s(\d)$/, '$1.$2')    // space → decimal
  s = s.replace(/[^\d.]/g, '')                    // strip stray chars
  const val = parseFloat(s)
  return isNaN(val) ? null : val
}

// ── Label normaliser ──────────────────────────────────────────────────────────
export function normalizeMeasurementLabel(label) {
  if (!label) return null
  const t = label.trim().toLowerCase().replace(/\s+/g, '')
  for (const [alias, key] of Object.entries(LABEL_ALIASES)) {
    if (t === alias.toLowerCase().replace(/\s+/g, '')) return key
  }
  for (const [alias, key] of Object.entries(LABEL_ALIASES)) {
    const a = alias.toLowerCase().replace(/\s+/g, '')
    if (t.length >= 2 && (t.includes(a) || a.includes(t))) return key
  }
  return null
}

// ── Size-chart heuristic ──────────────────────────────────────────────────────
export function isLikelySizeChartText(text) {
  const lower = text.toLowerCase()
  return MEASUREMENT_KEYWORDS.filter(kw => lower.includes(kw)).length >= 2
}

// ── Pair parsing (fallback) ───────────────────────────────────────────────────
export function parseMeasurementPairs(text) {
  const results = {}
  for (const line of text.split('\n')) {
    const m = line.trim().match(/^([가-힣a-zA-Z\s]{2,12}?)\s*[:\s]\s*([\d./]+)\s*(?:cm)?$/i)
    if (m) {
      const key = normalizeMeasurementLabel(m[1])
      const val = normalizeMeasurementNumber(m[2])
      if (key && val !== null) results[key] = val
    }
  }
  return results
}

// ── Row cell splitter ─────────────────────────────────────────────────────────
function splitRowCells(line) {
  const s = line.trim()
  if (!s) return []
  if (s.includes('|')) return s.split('|').map(p => p.trim()).filter(Boolean)
  const byMulti = s.split(/\s{2,}/).map(p => p.trim()).filter(Boolean)
  if (byMulti.length >= 3) return byMulti
  return s.split(/\s+/).map(p => p.trim()).filter(Boolean)
}

// ── Row parser ────────────────────────────────────────────────────────────────
export function parseSizeChartRows(text) {
  return text
    .split('\n')
    .map(l => splitRowCells(l))
    .filter(row => row.length >= 3)
}

// ── Convert one data row + headers to a measurement map ──────────────────────
export function rowToMeasurements(row, headers) {
  const result = {}
  for (let i = 0; i < headers.length && i < row.length; i++) {
    const key = normalizeMeasurementLabel(headers[i])
    const val = normalizeMeasurementNumber(row[i])
    if (key && val !== null) result[key] = val
  }
  return result
}

// ── Detect first-column size labels ──────────────────────────────────────────
function detectSizeColumnIndex(headers) {
  const idx = headers.findIndex(h => {
    const lc = h.toLowerCase().replace(/\s/g, '')
    return lc === '사이즈' || lc === 'size' || lc === '치수'
  })
  return idx // -1 means use column 0
}

// ── Full table parser ─────────────────────────────────────────────────────────
// Returns { headers, sizeRows: [{sizeLabel, values}], headerIdx }  or null
export function parseSizeTable(rows) {
  if (!rows.length) return null

  // Find header row (>= 2 measurement labels)
  let headerIdx = -1
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    if (rows[i].filter(c => normalizeMeasurementLabel(c) !== null).length >= 2) {
      headerIdx = i; break
    }
  }
  if (headerIdx === -1) return null

  const headers = rows[headerIdx]
  const sizeColIdx = detectSizeColumnIndex(headers)
  const effectiveSizeCol = sizeColIdx === -1 ? 0 : sizeColIdx

  // Data rows: must have >= 2 parseable numeric values
  const dataRows = rows.slice(headerIdx + 1).filter(row => {
    return row.filter(c => normalizeMeasurementNumber(c) !== null).length >= 2
  })
  if (!dataRows.length) return null

  const sizeRows = dataRows.map(row => ({
    sizeLabel: row[effectiveSizeCol] || '?',
    values: rowToMeasurements(row, headers),
  }))

  return { headers, sizeRows, headerIdx }
}

// ── Legacy wrapper (used by panel for re-extraction with size hint) ───────────
export function detectBestSizeRow(rows, selectedSize) {
  const table = parseSizeTable(rows)
  if (!table) return null

  let targetRow = table.sizeRows[0]
  if (selectedSize) {
    const up = selectedSize.toUpperCase().trim()
    const matched = table.sizeRows.find(r => r.sizeLabel.toUpperCase().replace(/\s/g, '') === up)
    if (matched) targetRow = matched
  }

  return {
    headers: table.headers,
    dataRows: table.sizeRows.map(r => [r.sizeLabel, ...Object.values(r.values)]),
    result: targetRow.values,
    headerIdx: table.headerIdx,
  }
}

// ── Main extraction entry point ───────────────────────────────────────────────
export function extractMeasurementsFromOcrText(text, category = null, selectedSize = null) {
  const normalized = normalizeOcrText(text)
  const rows = parseSizeChartRows(normalized)

  if (rows.length >= 2) {
    const table = parseSizeTable(rows)
    if (table && table.sizeRows.length > 0) {
      // Pick target size row
      let target = table.sizeRows[0]
      if (selectedSize) {
        const up = selectedSize.toUpperCase().trim()
        const m = table.sizeRows.find(r => r.sizeLabel.toUpperCase().replace(/\s/g, '') === up)
        if (m) target = m
      }
      if (Object.keys(target.values).length >= 2) {
        return {
          type: 'table',
          values: target.values,
          headers: table.headers,
          sizeRows: table.sizeRows,       // all rows with values
          dataRows: table.sizeRows.map(r => [r.sizeLabel]), // legacy compat
          headerIdx: table.headerIdx,
        }
      }
    }
  }

  const pairResult = parseMeasurementPairs(normalized)
  if (Object.keys(pairResult).length >= 1) {
    return { type: 'pairs', values: pairResult }
  }

  return { type: 'none', values: {} }
}

// ── Image preprocessor ────────────────────────────────────────────────────────
// mode:
//   'full'        — 3× scale, grayscale + contrast, no crop
//   'lowerTable'  — crop at 45% (bottom 55%), Otsu binarize, 3× scale
//   'tableOnly'   — crop at 60% (bottom 40%), Otsu binarize, 4× scale
//                   most aggressive — for small tables buried below large diagrams
function otsuThreshold(gray, total) {
  const hist = new Array(256).fill(0)
  for (let i = 0; i < total; i++) hist[gray[i]]++
  let sum = 0
  for (let i = 0; i < 256; i++) sum += i * hist[i]
  let sumB = 0, wB = 0, varMax = 0, threshold = 128
  for (let i = 0; i < 256; i++) {
    wB += hist[i]
    if (!wB) continue
    const wF = total - wB
    if (!wF) break
    sumB += i * hist[i]
    const mB = sumB / wB
    const mF = (sum - sumB) / wF
    const v = wB * wF * (mB - mF) ** 2
    if (v > varMax) { varMax = v; threshold = i }
  }
  return threshold
}

export async function preprocessImageForOcr(imageDataUrl, mode = 'full') {
  return new Promise(resolve => {
    const img = new Image()
    img.onload = () => {
      const SCALE     = mode === 'tableOnly' ? 4 : 3
      const cropStart = mode === 'tableOnly'  ? 0.60
                      : mode === 'lowerTable' ? 0.45
                      : 0

      const srcX = 0
      const srcY = Math.floor(img.naturalHeight * cropStart)
      const srcW = img.naturalWidth
      const srcH = img.naturalHeight - srcY

      const canvas = document.createElement('canvas')
      canvas.width  = Math.round(srcW * SCALE)
      canvas.height = Math.round(srcH * SCALE)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, canvas.width, canvas.height)

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const d     = imgData.data
      const total = canvas.width * canvas.height

      // Grayscale
      const gray = new Uint8ClampedArray(total)
      for (let i = 0, j = 0; i < d.length; i += 4, j++) {
        gray[j] = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])
      }

      if (mode === 'tableOnly' || mode === 'lowerTable') {
        // Otsu binarisation → crisp black/white for table text
        const thr = otsuThreshold(gray, total)
        for (let i = 0, j = 0; i < d.length; i += 4, j++) {
          const c = gray[j] <= thr ? 0 : 255
          d[i] = d[i + 1] = d[i + 2] = c
        }
      } else {
        // Grayscale + contrast boost
        const K = 1.6
        for (let i = 0, j = 0; i < d.length; i += 4, j++) {
          const c = Math.min(255, Math.max(0, Math.round(K * (gray[j] - 128) + 128)))
          d[i] = d[i + 1] = d[i + 2] = c
        }
      }

      ctx.putImageData(imgData, 0, 0)
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => resolve(imageDataUrl)
    img.src = imageDataUrl
  })
}

// ── OCR runner ────────────────────────────────────────────────────────────────
// psm: Tesseract page-segmentation mode
//   '3' = auto (default)   '6' = single uniform block (good for tables)
export async function runOcr(imageData, onProgress, { psm = '3' } = {}) {
  const { createWorker } = await import('tesseract.js')
  try {
    const worker = await createWorker(['kor', 'eng'], 1, {
      logger: m => {
        if (onProgress && m.status === 'recognizing text') {
          onProgress(Math.round(m.progress * 100))
        }
      },
    })
    await worker.setParameters({ tessedit_pageseg_mode: psm })
    const { data: { text } } = await worker.recognize(imageData)
    await worker.terminate()
    return { success: true, text }
  } catch {
    try {
      const { createWorker: cw2 } = await import('tesseract.js')
      const worker2 = await cw2('eng', 1, { logger: () => {} })
      await worker2.setParameters({ tessedit_pageseg_mode: psm })
      const { data: { text } } = await worker2.recognize(imageData)
      await worker2.terminate()
      return { success: true, text }
    } catch (err) {
      return { success: false, error: err.message }
    }
  }
}
