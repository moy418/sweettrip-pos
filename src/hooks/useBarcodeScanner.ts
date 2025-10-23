// =================================
// SWEETTRIP POS - BARCODE SCANNER HOOK
// =================================

import { useEffect, useRef, useState } from 'react'
import { usePOSStore } from '../stores/posStore'
import { POSProduct } from '../types/pos'
import { ProductService } from '../services/productService'
import toast from 'react-hot-toast'

interface UseBarcodeScannerOptions {
  onProductFound?: (product: POSProduct) => void
  onProductNotFound?: (barcode: string) => void
  onAddNewProduct?: (barcode: string) => void
  autoAddToCart?: boolean
  scanTimeout?: number
}

export const useBarcodeScanner = (options: UseBarcodeScannerOptions = {}) => {
  const {
    onProductFound,
    onProductNotFound,
    onAddNewProduct,
    autoAddToCart = true,
    scanTimeout = 100
  } = options

  const { addToCart } = usePOSStore()
  const [isScanning, setIsScanning] = useState(false)
  const [lastScannedCode, setLastScannedCode] = useState<string>('')
  const scanBuffer = useRef<string>('')
  const scanTimeoutRef = useRef<NodeJS.Timeout>()

  const findProductByBarcode = async (barcode: string): Promise<POSProduct | null> => {
    try {
      return await ProductService.getProductByBarcode(barcode)
    } catch (error) {
      return null
    }
  }

  const handleKeyPress = (event: KeyboardEvent) => {
    // Ignorar si estamos escribiendo en un input
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return
    }

    // Detectar Enter (final del escaneo)
    if (event.key === 'Enter') {
      event.preventDefault()
      
      const scannedCode = scanBuffer.current.trim()
      if (scannedCode.length > 0) {
        processScannedCode(scannedCode)
        scanBuffer.current = ''
      }
      return
    }

    // Acumular caracteres del escáner
    if (event.key.length === 1) {
      scanBuffer.current += event.key
      
      // Limpiar buffer después del timeout
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current)
      }
      
      scanTimeoutRef.current = setTimeout(() => {
        scanBuffer.current = ''
      }, scanTimeout)
    }
  }

  const processScannedCode = async (barcode: string) => {
    setIsScanning(true)
    setLastScannedCode(barcode)

    try {
      // Buscar producto por código de barras en Supabase
      const product = await findProductByBarcode(barcode)

      if (product) {
        // Producto encontrado
        if (autoAddToCart) {
          addToCart(product, 1)
          toast.success(`Producto agregado: ${product.name}`)
        }
        
        if (onProductFound) {
          onProductFound(product)
        }
      } else {
        // Producto no encontrado
        toast.error(`Producto no encontrado: ${barcode}`, {
          duration: 5000,
          action: {
            label: 'Agregar Producto',
            onClick: () => {
              if (onAddNewProduct) {
                onAddNewProduct(barcode)
              }
            }
          }
        })
        
        if (onProductNotFound) {
          onProductNotFound(barcode)
        }
      }
    } catch (error) {
      toast.error('Error al buscar el producto')
    }

    // Reset scanning state
    setTimeout(() => {
      setIsScanning(false)
    }, 1000)
  }

  // Simular escaneo manual (para testing)
  const simulateScan = (barcode: string) => {
    processScannedCode(barcode)
  }

  useEffect(() => {
    // Agregar event listener para detectar escaneos
    document.addEventListener('keydown', handleKeyPress)

    return () => {
      document.removeEventListener('keydown', handleKeyPress)
      if (scanTimeoutRef.current) {
        clearTimeout(scanTimeoutRef.current)
      }
    }
  }, [])

  return {
    isScanning,
    lastScannedCode,
    simulateScan,
    findProductByBarcode
  }
}

export default useBarcodeScanner
