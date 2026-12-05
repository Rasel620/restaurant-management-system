import { useMemo, useState } from 'react'
import { useStore } from '../store'
import type { Customer } from '../types'
import { POINT_VALUE_TAKA, POINTS_PER_TAKA, money, uid } from '../data'

export default function Customers() {
  const store = useStore()
  const { customers } = store
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return customers
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q))
  }, [customers, search])

  const totalPoints = customers.reduce((s, c) => s + c.points, 0)
  const totalSpent = customers.reduce((s, c) => s + c.totalSpent, 0)

  function addCustomer() {
    if (!name.trim() || !phone.trim()) {
      alert('নাম ও ফোন নম্বর দিন')
      return
    }
    if (customers.some((c) => c.phone === phone.trim())) {
      alert('এই ফোন নম্বরের কাস্টমার আগেই আছে')
      return
    }
    store.setCustomers([...customers, { id: uid(), name: name.trim(), phone: phone.trim(), visits: 0, totalSpent: 0, points: 0 }])
    setName('')
    setPhone('')
    setShowForm(false)
  }

  function deleteCustomer(c: Customer) {
    if (confirm(`${c.name} কে মুছে ফেলবেন?`)) {
      store.setCustomers(customers.filter((x) => x.id !== c.id))
    }
  }

  return (
    <div>
      <div className="stat-grid mb">
        <div className="stat"><div className="v">{customers.length}</div><div className="k">মোট কাস্টমার</div></div>
        <div className="stat"><div className="v">{totalPoints}</div><div className="k">মোট পয়েন্ট (বাকি)</div></div>
        <div className="stat"><div className="v">{money(totalSpent)}</div><div className="k">কাস্টমারদের মোট খরচ</div></div>
      </div>

      <div className="card">
        <div className="row space-between">
          <h2>Customer &amp; Loyalty</h2>
          <button className="btn sm" onClick={() => setShowForm((v) => !v)}>+ Add Customer</button>
        </div>
        <p className="muted mb">
          প্রতি ৳{POINTS_PER_TAKA} খরচে ১ পয়েন্ট। ১ পয়েন্ট = ৳{POINT_VALUE_TAKA} ছাড় — POS-এ কাস্টমারের ফোন নম্বর দিলেই পয়েন্ট ব্যবহার করা যাবে।
        </p>
        <input
          className="field mb"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="নাম বা ফোন নম্বর দিয়ে খুঁজুন…"
        />

        {showForm && (
          <div className="mb" style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 12 }}>
            <div className="form-grid">
              <div>
                <label className="lbl" htmlFor="cu-name">নাম</label>
                <input id="cu-name" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="কাস্টমারের নাম" />
              </div>
              <div>
                <label className="lbl" htmlFor="cu-phone">ফোন নম্বর</label>
                <input id="cu-phone" className="field" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" />
              </div>
            </div>
            <button className="btn block mt" onClick={addCustomer}>Save Customer</button>
          </div>
        )}

        {filtered.length === 0 && <p className="muted">কোনো কাস্টমার পাওয়া যায়নি।</p>}
        {[...filtered]
          .sort((a, b) => b.totalSpent - a.totalSpent)
          .map((c) => (
            <div className="list-row" key={c.id}>
              <div className="grow">
                <div style={{ fontWeight: 700 }}>{c.name} <span className="muted">· {c.phone}</span></div>
                <div className="muted">
                  {c.visits} বার এসেছেন · মোট খরচ {money(c.totalSpent)} ·{' '}
                  <strong style={{ color: 'var(--brand-dark)' }}>{c.points} পয়েন্ট</strong>
                </div>
              </div>
              <button className="btn danger sm" onClick={() => deleteCustomer(c)}>Delete</button>
            </div>
          ))}
      </div>
    </div>
  )
}
