import { useMemo, useState } from 'react'
import { useStore } from '../store'
import type { Order, PaymentMethod } from '../types'
import { ORDER_TYPE_LABELS, PAYMENT_LABELS, STATUS_LABELS, STATUS_ORDER, money } from '../data'
import Receipt from '../components/Receipt'

export default function Orders() {
  const store = useStore()
  const { orders, settings } = store
  const [payFor, setPayFor] = useState<Order | null>(null)
  const [viewReceipt, setViewReceipt] = useState<Order | null>(null)
  const [filter, setFilter] = useState<'all' | 'today'>('today')

  const todayOrders = useMemo(() => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return orders.filter((o) => o.createdAt >= start.getTime())
  }, [orders])

  const shown = filter === 'today' ? todayOrders : orders

  const paidToday = todayOrders.filter((o) => o.paid)
  const salesTotal = paidToday.reduce((s, o) => s + o.total, 0)
  const byMethod = (['cash', 'bkash', 'nagad', 'card'] as PaymentMethod[]).reduce<Record<string, number>>(
    (acc, m) => ({ ...acc, [m]: paidToday.filter((o) => o.paymentMethod === m).reduce((s, o) => s + o.total, 0) }),
    {},
  )
  const unpaidCount = todayOrders.filter((o) => !o.paid).length

  function collectPayment(order: Order, method: PaymentMethod) {
    // Marks paid AND credits loyalty points (1 pt per ৳100) to the attached customer.
    store.collectPayment(order.id, method)
    setPayFor(null)
  }

  function advance(order: Order) {
    const idx = STATUS_ORDER.indexOf(order.status)
    if (idx < STATUS_ORDER.length - 1) {
      store.updateOrder(order.id, { status: STATUS_ORDER[idx + 1] })
    }
  }

  return (
    <div>
      <div className="stat-grid mb">
        <div className="stat"><div className="v">{money(salesTotal)}</div><div className="k">আজকের বিক্রি (Paid)</div></div>
        <div className="stat"><div className="v">{todayOrders.length}</div><div className="k">আজকের অর্ডার</div></div>
        <div className="stat"><div className="v">{unpaidCount}</div><div className="k">পেমেন্ট বাকি</div></div>
        <div className="stat"><div className="v">{money(byMethod.cash || 0)}</div><div className="k">Cash আজ</div></div>
      </div>

      <div className="card mb">
        <h3>পেমেন্ট ভাঙতি (আজ)</h3>
        <div className="row wrap">
          {(['cash', 'bkash', 'nagad', 'card'] as PaymentMethod[]).map((m) =>
            settings.payments[m] ? (
              <span key={m} className="pill served" style={{ padding: '6px 12px' }}>
                {PAYMENT_LABELS[m]}: {money(byMethod[m] || 0)}
              </span>
            ) : null,
          )}
        </div>
      </div>

      <div className="seg mb">
        <button className={filter === 'today' ? 'active' : ''} onClick={() => setFilter('today')}>আজকের অর্ডার</button>
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>সব অর্ডার</button>
      </div>

      {shown.length === 0 && (
        <div className="card"><div className="empty"><p>কোনো অর্ডার নেই। POS থেকে প্রথম অর্ডার নিন।</p></div></div>
      )}

      {shown.map((o) => (
        <div className="order-card" key={o.id}>
          <div className="head">
            <div>
              <strong>Order #{o.id}</strong>{' '}
              <span className="muted">{ORDER_TYPE_LABELS[o.type]}{o.tableId ? ` · ${o.tableId}` : ''}{o.source === 'qr' ? ' · QR' : ''}</span>
              {o.customerId && (
                <div className="muted" style={{ fontSize: 12 }}>
                  👤 {store.customers.find((c) => c.id === o.customerId)?.name ?? 'Customer'}
                  {o.pointsRedeemed > 0 ? ` · ${o.pointsRedeemed} pts redeemed` : ''}
                </div>
              )}
              <div className="muted" style={{ fontSize: 12 }}>{new Date(o.createdAt).toLocaleString('en-GB')}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={`pill ${o.status}`}>{STATUS_LABELS[o.status]}</span>{' '}
              <span className={`pill ${o.paid ? 'paid' : 'unpaid'}`}>{o.paid ? 'Paid' : 'Unpaid'}</span>
            </div>
          </div>
          <div className="mt" style={{ fontSize: 14 }}>
            {o.items.map((it) => (
              <div key={it.dishId} className="sum-row"><span>{it.name} × {it.qty}</span><span>{money(it.price * it.qty)}</span></div>
            ))}
            <div className="total-row" style={{ fontSize: 15 }}><span>Total</span><span>{money(o.total)}</span></div>
            {o.paid && o.paymentMethod && <div className="muted" style={{ marginTop: 4 }}>via {PAYMENT_LABELS[o.paymentMethod]}</div>}
          </div>
          <div className="row wrap mt">
            {!o.paid && <button className="btn green sm" onClick={() => setPayFor(o)}>Collect Payment</button>}
            {o.status !== 'served' && <button className="btn secondary sm" onClick={() => advance(o)}>Next: {STATUS_LABELS[STATUS_ORDER[STATUS_ORDER.indexOf(o.status) + 1]]}</button>}
            <button className="btn ghost sm" onClick={() => setViewReceipt(o)}>Receipt</button>
          </div>
        </div>
      ))}

      {payFor && (
        <div className="modal-backdrop" onClick={() => setPayFor(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Collect Payment — Order #{payFor.id}</h2>
            <p className="muted mb">Total: <strong>{money(payFor.total)}</strong></p>
            <div className="row wrap">
              {(['cash', 'bkash', 'nagad', 'card'] as PaymentMethod[]).map((m) =>
                settings.payments[m] ? (
                  <button key={m} className="btn" onClick={() => collectPayment(payFor, m)}>{PAYMENT_LABELS[m]}</button>
                ) : null,
              )}
            </div>
            <button className="btn secondary block mt" onClick={() => setPayFor(null)}>Cancel</button>
          </div>
        </div>
      )}

      {viewReceipt && (
        <div className="modal-backdrop" onClick={() => setViewReceipt(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <Receipt order={viewReceipt} restaurantName={settings.restaurantName} />
            <div className="row mt no-print">
              <button className="btn block" onClick={() => window.print()}>Print</button>
              <button className="btn secondary block" onClick={() => setViewReceipt(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
