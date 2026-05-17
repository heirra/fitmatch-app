import React, { useState } from 'react'
import { MEASUREMENT_FIELDS, MEASUREMENT_FIELDS_DEFAULT, MEASUREMENT_FIELDS_OPTIONAL } from '../lib/measurements'
import {
  runOcr, extractMeasurementsFromOcrText, isLikelySizeChartText,
  preprocessImageForOcr, normalizeMeasurementLabel, normalizeMeasurementNumber,
} from '../lib/ocr'
import { IconClose, IconRefresh, IconEdit } from './Icons'

// Preview keys shown on each size-row button
const SIZE_PREVIEW_KEYS = ['length', 'chest', 'shoulder', 'waist']

const FAILURE_MESSAGES = {
  'no-text':  '이미지에서 텍스트를 읽지 못했어요.',
  'no-chart': '글자는 읽었지만 치수표 형식을 찾지 못했어요.',
  'no-parse': '숫자는 찾았지만 항목명을 매칭하지 못했어요.',
  'error':    '자동 인식 중 오류가 발생했어요.',
}

export default function OcrReviewPanel({ imageData, category, itemSize, onApply, onClose, onSaveImageOnly }) {
  const [phase, setPhase]               = useState('main')
  const [ocrMode, setOcrMode]           = useState('lowerTable')
  const [failDiag, setFailDiag]         = useState('')
  const [progress, setProgress]         = useState(0)
  const [rawText, setRawText]           = useState('')
  const [extracted, setExtracted]       = useState(null)
  const [selectedSize, setSelectedSize] = useState(itemSize || '')
  const [editValues, setEditValues]     = useState({})
  const [failureType, setFailureType]   = useState('error')
  const [showRawText, setShowRawText]   = useState(false)
  const [showLightbox, setShowLightbox] = useState(false)
  const [showOptional, setShowOptional] = useState(false)

  const categoryFields   = MEASUREMENT_FIELDS[category] || []
  const defaultKeys      = MEASUREMENT_FIELDS_DEFAULT[category] || []
  const optionalKeys     = MEASUREMENT_FIELDS_OPTIONAL[category] || []
  const fieldLabel       = Object.fromEntries(categoryFields.map(f => [f.key, f.label]))
  const defaultFields    = categoryFields.filter(f => defaultKeys.includes(f.key))
  const optionalFields   = categoryFields.filter(f => optionalKeys.includes(f.key))

  // ── OCR pipeline ─────────────────────────────────────────────────────────
  async function startOcr(mode, sizeHint) {
    setPhase('scanning')
    setProgress(0)
    setShowRawText(false)
    try {
      const processed = await preprocessImageForOcr(imageData, mode)
      const psm = mode === 'full' ? '3' : '6'
      const result = await runOcr(processed, pct => setProgress(pct), { psm })

      if (!result.success) {
        setFailDiag('OCR 엔진 오류')
        setFailureType('error'); setPhase('failed'); return
      }
      const text = result.text || ''
      setRawText(text)

      if (text.trim().length < 5) {
        setFailDiag(`읽은 텍스트: ${text.trim().length}자`)
        setFailureType('no-text'); setPhase('failed'); return
      }
      if (!isLikelySizeChartText(text)) {
        setFailDiag(`치수 키워드 미발견 (${text.trim().length}자 읽음)`)
        setFailureType('no-chart'); setPhase('failed'); return
      }

      const ext = extractMeasurementsFromOcrText(text, category, sizeHint)
      if (ext.type === 'none' || Object.keys(ext.values).length === 0) {
        setFailDiag(`텍스트 파싱 실패 (${text.trim().length}자 읽음)`)
        setFailureType('no-parse'); setPhase('failed'); return
      }

      setExtracted(ext)

      if (ext.type === 'table' && ext.sizeRows?.length > 1) {
        if (sizeHint) setSelectedSize(sizeHint)
        setPhase('size-select')
      } else {
        initReview(ext.values)
        setPhase('review')
      }
    } catch {
      setFailureType('error'); setPhase('failed')
    }
  }

  function initReview(values) {
    const initial = {}
    for (const f of categoryFields) {
      initial[f.key] = values[f.key] !== undefined ? String(values[f.key]) : ''
    }
    setEditValues(initial)
  }

  function initAssisted(prefill = {}) {
    const initial = {}
    for (const f of categoryFields) {
      initial[f.key] = prefill[f.key] !== undefined ? String(prefill[f.key]) : ''
    }
    setEditValues(initial)
    setShowOptional(false)
    setPhase('assisted')
  }

  function handleSizeSelect(sizeRow) {
    setSelectedSize(sizeRow.sizeLabel)
    initReview(sizeRow.values)
    setPhase('review')
  }

  function handleApply() {
    const measurements = {}
    for (const f of categoryFields) {
      const val = parseFloat(editValues[f.key])
      if (!isNaN(val)) measurements[f.key] = val
    }
    onApply(measurements)
  }

  function handleRetry() {
    setPhase('ocr-mode')
    setRawText('')
    setExtracted(null)
    setShowRawText(false)
  }

  function handleBackToMain() {
    setPhase('main')
    setRawText('')
    setExtracted(null)
    setShowRawText(false)
  }

  // Build preview string for a size row: "총장 47.5 · 가슴단면 38"
  function buildPreview(values) {
    return SIZE_PREVIEW_KEYS
      .filter(k => values[k] !== undefined && fieldLabel[k])
      .slice(0, 3)
      .map(k => `${fieldLabel[k]} ${values[k]}`)
      .join(' · ')
  }

  // ── Raw text toggle ──────────────────────────────────────────────────────
  function RawTextToggle({ alwaysShow = false }) {
    if (!alwaysShow && !rawText) return null
    return (
      <div className="ocr-rawtext-wrap">
        <button className="ocr-rawtext-toggle" onClick={() => setShowRawText(v => !v)}>
          인식된 원문 보기
          {rawText ? ` (${rawText.trim().length}자)` : ''}
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round"
            style={{ transform: showRawText ? 'rotate(180deg)' : 'none', transition: 'transform .2s', marginLeft: 4 }}>
            <path d="M2 4 L6 8 L10 4" />
          </svg>
        </button>
        {showRawText && (
          <pre className="ocr-rawtext">
            {rawText.trim() || '— Tesseract가 텍스트를 읽지 못했어요 —'}
          </pre>
        )}
      </div>
    )
  }

  // ── Shared field editor ───────────────────────────────────────────────────
  function FieldEditor({ fields }) {
    return (
      <div className="ocr-fields">
        {fields.map(f => (
          <div key={f.key} className="ocr-field-row">
            <label className="ocr-field-label">{f.label}</label>
            <div className="ocr-field-input-wrap">
              <input
                type="number"
                className="ocr-field-input"
                value={editValues[f.key] || ''}
                onChange={e => setEditValues(v => ({ ...v, [f.key]: e.target.value }))}
                placeholder="—"
                step="0.5"
              />
              <span className="ocr-field-unit">cm</span>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      {/* ── Lightbox ──────────────────────────────────────────────────────── */}
      {showLightbox && imageData && (
        <div className="ocr-lightbox-overlay" onClick={() => setShowLightbox(false)}>
          <img src={imageData} alt="사이즈표 확대" className="ocr-lightbox-img" />
          <button className="ocr-lightbox-close" onClick={() => setShowLightbox(false)}>
            <IconClose />
          </button>
        </div>
      )}

      <div className="ocr-overlay">
        <div className="ocr-panel">

          <div className="ocr-panel-header">
            <span className="ocr-panel-title">사이즈표 입력</span>
            <button className="icon-btn" onClick={onClose}><IconClose /></button>
          </div>

          {/* ── Main ────────────────────────────────────────────────────── */}
          {phase === 'main' && (
            <div className="ocr-main">
              {imageData && (
                <div className="ocr-main-img-wrap" onClick={() => setShowLightbox(true)}>
                  <img src={imageData} alt="사이즈표" className="ocr-main-img" />
                  <div className="ocr-main-img-hint">탭하면 크게 볼 수 있어요</div>
                </div>
              )}

              <div className="ocr-main-actions">
                <button className="btn-primary full-width" onClick={() => initAssisted()}>
                  사이즈표 보면서 입력하기
                </button>
                <button
                  className="ocr-ocr-btn"
                  onClick={() => setPhase('ocr-mode')}
                >
                  자동으로 읽어보기
                  <span className="ocr-ocr-badge">베타</span>
                </button>
                <button className="btn-ghost-sm" onClick={onSaveImageOnly}>
                  이미지 저장만 하기
                </button>
              </div>
            </div>
          )}

          {/* ── Assisted (image + manual fields) ────────────────────────── */}
          {phase === 'assisted' && (
            <div className="ocr-assisted">
              {imageData && (
                <div className="ocr-assisted-img-wrap" onClick={() => setShowLightbox(true)}>
                  <img src={imageData} alt="사이즈표" className="ocr-assisted-img" />
                  <div className="ocr-assisted-img-hint">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <circle cx="6" cy="6" r="4.5" />
                      <path d="M9.5 9.5 L12.5 12.5" />
                      <path d="M6 4 L6 8 M4 6 L8 6" />
                    </svg>
                    탭하면 크게 볼 수 있어요
                  </div>
                </div>
              )}

              <div className="ocr-assisted-body">
                <p className="ocr-subtitle">사이즈표를 보면서 치수를 입력해주세요</p>

                <FieldEditor fields={defaultFields} />

                {optionalFields.length > 0 && (
                  <>
                    <button
                      className="ocr-optional-toggle"
                      onClick={() => setShowOptional(v => !v)}
                    >
                      추가 치수
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"
                        strokeWidth="2" strokeLinecap="round"
                        style={{ transform: showOptional ? 'rotate(180deg)' : 'none', transition: 'transform .2s', marginLeft: 4 }}>
                        <path d="M2 4 L6 8 L10 4" />
                      </svg>
                    </button>
                    {showOptional && <FieldEditor fields={optionalFields} />}
                  </>
                )}

                <button className="btn-primary full-width" style={{ marginTop: 16 }} onClick={handleApply}>
                  적용
                </button>
                <div className="ocr-secondary-actions">
                  <button className="btn-ghost-sm" onClick={handleBackToMain}>
                    <IconRefresh size={14} /> 처음으로
                  </button>
                  <button className="btn-ghost-sm" onClick={onSaveImageOnly}>이미지 저장만 하기</button>
                </div>
              </div>
            </div>
          )}

          {/* ── OCR Mode select ──────────────────────────────────────────── */}
          {phase === 'ocr-mode' && (
            <div className="ocr-mode-select">
              {imageData && (
                <div className="ocr-image-preview">
                  <img src={imageData} alt="사이즈표" />
                </div>
              )}
              <p className="ocr-subtitle">이미지의 어떤 부분을 읽을까요?</p>
              <div className="ocr-mode-btns">
                <button
                  className={`ocr-mode-btn ${ocrMode === 'lowerTable' ? 'selected' : ''}`}
                  onClick={() => setOcrMode('lowerTable')}
                >
                  <span className="ocr-mode-btn-title">
                    표 영역만 읽기
                    <span className="ocr-mode-badge">권장</span>
                  </span>
                  <span className="ocr-mode-btn-desc">아래쪽 55% 영역 · 3× 확대 · 이진화</span>
                </button>
                <button
                  className={`ocr-mode-btn ${ocrMode === 'tableOnly' ? 'selected' : ''}`}
                  onClick={() => setOcrMode('tableOnly')}
                >
                  <span className="ocr-mode-btn-title">표만 확대해서 읽기</span>
                  <span className="ocr-mode-btn-desc">아래쪽 40% 영역 · 4× 확대 · 이진화 — 표가 작을 때</span>
                </button>
                <button
                  className={`ocr-mode-btn ${ocrMode === 'full' ? 'selected' : ''}`}
                  onClick={() => setOcrMode('full')}
                >
                  <span className="ocr-mode-btn-title">전체 이미지 읽기</span>
                  <span className="ocr-mode-btn-desc">이미지 전체 · 3× 확대</span>
                </button>
              </div>
              <button
                className="btn-primary full-width"
                style={{ marginTop: 16 }}
                onClick={() => startOcr(ocrMode, itemSize)}
              >
                읽기 시작
              </button>
              <div className="ocr-secondary-actions" style={{ marginTop: 10 }}>
                <button className="btn-ghost-sm" onClick={handleBackToMain}>
                  <IconRefresh size={14} /> 처음으로
                </button>
                <button className="btn-ghost-sm" onClick={() => initAssisted()}>
                  <IconEdit size={14} /> 직접 입력하기
                </button>
              </div>
            </div>
          )}

          {/* ── Scanning ─────────────────────────────────────────────────── */}
          {phase === 'scanning' && (
            <div className="ocr-scanning">
              <div className="ocr-scanning-bar">
                <div className="ocr-scanning-fill" style={{ width: `${progress}%` }} />
              </div>
              <p className="ocr-scanning-label">
                {progress < 5 ? '이미지 전처리 중...' : `치수 인식 중... ${progress}%`}
              </p>
            </div>
          )}

          {/* ── Size select ──────────────────────────────────────────────── */}
          {phase === 'size-select' && (
            <div className="ocr-size-select">
              <p className="ocr-subtitle">치수표에서 {extracted?.sizeRows?.length}개 사이즈를 읽었어요.</p>
              <p className="ocr-size-question">어떤 사이즈의 치수를 적용할까요?</p>

              <div className="ocr-size-card-list">
                {(extracted?.sizeRows || []).map(row => {
                  const isMatch = row.sizeLabel.toUpperCase() === selectedSize.toUpperCase()
                  const preview = buildPreview(row.values)
                  return (
                    <button
                      key={row.sizeLabel}
                      className={`ocr-size-card ${isMatch ? 'selected' : ''}`}
                      onClick={() => handleSizeSelect(row)}
                    >
                      <span className="ocr-size-card-label">{row.sizeLabel}</span>
                      {preview && <span className="ocr-size-card-preview">{preview}</span>}
                    </button>
                  )
                })}
              </div>

              <RawTextToggle />

              <div className="ocr-secondary-actions" style={{ marginTop: 16 }}>
                <button className="btn-ghost-sm" onClick={handleRetry}><IconRefresh size={14} /> 다시 시도</button>
                <button className="btn-ghost-sm" onClick={() => initAssisted()}><IconEdit size={14} /> 직접 입력하기</button>
              </div>
            </div>
          )}

          {/* ── Review (OCR result editing) ──────────────────────────────── */}
          {phase === 'review' && (
            <div className="ocr-review">
              <p className="ocr-subtitle">치수를 인식했어요.</p>
              <p className="ocr-review-title">인식된 치수를 확인해주세요</p>
              <p className="ocr-review-sub">잘못 인식된 값은 직접 수정한 다음 적용하세요.</p>

              {selectedSize && (
                <div className="ocr-size-tag">
                  <span>사이즈</span>
                  <span className="ocr-size-chip-selected">{selectedSize}</span>
                  {extracted?.sizeRows?.length > 1 && (
                    <button className="ocr-change-size-btn" onClick={() => setPhase('size-select')}>
                      변경
                    </button>
                  )}
                </div>
              )}

              <div className="ocr-fields">
                {categoryFields.map(f => (
                  <div key={f.key} className="ocr-field-row">
                    <label className="ocr-field-label">{f.label}</label>
                    <div className="ocr-field-input-wrap">
                      <input
                        type="number"
                        className="ocr-field-input"
                        value={editValues[f.key] || ''}
                        onChange={e => setEditValues(v => ({ ...v, [f.key]: e.target.value }))}
                        placeholder="—"
                        step="0.5"
                      />
                      <span className="ocr-field-unit">cm</span>
                    </div>
                  </div>
                ))}
              </div>

              <RawTextToggle />

              <button className="btn-primary full-width" style={{ marginTop: 16 }} onClick={handleApply}>
                적용
              </button>
              <div className="ocr-secondary-actions">
                <button className="btn-ghost-sm" onClick={handleRetry}><IconRefresh size={14} /> 다시 시도</button>
                <button className="btn-ghost-sm" onClick={() => initAssisted()}><IconEdit size={14} /> 직접 입력하기</button>
                <button className="btn-ghost-sm" onClick={onSaveImageOnly}>이미지 저장만 하기</button>
              </div>
            </div>
          )}

          {/* ── Failed ───────────────────────────────────────────────────── */}
          {phase === 'failed' && (
            <div className="ocr-failed">
              <div className="ocr-failed-icon">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#9CA3AF" strokeWidth="2">
                  <circle cx="20" cy="20" r="16" />
                  <path d="M20 12 L20 22 M20 27 L20 28" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
              <p className="ocr-failed-msg">자동 인식은 어려웠어요.</p>
              <p className="ocr-failed-sub">
                사이즈표 이미지는 저장해둘게요. 사이즈표를 보면서 필요한 치수만 직접 입력할 수 있어요.
              </p>
              {failDiag && <p className="ocr-fail-diag">{FAILURE_MESSAGES[failureType]} ({failDiag})</p>}

              <RawTextToggle alwaysShow />

              <div className="ocr-failed-actions">
                <button className="btn-primary full-width" onClick={() => initAssisted()}>
                  사이즈표 보면서 입력하기
                </button>
                <div className="ocr-secondary-actions" style={{ marginTop: 8 }}>
                  <button className="btn-ghost-sm" onClick={handleRetry}><IconRefresh size={14} /> 다시 읽어보기</button>
                  <button className="btn-ghost-sm" onClick={onSaveImageOnly}>이미지 저장만 하기</button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  )
}
