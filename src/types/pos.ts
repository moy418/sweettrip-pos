// =================================
// SWEETTRIP POS - TYPES
// =================================

export interface POSProduct {
  id: string
  name: string
  description?: string
  price: number
  compare_price?: number
  currency: string
  sku?: string
  barcode?: string
  category_id?: string
  category_name?: string
  image_urls: string[]
  stock_quantity: number
  is_active: boolean
  tax_rate: number
  created_at: string
  updated_at: string
}

export interface POSCartItem {
  product: POSProduct
  quantity: number
  unit_price: number
  total_price: number
  tax_amount: number
  discount_amount: number
}

export interface POSPayment {
  id: string
  method: 'cash' | 'card' | 'digital_wallet' | 'split'
  amount: number
  currency: string
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  transaction_id?: string
  stripe_payment_intent_id?: string
  created_at: string
}

export interface POSSale {
  id: string
  sale_number: string
  cashier_id: string
  cashier_name: string
  customer_id?: string
  customer_name?: string
  customer_email?: string
  customer_phone?: string
  items: POSCartItem[]
  subtotal: number
  tax_amount: number
  discount_amount: number
  total_amount: number
  currency: string
  payments: POSPayment[]
  status: 'pending' | 'completed' | 'cancelled' | 'refunded'
  notes?: string
  created_at: string
  updated_at: string
}

export interface POSUser {
  id: string
  email: string
  first_name: string
  last_name: string
  role: 'cashier' | 'manager' | 'admin'
  is_active: boolean
  permissions: string[]
  created_at: string
  updated_at: string
}
