// =================================
// SWEETTRIP POS - CHECKOUT PAGE
// =================================

import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { usePOSStore } from '../stores/posStore'
import { formatPrice } from '../utils'
import { createCheckoutSession, processCashPayment, simulateStripePayment } from '../services/checkoutService'
import TapToPayComponent from '../components/pos/TapToPayComponent'
import { 
  ArrowLeft, 
  CreditCard, 
  Banknote, 
  Smartphone,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'

const CheckoutPage: React.FC = () => {
  const navigate = useNavigate()
  const {
    cartItems,
    subtotal,
    taxAmount,
    discountAmount,
    totalAmount,
    clearCart,
    completeSale
  } = usePOSStore()

  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'cash' | 'tap_to_pay'>('stripe')
  const [cashAmount, setCashAmount] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const changeAmount = paymentMethod === 'cash' && cashAmount 
    ? parseFloat(cashAmount) - totalAmount 
    : 0

  const handleBack = () => {
    navigate('/')
  }

  const handleStripePayment = async () => {
    if (!customerEmail.trim()) {
      toast.error('Por favor ingresa un email válido')
      return
    }

    setIsProcessing(true)
    
    try {
      // Crear la sesión de Stripe Checkout
      const sessionData = {
        items: cartItems.map(item => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          image: item.product.image_urls[0] || '',
          description: item.product.description || ''
        })),
        customer_email: customerEmail,
        subtotal: subtotal,
        tax: taxAmount,
        discount: discountAmount,
        total: totalAmount,
        metadata: {
          source: 'pos',
          cashier: 'pos_user'
        }
      }

      const { url } = await createCheckoutSession(sessionData)
      
      if (url === 'processing') {
        // En desarrollo, simular el pago
        const saleData = {
          items: cartItems,
          subtotal,
          tax_amount: taxAmount,
          discount_amount: discountAmount,
          total_amount: totalAmount,
          payment_method: 'stripe',
          customer_email: customerEmail
        }

        const processedSale = await simulateStripePayment(saleData)
        completeSale(processedSale)
        
        toast.success('Pago con tarjeta procesado exitosamente')
        navigate('/checkout/success', { state: { sale: processedSale } })
      } else {
        // En producción, redirigir a Stripe
        window.location.href = url
      }
      
    } catch (error) {
      console.error('Error en el pago:', error)
      toast.error('Error al procesar el pago. Intenta nuevamente.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCashPayment = async () => {
    if (!cashAmount || parseFloat(cashAmount) < totalAmount) {
      toast.error('El monto en efectivo debe ser mayor o igual al total')
      return
    }

    setIsProcessing(true)
    
    try {
      // Crear los datos de la venta
      const saleData = {
        items: cartItems,
        subtotal,
        tax_amount: taxAmount,
        discount_amount: discountAmount,
        total_amount: totalAmount,
        payment_method: 'cash',
        cash_received: parseFloat(cashAmount),
        change_given: changeAmount,
        customer_email: customerEmail || null
      }

      // Procesar el pago en efectivo
      const processedSale = await processCashPayment(saleData)
      
      // Completar la venta
      completeSale(processedSale)
      
      toast.success('Pago en efectivo procesado exitosamente')
      navigate('/checkout/success', { state: { sale: processedSale } })
      
    } catch (error) {
      console.error('Error en el pago en efectivo:', error)
      toast.error('Error al procesar el pago en efectivo')
    } finally {
      setIsProcessing(false)
    }
  }

  const handlePayment = () => {
    if (paymentMethod === 'stripe') {
      handleStripePayment()
    } else if (paymentMethod === 'cash') {
      handleCashPayment()
    }
    // tap_to_pay se maneja en el componente TapToPayComponent
  }

  const handleTapToPaySuccess = (paymentData: any) => {
    completeSale(paymentData)
    toast.success('Pago Tap to Pay procesado exitosamente')
    navigate('/checkout/success', { state: { sale: paymentData } })
  }

  const handleTapToPayError = (error: string) => {
    toast.error(error)
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardContent className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Carrito Vacío
              </h2>
              <p className="text-gray-600 mb-6">
                No hay productos en el carrito para procesar el pago.
              </p>
              <Button onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver al POS
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            onClick={handleBack}
            variant="outline"
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al POS
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            💳 Procesar Pago
          </h1>
          <p className="text-gray-600 mt-1">
            {itemCount} productos • Total: {formatPrice(totalAmount)}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Resumen de la Venta */}
          <Card>
            <CardHeader>
              <CardTitle>Resumen de la Venta</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div key={item.product.id} className="flex justify-between items-center py-2 border-b">
                    <div>
                      <h4 className="font-medium text-sm">{item.product.name}</h4>
                      <p className="text-xs text-gray-500">
                        {formatPrice(item.unit_price)} x {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">{formatPrice(item.total_price)}</p>
                    </div>
                  </div>
                ))}
                
                <div className="pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Descuento:</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span>Impuestos:</span>
                    <span>{formatPrice(taxAmount)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Total:</span>
                    <span>{formatPrice(totalAmount)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Métodos de Pago */}
          <Card>
            <CardHeader>
              <CardTitle>Método de Pago</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Selección de Método */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <input
                    type="radio"
                    id="stripe"
                    name="payment"
                    value="stripe"
                    checked={paymentMethod === 'stripe'}
                    onChange={(e) => setPaymentMethod(e.target.value as 'stripe')}
                    className="h-4 w-4"
                  />
                  <label htmlFor="stripe" className="flex items-center space-x-2 cursor-pointer">
                    <CreditCard className="h-5 w-5" />
                    <span>Tarjeta (Stripe)</span>
                  </label>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="radio"
                    id="cash"
                    name="payment"
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={(e) => setPaymentMethod(e.target.value as 'cash')}
                    className="h-4 w-4"
                  />
                  <label htmlFor="cash" className="flex items-center space-x-2 cursor-pointer">
                    <Banknote className="h-5 w-5" />
                    <span>Efectivo</span>
                  </label>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="radio"
                    id="tap_to_pay"
                    name="payment"
                    value="tap_to_pay"
                    checked={paymentMethod === 'tap_to_pay'}
                    onChange={(e) => setPaymentMethod(e.target.value as 'tap_to_pay')}
                    className="h-4 w-4"
                  />
                  <label htmlFor="tap_to_pay" className="flex items-center space-x-2 cursor-pointer">
                    <Smartphone className="h-5 w-5" />
                    <span>Tap to Pay</span>
                  </label>
                </div>
              </div>

              {/* Email del Cliente */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email del Cliente (Opcional)
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="cliente@ejemplo.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                />
              </div>

              {/* Pago en Efectivo */}
              {paymentMethod === 'cash' && (
                <div>
                  <label htmlFor="cashAmount" className="block text-sm font-medium text-gray-700 mb-2">
                    Monto Recibido
                  </label>
                  <Input
                    id="cashAmount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={cashAmount}
                    onChange={(e) => setCashAmount(e.target.value)}
                  />
                  {changeAmount > 0 && (
                    <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        <span className="text-green-800 font-medium">
                          Cambio: {formatPrice(changeAmount)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Botón de Pago */}
              {paymentMethod !== 'tap_to_pay' && (
                <Button
                  onClick={handlePayment}
                  disabled={isProcessing || (paymentMethod === 'cash' && (!cashAmount || parseFloat(cashAmount) < totalAmount))}
                  className="w-full"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Procesando...
                    </>
                  ) : (
                    <>
                      {paymentMethod === 'stripe' ? (
                        <>
                          <CreditCard className="h-5 w-5 mr-2" />
                          Pagar con Tarjeta
                        </>
                      ) : (
                        <>
                          <Banknote className="h-5 w-5 mr-2" />
                          Procesar Efectivo
                        </>
                      )}
                    </>
                  )}
                </Button>
              )}

              {/* Componente Tap to Pay */}
              {paymentMethod === 'tap_to_pay' && (
                <TapToPayComponent
                  cartItems={cartItems}
                  subtotal={subtotal}
                  taxAmount={taxAmount}
                  discountAmount={discountAmount}
                  totalAmount={totalAmount}
                  onPaymentSuccess={handleTapToPaySuccess}
                  onPaymentError={handleTapToPayError}
                />
              )}

              {/* Información Adicional */}
              {paymentMethod !== 'tap_to_pay' && (
                <div className="text-xs text-gray-500 space-y-1">
                  <p>• Los pagos con tarjeta se procesan de forma segura con Stripe</p>
                  <p>• Los pagos en efectivo se registran inmediatamente</p>
                  <p>• Se generará un recibo de la transacción</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
