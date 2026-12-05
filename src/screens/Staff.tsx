import { useMemo, useState } from 'react'
import { useStore } from '../store'
import type { Attendance, Staff, StaffRole } from '../types'
import { STAFF_ROLES, hoursBetween, nowTime, todayKey, uid } from '../data'

const EMPTY_STAFF: Omit<Staff, 'id'> = { name: '', role: 'Waiter', phone: '' }

export default function StaffScreen() {
  const store = useStore()
  const { staff, attendance } = store
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Staff | null>(null)
  const [form, setForm] = useState<Omit<Staff, 'id'>>(EMPTY_STAFF)

  const today = todayKey()
  const now = new Date()
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  const todayRecords = useMemo(
    () => attendance.filter((a) => a.date === today),
    [attendance, today],
  )
  const presentToday = todayRecords.filter((a) => a.checkIn).length

  function recordFor(staffId: string): Attendance | undefined {
    return attendance.find((a) => a.staffId === staffId && a.date === today)
  }

  function checkIn(s: Staff) {
    const rec = recordFor(s.id)
    if (rec?.checkIn) return
    const next = rec
      ? attendance.map((a) => (a === rec ? { ...a, checkIn: nowTime() } : a))
      : [...attendance, { staffId: s.id, date: today, checkIn: nowTime(), checkOut: null }]
    store.setAttendance(next)
  }

  function checkOut(s: Staff) {
    const rec = recordFor(s.id)
    if (!rec?.checkIn || rec.checkOut) return
    store.setAttendance(attendance.map((a) => (a === rec ? { ...a, checkOut: nowTime() } : a)))
  }

  /** Monthly summary: present days + total hours per staff, current month. */
  function monthSummary(staffId: string): { days: number; hours: number } {
    const rows = attendance.filter((a) => a.staffId === staffId && a.date.startsWith(monthPrefix) && a.checkIn)
    const hours = rows.reduce((sum, r) => sum + (hoursBetween(r.checkIn, r.checkOut) ?? 0), 0)
    return { days: rows.length, hours: Math.round(hours * 10) / 10 }
  }

  function openAdd() {
    setEditing(null)
    setShowForm(true)
    setForm(EMPTY_STAFF)
  }
  function openEdit(s: Staff) {
    setEditing(s)
    setShowForm(true)
    setForm({ name: s.name, role: s.role, phone: s.phone })
  }
  function saveStaff() {
    if (!form.name.trim()) {
      alert('স্টাফের নাম দিন')
      return
    }
    if (editing) {
      store.setStaff(staff.map((s) => (s.id === editing.id ? { ...s, ...form } : s)))
    } else {
      store.setStaff([...staff, { ...form, id: uid() }])
    }
    setEditing(null)
    setShowForm(false)
    setForm(EMPTY_STAFF)
  }
  function deleteStaff(s: Staff) {
    if (confirm(`${s.name} কে মুছে ফেলবেন?`)) {
      store.setStaff(staff.filter((x) => x.id !== s.id))
      store.setAttendance(attendance.filter((a) => a.staffId !== s.id))
    }
  }

  return (
    <div>
      <div className="stat-grid mb">
        <div className="stat"><div className="v">{staff.length}</div><div className="k">মোট স্টাফ</div></div>
        <div className="stat"><div className="v">{presentToday} / {staff.length}</div><div className="k">আজ উপস্থিত</div></div>
      </div>

      <div className="card">
        <div className="row space-between">
          <h2>Staff &amp; Attendance — আজ</h2>
          <button className="btn sm" onClick={openAdd}>+ Add Staff</button>
        </div>
        <p className="muted mb">
          {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} — Check-in / Check-out চাপলেই সময় রেকর্ড হবে।
        </p>
        {staff.length === 0 && <p className="muted">কোনো স্টাফ নেই। Manage ট্যাবে গিয়ে "Load starter menu" চাপলে নমুনা স্টাফ লোড হবে।</p>}
        {staff.map((s) => {
          const rec = recordFor(s.id)
          const summary = monthSummary(s.id)
          return (
            <div className="list-row" key={s.id}>
              <div className="grow">
                <div style={{ fontWeight: 700 }}>
                  {s.name} <span className="muted">· {s.role} · {s.phone}</span>
                </div>
                <div className="muted">
                  {rec?.checkIn
                    ? <>আজ: {rec.checkIn} ঢুকেছেন{rec.checkOut ? ` · ${rec.checkOut} বের হয়েছেন` : ' · এখনো ভেতরে'}</>
                    : 'আজ এখনো Check-in হয়নি'}
                  {' · '}এই মাসে: {summary.days} দিন, {summary.hours} ঘণ্টা
                </div>
              </div>
              {!rec?.checkIn ? (
                <button className="btn green sm" onClick={() => checkIn(s)}>Check-in</button>
              ) : !rec.checkOut ? (
                <button className="btn sm" onClick={() => checkOut(s)}>Check-out</button>
              ) : (
                <span className="pill served">Done</span>
              )}
              <button className="btn secondary sm" onClick={() => openEdit(s)}>Edit</button>
              <button className="btn danger sm" onClick={() => deleteStaff(s)}>Delete</button>
            </div>
          )
        })}
      </div>

      {showForm && (
        <div className="card">
          <h2>{editing ? `Edit — ${editing.name}` : 'Add Staff'}</h2>
          <div className="form-grid">
            <div>
              <label className="lbl" htmlFor="st-name">নাম</label>
              <input id="st-name" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="স্টাফের নাম" />
            </div>
            <div>
              <label className="lbl" htmlFor="st-role">Role</label>
              <select id="st-role" className="field" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as StaffRole })}>
                {STAFF_ROLES.map((r) => (<option key={r} value={r}>{r}</option>))}
              </select>
            </div>
            <div className="full">
              <label className="lbl" htmlFor="st-phone">ফোন নম্বর</label>
              <input id="st-phone" className="field" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" />
            </div>
          </div>
          <div className="row mt">
            <button className="btn block" onClick={saveStaff}>Save</button>
            <button className="btn secondary block" onClick={() => { setEditing(null); setShowForm(false); setForm(EMPTY_STAFF) }}>Cancel</button>
          </div>
        </div>
      )}

      <div className="card">
        <h2>এই মাসের Attendance Summary</h2>
        {staff.length === 0 && <p className="muted">কোনো স্টাফ নেই।</p>}
        {staff.map((s) => {
          const summary = monthSummary(s.id)
          return (
            <div className="sum-row" key={s.id} style={{ padding: '7px 0', borderBottom: '1px dashed var(--line)' }}>
              <span>{s.name} <span className="muted">({s.role})</span></span>
              <span><strong>{summary.days} দিন</strong> · {summary.hours} ঘণ্টা</span>
            </div>
          )
        })}
        <p className="muted mt">মাস: {now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</p>
      </div>
    </div>
  )
}
