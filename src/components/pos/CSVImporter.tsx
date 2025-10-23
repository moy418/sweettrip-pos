// =================================
// SWEETTRIP POS - CSV IMPORTER
// =================================

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { supabase } from '../../lib/supabase'
import { BarcodeValidator } from '../../utils/barcodeValidator'
import { Upload, FileText, CheckCircle, XCircle, AlertCircle, Download } from 'lucide-react'
import toast from 'react-hot-toast'

interface CSVProduct {
  handle: string
  title: string
  body: string
  vendor: string
  variantSku: string
  variantPrice: string
  variantBarcode: string
  variantInventoryQty: string
  imageSrc: string
}

interface ImportResult {
  success: number
  errors: number
  skipped: number
  details: string[]
}

const CSVImporter: React.FC = () => {
  const [file, setFile] = useState<File | null>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [preview, setPreview] = useState<CSVProduct[]>([])

  const parseCSV = (csvText: string): CSVProduct[] => {
    const lines = csvText.split('\n')
    const headers = lines[0].split(',')
    const products: CSVProduct[] = []

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue

      const values = line.split(',')
      if (values.length < headers.length) continue

      // Solo procesar la primera fila de cada producto (evitar duplicados de imágenes)
      if (values[0] && values[0] !== '') {
        products.push({
          handle: values[0] || '',
          title: values[1] || '',
          body: values[2] || '',
          vendor: values[3] || '',
          variantSku: values[17] || '',
          variantPrice: values[23] || '',
          variantBarcode: values[30] || '',
          variantInventoryQty: values[20] || '0',
          imageSrc: values[31] || ''
        })
      }
    }

    return products
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0]
    if (!uploadedFile) return

    if (!uploadedFile.name.endsWith('.csv')) {
      toast.error('Por favor selecciona un archivo CSV')
      return
    }

    setFile(uploadedFile)
    setImportResult(null)

    // Leer y previsualizar el archivo
    const reader = new FileReader()
    reader.onload = (e) => {
      const csvText = e.target?.result as string
      const products = parseCSV(csvText)
      setPreview(products.slice(0, 10)) // Mostrar solo los primeros 10
    }
    reader.readAsText(uploadedFile)
  }

  const importProducts = async () => {
    if (!file) return

    setIsImporting(true)
    setImportResult(null)

    try {
      const csvText = await file.text()
      const products = parseCSV(csvText)
      
      const result: ImportResult = {
        success: 0,
        errors: 0,
        skipped: 0,
        details: []
      }

      for (const product of products) {
        try {
          // Validar datos básicos
          if (!product.title || !product.variantPrice) {
            result.skipped++
            result.details.push(`❌ ${product.title || 'Sin nombre'}: Faltan datos básicos`)
            continue
          }

          // Validar precio
          const price = parseFloat(product.variantPrice)
          if (isNaN(price) || price <= 0) {
            result.skipped++
            result.details.push(`❌ ${product.title}: Precio inválido`)
            continue
          }

          // Validar código de barras si existe
          let barcode = product.variantBarcode?.trim()
          if (barcode) {
            const validation = BarcodeValidator.validateBarcode(barcode)
            if (!validation.isValid) {
              // Generar código válido si el original no es válido
              barcode = BarcodeValidator.generateRandomBarcode()
              result.details.push(`⚠️ ${product.title}: Código de barras regenerado`)
            }
          } else {
            // Generar código de barras si no existe
            barcode = BarcodeValidator.generateRandomBarcode()
          }

          // Verificar si el producto ya existe
          const { data: existingProduct } = await supabase
            .from('products')
            .select('id')
            .eq('barcode', barcode)
            .single()

          if (existingProduct) {
            result.skipped++
            result.details.push(`⚠️ ${product.title}: Código de barras ya existe`)
            continue
          }

          // Crear el producto
          const productData: any = {
            name: product.title,
            description: product.body || null,
            price: price,
            currency: 'USD',
            sku: product.variantSku || null,
            barcode: barcode,
            stock_quantity: parseInt(product.variantInventoryQty) || 0,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }

          // Agregar campos opcionales
          if (product.vendor) {
            productData.vendor = product.vendor
          }
          if (product.imageSrc) {
            productData.image_urls = [product.imageSrc]
          }

          const { error } = await supabase
            .from('products')
            .insert(productData)

          if (error) {
            result.errors++
            result.details.push(`❌ ${product.title}: ${error.message}`)
          } else {
            result.success++
            result.details.push(`✅ ${product.title}: Importado exitosamente`)
          }

        } catch (error: any) {
          result.errors++
          result.details.push(`❌ ${product.title}: ${error.message}`)
        }
      }

      setImportResult(result)
      
      if (result.success > 0) {
        toast.success(`${result.success} productos importados exitosamente`)
      }
      if (result.errors > 0) {
        toast.error(`${result.errors} productos tuvieron errores`)
      }
      if (result.skipped > 0) {
        toast.error(`${result.skipped} productos fueron omitidos`)
      }

    } catch (error: any) {
      toast.error('Error al procesar el archivo: ' + error.message)
    } finally {
      setIsImporting(false)
    }
  }

  const downloadTemplate = () => {
    const template = `Handle,Title,Description,Vendor,SKU,Price,Barcode,Stock,Image
sample-product,Producto de Ejemplo,Descripción del producto,Proveedor ABC,SKU001,5.99,1234567890123,10,https://example.com/image.jpg`
    
    const blob = new Blob([template], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'template_productos.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Importar Productos desde CSV</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Instrucciones */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">Instrucciones de Importación</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• El archivo debe ser un CSV con formato compatible con Shopify</li>
              <li>• Se importarán automáticamente: nombre, descripción, precio, SKU, código de barras, stock</li>
              <li>• Los códigos de barras inválidos se regenerarán automáticamente</li>
              <li>• Los productos duplicados serán omitidos</li>
            </ul>
          </div>

          {/* Subida de archivo */}
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
                id="csv-upload"
              />
              <label
                htmlFor="csv-upload"
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50"
              >
                <FileText className="h-4 w-4" />
                <span>Seleccionar archivo CSV</span>
              </label>
              
              <Button
                onClick={downloadTemplate}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Descargar Plantilla
              </Button>
            </div>

            {file && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800">
                  <strong>Archivo seleccionado:</strong> {file.name} ({file.size} bytes)
                </p>
              </div>
            )}
          </div>

          {/* Previsualización */}
          {preview.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Previsualización (primeros 10 productos)</h3>
              <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">Nombre</th>
                      <th className="px-3 py-2 text-left">Precio</th>
                      <th className="px-3 py-2 text-left">SKU</th>
                      <th className="px-3 py-2 text-left">Código</th>
                      <th className="px-3 py-2 text-left">Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((product, index) => (
                      <tr key={index} className="border-t">
                        <td className="px-3 py-2">{product.title}</td>
                        <td className="px-3 py-2">${product.variantPrice}</td>
                        <td className="px-3 py-2">{product.variantSku}</td>
                        <td className="px-3 py-2 font-mono text-xs">{product.variantBarcode}</td>
                        <td className="px-3 py-2">{product.variantInventoryQty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Botón de importación */}
          {file && (
            <div className="flex justify-center">
              <Button
                onClick={importProducts}
                disabled={isImporting}
                size="lg"
              >
                {isImporting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Importando...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Importar Productos
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Resultados */}
          {importResult && (
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Resultados de la Importación</h3>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-center">
                  <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-green-600">{importResult.success}</p>
                  <p className="text-sm text-green-800">Exitosos</p>
                </div>
                
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-center">
                  <XCircle className="h-6 w-6 text-red-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-red-600">{importResult.errors}</p>
                  <p className="text-sm text-red-800">Errores</p>
                </div>
                
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
                  <AlertCircle className="h-6 w-6 text-yellow-600 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-yellow-600">{importResult.skipped}</p>
                  <p className="text-sm text-yellow-800">Omitidos</p>
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-lg">
                <div className="p-3 space-y-1">
                  {importResult.details.map((detail, index) => (
                    <p key={index} className="text-sm">{detail}</p>
                  ))}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CSVImporter
