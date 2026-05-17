import React, { useState, useRef, useEffect } from 'react'
import { CATEGORY_LABEL_MAP, MEASUREMENT_FIELDS, PREVIEW_FIELDS } from '../lib/measurements'
import { deleteItem } from '../lib/storage'
import { IconBell, IconSearch, IconHome, IconCompare, IconStats, IconSettings, IconDots, CategoryIcon } from './Icons'

const TABS = ['전체', '상의', '하의', '아우터', '원피스', '신발', '가방', '액세서리']
const TAB_TO_CATEGORY = {
  '상의': 'top', '하의': 'bottom', '아우터': 'outer',
  '원피스': 'dress', '신발': 'shoes', '가방': 'bag', '액세서리': 'accessory',
}
const CATEGORY_ORDER = ['top', 'bottom', 'outer', 'dress', 'shoes', 'bag', 'accessory']

export default function HomeScreen({ items, onAddItem, onItemClick, onItemEdit, onCompare, onItemsChange, activeNav, setActiveNav }) {
  const [activeTab, setActiveTab] = useState('전체')
  const [openMenuId, setOpenMenuId] = useState(null)

  const filteredItems = activeTab === '전체'
    ? items
    : items.filter(item => item.category === TAB_TO_CATEGORY[activeTab])

  const grouped = {}
  for (const cat of CATEGORY_ORDER) {
    const catItems = filteredItems.filter(i => i.category === cat)
    if (catItems.length > 0) grouped[cat] = catItems
  }

  const addLabel = activeTab === '전체' ? '+ 내 옷 추가' : `+ ${activeTab} 추가`
  const addCategory = TAB_TO_CATEGORY[activeTab] || 'top'

  function handleDelete(id) {
    if (window.confirm('이 옷 정보를 삭제할까요?\n삭제하면 되돌릴 수 없어요.')) {
      deleteItem(id)
      onItemsChange()
    }
  }

  // Close menu on outside click
  useEffect(() => {
    if (!openMenuId) return
    function handleClick() { setOpenMenuId(null) }
    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [openMenuId])

  return (
    <div className="screen home-screen">
      <header className="home-header">
        <div className="home-brand">FitMatch</div>
        <div className="home-header-actions">
          <button className="icon-btn"><IconBell /></button>
          <button className="icon-btn"><IconSearch /></button>
        </div>
      </header>

      <div className="tab-bar-wrap">
        <div className="tab-bar">
          {TABS.map(tab => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <main className="home-content">
        {items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#D1D5DB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                {/* Hanger arms + bottom bar */}
                <path d="M10 44 L32 26 L54 44 L10 44" />
                {/* Hook: stem up, then arc curving right */}
                <path d="M32 26 L32 18 C32 10 42 10 42 18" />
              </svg>
            </div>
            <div className="empty-title">저장된 옷이 없어요</div>
            <div className="empty-desc">아래 버튼으로 첫 번째 옷을 등록해보세요.</div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="empty-state">
            <div className="empty-title">이 카테고리에 옷이 없어요</div>
          </div>
        ) : activeTab === '전체' ? (
          Object.entries(grouped).map(([cat, catItems]) => (
            <section key={cat} className="category-section">
              <div className="category-section-header">
                <span className="category-section-title">{CATEGORY_LABEL_MAP[cat]}</span>
                <span className="category-section-count">{catItems.length}개 &rsaquo;</span>
              </div>
              {catItems.map(item => (
                <ItemCard
                  key={item.id}
                  item={item}
                  onItemClick={onItemClick}
                  onItemEdit={onItemEdit}
                  onDelete={handleDelete}
                  openMenuId={openMenuId}
                  setOpenMenuId={setOpenMenuId}
                />
              ))}
            </section>
          ))
        ) : (
          filteredItems.map(item => (
            <ItemCard
              key={item.id}
              item={item}
              onItemClick={onItemClick}
              onItemEdit={onItemEdit}
              onDelete={handleDelete}
              openMenuId={openMenuId}
              setOpenMenuId={setOpenMenuId}
            />
          ))
        )}
      </main>

      <div className="add-item-bar">
        <button className="btn-primary full-width" onClick={() => onAddItem(addCategory)}>{addLabel}</button>
      </div>

      <nav className="bottom-nav">
        <button className={`nav-btn ${activeNav === 'home' ? 'active' : ''}`} onClick={() => setActiveNav('home')}>
          <IconHome />
          <span>홈</span>
        </button>
        <button className={`nav-btn ${activeNav === 'compare' ? 'active' : ''}`} onClick={() => { setActiveNav('compare'); onCompare() }}>
          <IconCompare />
          <span>비교하기</span>
        </button>
        <button className={`nav-btn`}>
          <IconStats />
          <span>통계</span>
        </button>
        <button className={`nav-btn`}>
          <IconSettings />
          <span>설정</span>
        </button>
      </nav>
    </div>
  )
}

function ItemCard({ item, onItemClick, onItemEdit, onDelete, openMenuId, setOpenMenuId }) {
  const fields = MEASUREMENT_FIELDS[item.category] || []
  const previewKeys = PREVIEW_FIELDS[item.category] || []
  const previewFields = previewKeys
    .map(key => fields.find(f => f.key === key))
    .filter(Boolean)
    .filter(f => item.measurements?.[f.key] != null && item.measurements[f.key] !== '')

  return (
    <div className="item-card" onClick={() => onItemClick(item)}>
      <div className="item-card-photo">
        {item.photoData ? (
          <img src={item.photoData} alt={item.name} />
        ) : (
          <div className="item-photo-placeholder">
            <CategoryIcon category={item.category} size={28} />
          </div>
        )}
      </div>

      <div className="item-card-info">
        <div className="item-card-name">{item.name}</div>
        <div className="item-card-meta">
          {item.brand && <span>{item.brand}</span>}
          {item.size && <span className="item-size-badge">{item.size}</span>}
          {item.purchaseSource && <span>{item.purchaseSource}</span>}
        </div>
        <div className="item-card-measurements">
          {previewFields.map(f => (
            <span key={f.key} className="measure-chip">
              {f.label} {item.measurements[f.key]}cm
            </span>
          ))}
        </div>
      </div>

      <div
        className="item-card-menu"
        onClick={e => { e.stopPropagation(); setOpenMenuId(openMenuId === item.id ? null : item.id) }}
      >
        <IconDots />
        {openMenuId === item.id && (
          <div className="dropdown-menu" onClick={e => e.stopPropagation()}>
            <button onClick={() => { setOpenMenuId(null); onItemClick(item) }}>상세 보기</button>
            <button onClick={() => { setOpenMenuId(null); onItemEdit(item) }}>바로 수정</button>
            <button className="danger" onClick={() => { setOpenMenuId(null); onDelete(item.id) }}>삭제</button>
          </div>
        )}
      </div>
    </div>
  )
}
