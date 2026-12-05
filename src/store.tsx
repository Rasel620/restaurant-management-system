import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Dish, Order, Settings, StoreState, Table } from './types'
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, STARTER_DISHES, STARTER_TABLES } from './data'

const KEY = 'restaurant-pos-v1'

const EMPTY: StoreState = {
  dishes: [],
  categories: DEFAULT_CATEGORIES,
  tables: [],
  orders: [],
  settings: DEFAULT_SETTINGS,
  seeded: false,
}

function load(): StoreState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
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
  addOrder: (o: Omit<Order, 'id' | 'createdAt'>) => Order
  updateOrder: (id: number, patch: Partial<Order>) => void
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
      addOrder: (o) => {
        const order: Order = { ...o, id: nextOrderId, createdAt: Date.now() }
        setState((s) => ({ ...s, orders: [order, ...s.orders] }))
        return order
      },
      updateOrder: (id, patch) =>
        setState((s) => ({
          ...s,
          orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)),
        })),
      loadStarter: () =>
        setState((s) => ({
          ...s,
          dishes: STARTER_DISHES,
          categories: DEFAULT_CATEGORIES,
          tables: s.tables.length ? s.tables : STARTER_TABLES,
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
