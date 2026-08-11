import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar.jsx'
import Dashboard from './components/Dashboard.jsx'
import Inventory from './pages/Inventory.jsx'
import Money from './pages/Money.jsx'
import Assets from './pages/Assets.jsx'
import Clothes from './pages/Clothes.jsx'
import Expiry from './pages/Expiry.jsx'
import Anniversaries from './pages/Anniversaries.jsx'
import Settings from './pages/Settings.jsx'
import { subscribe, getData } from './store.js'

const pages = {
  dashboard: Dashboard,
  inventory: Inventory,
  money: Money,
  assets: Assets,
  clothes: Clothes,
  expiry: Expiry,
  anniversaries: Anniversaries,
  settings: Settings,
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [data, setData] = useState(getData())

  useEffect(() => {
    return subscribe(setData)
  }, [])

  const PageComponent = pages[page] || Dashboard

  return (
    <div className="app">
      <Sidebar active={page} onChange={setPage} />
      <main className="main">
        <div className="content">
          <PageComponent data={data} />
        </div>
      </main>
    </div>
  )
}
