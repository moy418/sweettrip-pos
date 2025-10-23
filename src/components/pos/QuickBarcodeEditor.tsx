// =================================
// SWEETTRIP POS - QUICK BARCODE EDITOR
// =================================

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { ProductService } from '../../services/productService'
import { POSProduct } from '../../types/pos'
import { Barcode, Search, Edit, Save, X, RefreshCw } from 'lucide-react'
import { formatPrice } from '../../utils'
import { BarcodeValidator } from '../../utils/barcodeValidator'
import toast from 'react-hot-toast'

const QuickBarcodeEditor: React.FC = () => {
  const [products, setProducts] = useState<POSProduct[]>([])
  const [filteredProducts, setFilteredProducts] = useState<POSProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingProduct, setEditingProduct] = useState<string | null>(null)
  const [newBarcode, setNewBarcode] = useState('')
  const [updating, setUpdating] = useState<string | null>(null)

  const loadProducts = async () => {
    setLoading(true)
    try {
      const allProducts = await ProductService.getProducts({ limit: 200 })
      setProducts(allProducts)
      setFilteredProducts(allProducts)
    } catch (error) {
      toast.error('Error al cargar productos')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (term: string) => {
    setSearchTerm(term)
    if (!term.trim()) {
      setFilteredProducts(products)
    } else {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(term.toLowerCase()) ||
        product.sku?.toLowerCase().includes(term.toLowerCase()) ||
        product.barcode?.includes(term)
      )
      setFilteredProducts(filtered)
    }
  }

  const startEditing = (product: POSProduct) => {
    setEditingProduct(product.id)
    setNewBarcode(product.barcode || '')
  }

  const cancelEditing = () => {
    setEditingProduct(null)
    setNewBarcode('')
  }

  const saveBarcode = async (productId: string) => {
    if (!newBarcode.trim()) {
      toast.error('El código de barras no puede estar vacío')
      return
    }

    // Validar código de barras
    const validation = BarcodeValidator.validateBarcode(newBarcode.trim())
    if (!validation.isValid) {
      toast.error(`Código de barras inválido: ${validation.message}`)
      return
    }

    setUpdating(productId)
    try {
      const success = await ProductService.addBarcodeToProduct(productId, newBarcode.trim())
      if (success) {
        toast.success(`Código de barras actualizado (${validation.type})`)
        loadProducts() // Recargar productos
        setEditingProduct(null)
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

  const generateRandomBarcode = () => {
    const barcode = BarcodeValidator.generateRandomBarcode()
    setNewBarcode(barcode)
  }

  useEffect(() => {
    loadProducts()
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Editor Rápido de Códigos de Barras</h2>
          <p className="text-gray-600 mt-1">
            Edita los códigos de barras de tus productos de forma rápida
          </p>
        </div>
        <Button onClick={loadProducts} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </Button>
      </div>

      {/* Búsqueda */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-3">
            <Search className="h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Buscar por nombre, SKU o código de barras..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de Productos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Barcode className="h-5 w-5" />
            <span>Productos ({filteredProducts.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredProducts.map((product) => (
              <div key={product.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex-1">
                  <h4 className="font-medium text-lg">{product.name}</h4>
                  <div className="flex items-center space-x-4 mt-1">
                    <p className="text-sm text-gray-600">SKU: {product.sku || 'N/A'}</p>
                    <p className="text-sm text-gray-500">{formatPrice(product.price)}</p>
                    <p className="text-sm text-gray-500">Stock: {product.stock_quantity}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {editingProduct === product.id ? (
                    <div className="flex items-center space-x-2">
                      <Input
                        value={newBarcode}
                        onChange={(e) => setNewBarcode(e.target.value)}
                        placeholder="Código de barras"
                        className="w-48"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            saveBarcode(product.id)
                          }
                        }}
                      />
                      <Button
                        onClick={generateRandomBarcode}
                        variant="outline"
                        size="sm"
                      >
                        <Barcode className="h-4 w-4" />
                      </Button>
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
                        onClick={cancelEditing}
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
                        <p className="font-mono text-sm bg-gray-100 px-3 py-2 rounded border">
                          {product.barcode || 'Sin código'}
                        </p>
                      </div>
                      <Button
                        onClick={() => startEditing(product)}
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
            
            {filteredProducts.length === 0 && (
              <div className="text-center py-8">
                <Barcode className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm ? 'No se encontraron productos' : 'No hay productos'}
                </h3>
                <p className="text-gray-600">
                  {searchTerm ? 'Intenta con otros términos de búsqueda' : 'Carga algunos productos primero'}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default QuickBarcodeEditor
