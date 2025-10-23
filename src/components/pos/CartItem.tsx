// =================================
// SWEETTRIP POS - CART ITEM COMPONENT
// =================================

import React from 'react'
import { Card, CardContent } from '../ui/Card'
import { Button } from '../ui/Button'
import { POSCartItem } from '../../types/pos'
import { formatPrice } from '../../utils'
import { Minus, Plus, Trash2, Package } from 'lucide-react'

interface CartItemProps {
  item: POSCartItem
  onUpdateQuantity: (productId: string, quantity: number) => void
  onRemove: (productId: string) => void
}

const CartItem: React.FC<CartItemProps> = ({ item, onUpdateQuantity, onRemove }) => {
  const { product, quantity, unit_price, total_price, tax_amount } = item

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity < 1) {
      onRemove(product.id)
    } else {
      onUpdateQuantity(product.id, newQuantity)
    }
  }

  const handleIncrement = () => {
    handleQuantityChange(quantity + 1)
  }

  const handleDecrement = () => {
    handleQuantityChange(quantity - 1)
  }

  const handleRemove = () => {
    onRemove(product.id)
  }

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      {/* Información del Producto */}
      <div className="flex items-center space-x-3 flex-1">
        {/* Imagen del Producto */}
        <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center overflow-hidden">
          {product.image_urls && product.image_urls.length > 0 ? (
            <img
              src={product.image_urls[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <Package className="h-6 w-6 text-gray-400" />
          )}
        </div>

        {/* Detalles del Producto */}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate text-sm">
            {product.name}
          </h3>
          <p className="text-xs text-gray-500">
            {formatPrice(unit_price)} c/u
          </p>
        </div>
      </div>

      {/* Controles de Cantidad */}
      <div className="flex items-center space-x-2">
        {/* Botón Decrementar */}
        <Button
          onClick={handleDecrement}
          variant="outline"
          size="sm"
          className="h-7 w-7 p-0"
        >
          <Minus className="h-3 w-3" />
        </Button>

        {/* Cantidad */}
        <div className="w-8 text-center">
          <span className="text-sm font-medium">{quantity}</span>
        </div>

        {/* Botón Incrementar */}
        <Button
          onClick={handleIncrement}
          variant="outline"
          size="sm"
          className="h-7 w-7 p-0"
        >
          <Plus className="h-3 w-3" />
        </Button>

        {/* Total del Item */}
        <div className="text-right min-w-0 ml-3">
          <div className="text-sm font-bold text-gray-900">
            {formatPrice(total_price)}
          </div>
        </div>

        {/* Botón Eliminar */}
        <Button
          onClick={handleRemove}
          variant="outline"
          size="sm"
          className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  )
}

export default CartItem
