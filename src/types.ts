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

/** One stock item, e.g. Rice (kg), Chicken (kg), Egg (piece). */
export interface Ingredient {
  id: string
  name: string
  nameBn: string
  unit: string
  stock: number
  threshold: number
  /** Cost in ৳ per 1 unit — used for food-cost calculation. */
  costPerUnit: number
}

/** One line of a dish recipe: qty of an ingredient per 1 serving. */
export interface RecipeLine {
  ingredientId: string
  qty: number
}

export interface Recipe {
  dishId: string
  lines: RecipeLine[]
}

export interface Customer {
  id: string
  name: string
  phone: string
  visits: number
  totalSpent: number
  /** 1 point per ৳100 spent. 1 point = ৳1 discount when redeemed. */
  points: number
}

export type StaffRole = 'Chef' | 'Waiter' | 'Cashier' | 'Manager'

export interface Staff {
  id: string
  name: string
  role: StaffRole
  phone: string
}

export interface Attendance {
  staffId: string
  /** Local date YYYY-MM-DD. */
  date: string
  checkIn: string | null
  checkOut: string | null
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
  customerId: string | null
  /** Loyalty points redeemed on this order (1 point = ৳1 off). */
  pointsRedeemed: number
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
  ingredients: Ingredient[]
  recipes: Recipe[]
  customers: Customer[]
  staff: Staff[]
  attendance: Attendance[]
}
