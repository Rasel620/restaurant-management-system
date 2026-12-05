import { useMemo, useState } from 'react'
import { useStore } from '../store'
import type { CartItem, Order, OrderType } from '../types'
import { ORDER_TYPE_LABELS, money } from '../data'
import Receipt from '../components/Receipt'

export default function POS() {
  const store = useStore()
  const { dishes, categories, tables, settings } = store
  const [cat, setCat] = useState('All')
  const [cart, setCart] = useState<CartItem[]>([])
  const [orderType, setOrderType] = useState<OrderType>('dine-in')
  const [tableId, setTableId] = useState('')
  const [discountMode, setDiscountMode] = useState<'flat' | 'percent'>('flat')
  const [discountValue, setDiscountValue] = useState('')
  const [receipt, setReceipt] = useState<Order | null>(null)

  const shown = useMemo(
    () => dishes.filter((d) => (cat === 'All' ? true : d.category === cat)),
    [dishes, cat],
  )

  const lines = cart
    .map((c) => ({ dish: dishes.find((d) => d.id === c.dishId), qty: c.qty }))
    .filter((l): l is { dish: NonNullable<typeof l.dish>; qty: number } => Boolean(l.dish))

  const subtotal = lines.reduce((s, l) => s + l.dish.price * l.qty, 0)
  const rawDiscount = parseFloat(discountValue) || 0
  const discount =
    discountMode === 'percent'
      ? Math.min(subtotal, Math.round((subtotal * rawDiscount) / 100))
      : Math.min(subtotal, rawDiscount)
  const vat = Math.round(((subtotal - discount) * settings.vatPercent) / 100)
  const total = subtotal - discount + vat

  function addToCart(dishId: string) {
    setCart((c) => {
      const found = c.find((x) => x.dishId === dishId)
      return found
        ? c.map((x) => (x.dishId === dishId ? { ...x, qty: x.qty + 1 } : x))
        : [...c, { dishId, qty: 1 }]
    })
  }

  function changeQty(dishId: string, delta: number) {
    setCart((c) =>
      c
        .map((x) => (x.dishId === dishId ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0),
    )
  }

  function placeOrder() {
    if (!lines.length) return
    if (orderType === 'dine-in' && !tableId) {
      alert('Dine-in এর জন্য টেবিল বেছে নিন')
      return
    }
    const order = store.addOrder({
      type: orderType,
      tableId: orderType === 'dine-in' ? tableId : null,
      items: lines.map((l) => ({ dishId: l.dish.id, name: l.dish.name, price: l.dish.price, qty: l.qty })),
      subtotal,
      discount,
      vat,
      total,
      status: 'new',
      paid: false,
      paymentMethod: null,
      source: 'pos',
    })
    if (orderType === 'dine-in') {
      const t = tables.find((x) => x.id === tableId)
      if (t && t.status === 'free') {
        store.setTables(tables.map((x) => (x.id === tableId ? { ...x, status: 'occupied' } : x)))
      }
    }
    setCart([])
    setDiscountValue('')
    setTableId('')
    setReceipt(order)
  }

  if (!dishes.length) {
    return (
      <div className="card">
        <div className="empty">
          <div className="big">🍽️</div>
          <h2>এখনো কোনো মেনু নেই</h2>
          <p className="muted">Manage ট্যাবে গিয়ে "Load starter menu" চাপুন — ১০টি খাবার ও ৮টি টেবিল চলে আসবে।</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="seg mb" role="tablist">
        {(Object.keys(ORDER_TYPE_LABELS) as OrderType[]).map((t) => (
          <button key={t} className={orderType === t ? 'active' : ''} onClick={() => setOrderType(t)}>
            {ORDER_TYPE_LABELS[t]}
          </button>
        ))}
      </div>

      {orderType === 'dine-in' && (
        <div className="mb">
          <label className="lbl" htmlFor="table">টেবিল বাছুন</label>
          <select id="table" className="field" value={tableId} onChange={(e) => setTableId(e.target.value)}>
            <option value="">— টেবিল বাছুন —</option>
            {tables.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.seats} seats) — {t.status === 'free' ? 'খালি' : t.status === 'occupied' ? 'ব্যস্ত' : 'রিজার্ভ'}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="chip-row mb">
        {['All', ...categories].map((c) => (
          <button key={c} className={`chip${cat === c ? ' active' : ''}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="menu-grid">
        {shown.map((d) => (
          <button key={d.id} className={`dish${d.available ? '' : ' out'}`} onClick={() => d.available && addToCart(d.id)} disabled={!d.available}>
            <img src={d.photo} alt={d.name} loading="lazy" />
            <div className="body">
              <div className="name">{d.name}</div>
              <div className="name-bn">{d.nameBn}</div>
              <div className="price">{money(d.price)}</div>
              {!d.available && <div className="muted">Unavailable</div>}
            </div>
          </button>
        ))}
      </div>

      {lines.length > 0 && (
        <div className="card mt">
          <h2>Current Bill {tableId && `— ${tables.find((t) => t.id === tableId)?.name ?? ''}`}</h2>
          {lines.map((l) => (
            <div className="bill-line" key={l.dish.id}>
              <div>
                <div style={{ fontWeight: 700 }}>{l.dish.name}</div>
                <div className="muted">{money(l.dish.price)} × {l.qty}</div>
              </div>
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
            <div className="row wrap">
              <div className="seg" style={{ flex: 1, minWidth: 130 }}>
                <button className={discountMode === 'flat' ? 'active' : ''} onClick={() => setDiscountMode('flat')}>Discount ৳</button>
                <button className={discountMode === 'percent' ? 'active' : ''} onClick={() => setDiscountMode('percent')}>Discount %</button>
              </div>
              <input
                className="field"
                style={{ flex: 1, minWidth: 110 }}
                type="number"
                min="0"
                placeholder={discountMode === 'flat' ? 'Discount ৳' : 'Discount %'}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
              />
            </div>
          </div>

          <div className="mt">
            <div className="sum-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            {discount > 0 && <div className="sum-row"><span>Discount</span><span>− {money(discount)}</span></div>}
            <div className="sum-row"><span>VAT ({settings.vatPercent}%)</span><span>{money(vat)}</span></div>
            <div className="total-row"><span>Total</span><span>{money(total)}</span></div>
          </div>

          <button className="btn block mt" onClick={placeOrder}>Place Order — {money(total)}</button>
          <button className="btn secondary block mt" onClick={() => { setCart([]); setDiscountValue('') }}>Clear Bill</button>
        </div>
      )}

      {receipt && (
        <div className="modal-backdrop" onClick={() => setReceipt(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <Receipt order={receipt} restaurantName={settings.restaurantName} />
            <div className="row mt no-print">
              <button className="btn block" onClick={() => window.print()}>Print Receipt</button>
              <button className="btn secondary block" onClick={() => setReceipt(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
