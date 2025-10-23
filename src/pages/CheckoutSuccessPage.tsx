// =================================
// SWEETTRIP POS - CHECKOUT SUCCESS
// =================================

import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { formatPrice } from '../utils'
import { 
  CheckCircle, 
  ArrowLeft, 
  Receipt,
  Download,
  Printer
} from 'lucide-react'

const CheckoutSuccessPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)
  
  // Obtener la venta desde el state o desde los parámetros de URL
  let sale = location.state?.sale
  
  // Si no hay sale en el state, intentar obtenerlo de los parámetros de URL
  if (!sale && searchParams.get('sale')) {
    try {
      sale = JSON.parse(decodeURIComponent(searchParams.get('sale') || '{}'))
    } catch (error) {
      console.error('Error parsing sale from URL:', error)
    }
  }

  const handleNewSale = () => {
    navigate('/')
  }

  const handlePrintReceipt = () => {
    // TODO: Implementar impresión de recibo
    console.log('Imprimir recibo:', sale)
  }

  const handleDownloadReceipt = () => {
    // TODO: Implementar descarga de recibo
    console.log('Descargar recibo:', sale)
  }

  if (!sale) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Venta no encontrada
              </h2>
              <p className="text-gray-600 mb-6">
                No se pudo encontrar la información de la venta.
              </p>
              <Button onClick={handleNewSale}>
                Nueva Venta
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header de Éxito */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            ¡Pago Exitoso!
          </h1>
          <p className="text-gray-600">
            La venta se ha procesado correctamente
          </p>
        </div>

        {/* Resumen de la Venta */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Receipt className="h-5 w-5" />
              <span>Resumen de la Venta</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Información de la Venta */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Número de Orden:</span>
                  <p className="font-medium">{sale.order_number}</p>
                </div>
                <div>
                  <span className="text-gray-500">Método de Pago:</span>
                  <p className="font-medium capitalize">{sale.payment_method}</p>
                </div>
                <div>
                  <span className="text-gray-500">Fecha:</span>
                  <p className="font-medium">
                    {new Date(sale.created_at).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Estado:</span>
                  <p className="font-medium text-green-600 capitalize">
                    {sale.payment_status}
                  </p>
                </div>
              </div>

              {/* Productos */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Productos Vendidos:</h4>
                <div className="space-y-2">
                  {sale.items.map((item: any) => (
                    <div key={item.product.id} className="flex justify-between items-center py-2 border-b border-gray-100">
                      <div>
                        <h5 className="font-medium text-sm">{item.product.name}</h5>
                        <p className="text-xs text-gray-500">
                          {formatPrice(item.unit_price)} x {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-sm">{formatPrice(item.total_price)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totales */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>{formatPrice(sale.subtotal)}</span>
                </div>
                {sale.discount_amount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Descuento:</span>
                    <span>-{formatPrice(sale.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span>Impuestos:</span>
                  <span>{formatPrice(sale.tax_amount)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span>{formatPrice(sale.total_amount)}</span>
                </div>
              </div>

              {/* Información de Pago en Efectivo */}
              {sale.payment_method === 'cash' && (
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Efectivo Recibido:</span>
                    <span>{formatPrice(sale.cash_received)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Cambio Entregado:</span>
                    <span className="text-green-600">{formatPrice(sale.change_given)}</span>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Acciones */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            onClick={handleNewSale}
            className="w-full"
            variant="default"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Nueva Venta
          </Button>

          <Button
            onClick={handlePrintReceipt}
            className="w-full"
            variant="outline"
          >
            <Printer className="h-4 w-4 mr-2" />
            Imprimir Recibo
          </Button>

          <Button
            onClick={handleDownloadReceipt}
            className="w-full"
            variant="outline"
          >
            <Download className="h-4 w-4 mr-2" />
            Descargar Recibo
          </Button>
        </div>

        {/* Información Adicional */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>La venta ha sido registrada en el sistema</p>
          <p>Se ha enviado un email de confirmación al cliente</p>
        </div>
      </div>
    </div>
  )
}

export default CheckoutSuccessPage
