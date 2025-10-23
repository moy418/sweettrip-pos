// =================================
// SWEETTRIP POS - MAIN STORE
// =================================

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { POSProduct, POSCartItem, POSSale, POSUser } from '../types/pos'

interface POSStore {
  // Current User
  currentUser: POSUser | null
  isAuthenticated: boolean
  
  // Current Sale
  currentSale: POSSale | null
  cartItems: POSCartItem[]
  subtotal: number
  taxAmount: number
  discountAmount: number
  totalAmount: number
  
  // Cash Session
  currentCashSession: string | null
  cashDrawerAmount: number
  
  // Actions
  setCurrentUser: (user: POSUser | null) => void
  addToCart: (product: POSProduct, quantity?: number) => void
  removeFromCart: (productId: string) => void
  updateCartItemQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  applyDiscount: (amount: number, type: 'percentage' | 'fixed') => void
  removeDiscount: () => void
  startNewSale: () => void
  completeSale: (sale: POSSale) => void
  cancelSale: () => void
  setCashSession: (sessionId: string | null) => void
  updateCashDrawer: (amount: number) => void
  
  // Getters
  getCartItemCount: () => number
  getCartItem: (productId: string) => POSCartItem | undefined
  isProductInCart: (productId: string) => boolean
  calculateTotals: () => void
}

export const usePOSStore = create<POSStore>()(
  persist(
    (set, get) => ({
      // Initial State
      currentUser: {
        id: '1',
        email: 'cashier@sweettrip.com',
        first_name: 'Usuario',
        last_name: 'POS',
        role: 'cashier',
        is_active: true,
        permissions: ['pos_access'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      isAuthenticated: true,
      currentSale: null,
      cartItems: [],
      subtotal: 0,
      taxAmount: 0,
      discountAmount: 0,
      totalAmount: 0,
      currentCashSession: null,
      cashDrawerAmount: 0,
      
      // Actions
      setCurrentUser: (user) => set({ 
        currentUser: user, 
        isAuthenticated: !!user 
      }),
      
      addToCart: (product, quantity = 1) => {
        const { cartItems } = get()
        const existingItem = cartItems.find(item => item.product.id === product.id)
        
        if (existingItem) {
          const updatedItems = cartItems.map(item =>
            item.product.id === product.id
              ? {
                  ...item,
                  quantity: item.quantity + quantity,
                  total_price: (item.quantity + quantity) * item.unit_price,
                  tax_amount: (item.quantity + quantity) * item.unit_price * (product.tax_rate || 0.08)
                }
              : item
          )
          set({ cartItems: updatedItems })
        } else {
          const newItem: POSCartItem = {
            product,
            quantity,
            unit_price: product.price,
            total_price: product.price * quantity,
            tax_amount: product.price * quantity * (product.tax_rate || 0.08),
            discount_amount: 0
          }
          set({ cartItems: [...cartItems, newItem] })
        }
        
        get().calculateTotals()
      },
      
      removeFromCart: (productId) => {
        const { cartItems } = get()
        const updatedItems = cartItems.filter(item => item.product.id !== productId)
        set({ cartItems: updatedItems })
        get().calculateTotals()
      },
      
      updateCartItemQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId)
          return
        }
        
        const { cartItems } = get()
        const updatedItems = cartItems.map(item =>
          item.product.id === productId
            ? {
                ...item,
                quantity,
                total_price: quantity * item.unit_price,
                tax_amount: quantity * item.unit_price * (item.product.tax_rate || 0.08)
              }
            : item
        )
        set({ cartItems: updatedItems })
        get().calculateTotals()
      },
      
      clearCart: () => set({ 
        cartItems: [], 
        subtotal: 0, 
        taxAmount: 0, 
        discountAmount: 0, 
        totalAmount: 0 
      }),
      
      applyDiscount: (amount, type) => {
        const { subtotal } = get()
        const discountAmount = type === 'percentage' 
          ? (subtotal * amount) / 100 
          : amount
        
        set({ discountAmount: Math.min(discountAmount, subtotal) })
        get().calculateTotals()
      },
      
      removeDiscount: () => set({ discountAmount: 0 }),
      
      startNewSale: () => set({ 
        currentSale: null, 
        cartItems: [], 
        subtotal: 0, 
        taxAmount: 0, 
        discountAmount: 0, 
        totalAmount: 0 
      }),
      
      completeSale: (sale) => set({ 
        currentSale: sale, 
        cartItems: [], 
        subtotal: 0, 
        taxAmount: 0, 
        discountAmount: 0, 
        totalAmount: 0 
      }),
      
      cancelSale: () => set({ 
        currentSale: null, 
        cartItems: [], 
        subtotal: 0, 
        taxAmount: 0, 
        discountAmount: 0, 
        totalAmount: 0 
      }),
      
      setCashSession: (sessionId) => set({ currentCashSession: sessionId }),
      
      updateCashDrawer: (amount) => set({ cashDrawerAmount: amount }),
      
      // Getters
      getCartItemCount: () => {
        const { cartItems } = get()
        return cartItems.reduce((total, item) => total + item.quantity, 0)
      },
      
      getCartItem: (productId) => {
        const { cartItems } = get()
        return cartItems.find(item => item.product.id === productId)
      },
      
      isProductInCart: (productId) => {
        const { cartItems } = get()
        return cartItems.some(item => item.product.id === productId)
      },
      
      calculateTotals: () => {
        const { cartItems, discountAmount } = get()
        const subtotal = cartItems.reduce((total, item) => total + item.total_price, 0)
        const taxAmount = cartItems.reduce((total, item) => total + item.tax_amount, 0)
        const totalAmount = subtotal + taxAmount - discountAmount
        
        set({ 
          subtotal: Math.round(subtotal * 100) / 100,
          taxAmount: Math.round(taxAmount * 100) / 100,
          totalAmount: Math.round(totalAmount * 100) / 100
        })
      }
    }),
    {
      name: 'sweettrip-pos-store',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        currentCashSession: state.currentCashSession,
        cashDrawerAmount: state.cashDrawerAmount
      })
    }
  )
)
