import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { ORDER_TYPE_LABELS, STATUS_LABELS, STATUS_ORDER, money } from '../data'

function elapsed(createdAt: number, now: number): string {
  const mins = Math.floor((now - createdAt) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min`
  return `${Math.floor(mins / 60)}h ${mins % 60}m`
}

export default function Kitchen() {
  const store = useStore()
  const [, setNow] = useState(Date.now())

  // Auto-refresh the elapsed timers every 30 seconds.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])

  const active = store.orders.filter((o) => o.status !== 'served')
  const done = store.orders.filter((o) => o.status === 'served').slice(0, 5)

  function advance(id: number, status: string) {
    const idx = STATUS_ORDER.indexOf(status as (typeof STATUS_ORDER)[number])
    if (idx < STATUS_ORDER.length - 1) {
      store.updateOrder(id, { status: STATUS_ORDER[idx + 1] })
    }
  }

  return (
    <div>
      <div className="row space-between mb">
        <h2 style={{ fontSize: 18 }}>Kitchen Display (KDS)</h2>
        <span className="pill new">{active.length} active</span>
      </div>

      {active.length === 0 && (
        <div className="card"><div className="empty"><div className="big">👨‍🍳</div><p>কিচেনে কোনো অর্ডার নেই। নতুন অর্ডার এলে এখানে দেখাবে।</p></div></div>
      )}

      <div className="kds-grid">
        {active.map((o) => (
          <div key={o.id} className={`kds-card ${o.status}`}>
            <div className="row space-between">
              <strong style={{ fontSize: 17 }}>Order #{o.id}</strong>
              <span className="timer">⏱ {elapsed(o.createdAt, Date.now())}</span>
            </div>
            <div className="muted" style={{ fontSize: 13, margin: '4px 0 8px' }}>
              {ORDER_TYPE_LABELS[o.type]}{o.tableId ? ` · ${o.tableId}` : ''}{o.source === 'qr' ? ' · QR Order' : ''} ·{' '}
              {new Date(o.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </div>
            {o.items.map((it) => (
              <div className="kds-item" key={it.dishId}>
                <span><strong>× {it.qty}</strong> {it.name}</span>
                <span className="muted">{money(it.price * it.qty)}</span>
              </div>
            ))}
            <div className="row space-between mt">
              <span className={`pill ${o.status}`}>{STATUS_LABELS[o.status]}</span>
              <button className="btn sm" onClick={() => advance(o.id, o.status)}>
                {o.status === 'ready' ? 'Mark Served' : `Start ${STATUS_LABELS[STATUS_ORDER[STATUS_ORDER.indexOf(o.status) + 1]]}`}
              </button>
            </div>
          </div>
        ))}
      </div>

      {done.length > 0 && (
        <div className="card mt">
          <h3>সদ্য Served</h3>
          {done.map((o) => (
            <div key={o.id} className="sum-row">
              <span>Order #{o.id} — {o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')}</span>
              <span>{money(o.total)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
