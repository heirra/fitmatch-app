import React, { useState } from 'react'
import { CATEGORY_LABEL_MAP, MEASUREMENT_FIELDS } from '../lib/measurements'
import { deleteItem } from '../lib/storage'
import { IconChevronLeft, IconEdit, IconTrash, CategoryIcon } from './Icons'

export default function ItemDetailScreen({ item, onEdit, onDelete, onBack }) {
  const [imageView, setImageView] = useState(null)
  const fields      = MEASUREMENT_FIELDS[item.category] || []
  const filledFields = fields.filter(f => item.measurements?.[f.key] != null && item.measurements[f.key] !== '')

  function handleDelete() {
    if (window.confirm('이 옷 정보를 삭제할까요?\n삭제하면 되돌릴 수 없어요.')) {
      deleteItem(item.id)
      onDelete()
    }
  }

  function quickTagValues(qt) {
    if (!qt) return []
    if (Array.isArray(qt)) return qt
    return Object.values(qt).filter(Boolean)
  }
  const qtValues = quickTagValues(item.quickTags)

  const hasMeta = item.fit || (item.materials?.length) || (item.occasions?.length) || (item.seasons?.length) || (item.tags?.length) || qtValues.length > 0 || item.purchaseSource || item.productUrl || item.memo

  return (
    <div className="screen detail-screen">
      {imageView && (
        <div className="image-lightbox" onClick={() => setImageView(null)}>
          <img src={imageView} alt="이미지" />
          <button className="lightbox-close" onClick={() => setImageView(null)}>✕</button>
        </div>
      )}

      <header className="screen-header">
        <button className="icon-btn" onClick={onBack}><IconChevronLeft /></button>
        <h1 className="screen-title">상세 정보</h1>
        <div className="screen-header-actions">
          <button className="icon-btn" onClick={() => onEdit(item)}><IconEdit size={18} /></button>
          <button className="icon-btn danger-icon" onClick={handleDelete}><IconTrash size={18} /></button>
        </div>
      </header>

      <div className="detail-body">

        {/* Hero photo */}
        <div className="detail-hero">
          {item.photoData ? (
            <img src={item.photoData} alt={item.name} className="detail-hero-img" onClick={() => setImageView(item.photoData)} />
          ) : (
            <div className="detail-hero-placeholder"><CategoryIcon category={item.category} size={56} /></div>
          )}
        </div>

        {/* Identity */}
        <div className="detail-card">
          <div className="detail-category-badge">{CATEGORY_LABEL_MAP[item.category]}</div>
          <div className="detail-name">{item.name}</div>
          <div className="detail-meta-row">
            {item.brand && <span className="detail-brand">{item.brand}</span>}
            {item.size  && <span className="detail-size-badge">{item.size}</span>}
          </div>
        </div>

        {/* Measurements */}
        {filledFields.length > 0 && (
          <div className="detail-card">
            <div className="detail-card-title">치수</div>
            <div className="detail-measurements">
              {filledFields.map(f => (
                <div key={f.key} className="detail-measure-row">
                  <span className="detail-measure-label">{f.label}</span>
                  <span className="detail-measure-value">{item.measurements[f.key]} cm</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Size chart image */}
        {item.sizeChartData && (
          <div className="detail-card">
            <div className="detail-card-title">사이즈표 사진</div>
            <img src={item.sizeChartData} alt="사이즈표" className="detail-chart-img" onClick={() => setImageView(item.sizeChartData)} />
            <button className="detail-chart-view-btn" onClick={() => setImageView(item.sizeChartData)}>
              사이즈표 보기
            </button>
          </div>
        )}

        {/* Optional meta: fit, material, occasion, season, tags, memo */}
        {hasMeta && (
          <div className="detail-card detail-meta-card">
            {item.purchaseSource && (
              <div className="detail-meta-row-item">
                <span className="detail-meta-key">구매처</span>
                <span className="detail-meta-chip">{item.purchaseSource}</span>
              </div>
            )}
            {item.productUrl && (
              <div className="detail-meta-row-item">
                <span className="detail-meta-key">링크</span>
                <a href={item.productUrl} target="_blank" rel="noopener noreferrer"
                  className="detail-product-link">
                  상품 링크 열기 ↗
                </a>
              </div>
            )}
            {qtValues.length > 0 && (
              <div className="detail-meta-row-item">
                <span className="detail-meta-key">태그</span>
                <div className="detail-chip-list">
                  {qtValues.map(v => <span key={v} className="detail-meta-chip tag">{v}</span>)}
                </div>
              </div>
            )}
            {item.fit && (
              <div className="detail-meta-row-item">
                <span className="detail-meta-key">핏</span>
                <span className="detail-meta-chip selected">{item.fit}</span>
              </div>
            )}
            {item.materials?.length > 0 && (
              <div className="detail-meta-row-item">
                <span className="detail-meta-key">소재</span>
                <div className="detail-chip-list">
                  {item.materials.map(v => <span key={v} className="detail-meta-chip">{v}</span>)}
                </div>
              </div>
            )}
            {item.occasions?.length > 0 && (
              <div className="detail-meta-row-item">
                <span className="detail-meta-key">상황</span>
                <div className="detail-chip-list">
                  {item.occasions.map(v => <span key={v} className="detail-meta-chip">{v}</span>)}
                </div>
              </div>
            )}
            {item.seasons?.length > 0 && (
              <div className="detail-meta-row-item">
                <span className="detail-meta-key">시즌</span>
                <div className="detail-chip-list">
                  {item.seasons.map(v => <span key={v} className="detail-meta-chip">{v}</span>)}
                </div>
              </div>
            )}
            {item.tags?.length > 0 && (
              <div className="detail-meta-row-item">
                <span className="detail-meta-key">태그</span>
                <div className="detail-chip-list">
                  {item.tags.map(v => <span key={v} className="detail-meta-chip tag">{v}</span>)}
                </div>
              </div>
            )}
            {item.memo && (
              <div className="detail-meta-row-item detail-memo-row">
                <span className="detail-meta-key">메모</span>
                <p className="detail-memo">{item.memo}</p>
              </div>
            )}
          </div>
        )}

        <div className="detail-actions">
          <button className="btn-primary full-width" onClick={() => onEdit(item)}>수정하기</button>
          <button className="btn-danger full-width" onClick={handleDelete}>삭제하기</button>
        </div>
      </div>
    </div>
  )
}
