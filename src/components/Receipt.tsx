import type { Order } from '../types'
import { ORDER_TYPE_LABELS, PAYMENT_LABELS, money } from '../data'

export default function Receipt({ order, restaurantName }: { order: Order; restaurantName: string }) {
  const date = new Date(order.createdAt)
  return (
    <div className="receipt">
      <h2>{restaurantName}</h2>
      <p className="center muted">Restaurant Management System</p>
      <hr />
      <div className="rrow"><span>Order #{order.id}</span><span>{ORDER_TYPE_LABELS[order.type]}</span></div>
      {order.tableId && <div className="rrow"><span>Table</span><span>{order.tableId}</span></div>}
      <div className="rrow"><span>Date</span><span>{date.toLocaleString('en-GB')}</span></div>
      <hr />
      {order.items.map((it) => (
        <div className="rrow" key={it.dishId}>
          <span>{it.name} × {it.qty}</span>
          <span>{money(it.price * it.qty)}</span>
        </div>
      ))}
      <hr />
      <div className="rrow"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
      {order.discount > 0 && <div className="rrow"><span>Discount</span><span>− {money(order.discount)}</span></div>}
      {order.pointsRedeemed > 0 && <div className="rrow"><span>Points Redeemed</span><span>{order.pointsRedeemed} pts</span></div>}
      <div className="rrow"><span>VAT</span><span>{money(order.vat)}</span></div>
      <div className="rrow" style={{ fontWeight: 800, fontSize: 15 }}><span>Total</span><span>{money(order.total)}</span></div>
      <hr />
      <div className="rrow"><span>Payment</span><span>{order.paid && order.paymentMethod ? PAYMENT_LABELS[order.paymentMethod] : 'Unpaid'}</span></div>
      <p className="center" style={{ marginTop: 10 }}>ধন্যবাদ, আবার আসবেন!</p>
    </div>
  )
}
