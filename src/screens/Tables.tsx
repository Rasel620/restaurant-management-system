import { useMemo, useState } from 'react'
import QRCode from 'react-qr-code'
import { useStore } from '../store'
import type { Table } from '../types'
import { money } from '../data'

function guestUrl(tableId: string): string {
  const base = `${window.location.origin}${window.location.pathname}`
  return `${base}?guest=1&table=${encodeURIComponent(tableId)}`
}

export default function Tables() {
  const store = useStore()
  const { tables, orders } = store
  const [selected, setSelected] = useState<Table | null>(null)
  const [qrFor, setQrFor] = useState<Table | null>(null)

  const tableOrder = useMemo(() => {
    if (!selected) return null
    return orders.find((o) => o.tableId === selected.id && o.status !== 'served' && !o.paid) ?? null
  }, [selected, orders])

  function cycleStatus(t: Table) {
    const next = t.status === 'free' ? 'reserved' : t.status === 'reserved' ? 'occupied' : 'free'
    store.setTables(tables.map((x) => (x.id === t.id ? { ...x, status: next } : x)))
  }

  return (
    <div>
      <div className="row space-between mb">
        <h2 style={{ fontSize: 18 }}>Tables</h2>
        <span className="muted">{tables.filter((t) => t.status === 'free').length} / {tables.length} খালি</span>
      </div>

      {tables.length === 0 && (
        <div className="card"><div className="empty"><p>কোনো টেবিল নেই। Manage ট্যাবে গিয়ে টেবিল যোগ করুন বা "Load starter menu" চাপুন।</p></div></div>
      )}

      <div className="table-grid">
        {tables.map((t) => (
          <div key={t.id} className={`table-card ${t.status}`}>
            <div className="tname">{t.name}</div>
            <div className="seats">{t.seats} seats</div>
            <span className={`pill ${t.status}`}>
              {t.status === 'free' ? 'খালি' : t.status === 'occupied' ? 'ব্যস্ত' : 'রিজার্ভ'}
            </span>
            <div className="row mt" style={{ justifyContent: 'center' }}>
              <button className="btn secondary sm" onClick={() => setSelected(t)}>Details</button>
              <button className="btn ghost sm" onClick={() => setQrFor(t)}>QR Code</button>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{selected.name}</h2>
            <p className="muted">{selected.seats} seats · Status: {selected.status}</p>
            {tableOrder ? (
              <div className="mt">
                <h3>Current Order #{tableOrder.id}</h3>
                {tableOrder.items.map((it) => (
                  <div key={it.dishId} className="sum-row"><span>{it.name} × {it.qty}</span><span>{money(it.price * it.qty)}</span></div>
                ))}
                <div className="total-row" style={{ fontSize: 15 }}><span>Total</span><span>{money(tableOrder.total)}</span></div>
                <p className="muted mt">Status: {tableOrder.status} · {tableOrder.paid ? 'Paid' : 'Unpaid'}</p>
              </div>
            ) : (
              <p className="muted mt">এই টেবিলে এখন কোনো চলমান অর্ডার নেই।</p>
            )}
            <div className="row mt">
              <button className="btn secondary block" onClick={() => cycleStatus(selected)}>Change Status</button>
              <button className="btn block" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {qrFor && (
        <div className="modal-backdrop" onClick={() => setQrFor(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ textAlign: 'center' }}>{qrFor.name} — QR Menu</h2>
            <p className="muted" style={{ textAlign: 'center', marginBottom: 12 }}>স্ক্যান করলেই গেস্ট মেনু খুলবে</p>
            <div style={{ textAlign: 'center' }}>
              <div className="qr-box" style={{ width: 220 }}>
                <QRCode value={guestUrl(qrFor.id)} size={220} />
              </div>
            </div>
            <p className="muted mt" style={{ fontSize: 12, wordBreak: 'break-all', textAlign: 'center' }}>{guestUrl(qrFor.id)}</p>
            <div className="row mt no-print">
              <button className="btn block" onClick={() => window.print()}>Print QR</button>
              <button className="btn secondary block" onClick={() => setQrFor(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
