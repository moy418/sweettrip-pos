// =================================
// SWEETTRIP POS - ADD PRODUCT MODAL
// =================================

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { supabase } from '../../lib/supabase'
import { BarcodeValidator } from '../../utils/barcodeValidator'
import { X, Save, Package, DollarSign, Hash, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

interface AddProductModalProps {
  isOpen: boolean
  onClose: () => void
  onProductAdded: () => void
  initialBarcode?: string
}

const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  onProductAdded,
  initialBarcode = ''
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    currency: 'USD',
    sku: '',
    barcode: initialBarcode,
    stock_quantity: '0',
    weight_grams: '',
    origin_country: '',
    brand: '',
    vendor: ''
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Limpiar error cuando el usuario empiece a escribir
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido'
    }

    if (!formData.price.trim()) {
      newErrors.price = 'El precio es requerido'
    } else if (isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      newErrors.price = 'El precio debe ser un número válido mayor a 0'
    }

    if (!formData.barcode.trim()) {
      newErrors.barcode = 'El código de barras es requerido'
    } else {
      const validation = BarcodeValidator.validateBarcode(formData.barcode.trim())
      if (!validation.isValid) {
        newErrors.barcode = validation.message
      }
    }

    if (formData.stock_quantity && (isNaN(Number(formData.stock_quantity)) || Number(formData.stock_quantity) < 0)) {
      newErrors.stock_quantity = 'La cantidad debe ser un número válido mayor o igual a 0'
    }

    if (formData.weight_grams && (isNaN(Number(formData.weight_grams)) || Number(formData.weight_grams) <= 0)) {
      newErrors.weight_grams = 'El peso debe ser un número válido mayor a 0'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)
    try {
      // Verificar si el código de barras ya existe
      const { data: existingProduct } = await supabase
        .from('products')
        .select('id')
        .eq('barcode', formData.barcode.trim())
        .single()

      if (existingProduct) {
        setErrors({ barcode: 'Este código de barras ya está en uso' })
        setLoading(false)
        return
      }

          // Crear el nuevo producto (solo con campos básicos)
          const productData: any = {
            name: formData.name.trim(),
            description: formData.description.trim() || null,
            price: Number(formData.price),
            currency: formData.currency,
            sku: formData.barcode.trim(), // SKU = Barcode
            barcode: formData.barcode.trim(),
            stock_quantity: Number(formData.stock_quantity) || 0,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }

      // Agregar campos opcionales solo si tienen valor
      if (formData.weight_grams) {
        productData.weight_grams = Number(formData.weight_grams)
      }
      if (formData.origin_country.trim()) {
        productData.origin_country = formData.origin_country.trim()
      }
      if (formData.brand.trim()) {
        productData.brand = formData.brand.trim()
      }
      if (formData.vendor.trim()) {
        productData.vendor = formData.vendor.trim()
      }

      const { data, error } = await supabase
        .from('products')
        .insert(productData)
        .select()
        .single()

      if (error) {
        throw error
      }

      toast.success(`Producto "${formData.name}" agregado exitosamente`)
      onProductAdded()
      onClose()
      
      // Limpiar formulario
      setFormData({
        name: '',
        description: '',
        price: '',
        currency: 'USD',
        sku: '',
        barcode: '',
        stock_quantity: '0',
        weight_grams: '',
        origin_country: '',
        brand: '',
        vendor: ''
      })
      setErrors({})

    } catch (error: any) {
      console.error('Error adding product:', error)
      toast.error('Error al agregar el producto: ' + (error.message || 'Error desconocido'))
    } finally {
      setLoading(false)
    }
  }

  const generateRandomBarcode = () => {
    const barcode = BarcodeValidator.generateRandomBarcode()
    setFormData(prev => ({ ...prev, barcode }))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <CardTitle className="flex items-center space-x-2">
              <Package className="h-5 w-5" />
              <span>Agregar Nuevo Producto</span>
            </CardTitle>
            <Button
              onClick={onClose}
              variant="outline"
              size="sm"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Información Básica */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Información Básica</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nombre del Producto *
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Ej: Chocolate Hershey's"
                      variant={errors.name ? 'error' : 'default'}
                    />
                    {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      SKU
                    </label>
                    <Input
                      value={formData.sku}
                      onChange={(e) => handleInputChange('sku', e.target.value)}
                      placeholder="Ej: HERS001"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Descripción del producto..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                  />
                </div>
              </div>

              {/* Precio y Código de Barras */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Precio y Código de Barras</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Precio *
                    </label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        value={formData.price}
                        onChange={(e) => handleInputChange('price', e.target.value)}
                        placeholder="0.00"
                        type="number"
                        step="0.01"
                        min="0"
                        className="pl-10"
                        variant={errors.price ? 'error' : 'default'}
                      />
                    </div>
                    {errors.price && <p className="text-sm text-red-600 mt-1">{errors.price}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Moneda
                    </label>
                    <select
                      value={formData.currency}
                      onChange={(e) => handleInputChange('currency', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="MXN">MXN</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código de Barras *
                  </label>
                  <div className="flex space-x-2">
                    <Input
                      value={formData.barcode}
                      onChange={(e) => handleInputChange('barcode', e.target.value)}
                      placeholder="1234567890123"
                      variant={errors.barcode ? 'error' : 'default'}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      onClick={generateRandomBarcode}
                      variant="outline"
                    >
                      <Hash className="h-4 w-4" />
                    </Button>
                  </div>
                  {errors.barcode && <p className="text-sm text-red-600 mt-1">{errors.barcode}</p>}
                </div>
              </div>

              {/* Información Adicional */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Información Adicional</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Stock Inicial
                    </label>
                    <Input
                      value={formData.stock_quantity}
                      onChange={(e) => handleInputChange('stock_quantity', e.target.value)}
                      placeholder="0"
                      type="number"
                      min="0"
                      variant={errors.stock_quantity ? 'error' : 'default'}
                    />
                    {errors.stock_quantity && <p className="text-sm text-red-600 mt-1">{errors.stock_quantity}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Peso (gramos)
                    </label>
                    <Input
                      value={formData.weight_grams}
                      onChange={(e) => handleInputChange('weight_grams', e.target.value)}
                      placeholder="100"
                      type="number"
                      min="0"
                      variant={errors.weight_grams ? 'error' : 'default'}
                    />
                    {errors.weight_grams && <p className="text-sm text-red-600 mt-1">{errors.weight_grams}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      País de Origen
                    </label>
                    <Input
                      value={formData.origin_country}
                      onChange={(e) => handleInputChange('origin_country', e.target.value)}
                      placeholder="México"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Marca
                    </label>
                    <Input
                      value={formData.brand}
                      onChange={(e) => handleInputChange('brand', e.target.value)}
                      placeholder="Hershey's"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Proveedor
                    </label>
                    <Input
                      value={formData.vendor}
                      onChange={(e) => handleInputChange('vendor', e.target.value)}
                      placeholder="Distribuidora ABC"
                    />
                  </div>
                </div>
              </div>

              {/* Botones */}
              <div className="flex justify-end space-x-3 pt-4 border-t">
                <Button
                  type="button"
                  onClick={onClose}
                  variant="outline"
                  disabled={loading}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Agregar Producto
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AddProductModal
