export type OrderType = 'dine-in' | 'takeaway' | 'online'
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'served'
export type PaymentMethod = 'cash' | 'bkash' | 'nagad' | 'card'
export type TableStatus = 'free' | 'occupied' | 'reserved'

export interface Dish {
  id: string
  name: string
  nameBn: string
  price: number
  category: string
  photo: string
  available: boolean
}

export interface CartItem {
  dishId: string
  qty: number
}

export interface OrderItem {
  dishId: string
  name: string
  price: number
  qty: number
}

export interface Order {
  id: number
  type: OrderType
  tableId: string | null
  items: OrderItem[]
  subtotal: number
  discount: number
  vat: number
  total: number
  status: OrderStatus
  paid: boolean
  paymentMethod: PaymentMethod | null
  createdAt: number
  source: 'pos' | 'qr'
}

export interface Table {
  id: string
  name: string
  seats: number
  status: TableStatus
}

export interface Settings {
  restaurantName: string
  vatPercent: number
  payments: Record<PaymentMethod, boolean>
}

export interface StoreState {
  dishes: Dish[]
  categories: string[]
  tables: Table[]
  orders: Order[]
  settings: Settings
  seeded: boolean
}
