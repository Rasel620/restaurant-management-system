import { useState } from 'react'
import { useStore } from './store'
import POS from './screens/POS'
import Orders from './screens/Orders'
import Kitchen from './screens/Kitchen'
import Tables from './screens/Tables'
import GuestMenu from './screens/GuestMenu'
import Manage from './screens/Manage'
import Inventory from './screens/Inventory'
import Customers from './screens/Customers'
import Staff from './screens/Staff'
import { money } from './data'

type Tab = 'pos' | 'orders' | 'kitchen' | 'tables' | 'stock' | 'customers' | 'staff' | 'manage'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'pos', label: 'POS', icon: '🧾' },
  { id: 'orders', label: 'Orders', icon: '📋' },
  { id: 'kitchen', label: 'Kitchen', icon: '👨‍🍳' },
  { id: 'tables', label: 'Tables', icon: '🪑' },
  { id: 'stock', label: 'Stock', icon: '📦' },
  { id: 'customers', label: 'Customers', icon: '👥' },
  { id: 'staff', label: 'Staff', icon: '👨‍💼' },
  { id: 'manage', label: 'Manage', icon: '⚙️' },
]

function guestParams(): { guest: boolean; table: string } {
  const p = new URLSearchParams(window.location.search)
  return { guest: p.get('guest') === '1', table: p.get('table') ?? '' }
}

export default function App() {
  const store = useStore()
  const [tab, setTab] = useState<Tab>('pos')
  const { guest, table } = guestParams()

  const todaySales = store.orders
    .filter((o) => o.paid && o.createdAt >= new Date().setHours(0, 0, 0, 0))
    .reduce((s, o) => s + o.total, 0)
  const activeKitchen = store.orders.filter((o) => o.status === 'new' || o.status === 'preparing').length
  const lowStock = store.ingredients.filter((i) => i.stock <= i.threshold).length

  if (guest) {
    return (
      <div className="app">
        <header className="app-header">
          <div>
            <h1>{store.settings.restaurantName}</h1>
            <div className="sub">QR Menu — নিজে অর্ডার করুন</div>
          </div>
        </header>
        <main className="main">
          <GuestMenu tableId={table} />
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>{store.settings.restaurantName}</h1>
          <div className="sub">Restaurant POS · KDS · QR Menu</div>
        </div>
        <div className="today">আজকের বিক্রি {money(todaySales)}</div>
      </header>

      <main className="main">
        {tab === 'pos' && <POS />}
        {tab === 'orders' && <Orders />}
        {tab === 'kitchen' && <Kitchen />}
        {tab === 'tables' && <Tables />}
        {tab === 'stock' && <Inventory />}
        {tab === 'customers' && <Customers />}
        {tab === 'staff' && <Staff />}
        {tab === 'manage' && <Manage />}
      </main>

      <nav className="bottom-nav">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            <span className="ic">{t.icon}</span>
            {t.label}
            {t.id === 'kitchen' && activeKitchen > 0 && <span className="badge">{activeKitchen}</span>}
            {t.id === 'stock' && lowStock > 0 && <span className="badge">{lowStock}</span>}
          </button>
        ))}
      </nav>
    </div>
  )
}
