// =================================
// SWEETTRIP POS - INVENTORY PAGE
// =================================

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Package, Search, Plus, Barcode } from 'lucide-react'
import { Button } from '../components/ui/Button'
import ProductSearch from '../components/pos/ProductSearch'
import BarcodeManager from '../components/pos/BarcodeManager'
import QuickBarcodeEditor from '../components/pos/QuickBarcodeEditor'
import CSVImporter from '../components/pos/CSVImporter'

const POSInventoryPage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Inventario</h1>
          <p className="text-gray-600 mt-2">Gestiona tu inventario de productos</p>
        </div>

        {/* Búsqueda de Productos */}
        <div className="mb-8">
          <ProductSearch />
        </div>

        {/* Editor Rápido de Códigos de Barras */}
        <div className="mb-8">
          <QuickBarcodeEditor />
        </div>

        {/* Importador de CSV */}
        <div className="mb-8">
          <CSVImporter />
        </div>

        {/* Gestión de Códigos de Barras */}
        <div className="mb-8">
          <BarcodeManager />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Package className="h-5 w-5" />
                  <span>Productos Disponibles</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Lista de productos en desarrollo
                  </h3>
                  <p className="text-gray-600">
                    Usa la búsqueda arriba para encontrar productos por código de barras
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Acciones Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Producto
                </Button>
                <Button variant="outline" className="w-full">
                  <Search className="h-4 w-4 mr-2" />
                  Buscar Producto
                </Button>
                <Button variant="outline" className="w-full">
                  <Package className="h-4 w-4 mr-2" />
                  Actualizar Stock
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default POSInventoryPage
