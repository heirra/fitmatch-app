import React, { useState, useRef, useEffect } from 'react'
import {
  CATEGORIES, MEASUREMENT_FIELDS, MEASUREMENT_FIELDS_DEFAULT,
  CATEGORY_SIZE_CHIPS, CATEGORY_HELPER_TEXT, PURCHASE_SOURCE_CHIPS,
  MATERIAL_OPTIONS, FIT_OPTIONS,
} from '../lib/measurements'
import { addItem, updateItem, loadItems } from '../lib/storage'
import { isLikelySizeChartText, runOcr } from '../lib/ocr'
import { compressImageForStorage } from '../lib/imageUtils'
import OcrReviewPanel from './OcrReviewPanel'
import { IconChevronLeft, IconCamera } from './Icons'

// ── Category-specific placeholder examples ────────────────────────────────────
const CATEGORY_EXAMPLES = {
  top:       { itemName: '예: 무지 반팔티',        brand: '예: UNIQLO',          measurements: { chest: '52',   length: '68' } },
  bottom:    { itemName: '예: 와이드 데님',        brand: '예: LE MAIRE',        measurements: { waist: '38',   length: '101' } },
  outer:     { itemName: '예: 나일론 자켓',        brand: '예: NIKE',            measurements: { chest: '60',   length: '71' } },
  dress:     { itemName: '예: 슬리브리스 원피스',  brand: '예: ZARA',            measurements: { chest: '44',   waist: '36',  length: '115' } },
  shoes:     { itemName: '예: 러닝화',             brand: '예: New Balance',     measurements: { size: '240',   footLength: '24.5', width: '9.5' } },
  bag:       { itemName: '예: 숄더백',             brand: '예: MARGE SHERWOOD',  measurements: { width: '28',   height: '20', depth: '10', strapLength: '110' } },
  accessory: { itemName: '예: 실버 목걸이',        brand: '예: NONENON',         measurements: { length: '42',  width: '1.5' } },
}

// ── Grouped quick-tag config ──────────────────────────────────────────────────
const QUICK_TAG_GROUPS = [
  { key: 'fit',       label: '핏감',      options: ['정사이즈', '작음', '큼'] },
  { key: 'comfort',   label: '착용감',    options: ['편함', '보통', '불편함'] },
  { key: 'frequency', label: '착용 빈도', options: ['자주 입음', '가끔 입음', '안 입음'] },
]

const EMPTY_QUICK_TAGS = { fit: null, comfort: null, frequency: null }

// Migrate legacy array-format quickTags to the new object format
function migrateQuickTags(qt) {
  if (!qt) return { ...EMPTY_QUICK_TAGS }
  if (!Array.isArray(qt)) return { ...EMPTY_QUICK_TAGS, ...qt }
  const result = { ...EMPTY_QUICK_TAGS }
  const FIT_VALS     = ['정사이즈', '작음', '큼']
  const COMFORT_VALS = ['편함', '보통', '불편함']
  const FREQ_VALS    = ['자주 입음', '가끔 입음', '안 입음']
  for (const tag of qt) {
    if (FIT_VALS.includes(tag))     result.fit       = tag
    else if (COMFORT_VALS.includes(tag)) result.comfort   = tag
    else if (FREQ_VALS.includes(tag))    result.frequency = tag
  }
  return result
}

const EMPTY_FORM = {
  name: '', brand: '', size: '', category: 'top', memo: '',
  purchaseSource: '', productUrl: '', quickTags: { ...EMPTY_QUICK_TAGS },
  measurements: {}, photoData: null, sizeChartData: null,
  fit: '', materials: [],
}

function initForm(editItem, initialCategory) {
  if (!editItem) return { ...EMPTY_FORM, measurements: {}, quickTags: { ...EMPTY_QUICK_TAGS }, category: initialCategory || 'top' }
  return {
    name:           editItem.name           ?? '',
    brand:          editItem.brand          ?? '',
    size:           editItem.size           ?? '',
    category:       editItem.category       ?? 'top',
    memo:           editItem.memo           ?? '',
    purchaseSource: editItem.purchaseSource ?? '',
    productUrl:     editItem.productUrl     ?? '',
    quickTags:      migrateQuickTags(editItem.quickTags),
    measurements:   editItem.measurements   ?? {},
    photoData:      editItem.photoData      ?? null,
    sizeChartData:  editItem.sizeChartData  ?? null,
    fit:            editItem.fit            ?? '',
    materials:      editItem.materials      ?? [],
  }
}

