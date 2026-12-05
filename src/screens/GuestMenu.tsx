import { useMemo, useState } from 'react'
import { useStore } from '../store'
import type { CartItem } from '../types'
import { money } from '../data'

export default function GuestMenu({ tableId }: { tableId: string }) {
  const store = useStore()
  const { dishes, categories, tables, settings } = store
  const [cat, setCat] = useState('All')
  const [cart, setCart] = useState<CartItem[]>([])
  const [sent, setSent] = useState<number | null>(null)

  const table = tables.find((t) => t.id === tableId)
  const shown = useMemo(
    () => dishes.filter((d) => d.available && (cat === 'All' ? true : d.category === cat)),
    [dishes, cat],
  )
  const lines = cart
    .map((c) => ({ dish: dishes.find((d) => d.id === c.dishId), qty: c.qty }))
    .filter((l): l is { dish: NonNullable<typeof l.dish>; qty: number } => Boolean(l.dish))
  const subtotal = lines.reduce((s, l) => s + l.dish.price * l.qty, 0)
  const vat = Math.round((subtotal * settings.vatPercent) / 100)
  const total = subtotal + vat

  function add(dishId: string) {
    setCart((c) => {
      const f = c.find((x) => x.dishId === dishId)
      return f ? c.map((x) => (x.dishId === dishId ? { ...x, qty: x.qty + 1 } : x)) : [...c, { dishId, qty: 1 }]
    })
  }
  function changeQty(dishId: string, delta: number) {
    setCart((c) => c.map((x) => (x.dishId === dishId ? { ...x, qty: x.qty + delta } : x)).filter((x) => x.qty > 0))
  }

  function sendOrder() {
    if (!lines.length) return
    const order = store.addOrder({
      type: 'dine-in',
      tableId,
      items: lines.map((l) => ({ dishId: l.dish.id, name: l.dish.name, price: l.dish.price, qty: l.qty })),
      subtotal,
      discount: 0,
      vat,
      total,
      status: 'new',
      paid: false,
      paymentMethod: null,
      source: 'qr',
      customerId: null,
      pointsRedeemed: 0,
    })
    setCart([])
    setSent(order.id)
  }

  if (sent !== null) {
    return (
      <div className="card">
        <div className="empty">
          <div className="big">✅</div>
          <h2>অর্ডার পাঠানো হয়েছে!</h2>
          <p className="muted">Order #{sent} — কিচেনে চলে গেছে। খাবার তৈরি হলে পরিবেশন করা হবে।</p>
          <button className="btn mt" onClick={() => setSent(null)}>আরও অর্ডার করুন</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="card mb" style={{ background: 'var(--brand-soft)' }}>
        <h2 style={{ marginBottom: 2 }}>{settings.restaurantName}</h2>
        <p className="muted">{table ? `${table.name} — গেস্ট মেনু` : 'গেস্ট মেনু'} · মেনু দেখে অর্ডার করুন</p>
      </div>

      <div className="chip-row mb">
        {['All', ...categories].map((c) => (
          <button key={c} className={`chip${cat === c ? ' active' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>

      <div className="menu-grid">
        {shown.map((d) => (
          <div key={d.id} className="dish">
            <img src={d.photo} alt={d.name} loading="lazy" />
            <div className="body">
              <div className="name">{d.name}</div>
              <div className="name-bn">{d.nameBn}</div>
              <div className="row space-between mt">
                <span className="price">{money(d.price)}</span>
                <button className="btn sm" onClick={() => add(d.id)}>Add +</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {lines.length > 0 && (
        <div className="card mt">
          <h2>আপনার অর্ডার</h2>
          {lines.map((l) => (
            <div className="bill-line" key={l.dish.id}>
              <div><div style={{ fontWeight: 700 }}>{l.dish.name}</div><div className="muted">{money(l.dish.price)} × {l.qty}</div></div>
              <div className="row">
                <span className="qty">
                  <button onClick={() => changeQty(l.dish.id, -1)} aria-label="decrease">−</button>
                  <span>{l.qty}</span>
                  <button onClick={() => changeQty(l.dish.id, 1)} aria-label="increase">+</button>
                </span>
                <strong style={{ minWidth: 64, textAlign: 'right' }}>{money(l.dish.price * l.qty)}</strong>
              </div>
            </div>
          ))}
          <div className="mt">
            <div className="sum-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <div className="sum-row"><span>VAT ({settings.vatPercent}%)</span><span>{money(vat)}</span></div>
            <div className="total-row"><span>Total</span><span>{money(total)}</span></div>
          </div>
          <button className="btn block mt" onClick={sendOrder}>Send Order — {money(total)}</button>
        </div>
      )}
    </div>
  )
}
