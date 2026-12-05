import { useMemo, useState } from 'react'
import { useStore } from '../store'
import type { Ingredient } from '../types'
import { INGREDIENT_UNITS, isLowStock, money, uid } from '../data'

const EMPTY_ING: Omit<Ingredient, 'id'> = {
  name: '',
  nameBn: '',
  unit: 'kg',
  stock: 0,
  threshold: 0,
  costPerUnit: 0,
}

export default function Inventory() {
  const store = useStore()
  const { ingredients } = store
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Ingredient | null>(null)
  const [form, setForm] = useState<Omit<Ingredient, 'id'>>(EMPTY_ING)
  const [adjust, setAdjust] = useState<Ingredient | null>(null)
  const [adjustQty, setAdjustQty] = useState('')
  const [adjustDir, setAdjustDir] = useState<'in' | 'out'>('in')

  const low = useMemo(() => ingredients.filter(isLowStock), [ingredients])
  const totalValue = ingredients.reduce((s, i) => s + i.stock * i.costPerUnit, 0)

  function openAdd() {
    setEditing(null)
    setShowForm(true)
    setForm(EMPTY_ING)
  }
  function openEdit(ing: Ingredient) {
    setEditing(ing)
    setShowForm(true)
    setForm({ name: ing.name, nameBn: ing.nameBn, unit: ing.unit, stock: ing.stock, threshold: ing.threshold, costPerUnit: ing.costPerUnit })
  }
  function saveIng() {
    if (!form.name.trim()) {
      alert('উপকরণের নাম দিন')
      return
    }
    if (editing) {
      store.setIngredients(ingredients.map((i) => (i.id === editing.id ? { ...i, ...form } : i)))
    } else {
      store.setIngredients([...ingredients, { ...form, id: uid() }])
    }
    setEditing(null)
    setShowForm(false)
    setForm(EMPTY_ING)
  }
  function deleteIng(id: string) {
    if (confirm('এই উপকরণটি মুছে ফেলবেন?')) {
      store.setIngredients(ingredients.filter((i) => i.id !== id))
      store.setRecipes(store.recipes.map((r) => ({ ...r, lines: r.lines.filter((l) => l.ingredientId !== id) })))
    }
  }

  function applyAdjust() {
    if (!adjust) return
    const qty = parseFloat(adjustQty)
    if (!qty || qty <= 0) {
      alert('সঠিক পরিমাণ দিন')
      return
    }
    const next = adjustDir === 'in' ? adjust.stock + qty : Math.max(0, adjust.stock - qty)
    store.setIngredients(ingredients.map((i) => (i.id === adjust.id ? { ...i, stock: +next.toFixed(3) } : i)))
    setAdjust(null)
    setAdjustQty('')
  }

  return (
    <div>
      <div className="stat-grid mb">
        <div className="stat"><div className="v">{ingredients.length}</div><div className="k">মোট উপকরণ</div></div>
        <div className="stat"><div className="v" style={{ color: low.length ? 'var(--red)' : 'var(--green)' }}>{low.length}</div><div className="k">Low Stock</div></div>
        <div className="stat"><div className="v">{money(Math.round(totalValue))}</div><div className="k">স্টকের মোট মূল্য</div></div>
      </div>

      {low.length > 0 && (
        <div className="card mb" style={{ background: 'var(--red-soft)' }}>
          <h3>Low Stock সতর্কতা</h3>
          <p className="muted">{low.map((i) => i.name).join(', ')} — স্টক শেষের দিকে, কিনে নিন।</p>
        </div>
      )}

      <div className="card">
        <div className="row space-between">
          <h2>Inventory &amp; Stock</h2>
          <button className="btn sm" onClick={openAdd}>+ Add Ingredient</button>
        </div>
        {ingredients.length === 0 && (
          <p className="muted">কোনো উপকরণ নেই। Manage ট্যাবে গিয়ে "Load starter menu" চাপলে নমুনা উপকরণ লোড হবে।</p>
        )}
        {ingredients.map((ing) => {
          const lowStock = isLowStock(ing)
          return (
            <div className="list-row" key={ing.id}>
              <div className="grow">
                <div style={{ fontWeight: 700 }}>
                  {ing.name} <span className="muted">· {ing.nameBn}</span>{' '}
                  {lowStock && <span className="pill low">Low Stock</span>}
                </div>
                <div className="muted">
                  Stock: <strong style={{ color: lowStock ? 'var(--red)' : 'inherit' }}>{ing.stock} {ing.unit}</strong>
                  {' · '}Threshold: {ing.threshold} {ing.unit}
                  {' · '}Cost: {money(ing.costPerUnit)}/{ing.unit}
                </div>
              </div>
              <button className="btn secondary sm" onClick={() => { setAdjust(ing); setAdjustDir('in'); setAdjustQty('') }}>Stock In/Out</button>
              <button className="btn secondary sm" onClick={() => openEdit(ing)}>Edit</button>
              <button className="btn danger sm" onClick={() => deleteIng(ing.id)}>Delete</button>
            </div>
          )
        })}
      </div>

      {showForm && (
        <div className="card">
          <h2>{editing ? `Edit — ${editing.name}` : 'Add Ingredient'}</h2>
          <div className="form-grid">
            <div>
              <label className="lbl" htmlFor="ing-name">Name (English)</label>
              <input id="ing-name" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Rice" />
            </div>
            <div>
              <label className="lbl" htmlFor="ing-namebn">নাম (বাংলা)</label>
              <input id="ing-namebn" className="field" value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} placeholder="চাল" />
            </div>
            <div>
              <label className="lbl" htmlFor="ing-unit">Unit</label>
              <select id="ing-unit" className="field" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                {INGREDIENT_UNITS.map((u) => (<option key={u} value={u}>{u}</option>))}
              </select>
            </div>
            <div>
              <label className="lbl" htmlFor="ing-cost">Cost per unit (৳)</label>
              <input id="ing-cost" className="field" type="number" min="0" step="0.01" value={form.costPerUnit || ''} onChange={(e) => setForm({ ...form, costPerUnit: parseFloat(e.target.value) || 0 })} />
            </div>
            <div>
              <label className="lbl" htmlFor="ing-stock">Current stock</label>
              <input id="ing-stock" className="field" type="number" min="0" step="0.001" value={form.stock || ''} onChange={(e) => setForm({ ...form, stock: parseFloat(e.target.value) || 0 })} />
            </div>
            <div>
              <label className="lbl" htmlFor="ing-threshold">Low-stock threshold</label>
              <input id="ing-threshold" className="field" type="number" min="0" step="0.001" value={form.threshold || ''} onChange={(e) => setForm({ ...form, threshold: parseFloat(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="row mt">
            <button className="btn block" onClick={saveIng}>Save</button>
            <button className="btn secondary block" onClick={() => { setEditing(null); setShowForm(false); setForm(EMPTY_ING) }}>Cancel</button>
          </div>
        </div>
      )}

      {adjust && (
        <div className="modal-backdrop" onClick={() => setAdjust(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Stock In / Out — {adjust.name}</h2>
            <p className="muted mb">বর্তমান স্টক: <strong>{adjust.stock} {adjust.unit}</strong></p>
            <div className="seg mb">
              <button className={adjustDir === 'in' ? 'active' : ''} onClick={() => setAdjustDir('in')}>Stock In (+)</button>
              <button className={adjustDir === 'out' ? 'active' : ''} onClick={() => setAdjustDir('out')}>Stock Out (−)</button>
            </div>
            <label className="lbl" htmlFor="adj-qty">পরিমাণ ({adjust.unit})</label>
            <input id="adj-qty" className="field" type="number" min="0" step="0.001" value={adjustQty} onChange={(e) => setAdjustQty(e.target.value)} placeholder="যেমন: 5" />
            <div className="row mt">
              <button className="btn block" onClick={applyAdjust}>Apply</button>
              <button className="btn secondary block" onClick={() => setAdjust(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
