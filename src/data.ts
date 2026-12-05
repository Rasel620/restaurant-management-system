import type { Attendance, Customer, Dish, Ingredient, Recipe, Settings, Staff, Table } from './types'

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

/** Starter ingredients — costPerUnit is ৳ per 1 unit. */
export const STARTER_INGREDIENTS: Ingredient[] = [
  { id: 'ing-rice', name: 'Rice', nameBn: 'চাল', unit: 'kg', stock: 50, threshold: 10, costPerUnit: 70 },
  { id: 'ing-chicken', name: 'Chicken', nameBn: 'মুরগি', unit: 'kg', stock: 20, threshold: 5, costPerUnit: 220 },
  { id: 'ing-beef', name: 'Beef', nameBn: 'গরুর মাংস', unit: 'kg', stock: 15, threshold: 5, costPerUnit: 750 },
  { id: 'ing-fish', name: 'Fish', nameBn: 'মাছ', unit: 'kg', stock: 10, threshold: 3, costPerUnit: 350 },
  { id: 'ing-onion', name: 'Onion', nameBn: 'পেঁয়াজ', unit: 'kg', stock: 25, threshold: 5, costPerUnit: 60 },
  { id: 'ing-oil', name: 'Cooking Oil', nameBn: 'তেল', unit: 'litre', stock: 20, threshold: 5, costPerUnit: 180 },
  { id: 'ing-spice', name: 'Spices', nameBn: 'মসলা', unit: 'kg', stock: 5, threshold: 1, costPerUnit: 400 },
  { id: 'ing-flour', name: 'Flour', nameBn: 'ময়দা', unit: 'kg', stock: 15, threshold: 3, costPerUnit: 60 },
  { id: 'ing-milk', name: 'Milk', nameBn: 'দুধ', unit: 'litre', stock: 12, threshold: 3, costPerUnit: 90 },
  { id: 'ing-yogurt', name: 'Yogurt', nameBn: 'দই', unit: 'kg', stock: 8, threshold: 2, costPerUnit: 200 },
  { id: 'ing-sugar', name: 'Sugar', nameBn: 'চিনি', unit: 'kg', stock: 10, threshold: 2, costPerUnit: 110 },
  { id: 'ing-ghee', name: 'Ghee', nameBn: 'ঘি', unit: 'kg', stock: 3, threshold: 1, costPerUnit: 1200 },
]

/** Starter recipes — quantities are per 1 serving. */
export const STARTER_RECIPES: Recipe[] = [
  { dishId: 'd1', lines: [
    { ingredientId: 'ing-rice', qty: 0.25 }, { ingredientId: 'ing-chicken', qty: 0.2 },
    { ingredientId: 'ing-onion', qty: 0.05 }, { ingredientId: 'ing-oil', qty: 0.03 },
    { ingredientId: 'ing-spice', qty: 0.01 },
  ] },
  { dishId: 'd2', lines: [
    { ingredientId: 'ing-rice', qty: 0.25 }, { ingredientId: 'ing-beef', qty: 0.2 },
    { ingredientId: 'ing-onion', qty: 0.05 }, { ingredientId: 'ing-oil', qty: 0.03 },
    { ingredientId: 'ing-spice', qty: 0.01 },
  ] },
  { dishId: 'd3', lines: [
    { ingredientId: 'ing-rice', qty: 0.25 }, { ingredientId: 'ing-chicken', qty: 0.18 },
    { ingredientId: 'ing-ghee', qty: 0.01 }, { ingredientId: 'ing-onion', qty: 0.04 },
  ] },
  { dishId: 'd4', lines: [
    { ingredientId: 'ing-chicken', qty: 0.25 }, { ingredientId: 'ing-oil', qty: 0.02 },
    { ingredientId: 'ing-spice', qty: 0.01 }, { ingredientId: 'ing-yogurt', qty: 0.05 },
  ] },
  { dishId: 'd5', lines: [
    { ingredientId: 'ing-beef', qty: 0.2 }, { ingredientId: 'ing-onion', qty: 0.06 },
    { ingredientId: 'ing-oil', qty: 0.03 }, { ingredientId: 'ing-spice', qty: 0.015 },
  ] },
  { dishId: 'd6', lines: [
    { ingredientId: 'ing-fish', qty: 0.2 }, { ingredientId: 'ing-onion', qty: 0.05 },
    { ingredientId: 'ing-oil', qty: 0.03 }, { ingredientId: 'ing-spice', qty: 0.01 },
  ] },
  { dishId: 'd7', lines: [
    { ingredientId: 'ing-rice', qty: 0.2 }, { ingredientId: 'ing-oil', qty: 0.02 },
    { ingredientId: 'ing-spice', qty: 0.01 },
  ] },
  { dishId: 'd8', lines: [
    { ingredientId: 'ing-flour', qty: 0.1 }, { ingredientId: 'ing-oil', qty: 0.02 },
  ] },
  { dishId: 'd9', lines: [
    { ingredientId: 'ing-yogurt', qty: 0.1 }, { ingredientId: 'ing-sugar', qty: 0.02 },
    { ingredientId: 'ing-spice', qty: 0.005 },
  ] },
  { dishId: 'd10', lines: [
    { ingredientId: 'ing-milk', qty: 0.2 }, { ingredientId: 'ing-rice', qty: 0.03 },
    { ingredientId: 'ing-sugar', qty: 0.03 },
  ] },
]

