import React, { useState } from 'react'
import { MEASUREMENT_FIELDS, CATEGORY_LABEL_MAP, CATEGORIES } from '../lib/measurements'
import { updateItem } from '../lib/storage'
import { IconChevronLeft, IconEdit, CategoryIcon } from './Icons'

const QUICK_TAG_GROUPS = [
  { key: 'fit',       label: '핏감' },
  { key: 'comfort',   label: '착용감' },
  { key: 'frequency', label: '착용 빈도' },
]

// Priority fields shown in comparison (ordered by importance)
const COMPARE_FIELDS = {
  top:       ['chest', 'length', 'shoulder', 'sleeve', 'armhole', 'sleeveWidth', 'hem'],
  bottom:    ['waist', 'length', 'hip', 'thigh', 'rise', 'hem'],
  outer:     ['chest', 'length', 'shoulder', 'sleeve', 'armhole', 'hem'],
  dress:     ['chest', 'waist', 'hip', 'length', 'shoulder', 'sleeve'],
  shoes:     ['size', 'footLength', 'width'],
  bag:       ['width', 'height', 'depth', 'strapLength'],
  accessory: ['size', 'length', 'width'],
}

export default function CompareScreen({ items, onBack, onItemsChange }) {
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [itemA, setItemA]                       = useState(null)
  const [itemB, setItemB]                       = useState(null)
  const [selectingFor, setSelectingFor]         = useState(null)
  const [inlineEditsA, setInlineEditsA]         = useState({})
  const [inlineEditsB, setInlineEditsB]         = useState({})
  const [savedMsg, setSavedMsg]                 = useState(false)
  const [sizeChartViewer, setSizeChartViewer]   = useState(null)

  const categoryItems   = selectedCategory ? items.filter(i => i.category === selectedCategory) : []
  const fields          = MEASUREMENT_FIELDS[selectedCategory] || []
  const fieldLabelMap   = Object.fromEntries(fields.map(f => [f.key, f.label]))
  const compareFieldKeys = COMPARE_FIELDS[selectedCategory] || []

  function handleCategoryChange(catId) {
    setSelectedCategory(catId)
    setItemA(null); setItemB(null)
    setInlineEditsA({}); setInlineEditsB({})
  }

  function handleSelectItem(item) {
    if (selectingFor === 'A') { setItemA(item); setInlineEditsA({}) }
    else                       { setItemB(item); setInlineEditsB({}) }
    setSelectingFor(null)
  }

  function getQuickTagValue(item, groupKey) {
    const qt = item?.quickTags
    if (!qt || Array.isArray(qt)) return null
    return qt[groupKey] || null
  }

  function getMeasureVal(item, key, edits) {
    if (edits[key] !== undefined && edits[key] !== '') {
      const n = parseFloat(edits[key])
      return isNaN(n) ? null : n
    }
    const v = item?.measurements?.[key]
    return v != null ? parseFloat(v) : null
  }

  function buildCompareRows() {
    if (!itemA || !itemB) return []
    return compareFieldKeys
      .map(key => {
        const label = fieldLabelMap[key] || key
        const valA  = getMeasureVal(itemA, key, inlineEditsA)
        const valB  = getMeasureVal(itemB, key, inlineEditsB)
        if (valA == null && valB == null) return null
        let diff = null, diffLabel = ''
        if (valA != null && valB != null) {
          diff = valB - valA
          if (Math.abs(diff) < 0.5) diffLabel = '거의 같음'
          else if (diff > 0)        diffLabel = `+${diff.toFixed(1)}cm 큼`
          else                       diffLabel = `${diff.toFixed(1)}cm 작음`
        }
        return { key, label, valA, valB, diff, diffLabel,
                 missingA: valA == null, missingB: valB == null }
      })
      .filter(Boolean)
  }

  function buildWearingSummary() {
    const FREQ_RANK = { '자주 입음': 3, '가끔 입음': 2, '거의 안 입음': 1 }
    const freqA = getQuickTagValue(itemA, 'frequency')
    const freqB = getQuickTagValue(itemB, 'frequency')
    if (freqA && freqB && freqA !== freqB) {
      const nameA = itemA.name || 'A'
      const nameB = itemB.name || 'B'
      const rankA = FREQ_RANK[freqA] || 0
      const rankB = FREQ_RANK[freqB] || 0
      if (rankA > rankB) return `치수는 아직 부족하지만, 착용 정보 기준으로는 ${nameA}이(가) 더 자주 입는 옷이에요.`
      if (rankB > rankA) return `치수는 아직 부족하지만, 착용 정보 기준으로는 ${nameB}이(가) 더 자주 입는 옷이에요.`
    }
    const fitA = getQuickTagValue(itemA, 'fit')
    const fitB = getQuickTagValue(itemB, 'fit')
    if (fitA && fitB && fitA !== fitB) {
      return `착용 정보 기준으로 ${itemA.name || 'A'}은(는) ${fitA}, ${itemB.name || 'B'}은(는) ${fitB}이에요.`
    }
    return '착용 정보를 기준으로 비교했어요. 치수도 입력하면 더 정확하게 비교할 수 있어요.'
  }

  function buildSummary(rows) {
    const filled = rows.filter(r => r.valA != null && r.valB != null)
    if (filled.length === 0) {
      const hasWearing = QUICK_TAG_GROUPS.some(
        g => getQuickTagValue(itemA, g.key) || getQuickTagValue(itemB, g.key)
      )
      if (rows.length > 0) {
        if (hasWearing) return buildWearingSummary()
        return '입력된 치수가 적어 정확한 비교는 어려워요. 브랜드, 사이즈, 착용 정보를 기준으로 먼저 확인해보세요.'
      }
      if (hasWearing) return buildWearingSummary()
      return '아직 비교할 치수가 없어요. 사이즈표를 보면서 필요한 치수만 추가해보세요.'
    }
    const bigger  = filled.filter(r => r.diff >  0.5)
    const smaller = filled.filter(r => r.diff < -0.5)
    if (bigger.length === 0 && smaller.length === 0) return '두 옷의 치수가 거의 같아요.'
    const bName = itemB.name || 'B'
    const parts = []
    if (bigger.length > 0)  parts.push(`${bigger.map(r => r.label).join('·')}이 더 큼`)
    if (smaller.length > 0) parts.push(`${smaller.map(r => r.label).join('·')}이 더 작음`)
    return `${bName}: ${parts.join(', ')}.`
  }

  function handleSaveInline() {
    let newA = itemA
    let newB = itemB
    if (itemA && Object.keys(inlineEditsA).length > 0) {
      const m = { ...itemA.measurements }
      for (const [k, v] of Object.entries(inlineEditsA)) {
        const n = parseFloat(v); if (!isNaN(n)) m[k] = n
      }
      updateItem(itemA.id, { ...itemA, measurements: m })
      newA = { ...itemA, measurements: m }
    }
    if (itemB && Object.keys(inlineEditsB).length > 0) {
      const m = { ...itemB.measurements }
      for (const [k, v] of Object.entries(inlineEditsB)) {
        const n = parseFloat(v); if (!isNaN(n)) m[k] = n
      }
      updateItem(itemB.id, { ...itemB, measurements: m })
      newB = { ...itemB, measurements: m }
    }
    setItemA(newA); setItemB(newB)
    setInlineEditsA({}); setInlineEditsB({})
    onItemsChange?.()
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2200)
  }

  const sameCat        = !itemA || !itemB || itemA.category === itemB.category
  const compareRows    = buildCompareRows()
  const summary        = itemA && itemB ? buildSummary(compareRows) : ''
  const hasInlineEdits = Object.keys(inlineEditsA).length > 0 || Object.keys(inlineEditsB).length > 0
  const hasWearingInfo = !!(itemA && itemB)

  // ── Item picker overlay ────────────────────────────────────────────────────
  if (selectingFor) {
    const otherItem = selectingFor === 'A' ? itemB : itemA
    return (
      <div className="screen compare-screen">
        <header className="screen-header">
          <button className="icon-btn" onClick={() => setSelectingFor(null)}>
            <IconChevronLeft />
          </button>
          <h1 className="screen-title">
            {selectingFor === 'A' ? 'A 옷 선택' : 'B 옷 선택'}
          </h1>
          <div style={{ width: 36 }} />
        </header>
        <div className="compare-item-list">
          {categoryItems.length === 0 ? (
            <div className="empty-state">
              <div className="empty-title">이 카테고리에 저장된 옷이 없어요</div>
            </div>
          ) : (
            categoryItems.map(item => {
              const isOther = otherItem?.id === item.id
              return (
                <button
                  key={item.id}
                  className={`compare-item-pick-btn ${isOther ? 'is-other' : ''}`}
                  onClick={() => !isOther && handleSelectItem(item)}
                  disabled={isOther}
                >
                  <div className="compare-item-pick-photo">
                    {item.photoData
                      ? <img src={item.photoData} alt={item.name} />
                      : <div className="compare-item-pick-placeholder">
                          <CategoryIcon category={item.category} size={24} />
                        </div>
                    }
                  </div>
                  <div className="compare-item-pick-info">
                    <div className="compare-item-pick-name">{item.name}</div>
                    <div className="compare-item-pick-meta">
                      {item.brand && `${item.brand} · `}
                      {item.size || CATEGORY_LABEL_MAP[item.category]}
                      {isOther && ' · 이미 선택됨'}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>
    )
  }

  // ── Main compare screen ────────────────────────────────────────────────────
  return (
    <div className="screen compare-screen">
      {sizeChartViewer && (
        <div className="compare-sizechart-overlay" onClick={() => setSizeChartViewer(null)}>
          <div className="compare-sizechart-modal" onClick={e => e.stopPropagation()}>
            <div className="compare-sizechart-modal-header">
              <span>{sizeChartViewer.name} 사이즈표</span>
              <button onClick={() => setSizeChartViewer(null)}>닫기</button>
            </div>
            <img src={sizeChartViewer.url} alt="사이즈표" className="compare-sizechart-modal-img" />
          </div>
        </div>
      )}
      <header className="screen-header">
        <button className="icon-btn" onClick={onBack}><IconChevronLeft /></button>
        <h1 className="screen-title">비교하기</h1>
        <div style={{ width: 36 }} />
      </header>

      <div className="compare-body">

        {/* ── 1. Category selection ── */}
        <div className="compare-section">
          <div className="compare-section-label">카테고리 선택</div>
          <div className="compare-cat-tabs">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`compare-cat-tab ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat.id)}
              >{cat.label}</button>
            ))}
          </div>
        </div>

        {!selectedCategory ? (
          <div className="compare-placeholder">
            <p>카테고리를 선택하면<br />같은 종류의 옷끼리 비교할 수 있어요.</p>
          </div>
        ) : (
          <>
            {/* ── 2. Item selectors ── */}
            <div className="compare-section">
              <div className="compare-section-label">비교할 옷 선택</div>
              <div className="compare-selectors">
                <ItemSelector
                  label="A"
                  item={itemA}
                  onSelect={() => setSelectingFor('A')}
                  onClear={() => { setItemA(null); setInlineEditsA({}) }}
                />
                <div className="compare-vs">VS</div>
                <ItemSelector
                  label="B"
                  item={itemB}
                  onSelect={() => setSelectingFor('B')}
                  onClear={() => { setItemB(null); setInlineEditsB({}) }}
                />
              </div>
              {categoryItems.length < 2 && (
                <p className="compare-cat-hint">
                  이 카테고리에 저장된 옷이 {categoryItems.length}개예요.
                  옷을 더 추가하면 비교할 수 있어요.
                </p>
              )}
            </div>

            {/* ── 3. Comparison result ── */}
            {itemA && itemB && (
              <>
                {!sameCat && (
                  <div className="compare-warn">
                    카테고리가 달라 치수 비교가 정확하지 않을 수 있어요.
                  </div>
                )}

                {summary && (
                  <div className="compare-summary">{summary}</div>
                )}

                {/* Basic info */}
                <div className="compare-card">
                  <div className="compare-card-title">기본 정보 비교</div>
                  <div className="compare-info-table">
                    <div className="compare-info-header">
                      <div className="compare-info-label-cell" />
                      <div className="compare-info-val-cell compare-col-a">{itemA.name || 'A'}</div>
                      <div className="compare-info-val-cell compare-col-b">{itemB.name || 'B'}</div>
                    </div>
                    <BasicInfoRow label="브랜드"     valA={itemA.brand || null}          valB={itemB.brand || null} />
                    <BasicInfoRow label="사이즈"     valA={itemA.size || null}           valB={itemB.size || null} />
                    <BasicInfoRow label="구매처"     valA={itemA.purchaseSource || null} valB={itemB.purchaseSource || null} />
                  </div>
                </div>

                {/* Wearing info comparison */}
                {hasWearingInfo && (
                  <div className="compare-card">
                    <div className="compare-card-title">착용 정보 비교</div>
                    <div className="compare-info-table">
                      <div className="compare-info-header">
                        <div className="compare-info-label-cell" />
                        <div className="compare-info-val-cell compare-col-a">{itemA.name || 'A'}</div>
                        <div className="compare-info-val-cell compare-col-b">{itemB.name || 'B'}</div>
                      </div>
                      {QUICK_TAG_GROUPS.map(g => {
                        const vA = getQuickTagValue(itemA, g.key)
                        const vB = getQuickTagValue(itemB, g.key)
                        if (!vA && !vB) return null
                        return <BasicInfoRow key={g.key} label={g.label} valA={vA} valB={vB} />
                      })}
                    </div>
                  </div>
                )}

                {/* Size chart comparison */}
                {(itemA.sizeChartData || itemB.sizeChartData) && (
                  <div className="compare-card">
                    <div className="compare-card-title">사이즈표 비교</div>
                    <div className="compare-sizechart-grid">
                      <div className="compare-sizechart-item">
                        <div className="compare-sizechart-item-name compare-col-a">{itemA.name || 'A'}</div>
                        {itemA.sizeChartData ? (
                          <>
                            <img src={itemA.sizeChartData} alt="A 사이즈표" className="compare-sizechart-thumb"
                              onClick={() => setSizeChartViewer({ url: itemA.sizeChartData, name: itemA.name || 'A' })} />
                            <button className="compare-sizechart-view-btn"
                              onClick={() => setSizeChartViewer({ url: itemA.sizeChartData, name: itemA.name || 'A' })}>
                              확대 보기
                            </button>
                          </>
                        ) : (
                          <div className="compare-sizechart-empty">사이즈표 없음</div>
                        )}
                      </div>
                      <div className="compare-sizechart-item">
                        <div className="compare-sizechart-item-name compare-col-b">{itemB.name || 'B'}</div>
                        {itemB.sizeChartData ? (
                          <>
                            <img src={itemB.sizeChartData} alt="B 사이즈표" className="compare-sizechart-thumb"
                              onClick={() => setSizeChartViewer({ url: itemB.sizeChartData, name: itemB.name || 'B' })} />
                            <button className="compare-sizechart-view-btn"
                              onClick={() => setSizeChartViewer({ url: itemB.sizeChartData, name: itemB.name || 'B' })}>
                              확대 보기
                            </button>
                          </>
                        ) : (
                          <div className="compare-sizechart-empty">사이즈표 없음</div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Measurement comparison */}
                <div className="compare-card">
                  <div className="compare-card-title">치수 비교</div>
                  <div className="compare-measure-header">
                    <div className="compare-measure-label-cell" />
                    <div className="compare-measure-val-cell compare-col-a">{itemA.name || 'A'}</div>
                    <div className="compare-measure-val-cell compare-col-b">{itemB.name || 'B'}</div>
                    <div className="compare-measure-diff-cell">차이</div>
                  </div>
                  {compareRows.length === 0 ? (
                    <>
                      <p className="compare-no-measure">
                        {(itemA.sizeChartData || itemB.sizeChartData)
                          ? '입력된 치수는 부족하지만, 저장된 사이즈표를 보면서 비교할 수 있어요.'
                          : '아직 비교할 치수가 없어요.'}
                      </p>
                      <div className="compare-add-actions">
                        {itemA.sizeChartData && (
                          <button className="btn-ghost-sm"
                            onClick={() => setSizeChartViewer({ url: itemA.sizeChartData, name: itemA.name || 'A' })}>
                            A 사이즈표 보기
                          </button>
                        )}
                        {itemB.sizeChartData && (
                          <button className="btn-ghost-sm"
                            onClick={() => setSizeChartViewer({ url: itemB.sizeChartData, name: itemB.name || 'B' })}>
                            B 사이즈표 보기
                          </button>
                        )}
                        <button className="btn-ghost-sm" onClick={() => setSelectingFor('A')}>
                          <IconEdit size={13} /> 치수 추가하기
                        </button>
                      </div>
                    </>
                  ) : (
                    compareRows.map(row => (
                      <MeasureRow
                        key={row.key}
                        row={row}
                        editA={inlineEditsA[row.key] ?? ''}
                        editB={inlineEditsB[row.key] ?? ''}
                        onEditA={v => setInlineEditsA(e => ({ ...e, [row.key]: v }))}
                        onEditB={v => setInlineEditsB(e => ({ ...e, [row.key]: v }))}
                      />
                    ))
                  )}

                  {hasInlineEdits && (
                    <button className="compare-save-btn" onClick={handleSaveInline}>
                      입력한 치수 저장
                    </button>
                  )}
                  {savedMsg && <p className="compare-saved-msg">저장됐어요!</p>}
                </div>
              </>
            )}
          </>
        )}

      </div>
    </div>
  )
}

function ItemSelector({ label, item, onSelect, onClear }) {
  return (
    <div className="item-selector">
      <div className="item-selector-label">{label}</div>
      {item ? (
        <div className="item-selector-card" onClick={onSelect}>
          <div className="item-selector-photo">
            {item.photoData
              ? <img src={item.photoData} alt={item.name} />
              : <div className="item-selector-placeholder">
                  <CategoryIcon category={item.category} size={22} />
                </div>
            }
          </div>
          <div className="item-selector-info">
            <div className="item-selector-name">{item.name}</div>
            <div className="item-selector-meta">{item.size || CATEGORY_LABEL_MAP[item.category]}</div>
          </div>
          <button
            className="item-selector-clear"
            onClick={e => { e.stopPropagation(); onClear() }}
          >✕</button>
        </div>
      ) : (
        <button className="item-selector-empty" onClick={onSelect}>
          <span>+ 옷 선택</span>
        </button>
      )}
    </div>
  )
}

function BasicInfoRow({ label, valA, valB }) {
  return (
    <div className="compare-info-row">
      <span className="compare-info-label-cell">{label}</span>
      <span className={`compare-info-val-cell ${!valA ? 'missing' : ''}`}>{valA || '미입력'}</span>
      <span className={`compare-info-val-cell ${!valB ? 'missing' : ''}`}>{valB || '미입력'}</span>
    </div>
  )
}

function MeasureRow({ row, editA, editB, onEditA, onEditB }) {
  return (
    <div className="compare-measure-row">
      <span className="compare-measure-label-cell">{row.label}</span>
      <div className="compare-measure-val-cell">
        {row.missingA ? (
          <input
            type="number"
            className="compare-inline-input"
            placeholder="미입력"
            value={editA}
            onChange={e => onEditA(e.target.value)}
            step="0.5"
          />
        ) : (
          <span className="compare-measure-num">{row.valA}</span>
        )}
      </div>
      <div className="compare-measure-val-cell">
        {row.missingB ? (
          <input
            type="number"
            className="compare-inline-input"
            placeholder="미입력"
            value={editB}
            onChange={e => onEditB(e.target.value)}
            step="0.5"
          />
        ) : (
          <span className="compare-measure-num">{row.valB}</span>
        )}
      </div>
      <span className={`compare-measure-diff-cell ${getDiffClass(row.diff)}`}>
        {row.valA != null && row.valB != null ? row.diffLabel : <span className="missing">—</span>}
      </span>
    </div>
  )
}

function getDiffClass(diff) {
  if (diff == null) return ''
  if (Math.abs(diff) < 0.5) return 'diff-same'
  return diff > 0 ? 'diff-bigger' : 'diff-smaller'
}
