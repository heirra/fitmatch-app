// ── Category icons ────────────────────────────────────────────────────────────
// All icons: 28×28 viewbox, strokeWidth 1.8, round caps & joins, no fill

export function IconTop({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* T-shirt: round neck, balanced shoulders, short sleeves */}
      <path d="M11 5 Q14 3 17 5 L22 8 L21 13 L18 11 L18 24 L10 24 L10 11 L7 13 L6 8 Z" />
    </svg>
  )
}

export function IconBottom({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* Pants: waistband + two wide legs with clear crotch split */}
      <rect x="8" y="4" width="12" height="4" rx="1.5" />
      <path d="M8 8 L7 25 L13 25 L14 16 L15 25 L21 25 L20 8" />
    </svg>
  )
}

export function IconOuter({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* Jacket: long sleeves, slightly wider, front placket line */}
      <path d="M11 5 Q14 3 17 5 L23 7 L22 19 L18 17 L18 25 L10 25 L10 17 L6 19 L5 7 Z" />
      <path d="M14 5 L14 25" strokeWidth="1.2" />
    </svg>
  )
}

export function IconDress({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* Dress: narrow bust, A-line skirt that widens to hem */}
      <path d="M11 4 Q14 2 17 4 L20 6 L19 10 L17 10 Q22 18 22 26 L6 26 Q6 18 11 10 L9 10 L8 6 Z" />
    </svg>
  )
}

export function IconShoes({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* Shoe side profile: heel, tongue, toe box, sole */}
      <path d="M5 21 L5 14 Q5 9 9 9 L14 7 Q18 5 21 8 Q24 11 23 16 Q23 20 21 21 Z" />
      <path d="M5 21 Q13 23 21 21" strokeWidth="1.4" />
    </svg>
  )
}

export function IconBag({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* Bag: arc handle + rounded rectangular body */}
      <path d="M11 10 Q11 6 14 6 Q17 6 17 10" />
      <rect x="5" y="10" width="18" height="14" rx="3" />
    </svg>
  )
}

export function IconAccessory({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* Pendant necklace: U-shaped chain + small pendant circle */}
      <path d="M8 6 Q7 17 14 20 Q21 17 20 6" />
      <circle cx="14" cy="23" r="2.5" />
    </svg>
  )
}

// ── Navigation icons ──────────────────────────────────────────────────────────

export function IconHome({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9.5 L11 3 L19 9.5 L19 19 L14 19 L14 14 L8 14 L8 19 L3 19 Z" />
    </svg>
  )
}

export function IconCompare({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 3 L11 19" />
      <path d="M5 7 L11 3 L17 7" />
      <path d="M5 15 L11 19 L17 15" />
      <rect x="3" y="8" width="5" height="6" rx="1" />
      <rect x="14" y="8" width="5" height="6" rx="1" />
    </svg>
  )
}

export function IconStats({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 19 L19 19" />
      <rect x="4" y="12" width="4" height="7" rx="1" />
      <rect x="9" y="8" width="4" height="11" rx="1" />
      <rect x="14" y="4" width="4" height="15" rx="1" />
    </svg>
  )
}

export function IconSettings({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="3" />
      <path d="M11 3 L11 5 M19 11 L17 11 M11 19 L11 17 M3 11 L5 11 M16.95 5.05 L15.54 6.46 M16.95 16.95 L15.54 15.54 M5.05 16.95 L6.46 15.54 M5.05 5.05 L6.46 6.46" />
    </svg>
  )
}

export function IconBell({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2 Q13 2 14 5 L15 13 L5 13 L6 5 Q7 2 10 2 Z" />
      <path d="M8 13 Q8 15 10 15 Q12 15 12 13" />
    </svg>
  )
}

export function IconSearch({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="9" r="5.5" />
      <path d="M13.5 13.5 L17 17" />
    </svg>
  )
}

export function IconChevronLeft({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 4 L7 10 L13 16" />
    </svg>
  )
}

export function IconClose({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M4 4 L16 16 M16 4 L4 16" />
    </svg>
  )
}

export function IconCamera({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 4 L7 2 L11 2 L12 4 L15 4 Q16 4 16 5 L16 14 Q16 15 15 15 L3 15 Q2 15 2 14 L2 5 Q2 4 3 4 Z" />
      <circle cx="9" cy="10" r="2.5" />
    </svg>
  )
}

export function IconRefresh({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 8 A5 5 0 1 1 10 3.5" />
      <path d="M10 2 L10 4.5 L12.5 4.5" />
    </svg>
  )
}

export function IconEdit({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2 L14 6 L6 14 L2 14 L2 10 Z" />
      <path d="M9 3 L13 7" />
    </svg>
  )
}

export function IconSave({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 2 L13 2 L14 3 L14 13 L2 13 L2 3 Z" />
      <path d="M5 2 L5 6 L11 6 L11 2" />
      <rect x="4" y="8" width="8" height="5" />
    </svg>
  )
}

export function IconDots({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="currentColor">
      <circle cx="9" cy="4" r="1.5" />
      <circle cx="9" cy="9" r="1.5" />
      <circle cx="9" cy="14" r="1.5" />
    </svg>
  )
}

export function IconTrash({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 4 L14 4" />
      <path d="M5 4 L5 2 L11 2 L11 4" />
      <path d="M3 4 L4 14 L12 14 L13 4" />
      <path d="M6 7 L6 11 M10 7 L10 11" />
    </svg>
  )
}

// ── Category icon map ─────────────────────────────────────────────────────────

const CATEGORY_ICONS = {
  top:       IconTop,
  bottom:    IconBottom,
  outer:     IconOuter,
  dress:     IconDress,
  shoes:     IconShoes,
  bag:       IconBag,
  accessory: IconAccessory,
}

export function CategoryIcon({ category, size = 28 }) {
  const Comp = CATEGORY_ICONS[category]
  return Comp ? <Comp size={size} /> : null
}
