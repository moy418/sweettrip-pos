// =================================
// SWEETTRIP POS - CART SUMMARY COMPONENT
// =================================

import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { POSCartItem } from '../../types/pos'
import { formatPrice } from '../../utils'
import { ShoppingCart, CreditCard, DollarSign, Percent, Trash2 } from 'lucide-react'

interface CartSummaryProps {
  cartItems: POSCartItem[]
  subtotal: number
  taxAmount: number
  discountAmount: number
  totalAmount: number
  onClearCart: () => void
  onApplyDiscount: (amount: number, type: 'percentage' | 'fixed') => void
  onRemoveDiscount: () => void
  onProceedToCheckout: () => void
}

const CartSummary: React.FC<CartSummaryProps> = ({
  cartItems,
  subtotal,
  taxAmount,
  discountAmount,
  totalAmount,
  onClearCart,
  onApplyDiscount,
  onRemoveDiscount,
  onProceedToCheckout
}) => {
  const navigate = useNavigate()
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const hasItems = cartItems.length > 0
  const hasDiscount = discountAmount > 0

  const handleQuickDiscount = (percentage: number) => {
    onApplyDiscount(percentage, 'percentage')
  }

  const handleProceedToCheckout = () => {
    navigate('/checkout')
  }

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <ShoppingCart className="h-5 w-5 mr-2" />
            Resumen de Venta
          </div>
          {hasItems && (
            <Button
              onClick={onClearCart}
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Limpiar
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Contador de Items */}
        <div className="text-center py-4">
          <div className="text-2xl font-bold text-gray-900">
            {itemCount} {itemCount === 1 ? 'producto' : 'productos'}
          </div>
          <div className="text-sm text-gray-500">
            {cartItems.length} {cartItems.length === 1 ? 'tipo' : 'tipos'} diferentes
          </div>
        </div>

        {/* Desglose de Precios */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal:</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          {hasDiscount && (
            <div className="flex justify-between text-sm text-green-600">
              <span>Descuento:</span>
              <span>-{formatPrice(discountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between text-sm">
            <span>Impuestos:</span>
            <span>{formatPrice(taxAmount)}</span>
          </div>

          <div className="border-t pt-2">
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
          </div>
        </div>

        {/* Descuentos Rápidos */}
        {hasItems && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">Descuentos</h4>
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={() => handleQuickDiscount(10)}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <Percent className="h-3 w-3 mr-1" />
                10%
              </Button>
              <Button
                onClick={() => onApplyDiscount(5, 'fixed')}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                <DollarSign className="h-3 w-3 mr-1" />
                -$5
              </Button>
            </div>
            {hasDiscount && (
              <Button
                onClick={onRemoveDiscount}
                variant="outline"
                size="sm"
                className="w-full text-red-600 hover:text-red-700"
              >
                Quitar Descuento
              </Button>
            )}
          </div>
        )}

        {/* Botón Principal */}
        {hasItems ? (
          <Button
            onClick={handleProceedToCheckout}
            className="w-full"
            size="lg"
          >
            <CreditCard className="h-5 w-5 mr-2" />
            Proceder al Pago
          </Button>
        ) : (
          <div className="text-center py-6 text-gray-500">
            <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">Carrito vacío</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default CartSummary
