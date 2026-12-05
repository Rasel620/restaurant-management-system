import { useState } from 'react'
import { useStore } from '../store'
import type { Dish, PaymentMethod, RecipeLine, Settings } from '../types'
import { DEFAULT_CATEGORIES, PAYMENT_LABELS, dishFoodCost, dishMargin, money, uid } from '../data'

const EMPTY_DISH: Omit<Dish, 'id'> = {
  name: '',
  nameBn: '',
  price: 0,
  category: 'Rice',
  photo: '',
  available: true,
}

export default function Manage() {
  const store = useStore()
  const { dishes, categories, tables, settings, orders, ingredients, recipes } = store
  const [editing, setEditing] = useState<Dish | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<Omit<Dish, 'id'>>(EMPTY_DISH)
  const [recipeLines, setRecipeLines] = useState<RecipeLine[]>([])
  const [newCategory, setNewCategory] = useState('')
  const [newTableName, setNewTableName] = useState('')
  const [newTableSeats, setNewTableSeats] = useState('4')
  const [draftSettings, setDraftSettings] = useState<Settings>(settings)

  function openAdd() {
    setEditing(null)
    setShowForm(true)
    setForm(EMPTY_DISH)
    setRecipeLines([])
  }
  function openEdit(d: Dish) {
    setEditing(d)
    setShowForm(true)
    setForm({ name: d.name, nameBn: d.nameBn, price: d.price, category: d.category, photo: d.photo, available: d.available })
    setRecipeLines(recipes.find((r) => r.dishId === d.id)?.lines.map((l) => ({ ...l })) ?? [])
  }
  function saveDish() {
    if (!form.name.trim() || form.price <= 0) {
      alert('খাবারের নাম ও দাম দিন')
      return
    }
    const dishId = editing ? editing.id : uid()
    if (editing) {
      store.setDishes(dishes.map((d) => (d.id === editing.id ? { ...d, ...form } : d)))
    } else {
      store.setDishes([...dishes, { ...form, id: dishId }])
    }
    // Save the recipe (used for food cost + auto stock deduction).
    const cleanLines = recipeLines.filter((l) => l.ingredientId && l.qty > 0)
    if (cleanLines.length > 0) {
      const exists = recipes.some((r) => r.dishId === dishId)
      store.setRecipes(
        exists
          ? recipes.map((r) => (r.dishId === dishId ? { ...r, lines: cleanLines } : r))
          : [...recipes, { dishId, lines: cleanLines }],
      )
    } else {
      store.setRecipes(recipes.filter((r) => r.dishId !== dishId))
    }
    setEditing(null)
    setShowForm(false)
    setForm(EMPTY_DISH)
    setRecipeLines([])
  }
  function deleteDish(id: string) {
    if (confirm('এই খাবারটি মুছে ফেলবেন?')) {
      store.setDishes(dishes.filter((d) => d.id !== id))
      store.setRecipes(recipes.filter((r) => r.dishId !== id))
    }
  }

  function addCategory() {
    const name = newCategory.trim()
    if (name && !categories.includes(name)) {
      store.setCategories([...categories, name])
      setNewCategory('')
    }
  }
  function addTable() {
    const name = newTableName.trim() || `Table ${tables.length + 1}`
    store.setTables([...tables, { id: uid(), name, seats: parseInt(newTableSeats) || 4, status: 'free' }])
    setNewTableName('')
  }

  function saveSettings() {
    store.setSettings({ ...draftSettings, vatPercent: Math.max(0, draftSettings.vatPercent) })
    alert('Settings saved')
  }

  return (
    <div>
      {!store.seeded && (
        <div className="card" style={{ background: 'var(--brand-soft)' }}>
          <h2>শুরু করুন</h2>
          <p className="muted mb">এক ক্লিকে ১০টি বাংলাদেশি খাবার (৫ ক্যাটাগরি), ৮টি টেবিল, ১২টি উপকরণ ও রেসিপি, ৩ জন কাস্টমার ও ৪ জন স্টাফ লোড হবে।</p>
          <button className="btn" onClick={store.loadStarter}>Load starter menu</button>
        </div>
      )}

      <div className="card">
        <div className="row space-between">
          <h2>Menu Management ({dishes.length})</h2>
          <button className="btn sm" onClick={openAdd}>+ Add Dish</button>
        </div>
        {dishes.length === 0 && <p className="muted">কোনো খাবার নেই।</p>}
        {dishes.map((d) => {
          const cost = dishFoodCost(d.id, recipes, ingredients)
          const margin = dishMargin(d, recipes, ingredients)
          return (
            <div className="list-row" key={d.id}>
              <img src={d.photo} alt={d.name} loading="lazy" />
              <div className="grow">
                <div style={{ fontWeight: 700 }}>{d.name} <span className="muted">· {d.nameBn}</span></div>
                <div className="muted">{d.category} · {money(d.price)}{d.available ? '' : ' · Unavailable'}</div>
                {cost > 0 ? (
                  <div className="muted">Food Cost {money(Math.round(cost))} · Profit {money(d.price - Math.round(cost))} · Margin {margin}%</div>
                ) : (
                  <div className="muted">রেসিপি নেই — Food Cost হিসাব হয়নি</div>
                )}
              </div>
              <button className="btn secondary sm" onClick={() => openEdit(d)}>Edit</button>
              <button className="btn danger sm" onClick={() => deleteDish(d.id)}>Delete</button>
            </div>
          )
        })}
      </div>

      {showForm && (
        <div className="card">
          <h2>{editing ? `Edit — ${editing.name}` : 'Add New Dish'}</h2>
          <div className="form-grid">
            <div>
              <label className="lbl" htmlFor="d-name">Dish name (English)</label>
              <input id="d-name" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Chicken Biryani" />
            </div>
            <div>
              <label className="lbl" htmlFor="d-namebn">নাম (বাংলা)</label>
              <input id="d-namebn" className="field" value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} placeholder="চিকেন বিরিয়ানি" />
            </div>
            <div>
              <label className="lbl" htmlFor="d-price">Price (৳)</label>
              <input id="d-price" className="field" type="number" min="0" value={form.price || ''} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} />
            </div>
            <div>
              <label className="lbl" htmlFor="d-cat">Category</label>
              <select id="d-cat" className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {categories.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
            </div>
            <div className="full">
              <label className="lbl" htmlFor="d-photo">Photo URL</label>
              <input id="d-photo" className="field" value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} placeholder="https://..." />
            </div>
            <div className="full">
              <label className="switch"><span>Available</span><input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} /></label>
            </div>
          </div>
          <div className="mt">
            <h3>Recipe — Food Cost</h3>
            <p className="muted mb">১ সার্ভিং-এর জন্য কোন উপকরণ কতটুকু লাগে লিখুন — অর্ডার দিলেই এই পরিমাণ স্টক থেকে কাটবে, আর Food Cost হিসাব হবে।</p>
            {ingredients.length === 0 && (
              <p className="muted mb">আগে Inventory-তে উপকরণ যোগ করুন, অথবা "Load starter menu" দিয়ে নমুনা উপকরণ লোড করুন।</p>
            )}
            {recipeLines.map((line, idx) => (
              <div className="row mb" key={idx}>
                <select
                  className="field"
                  value={line.ingredientId}
                  onChange={(e) => setRecipeLines(recipeLines.map((l, i) => (i === idx ? { ...l, ingredientId: e.target.value } : l)))}
                >
                  <option value="">— উপকরণ বাছুন —</option>
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>{ing.name} ({ing.unit}) — {money(ing.costPerUnit)}/{ing.unit}</option>
                  ))}
                </select>
                <input
                  className="field"
                  style={{ maxWidth: 110 }}
                  type="number"
                  min="0"
                  step="0.001"
                  value={line.qty || ''}
                  placeholder="Qty"
                  onChange={(e) => setRecipeLines(recipeLines.map((l, i) => (i === idx ? { ...l, qty: parseFloat(e.target.value) || 0 } : l)))}
                />
                <button className="btn danger sm" onClick={() => setRecipeLines(recipeLines.filter((_, i) => i !== idx))} aria-label="Remove ingredient">×</button>
              </div>
            ))}
            <button className="btn secondary sm" onClick={() => setRecipeLines([...recipeLines, { ingredientId: '', qty: 0 }])}>+ Add Ingredient</button>
            {recipeLines.length > 0 && (
              <p className="muted mt">
                এই রেসিপির Food Cost: {money(Math.round(recipeLines.reduce((s, l) => {
                  const ing = ingredients.find((i) => i.id === l.ingredientId)
                  return s + (ing ? ing.costPerUnit * l.qty : 0)
                }, 0)))}
                {form.price > 0 && (
                  <> · Profit: {money(Math.max(0, form.price - Math.round(recipeLines.reduce((s, l) => {
                    const ing = ingredients.find((i) => i.id === l.ingredientId)
                    return s + (ing ? ing.costPerUnit * l.qty : 0)
                  }, 0))))} · Margin: {Math.round(((form.price - recipeLines.reduce((s, l) => {
                    const ing = ingredients.find((i) => i.id === l.ingredientId)
                    return s + (ing ? ing.costPerUnit * l.qty : 0)
                  }, 0)) / form.price) * 100)}%</>
                )}
              </p>
            )}
          </div>
          <div className="row mt">
            <button className="btn block" onClick={saveDish}>Save Dish</button>
            <button className="btn secondary block" onClick={() => { setEditing(null); setShowForm(false); setForm(EMPTY_DISH); setRecipeLines([]) }}>Cancel</button>
          </div>
        </div>
      )}

      <div className="card">
        <h2>Categories</h2>
        <div className="row wrap mb">
          {categories.map((c) => (
            <span key={c} className="pill served" style={{ padding: '6px 12px' }}>
              {c}
              <button
                style={{ marginLeft: 6, fontWeight: 800 }}
                onClick={() => { if (confirm(`"${c}" ক্যাটাগরি মুছবেন?`)) store.setCategories(categories.filter((x) => x !== c)) }}
                aria-label={`Remove ${c}`}
              >×</button>
            </span>
          ))}
        </div>
        <div className="row">
          <input className="field" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="New category name" />
          <button className="btn" onClick={addCategory}>Add</button>
        </div>
        <p className="muted mt">Default: {DEFAULT_CATEGORIES.join(', ')}</p>
      </div>

      <div className="card">
        <h2>Tables ({tables.length})</h2>
        {tables.map((t) => (
          <div className="list-row" key={t.id}>
            <div className="grow">
              <strong>{t.name}</strong> <span className="muted">· {t.seats} seats · {t.status}</span>
            </div>
            <button className="btn danger sm" onClick={() => { if (confirm(`${t.name} মুছবেন?`)) store.setTables(tables.filter((x) => x.id !== t.id)) }}>Delete</button>
          </div>
        ))}
        <div className="row mt">
          <input className="field" value={newTableName} onChange={(e) => setNewTableName(e.target.value)} placeholder={`Table ${tables.length + 1}`} />
          <input className="field" style={{ maxWidth: 90 }} type="number" min="1" value={newTableSeats} onChange={(e) => setNewTableSeats(e.target.value)} placeholder="Seats" />
          <button className="btn" onClick={addTable}>Add Table</button>
        </div>
      </div>

      <div className="card">
        <h2>Settings</h2>
        <label className="lbl" htmlFor="s-name">Restaurant name</label>
        <input id="s-name" className="field" value={draftSettings.restaurantName} onChange={(e) => setDraftSettings({ ...draftSettings, restaurantName: e.target.value })} />
        <label className="lbl" htmlFor="s-vat">VAT %</label>
        <input id="s-vat" className="field" type="number" min="0" value={draftSettings.vatPercent} onChange={(e) => setDraftSettings({ ...draftSettings, vatPercent: parseFloat(e.target.value) || 0 })} />
        <h3 className="mt">Payment methods</h3>
        {(['cash', 'bkash', 'nagad', 'card'] as PaymentMethod[]).map((m) => (
          <label className="switch" key={m}>
            <span>{PAYMENT_LABELS[m]}</span>
            <input
              type="checkbox"
              checked={draftSettings.payments[m]}
              onChange={(e) => setDraftSettings({ ...draftSettings, payments: { ...draftSettings.payments, [m]: e.target.checked } })}
            />
          </label>
        ))}
        <button className="btn block mt" onClick={saveSettings}>Save Settings</button>
        <p className="muted mt">QR menu address: {window.location.origin}{window.location.pathname}?guest=1&table=1</p>
      </div>

      <div className="card">
        <h2>Data</h2>
        <p className="muted mb">{orders.length} টি অর্ডার সংরক্ষিত আছে (এই ডিভাইসে)। সব ডাটা মুছতে Reset চাপুন।</p>
        <button
          className="btn danger block"
          onClick={() => { if (confirm('সব মেনু, টেবিল, অর্ডার, স্টক, কাস্টমার ও স্টাফ মুছে ফেলবেন?')) { store.resetAll(); setDraftSettings({ restaurantName: 'My Restaurant', vatPercent: 5, payments: { cash: true, bkash: true, nagad: true, card: true } }) } }}
        >
          Reset All Data
        </button>
      </div>
    </div>
  )
}
