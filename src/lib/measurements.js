export const CATEGORIES = [
  { id: 'top',       label: '상의' },
  { id: 'bottom',    label: '하의' },
  { id: 'outer',     label: '아우터' },
  { id: 'dress',     label: '원피스' },
  { id: 'shoes',     label: '신발' },
  { id: 'bag',       label: '가방' },
  { id: 'accessory', label: '액세서리' },
]

export const CATEGORY_LABEL_MAP = {
  top:       '상의',
  bottom:    '하의',
  outer:     '아우터',
  dress:     '원피스',
  shoes:     '신발',
  bag:       '가방',
  accessory: '액세서리',
}

export const LABEL_TO_CATEGORY = {
  '상의': 'top', '하의': 'bottom', '아우터': 'outer',
  '원피스': 'dress', '신발': 'shoes', '가방': 'bag', '액세서리': 'accessory',
}

// Full field list — used in Detail, Compare, Home
export const MEASUREMENT_FIELDS = {
  top: [
    { key: 'shoulder',    label: '어깨너비' },
    { key: 'chest',       label: '가슴단면' },
    { key: 'sleeve',      label: '소매길이' },
    { key: 'length',      label: '총장' },
    { key: 'armhole',     label: '암홀' },
    { key: 'sleeveWidth', label: '소매단면' },
    { key: 'hem',         label: '밑단' },
  ],
  bottom: [
    { key: 'waist',  label: '허리단면' },
    { key: 'hip',    label: '엉덩이단면' },
    { key: 'thigh',  label: '허벅지단면' },
    { key: 'rise',   label: '밑위' },
    { key: 'hem',    label: '밑단' },
    { key: 'length', label: '총장' },
  ],
  outer: [
    { key: 'shoulder', label: '어깨너비' },
    { key: 'chest',    label: '가슴단면' },
    { key: 'sleeve',   label: '소매길이' },
    { key: 'length',   label: '총장' },
    { key: 'armhole',  label: '암홀' },
    { key: 'hem',      label: '밑단' },
  ],
  dress: [
    { key: 'shoulder', label: '어깨너비' },
    { key: 'chest',    label: '가슴단면' },
    { key: 'waist',    label: '허리단면' },
    { key: 'hip',      label: '엉덩이단면' },
    { key: 'sleeve',   label: '소매길이' },
    { key: 'length',   label: '총장' },
  ],
  shoes: [
    { key: 'size',       label: '사이즈' },
    { key: 'footLength', label: '발길이' },
    { key: 'width',      label: '발볼' },
  ],
  bag: [
    { key: 'width',       label: '가로' },
    { key: 'height',      label: '세로' },
    { key: 'depth',       label: '폭' },
    { key: 'strapLength', label: '스트랩길이' },
  ],
  accessory: [
    { key: 'length', label: '길이' },
    { key: 'width',  label: '폭' },
    { key: 'size',   label: '사이즈' },
  ],
}

// Keys shown by default in the 치수 section
export const MEASUREMENT_FIELDS_DEFAULT = {
  top:       ['chest', 'length'],
  bottom:    ['waist', 'length'],
  outer:     ['chest', 'length'],
  dress:     ['chest', 'waist', 'length'],
  shoes:     ['size'],
  bag:       ['width', 'height', 'depth'],
  accessory: ['size', 'length'],
}

// Keys hidden under 추가 치수
export const MEASUREMENT_FIELDS_OPTIONAL = {
  top:       ['shoulder', 'sleeve', 'armhole', 'sleeveWidth', 'hem'],
  bottom:    ['hip', 'thigh', 'rise', 'hem'],
  outer:     ['shoulder', 'sleeve', 'armhole', 'hem'],
  dress:     ['shoulder', 'hip', 'sleeve'],
  shoes:     ['footLength', 'width'],
  bag:       ['strapLength'],
  accessory: ['width'],
}

// Size chips per category
export const CATEGORY_SIZE_CHIPS = {
  top:       ['XS', 'S', 'M', 'L', 'XL', 'FREE', '직접입력'],
  bottom:    ['24', '25', '26', '27', '28', '29', '30', 'S', 'M', 'L', '직접입력'],
  outer:     ['XS', 'S', 'M', 'L', 'XL', 'FREE', '직접입력'],
  dress:     ['XS', 'S', 'M', 'L', 'XL', 'FREE', '직접입력'],
  shoes:     ['220', '225', '230', '235', '240', '245', '250', '직접입력'],
  bag:       ['FREE', '직접입력'],
  accessory: ['FREE', '직접입력'],
}

// Purchase source chips
export const PURCHASE_SOURCE_CHIPS = [
  '무신사', '29CM', 'W컨셉', '네이버쇼핑', '에이블리', '지그재그', '쿠팡', '직접입력',
]

// Quick-tag chips (fit/usage shortcuts)
export const QUICK_TAGS = [
  '정사이즈', '작음', '큼', '편함', '불편함', '자주 입음', '가끔 입음', '안 입음',
]

// Helper text shown above measurement grid
export const CATEGORY_HELPER_TEXT = {
  top:       '사이즈표 사진을 올리면 가슴단면과 총장을 먼저 읽어볼게요.',
  bottom:    '허리단면과 총장만 입력해도 비교할 수 있어요.',
  outer:     '사이즈표 사진을 올리면 가슴단면과 총장을 먼저 읽어볼게요.',
  dress:     '가슴단면, 허리단면, 총장 순서로 입력해주세요.',
  shoes:     '신발 사이즈만 입력해도 비교할 수 있어요.',
  bag:       '가로·세로·폭만 입력해도 비교할 수 있어요.',
  accessory: '사이즈 또는 길이만 입력해도 비교할 수 있어요.',
}

// Material / fit chips (used inside 소재 & 착용감)
export const MATERIAL_OPTIONS = ['면', '린넨', '데님', '울', '니트', '폴리에스터', '가죽', '기타']
export const FIT_OPTIONS      = ['타이트', '보통', '여유로움', '루즈']
export const OCCASION_OPTIONS = ['캐주얼', '오피스', '데이트', '스포츠', '외출', '홈웨어']
export const SEASON_OPTIONS   = ['봄', '여름', '가을', '겨울', '사계절']

// Card preview field keys per category
export const PREVIEW_FIELDS = {
  top:       ['chest', 'length'],
  bottom:    ['waist', 'length'],
  outer:     ['chest', 'length'],
  dress:     ['chest', 'length'],
  shoes:     ['size', 'footLength'],
  bag:       ['width', 'height'],
  accessory: ['length', 'size'],
}
