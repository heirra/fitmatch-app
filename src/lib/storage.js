const STORAGE_KEY = 'fitmatch_items'

export function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveItems(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch (e) {
    console.warn('localStorage write failed', e)
  }
}

export function addItem(item) {
  const items = loadItems()
  const newItem = {
    ...item,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  items.push(newItem)
  saveItems(items)
  return newItem
}

export function updateItem(id, updates) {
  const items = loadItems()
  const idx = items.findIndex(i => i.id === id)
  if (idx !== -1) {
    items[idx] = { ...items[idx], ...updates, updatedAt: new Date().toISOString() }
    saveItems(items)
    return items[idx]
  }
  return null
}

export function deleteItem(id) {
  const items = loadItems()
  saveItems(items.filter(i => i.id !== id))
}