function isCustomSize(size, category) {
  if (!size) return false
  const chips = (CATEGORY_SIZE_CHIPS[category] || []).filter(c => c !== '직접입력')
  return !chips.includes(size)
}

function isCustomSource(src) {
  if (!src) return false
  return !PURCHASE_SOURCE_CHIPS.filter(c => c !== '직접입력').includes(src)
}

export default function AddItemScreen({ editItem, initialCategory, onSave, onCancel }) {
  const [form, setForm]               = useState(() => initForm(editItem, initialCategory))
  const [sizeCustom, setSizeCustom]   = useState(() => isCustomSize(editItem?.size, editItem?.category ?? 'top'))
  const [srcCustom, setSrcCustom]     = useState(() => isCustomSource(editItem?.purchaseSource))
  const [showOptional, setShowOptional] = useState(false)
  const [showDetail, setShowDetail]   = useState(false)
  const [detailRows, setDetailRows]   = useState({ measurements: true, material: false, sizeChart: false, memo: false })
  const [recentBrands, setRecentBrands] = useState([])
  const [ocrPanel, setOcrPanel]       = useState(null)
  const [photoCheckPending, setPhotoCheckPending] = useState(null)
  const [saving, setSaving]           = useState(false)

  const photoRef = useRef()
  const chartRef = useRef()
  const sizeRef  = useRef()
  const srcRef   = useRef()

  const allFields     = MEASUREMENT_FIELDS[form.category] || []
  const defaultKeys   = MEASUREMENT_FIELDS_DEFAULT[form.category] || []
  const defaultFields = allFields.filter(f => defaultKeys.includes(f.key))
  const optFields     = allFields.filter(f => !defaultKeys.includes(f.key))
  const sizeChips     = CATEGORY_SIZE_CHIPS[form.category] || ['직접입력']
  const helperText    = CATEGORY_HELPER_TEXT[form.category]
  const examples      = CATEGORY_EXAMPLES[form.category] || CATEGORY_EXAMPLES.top

  useEffect(() => {
    const items = loadItems()
    const seen = []
    for (const item of [...items].reverse()) {
      const b = item.brand?.trim()
      if (b && !seen.includes(b)) { seen.push(b); if (seen.length >= 8) break }
    }
    setRecentBrands(seen)
  }, [])

  function setField(key, val) { setForm(f => ({ ...f, [key]: val })) }
  function setMeasure(key, val) { setForm(f => ({ ...f, measurements: { ...f.measurements, [key]: val } })) }
  function toggleMulti(key, val) {
    setForm(f => {
      const arr = f[key] || []
      return { ...f, [key]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] }
    })
  }
  function setQuickTag(groupKey, val) {
    setForm(f => ({
      ...f,
      quickTags: {
        ...f.quickTags,
        [groupKey]: f.quickTags[groupKey] === val ? null : val,
      },
    }))
  }
  function toggleDetailRow(key) { setDetailRows(s => ({ ...s, [key]: !s[key] })) }

  function handleCategoryChange(catId) {
    const chips = (CATEGORY_SIZE_CHIPS[catId] || []).filter(c => c !== '직접입력')
    const sizeOk = chips.includes(form.size)
    setForm(f => ({ ...f, category: catId, measurements: {}, size: sizeOk ? f.size : '' }))
    if (!sizeOk) setSizeCustom(false)
    setShowOptional(false)
  }

  function handleSizeChip(chip) {
    if (chip === '직접입력') { setSizeCustom(true); setField('size', ''); setTimeout(() => sizeRef.current?.focus(), 50) }
    else { setSizeCustom(false); setField('size', form.size === chip ? '' : chip) }
  }

  function handleSourceChip(chip) {
    if (chip === '직접입력') { setSrcCustom(true); setField('purchaseSource', ''); setTimeout(() => srcRef.current?.focus(), 50) }
    else { setSrcCustom(false); setField('purchaseSource', form.purchaseSource === chip ? '' : chip) }
  }

  function readFile(file) {
    return new Promise((res, rej) => {
      const r = new FileReader(); r.onload = e => res(e.target.result); r.onerror = rej; r.readAsDataURL(file)
    })
  }

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0]; if (!file) return
    const raw = await readFile(file)
    const dataUrl = await compressImageForStorage(raw, { maxWidth: 1200, quality: 0.78 })
    setField('photoData', dataUrl); setPhotoCheckPending({ dataUrl }); e.target.value = ''
  }

  useEffect(() => {
    if (!photoCheckPending) return
    let cancelled = false
    ;(async () => {
      try {
        const result = await runOcr(photoCheckPending.dataUrl, () => {})
        if (!cancelled && result.success && isLikelySizeChartText(result.text)) {
          if (window.confirm('이 이미지는 사이즈표 같아요. 치수를 읽어볼까요?\n\n확인 → 치수 읽기\n취소 → 대표 사진으로만 사용')) {
            setForm(f => ({ ...f, sizeChartData: photoCheckPending.dataUrl }))
            setOcrPanel({ imageData: photoCheckPending.dataUrl })
          }
        }
      } catch { /* silent */ }
      if (!cancelled) setPhotoCheckPending(null)
    })()
    return () => { cancelled = true }
  }, [photoCheckPending])

  async function handleChartUpload(e) {
    const file = e.target.files?.[0]; if (!file) return
    const raw = await readFile(file)
    const dataUrl = await compressImageForStorage(raw, { maxWidth: 1200, quality: 0.85 })
    setField('sizeChartData', dataUrl); setOcrPanel({ imageData: dataUrl }); e.target.value = ''
  }

  function handleOcrApply(measurements) {
    setForm(f => ({ ...f, measurements: { ...f.measurements, ...measurements } }))
    setOcrPanel(null)
  }

  function handleSave() {
    if (!form.name.trim()) { alert('옷 이름을 입력해주세요.'); return }
    setSaving(true)
    const measurements = {}
    for (const f of allFields) { const v = parseFloat(form.measurements[f.key]); if (!isNaN(v)) measurements[f.key] = v }
    const payload = { ...form, measurements }
    if (editItem) updateItem(editItem.id, payload)
    else addItem(payload)
    setSaving(false); onSave()
  }

  const selectedSizeChip   = sizeCustom ? '직접입력' : form.size
  const selectedSourceChip = srcCustom  ? '직접입력' : form.purchaseSource

  return (
    <div className="screen add-screen">
      <header className="screen-header">
        <button className="icon-btn" onClick={onCancel}><IconChevronLeft /></button>
        <h1 className="screen-title">{editItem ? '옷 수정' : '새 옷 추가'}</h1>
        <button className="btn-header-save" onClick={handleSave} disabled={saving}>
          {saving ? '저장 중' : '저장'}
        </button>
      </header>

      <div className="add-body">

        {/* ── 사진 ── */}
        <div className="photo-row">
          <PhotoSlot
            label="대표 사진"
            image={form.photoData}
            onUpload={handlePhotoUpload}
            fileRef={photoRef}
          />
          <PhotoSlot
            label="사이즈표 사진"
            image={form.sizeChartData}
            onUpload={handleChartUpload}
            fileRef={chartRef}
            hint
            hasOcr={!!form.sizeChartData}
            onOcr={() => setOcrPanel({ imageData: form.sizeChartData })}
          />
        </div>

        {/* ── 카테고리 ── */}
        <section className="add-section">
          <div className="add-field-label">카테고리</div>
          <div className="cat-chip-row">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`cat-chip ${form.category === cat.id ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat.id)}
              >{cat.label}</button>
            ))}
          </div>
        </section>

        {/* ── 기본 정보 ── */}
        <section className="add-section">
          <div className="add-field-label">기본 정보</div>

          {/* 이름 */}
          <div className="form-field">
            <label className="form-label">옷 이름</label>
            <input className="form-input" placeholder={examples.itemName}
              value={form.name} onChange={e => setField('name', e.target.value)} />
          </div>

          {/* 브랜드 */}
          <div className="form-field">
            <label className="form-label">브랜드</label>
            {recentBrands.length > 0 && (
              <div className="recent-brands-wrap">
                <span className="recent-brands-label">최근 사용</span>
                <div className="chip-row">
                  {recentBrands.map(b => (
                    <button key={b} className={`value-chip ${form.brand === b ? 'selected' : ''}`}
                      onClick={() => setField('brand', form.brand === b ? '' : b)}>{b}</button>
                  ))}
                </div>
              </div>
            )}
            <input className="form-input" placeholder={examples.brand}
              value={form.brand} onChange={e => setField('brand', e.target.value)} />
          </div>

          {/* 사이즈 */}
          <div className="form-field">
            <label className="form-label">사이즈</label>
            <div className="chip-row">
              {sizeChips.map(chip => (
                <button key={chip}
                  className={`value-chip ${selectedSizeChip === chip ? 'selected' : ''}`}
                  onClick={() => handleSizeChip(chip)}>{chip}</button>
              ))}
            </div>
            {sizeCustom && (
              <input ref={sizeRef} className="form-input size-custom-input"
                placeholder="사이즈 직접 입력"
                value={form.size} onChange={e => setField('size', e.target.value)} />
            )}
          </div>

          {/* 구매처 */}
          <div className="form-field">
            <label className="form-label">구매처 <span className="form-label-opt">선택</span></label>
            <div className="chip-row">
              {PURCHASE_SOURCE_CHIPS.map(chip => (
                <button key={chip}
                  className={`value-chip ${selectedSourceChip === chip ? 'selected' : ''}`}
                  onClick={() => handleSourceChip(chip)}>{chip}</button>
              ))}
            </div>
            {srcCustom && (
              <input ref={srcRef} className="form-input size-custom-input"
                placeholder="구매처 직접 입력"
                value={form.purchaseSource} onChange={e => setField('purchaseSource', e.target.value)} />
            )}
          </div>

          {/* 상품 링크 */}
          <div className="form-field">
            <label className="form-label">상품 링크 <span className="form-label-opt">선택</span></label>
            <input className="form-input" type="url" inputMode="url"
              placeholder="예: https://..."
              value={form.productUrl} onChange={e => setField('productUrl', e.target.value)} />
            <p className="product-url-hint">나중에 사이즈표를 다시 확인할 때 유용해요.</p>
          </div>
        </section>

        {/* ── 빠른 태그 ── */}
        <section className="add-section">
          <div className="add-field-label">빠른 태그</div>
          <p className="quick-tag-hint">핏과 착용 정보를 빠르게 기록해보세요.</p>
          {QUICK_TAG_GROUPS.map(group => (
            <div key={group.key} className="quick-tag-group">
              <div className="quick-tag-group-label">{group.label}</div>
              <div className="chip-row">
                {group.options.map(opt => (
                  <button
                    key={opt}
                    className={`value-chip ${form.quickTags[group.key] === opt ? 'selected' : ''}`}
                    onClick={() => setQuickTag(group.key, opt)}
                  >{opt}</button>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* ── 자세히 기록하기 ── */}
        <div className="detail-record-wrap">
          <button className="detail-record-toggle" onClick={() => setShowDetail(v => !v)}>
            <span>자세히 기록하기</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round"
              style={{ transform: showDetail ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>
              <path d="M4 6 L8 10 L12 6" />
            </svg>
          </button>

          {showDetail && (
            <div className="detail-record-body">

              {/* 치수 */}
              <DetailRow
                title="치수"
                open={detailRows.measurements}
                onToggle={() => toggleDetailRow('measurements')}
              >
                {helperText && <p className="measure-helper-text">💡 {helperText}</p>}
                {form.sizeChartData ? (
                  <div style={{ marginBottom: 12 }}>
                    <button className="btn-ocr-trigger"
                      onClick={() => setOcrPanel({ imageData: form.sizeChartData })}>
                      <IconCamera size={13} /> 자동으로 읽어보기
                    </button>
                    <p className="ocr-helper-text">자동 인식이 어려우면 사이즈표를 보면서 직접 입력할 수 있어요.</p>
                  </div>
                ) : (
                  <button className="btn-ocr-trigger btn-ocr-upload" style={{ marginBottom: 12 }}
                    onClick={() => chartRef.current?.click()}>
                    <IconCamera size={13} /> 사이즈표 올리기
                  </button>
                )}
                <div className="measure-grid">
                  {defaultFields.map(f => (
                    <div key={f.key} className="measure-field">
                      <label className="form-label">{f.label}</label>
                      <input type="number" className="form-input"
                        placeholder={examples.measurements[f.key] || '—'}
                        step="0.5"
                        value={form.measurements[f.key] ?? ''}
                        onChange={e => setMeasure(f.key, e.target.value)} />
                    </div>
                  ))}
                </div>
                {optFields.length > 0 && (
                  <>
                    <button className="optional-toggle" onClick={() => setShowOptional(v => !v)}>
                      추가 치수
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor"
                        strokeWidth="2" strokeLinecap="round"
                        className={`toggle-arrow ${showOptional ? 'open' : ''}`}>
                        <path d="M3 5 L7 9 L11 5" />
                      </svg>
                    </button>
                    {showOptional && (
                      <div className="measure-grid measure-grid-optional">
                        {optFields.map(f => (
                          <div key={f.key} className="measure-field">
                            <label className="form-label">{f.label}</label>
                            <input type="number" className="form-input"
                              placeholder={examples.measurements[f.key] || '—'}
                              step="0.5"
                              value={form.measurements[f.key] ?? ''}
                              onChange={e => setMeasure(f.key, e.target.value)} />
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </DetailRow>

              {/* 소재 & 착용감 */}
              <DetailRow
                title="소재 & 착용감"
                open={detailRows.material}
                onToggle={() => toggleDetailRow('material')}
              >
                <div className="collapsible-sublabel">소재</div>
                <div className="chip-row" style={{ marginBottom: 12 }}>
                  {MATERIAL_OPTIONS.map(v => (
                    <button key={v} className={`value-chip ${(form.materials || []).includes(v) ? 'selected' : ''}`}
                      onClick={() => toggleMulti('materials', v)}>{v}</button>
                  ))}
                </div>
                <div className="collapsible-sublabel">착용감</div>
                <div className="chip-row">
                  {FIT_OPTIONS.map(v => (
                    <button key={v} className={`value-chip ${form.fit === v ? 'selected' : ''}`}
                      onClick={() => setField('fit', form.fit === v ? '' : v)}>{v}</button>
                  ))}
                </div>
              </DetailRow>

              {/* 사이즈표 이미지 */}
              <DetailRow
                title="사이즈표 이미지"
                open={detailRows.sizeChart}
                onToggle={() => toggleDetailRow('sizeChart')}
              >
                {form.sizeChartData ? (
                  <div className="chart-preview-wrap">
                    <img src={form.sizeChartData} alt="사이즈표" className="chart-preview-img" />
                    <div className="chart-preview-actions">
                      <button className="btn-ocr-trigger"
                        onClick={() => setOcrPanel({ imageData: form.sizeChartData })}>
                        <IconCamera size={13} /> 자동으로 읽어보기
                      </button>
                      <button className="btn-ghost-sm" onClick={() => chartRef.current?.click()}>
                        사진 변경
                      </button>
                      <button className="btn-ghost-sm danger-text"
                        onClick={() => setField('sizeChartData', null)}>
                        삭제
                      </button>
                    </div>
                  </div>
                ) : (
                  <button className="chart-upload-area" onClick={() => chartRef.current?.click()}>
                    <IconCamera size={20} />
                    <span>사이즈표 사진 추가</span>
                  </button>
                )}
              </DetailRow>

              {/* 메모 */}
              <DetailRow
                title="메모"
                open={detailRows.memo}
                onToggle={() => toggleDetailRow('memo')}
              >
                <textarea className="form-textarea" placeholder="참고사항을 입력하세요" rows={3}
                  value={form.memo} onChange={e => setField('memo', e.target.value)} />
              </DetailRow>

            </div>
          )}
        </div>

        {/* ── 저장 CTA ── */}
        <div className="save-cta-wrap">
          <button className="btn-save-primary" onClick={handleSave} disabled={saving}>
            {saving ? '저장 중...' : '일단 저장하기'}
          </button>
          <p className="save-helper-text">나중에 자세히 기록할 수 있어요.</p>
        </div>

      </div>

      {ocrPanel && (
        <OcrReviewPanel
          imageData={ocrPanel.imageData}
          category={form.category}
          itemSize={form.size}
          onApply={handleOcrApply}
          onClose={() => setOcrPanel(null)}
          onSaveImageOnly={() => setOcrPanel(null)}
        />
      )}
    </div>
  )
}

function PhotoSlot({ label, image, onUpload, fileRef, hint, hasOcr, onOcr }) {
  return (
    <div className="photo-slot">
      <div className="photo-slot-label">{label}{hint && <span className="photo-slot-hint"> ⓘ</span>}</div>
      <div className={`photo-slot-area ${image ? 'has-image' : ''}`} onClick={() => fileRef.current?.click()}>
        {image
          ? <img src={image} alt={label} className="upload-preview" />
          : <div className="upload-placeholder"><IconCamera size={20} /></div>
        }
      </div>
      <div className="photo-slot-footer">
        <button className="btn-upload-change" onClick={() => fileRef.current?.click()}>
          <IconCamera size={13} /> 변경
        </button>
        {hasOcr && (
          <button className="btn-ocr-mini" onClick={e => { e.stopPropagation(); onOcr() }}>
            자동으로 읽기
          </button>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onUpload} />
    </div>
  )
}

function DetailRow({ title, open, onToggle, children }) {
  return (
    <div className="detail-row">
      <button className="detail-row-header" onClick={onToggle}>
        <span className="detail-row-title">{title}</span>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s', color: 'var(--text-muted)', flexShrink: 0 }}>
          <path d="M3 5.5 L7.5 9.5 L12 5.5" />
        </svg>
      </button>
      {open && <div className="detail-row-content">{children}</div>}
    </div>
  )
}
