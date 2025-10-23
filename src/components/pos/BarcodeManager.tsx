// =================================
// SWEETTRIP POS - BARCODE MANAGER
// =================================

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { ProductService } from '../../services/productService'
import { POSProduct } from '../../types/pos'
import { Barcode, Plus, Edit, Trash2, RefreshCw, Save, X } from 'lucide-react'
import { formatPrice } from '../../utils'
import toast from 'react-hot-toast'

const BarcodeManager: React.FC = () => {
  const [products, setProducts] = useState<POSProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [editingBarcode, setEditingBarcode] = useState<string | null>(null)
  const [newBarcode, setNewBarcode] = useState<string>('')

  const loadProducts = async () => {
    setLoading(true)
    try {
      const allProducts = await ProductService.getProducts({ limit: 100 })
      setProducts(allProducts)
    } catch (error) {
      toast.error('Error al cargar productos')
    } finally {
      setLoading(false)
    }
  }

  const generateBarcode = async (productId: string) => {
    setUpdating(productId)
    try {
      // Generar código de barras único
      const barcode = Math.floor(Math.random() * 10000000000000).toString().padStart(13, '0')
      
      const success = await ProductService.addBarcodeToProduct(productId, barcode)
      if (success) {
        toast.success('Código de barras agregado')
        loadProducts() // Recargar productos
      } else {
        toast.error('Error al agregar código de barras')
      }
    } catch (error) {
      toast.error('Error al generar código de barras')
    } finally {
      setUpdating(null)
    }
  }

  const updateBarcode = async (productId: string, newBarcodeValue: string) => {
    if (!newBarcodeValue.trim()) {
      toast.error('El código de barras no puede estar vacío')
      return
    }

    setUpdating(productId)
    try {
      const success = await ProductService.addBarcodeToProduct(productId, newBarcodeValue.trim())
      if (success) {
        toast.success('Código de barras actualizado')
        loadProducts() // Recargar productos
        setEditingBarcode(null)
        setNewBarcode('')
      } else {
        toast.error('Error al actualizar código de barras')
      }
    } catch (error) {
      toast.error('Error al actualizar código de barras')
    } finally {
      setUpdating(null)
    }
  }

  const startEditingBarcode = (productId: string, currentBarcode: string) => {
    setEditingBarcode(productId)
    setNewBarcode(currentBarcode || '')
  }

  const cancelEditingBarcode = () => {
    setEditingBarcode(null)
    setNewBarcode('')
  }

  const saveBarcode = (productId: string) => {
    updateBarcode(productId, newBarcode)
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const productsWithBarcode = products.filter(p => p.barcode)
  const productsWithoutBarcode = products.filter(p => !p.barcode)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Códigos de Barras</h2>
          <p className="text-gray-600 mt-1">
            Administra los códigos de barras de tus productos
          </p>
        </div>
        <Button onClick={loadProducts} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </Button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Barcode className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-gray-600">Con Código</p>
                <p className="text-2xl font-bold text-green-600">{productsWithBarcode.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Barcode className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm text-gray-600">Sin Código</p>
                <p className="text-2xl font-bold text-orange-600">{productsWithoutBarcode.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Barcode className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm text-gray-600">Total Productos</p>
                <p className="text-2xl font-bold text-blue-600">{products.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Productos sin código de barras */}
      {productsWithoutBarcode.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Barcode className="h-5 w-5 text-orange-500" />
              <span>Productos sin Código de Barras ({productsWithoutBarcode.length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {productsWithoutBarcode.slice(0, 10).map((product) => (
                <div key={product.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium">{product.name}</h4>
                    <p className="text-sm text-gray-600">{product.sku}</p>
                    <p className="text-sm text-gray-500">{formatPrice(product.price)}</p>
                  </div>
                  <Button
                    onClick={() => generateBarcode(product.id)}
                    disabled={updating === product.id}
                    size="sm"
                  >
                    {updating === product.id ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4 mr-1" />
                    )}
                    Generar
                  </Button>
                </div>
              ))}
              {productsWithoutBarcode.length > 10 && (
                <p className="text-sm text-gray-500 text-center">
                  Y {productsWithoutBarcode.length - 10} productos más...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Productos con código de barras */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Barcode className="h-5 w-5 text-green-500" />
            <span>Productos con Código de Barras ({productsWithBarcode.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {productsWithBarcode.slice(0, 20).map((product) => (
              <div key={product.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div className="flex-1">
                  <h4 className="font-medium">{product.name}</h4>
                  <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                  <p className="text-sm text-gray-500">{formatPrice(product.price)}</p>
                </div>
                <div className="flex items-center space-x-3">
                  {editingBarcode === product.id ? (
                    <div className="flex items-center space-x-2">
                      <Input
                        value={newBarcode}
                        onChange={(e) => setNewBarcode(e.target.value)}
                        placeholder="Código de barras"
                        className="w-40"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            saveBarcode(product.id)
                          }
                        }}
                      />
                      <Button
                        onClick={() => saveBarcode(product.id)}
                        disabled={updating === product.id}
                        size="sm"
                        variant="default"
                      >
                        {updating === product.id ? (
                          <RefreshCw className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        onClick={cancelEditingBarcode}
                        disabled={updating === product.id}
                        size="sm"
                        variant="outline"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <div className="text-right">
                        <p className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                          {product.barcode || 'Sin código'}
                        </p>
                      </div>
                      <Button
                        onClick={() => startEditingBarcode(product.id, product.barcode || '')}
                        disabled={updating === product.id}
                        variant="outline"
                        size="sm"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {productsWithBarcode.length > 20 && (
              <p className="text-sm text-gray-500 text-center">
                Y {productsWithBarcode.length - 20} productos más...
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default BarcodeManager
