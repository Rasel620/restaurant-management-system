import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Attendance, Customer, Dish, Ingredient, Order, Recipe, Settings, Staff, StoreState, Table } from './types'
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  POINTS_PER_TAKA,
  STARTER_CUSTOMERS,
  STARTER_DISHES,
  STARTER_INGREDIENTS,
  STARTER_RECIPES,
  STARTER_STAFF,
  STARTER_TABLES,
} from './data'

const KEY = 'restaurant-pos-v1'

const EMPTY: StoreState = {
  dishes: [],
  categories: DEFAULT_CATEGORIES,
  tables: [],
  orders: [],
  settings: DEFAULT_SETTINGS,
  seeded: false,
  ingredients: [],
  recipes: [],
  customers: [],
  staff: [],
  attendance: [],
}

function load(): StoreState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
    // Merge over EMPTY so older saved data (v1) gains the new Phase 2 fields.
    return { ...EMPTY, ...JSON.parse(raw) }
  } catch {
    return EMPTY
  }
}

interface Store extends StoreState {
  setDishes: (d: Dish[]) => void
  setCategories: (c: string[]) => void
  setTables: (t: Table[]) => void
  setSettings: (s: Settings) => void
  setIngredients: (i: Ingredient[]) => void
  setRecipes: (r: Recipe[]) => void
  setCustomers: (c: Customer[]) => void
  setStaff: (s: Staff[]) => void
  setAttendance: (a: Attendance[]) => void
  addOrder: (o: Omit<Order, 'id' | 'createdAt'>) => Order
  updateOrder: (id: number, patch: Partial<Order>) => void
  /** Mark an order paid and credit loyalty points to its customer. */
  collectPayment: (id: number, method: NonNullable<Order['paymentMethod']>) => void
  loadStarter: () => void
  resetAll: () => void
  nextOrderId: number
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const value = useMemo<Store>(() => {
    const nextOrderId = state.orders.reduce((m, o) => Math.max(m, o.id), 0) + 1
    return {
      ...state,
      nextOrderId,
      setDishes: (dishes) => setState((s) => ({ ...s, dishes })),
      setCategories: (categories) => setState((s) => ({ ...s, categories })),
      setTables: (tables) => setState((s) => ({ ...s, tables })),
      setSettings: (settings) => setState((s) => ({ ...s, settings })),
      setIngredients: (ingredients) => setState((s) => ({ ...s, ingredients })),
      setRecipes: (recipes) => setState((s) => ({ ...s, recipes })),
      setCustomers: (customers) => setState((s) => ({ ...s, customers })),
      setStaff: (staff) => setState((s) => ({ ...s, staff })),
      setAttendance: (attendance) => setState((s) => ({ ...s, attendance })),
      addOrder: (o) => {
        const order: Order = { ...o, id: nextOrderId, createdAt: Date.now() }
        setState((s) => {
          // Auto-deduct recipe ingredients for every dish in the order.
          const used = new Map<string, number>()
          for (const item of o.items) {
            const recipe = s.recipes.find((r) => r.dishId === item.dishId)
            if (!recipe) continue
            for (const line of recipe.lines) {
              used.set(line.ingredientId, (used.get(line.ingredientId) ?? 0) + line.qty * item.qty)
            }
          }
          const ingredients =
            used.size === 0
              ? s.ingredients
              : s.ingredients.map((ing) => {
                  const qty = used.get(ing.id)
                  return qty ? { ...ing, stock: Math.max(0, +(ing.stock - qty).toFixed(3)) } : ing
                })
          // Deduct redeemed loyalty points from the customer.
          const customers =
            o.customerId && o.pointsRedeemed > 0
              ? s.customers.map((c) =>
                  c.id === o.customerId ? { ...c, points: Math.max(0, c.points - o.pointsRedeemed) } : c,
                )
              : s.customers
          return { ...s, orders: [order, ...s.orders], ingredients, customers }
        })
        return order
      },
      updateOrder: (id, patch) =>
        setState((s) => ({
          ...s,
          orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)),
        })),
      collectPayment: (id, method) =>
        setState((s) => {
          const order = s.orders.find((o) => o.id === id)
          if (!order) return s
          const orders = s.orders.map((o) => (o.id === id ? { ...o, paid: true, paymentMethod: method } : o))
          if (!order.customerId || order.paid) return { ...s, orders }
          const earned = Math.floor(order.total / POINTS_PER_TAKA)
          const customers = s.customers.map((c) =>
            c.id === order.customerId
              ? { ...c, visits: c.visits + 1, totalSpent: c.totalSpent + order.total, points: c.points + earned }
              : c,
          )
          return { ...s, orders, customers }
        }),
      loadStarter: () =>
        setState((s) => ({
          ...s,
          dishes: STARTER_DISHES,
          categories: DEFAULT_CATEGORIES,
          tables: s.tables.length ? s.tables : STARTER_TABLES,
          ingredients: s.ingredients.length ? s.ingredients : STARTER_INGREDIENTS,
          recipes: s.recipes.length ? s.recipes : STARTER_RECIPES,
          customers: s.customers.length ? s.customers : STARTER_CUSTOMERS,
          staff: s.staff.length ? s.staff : STARTER_STAFF,
          seeded: true,
        })),
      resetAll: () => setState(EMPTY),
    }
  }, [state])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

/** Dish lookup helper shared by screens. */
export function dishById(dishes: Dish[], id: string): Dish | undefined {
  return dishes.find((d) => d.id === id)
}
