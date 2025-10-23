// =================================
// SWEETTRIP POS - DASHBOARD
// =================================

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { usePOSStore } from '../../stores/posStore'
import { useBarcodeScanner } from '../../hooks/useBarcodeScanner'
import ProductSearch from './ProductSearch'
import CartItem from './CartItem'
import CartSummary from './CartSummary'
import { 
  ShoppingCart, 
  DollarSign, 
  Package, 
  Users, 
  TrendingUp,
  Clock,
  CreditCard,
  Banknote,
  Barcode
} from 'lucide-react'

const POSDashboard: React.FC = () => {
  const { 
    currentUser, 
    cartItems, 
    subtotal, 
    taxAmount, 
    discountAmount,
    totalAmount,
    getCartItemCount,
    startNewSale,
    currentCashSession,
    updateCartItemQuantity,
    removeFromCart,
    clearCart,
    applyDiscount,
    removeDiscount
  } = usePOSStore()

  const { isScanning, lastScannedCode } = useBarcodeScanner()
  const cartItemCount = getCartItemCount()

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header Simple */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            🏪 SweetTrip POS
          </h1>
          <div className="flex items-center space-x-4 mt-2">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isScanning ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
              <span className="text-sm text-gray-600">
                {isScanning ? 'Escaneando...' : 'Escáner listo'}
              </span>
            </div>
            {cartItemCount > 0 && (
              <div className="text-sm text-gray-600">
                {cartItemCount} productos • Total: ${totalAmount.toFixed(2)}
              </div>
            )}
          </div>
        </div>

        {/* Layout Principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna Principal - Búsqueda y Carrito */}
          <div className="lg:col-span-2 space-y-6">
            {/* Búsqueda de Productos */}
            <ProductSearch />

            {/* Carrito de Compras */}
            {cartItemCount > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Carrito ({cartItemCount} productos)</span>
                    <Button
                      onClick={clearCart}
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                    >
                      Limpiar
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <CartItem
                        key={item.product.id}
                        item={item}
                        onUpdateQuantity={updateCartItemQuantity}
                        onRemove={removeFromCart}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Columna Lateral - Resumen y Acciones */}
          <div className="space-y-6">
            {/* Resumen del Carrito */}
            <CartSummary
              cartItems={cartItems}
              subtotal={subtotal}
              taxAmount={taxAmount}
              discountAmount={discountAmount}
              totalAmount={totalAmount}
              onClearCart={clearCart}
              onApplyDiscount={applyDiscount}
              onRemoveDiscount={removeDiscount}
              onProceedToCheckout={() => {
                // La navegación se maneja en CartSummary
              }}
            />

            {/* Acciones Rápidas */}
            <Card>
              <CardHeader>
                <CardTitle>Acciones</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  onClick={startNewSale}
                  className="w-full"
                  variant="default"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Nueva Venta
                </Button>
                
                <Button 
                  className="w-full"
                  variant="outline"
                >
                  <Package className="h-4 w-4 mr-2" />
                  Inventario
                </Button>
                
                <Button 
                  className="w-full"
                  variant="outline"
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Reportes
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default POSDashboard
