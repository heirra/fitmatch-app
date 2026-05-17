import React, { useState, useEffect } from 'react'
import HomeScreen from './components/HomeScreen'
import AddItemScreen from './components/AddItemScreen'
import ItemDetailScreen from './components/ItemDetailScreen'
import CompareScreen from './components/CompareScreen'
import { loadItems } from './lib/storage'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [items, setItems] = useState([])
  const [selectedItem, setSelectedItem] = useState(null)
  const [editItem, setEditItem] = useState(null)
  const [activeNav, setActiveNav] = useState('home')
  const [initialCategory, setInitialCategory] = useState('top')

  useEffect(() => {
    setItems(loadItems())
  }, [])

  function refreshItems() {
    setItems(loadItems())
  }

  function goHome() {
    setScreen('home')
    setSelectedItem(null)
    setEditItem(null)
    setActiveNav('home')
    refreshItems()
  }

  function goAdd(catId = 'top') {
    setEditItem(null)
    setInitialCategory(catId)
    setScreen('add')
  }

  function goDetail(item) {
    setSelectedItem(item)
    setScreen('detail')
  }

  function goEdit(item) {
    setEditItem(item)
    setInitialCategory(item.category)
    setScreen('add')
  }

  function goCompare() {
    setScreen('compare')
    setActiveNav('compare')
  }

  return (
    <div className="app-root">
      {screen === 'home' && (
        <HomeScreen
          items={items}
          onAddItem={goAdd}
          onItemClick={goDetail}
          onItemEdit={goEdit}
          onCompare={goCompare}
          onItemsChange={refreshItems}
          activeNav={activeNav}
          setActiveNav={setActiveNav}
        />
      )}
      {screen === 'add' && (
        <AddItemScreen
          editItem={editItem}
          initialCategory={initialCategory}
          onSave={goHome}
          onCancel={goHome}
        />
      )}
      {screen === 'detail' && selectedItem && (
        <ItemDetailScreen
          item={selectedItem}
          onEdit={goEdit}
          onDelete={goHome}
          onBack={goHome}
        />
      )}
      {screen === 'compare' && (
        <CompareScreen
          items={items}
          onBack={goHome}
          onItemsChange={refreshItems}
        />
      )}
    </div>
  )
}
