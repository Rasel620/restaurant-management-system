import type { Dish, Settings, Table } from './types'

export const DEFAULT_CATEGORIES = ['Rice', 'Curry', 'Bread', 'Drinks', 'Dessert']

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=70`

export const STARTER_DISHES: Dish[] = [
  { id: 'd1', name: 'Chicken Biryani', nameBn: 'চিকেন বিরিয়ানি', price: 280, category: 'Rice', photo: img('photo-1563379091339-03b21ab4a4f8'), available: true },
  { id: 'd2', name: 'Beef Kacchi', nameBn: 'বিফ কাচ্চি', price: 320, category: 'Rice', photo: img('photo-1589302168068-964664d93dc0'), available: true },
  { id: 'd3', name: 'Morog Polao', nameBn: 'মোরগ পোলাও', price: 260, category: 'Rice', photo: img('photo-1606491956689-2ea866880c84'), available: true },
  { id: 'd4', name: 'Chicken Roast', nameBn: 'চিকেন রোস্ট', price: 180, category: 'Curry', photo: img('photo-1598103442097-8b74394b95c6'), available: true },
  { id: 'd5', name: 'Beef Bhuna', nameBn: 'বিফ ভুনা', price: 240, category: 'Curry', photo: img('photo-1603360946369-dc9bb6258143'), available: true },
  { id: 'd6', name: 'Fish Curry', nameBn: 'মাছের ঝোল', price: 200, category: 'Curry', photo: img('photo-1467003909585-2f8a72700288'), available: true },
  { id: 'd7', name: 'Vegetable Khichuri', nameBn: 'সবজি খিচুড়ি', price: 120, category: 'Rice', photo: img('photo-1547592180-85f173990554'), available: true },
  { id: 'd8', name: 'Paratha', nameBn: 'পরোটা', price: 40, category: 'Bread', photo: img('photo-1565557623262-b51c2513a641'), available: true },
  { id: 'd9', name: 'Borhani', nameBn: 'বোরহানি', price: 60, category: 'Drinks', photo: img('photo-1553530666-ba11a7da3888'), available: true },
  { id: 'd10', name: 'Firni', nameBn: 'ফিরনি', price: 80, category: 'Dessert', photo: img('photo-1488477181946-6428a0291777'), available: true },
]

export const STARTER_TABLES: Table[] = Array.from({ length: 8 }, (_, i) => ({
  id: `t${i + 1}`,
  name: `Table ${i + 1}`,
  seats: i % 2 === 0 ? 4 : 2,
  status: 'free' as const,
}))

export const DEFAULT_SETTINGS: Settings = {
  restaurantName: 'My Restaurant',
  vatPercent: 5,
  payments: { cash: true, bkash: true, nagad: true, card: true },
}

export const PAYMENT_LABELS: Record<string, string> = {
  cash: 'Cash',
  bkash: 'bKash',
  nagad: 'Nagad',
  card: 'Card',
}

export const ORDER_TYPE_LABELS: Record<string, string> = {
  'dine-in': 'Dine-in',
  takeaway: 'Takeaway',
  online: 'Online',
}

export const STATUS_LABELS: Record<string, string> = {
  new: 'New',
  preparing: 'Preparing',
  ready: 'Ready',
  served: 'Served',
}

export const STATUS_ORDER = ['new', 'preparing', 'ready', 'served'] as const

export function money(n: number): string {
  return `৳${n.toLocaleString('en-US')}`
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9)
}
