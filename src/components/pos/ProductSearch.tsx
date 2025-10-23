// =================================
// SWEETTRIP POS - PRODUCT SEARCH
// =================================

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { Search, Barcode, Plus, Package } from 'lucide-react'
import { useBarcodeScanner } from '../../hooks/useBarcodeScanner'
import { usePOSStore } from '../../stores/posStore'
import { ProductService } from '../../services/productService'
import { POSProduct } from '../../types/pos'
import { formatPrice } from '../../utils'
import AddProductModal from './AddProductModal'
import toast from 'react-hot-toast'

const ProductSearch: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState<POSProduct[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showAddProductModal, setShowAddProductModal] = useState(false)
  const [newProductBarcode, setNewProductBarcode] = useState('')
  const { addToCart } = usePOSStore()

  const { isScanning, lastScannedCode, simulateScan } = useBarcodeScanner({
    onProductFound: (product) => {
      setSearchResults([product])
      setSearchTerm(product.barcode || '')
    },
    onProductNotFound: (barcode) => {
      setSearchTerm(barcode)
      setSearchResults([])
    },
    onAddNewProduct: (barcode) => {
      setNewProductBarcode(barcode)
      setShowAddProductModal(true)
    }
  })

  const handleSearch = async () => {
    if (!searchTerm.trim()) return

    setIsSearching(true)
    
    try {
      // Buscar productos en Supabase
      const results = await ProductService.searchProducts(searchTerm, 20)
      setSearchResults(results)
    } catch (error) {
      toast.error('Error al buscar productos')
      setSearchResults([])
    } finally {
      setIsSearching(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleAddToCart = (product: POSProduct) => {
    addToCart(product, 1)
    toast.success(`Producto agregado: ${product.name}`)
  }

  const handleSimulateScan = (barcode: string) => {
    simulateScan(barcode)
  }

  const handleProductAdded = () => {
    // Recargar resultados de búsqueda si hay un término activo
    if (searchTerm.trim()) {
      handleSearch()
    }
  }

  const handleCloseModal = () => {
    setShowAddProductModal(false)
    setNewProductBarcode('')
  }

  return (
    <div className="space-y-6">
      {/* Búsqueda Manual */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Búsqueda de Productos</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Buscar por nombre, SKU o código de barras..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <Button onClick={handleSearch} disabled={isSearching}>
              <Search className="h-4 w-4 mr-2" />
              {isSearching ? 'Buscando...' : 'Buscar'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Estado del Escáner */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Barcode className="h-5 w-5" />
            <span>Escáner de Códigos de Barras</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isScanning ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
              <span className="text-sm">
                {isScanning ? 'Escaneando...' : 'Escáner listo'}
              </span>
            </div>
            
            {lastScannedCode && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Último código escaneado:</p>
                <p className="font-mono text-lg">{lastScannedCode}</p>
              </div>
            )}

            {/* Información del escáner */}
            <div className="border-t pt-4">
              <p className="text-sm text-gray-600 mb-3">
                El escáner está conectado a tu inventario. 
                Escanea cualquier código de barras de tus productos.
              </p>
              <Button
                onClick={() => {
                  setNewProductBarcode('')
                  setShowAddProductModal(true)
                }}
                variant="outline"
                size="sm"
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Agregar Producto Manualmente
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Resultados de Búsqueda */}
      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Resultados ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {searchResults.map((product) => (
                <div key={product.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium">{product.name}</h4>
                    <p className="text-sm text-gray-600">{product.description}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-sm text-gray-500">SKU: {product.sku}</span>
                      {product.barcode && (
                        <span className="text-sm text-gray-500">Código: {product.barcode}</span>
                      )}
                      <span className="text-sm text-gray-500">Stock: {product.stock_quantity}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <p className="font-bold text-lg">{formatPrice(product.price)}</p>
                      <p className="text-sm text-gray-500">{product.category_name}</p>
                    </div>
                    <Button onClick={() => handleAddToCart(product)}>
                      <Plus className="h-4 w-4 mr-1" />
                      Agregar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sin resultados */}
      {searchTerm && searchResults.length === 0 && !isSearching && (
        <Card>
          <CardContent className="text-center py-8">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No se encontraron productos
            </h3>
            <p className="text-gray-600">
              Intenta con otro término de búsqueda o escanea un código de barras
            </p>
          </CardContent>
        </Card>
      )}

      {/* Modal para Agregar Producto */}
      <AddProductModal
        isOpen={showAddProductModal}
        onClose={handleCloseModal}
        onProductAdded={handleProductAdded}
        initialBarcode={newProductBarcode}
      />
    </div>
  )
}

export default ProductSearch