/** Sample customers (demo data — replace with real customers). */
export const STARTER_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'রহিম উদ্দিন', phone: '01700000001', visits: 12, totalSpent: 8450, points: 84 },
  { id: 'c2', name: 'করিম মিয়া', phone: '01800000002', visits: 7, totalSpent: 4230, points: 42 },
  { id: 'c3', name: 'সুমাইয়া আক্তার', phone: '01900000003', visits: 4, totalSpent: 1980, points: 19 },
]

export const STARTER_STAFF: Staff[] = [
  { id: 's1', name: 'আব্দুল কাদের', role: 'Chef', phone: '01711111111' },
  { id: 's2', name: 'সোহেল রানা', role: 'Waiter', phone: '01722222222' },
  { id: 's3', name: 'নাঈম হোসেন', role: 'Cashier', phone: '01733333333' },
  { id: 's4', name: 'তানভীর আহমেদ', role: 'Manager', phone: '01744444444' },
]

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

export const STAFF_ROLES = ['Chef', 'Waiter', 'Cashier', 'Manager'] as const

export const INGREDIENT_UNITS = ['kg', 'litre', 'piece', 'packet', 'dozen'] as const

/** Loyalty: 1 point per ৳100 spent; 1 point = ৳1 discount when redeemed. */
export const POINTS_PER_TAKA = 100
export const POINT_VALUE_TAKA = 1

export function money(n: number): string {
  return `৳${n.toLocaleString('en-US')}`
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9)
}

/** Local date as YYYY-MM-DD. */
export function todayKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Current local time as HH:MM. */
export function nowTime(): string {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** Hours between two HH:MM times, or null if either is missing. */
export function hoursBetween(start: string | null, end: string | null): number | null {
  if (!start || !end) return null
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  const mins = eh * 60 + em - (sh * 60 + sm)
  return mins >= 0 ? mins / 60 : null
}

/** Food cost of one serving of a dish, from its recipe. */
export function dishFoodCost(dishId: string, recipes: Recipe[], ingredients: Ingredient[]): number {
  const recipe = recipes.find((r) => r.dishId === dishId)
  if (!recipe) return 0
  return recipe.lines.reduce((sum, line) => {
    const ing = ingredients.find((i) => i.id === line.ingredientId)
    return sum + (ing ? ing.costPerUnit * line.qty : 0)
  }, 0)
}

/** Profit margin % of a dish: (price - cost) / price * 100. */
export function dishMargin(dish: Dish, recipes: Recipe[], ingredients: Ingredient[]): number {
  if (dish.price <= 0) return 0
  const cost = dishFoodCost(dish.id, recipes, ingredients)
  return Math.round(((dish.price - cost) / dish.price) * 100)
}

export function isLowStock(ing: Ingredient): boolean {
  return ing.stock <= ing.threshold
}
