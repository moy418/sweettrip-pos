// =================================
// SWEETTRIP POS - TAP TO PAY COMPONENT
// =================================

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { POSCartItem } from '../../types/pos'
import { stripeTerminalService } from '../../services/stripeTerminalService'
import { formatPrice } from '../../utils'
import { 
  Smartphone, 
  CreditCard, 
  QrCode,
  CheckCircle,
  AlertCircle,
  Loader2,
  Wifi,
  WifiOff
} from 'lucide-react'
import toast from 'react-hot-toast'

interface TapToPayComponentProps {
  cartItems: POSCartItem[]
  subtotal: number
  taxAmount: number
  discountAmount: number
  totalAmount: number
  onPaymentSuccess: (paymentData: any) => void
  onPaymentError: (error: string) => void
}

const TapToPayComponent: React.FC<TapToPayComponentProps> = ({
  cartItems,
  subtotal,
  taxAmount,
  discountAmount,
  totalAmount,
  onPaymentSuccess,
  onPaymentError
}) => {
  const [isInitialized, setIsInitialized] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [deviceSupport, setDeviceSupport] = useState<{
    supported: boolean
    platform: string
    features: string[]
  } | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<'terminal' | 'payment_link'>('terminal')
  const [paymentLink, setPaymentLink] = useState<string | null>(null)

  useEffect(() => {
    initializeTerminal()
  }, [])

  const initializeTerminal = async () => {
    try {
      // Verificar soporte del dispositivo
      const support = await stripeTerminalService.checkTapToPaySupport()
      setDeviceSupport(support)

      // Inicializar Stripe Terminal
      const initialized = await stripeTerminalService.initialize()
      setIsInitialized(initialized)

      if (!initialized) {
        toast.error('Error al inicializar Stripe Terminal')
      }
    } catch (error) {
      console.error('Error initializing terminal:', error)
      toast.error('Error al inicializar el terminal de pagos')
    }
  }

  const handleTapToPay = async () => {
    if (!isInitialized) {
      toast.error('Terminal no inicializado')
      return
    }

    setIsProcessing(true)
    
    try {
      const orderNumber = `POS-${Date.now()}`
      
      // Crear Payment Intent
      const { client_secret, payment_intent_id } = await stripeTerminalService.createPaymentIntent(
        cartItems,
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        orderNumber
      )

      toast.success('Terminal listo. Acerca el dispositivo del cliente')

      // Procesar Tap to Pay
      const result = await stripeTerminalService.processTapToPay(client_secret, payment_intent_id)

      if (result.status === 'succeeded') {
        const paymentData = {
          id: `sale_${Date.now()}`,
          order_number: orderNumber,
          items: cartItems,
          subtotal,
          tax_amount: taxAmount,
          discount_amount: discountAmount,
          total_amount: totalAmount,
          payment_method: 'tap_to_pay',
          payment_status: 'completed',
          stripe_payment_intent_id: payment_intent_id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        onPaymentSuccess(paymentData)
        toast.success('¡Pago procesado exitosamente!')
      } else {
        throw new Error('El pago no se completó correctamente')
      }

    } catch (error) {
      console.error('Error processing tap to pay:', error)
      onPaymentError(error instanceof Error ? error.message : 'Error al procesar el pago')
      toast.error('Error al procesar el pago Tap to Pay')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCreatePaymentLink = async () => {
    setIsProcessing(true)
    
    try {
      const orderNumber = `POS-${Date.now()}`
      
      const { url, payment_link_id } = await stripeTerminalService.createPaymentLink(
        cartItems,
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        orderNumber
      )

      setPaymentLink(url)
      toast.success('Enlace de pago creado. Muestra el QR al cliente')

    } catch (error) {
      console.error('Error creating payment link:', error)
      toast.error('Error al crear el enlace de pago')
    } finally {
      setIsProcessing(false)
    }
  }

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'ios':
        return '📱'
      case 'android':
        return '🤖'
      case 'web':
        return '🌐'
      default:
        return '❓'
    }
  }

  const getFeatureBadges = (features: string[]) => {
    return features.map(feature => {
      switch (feature) {
        case 'tap_to_pay':
          return { label: 'Tap to Pay', color: 'bg-blue-100 text-blue-800' }
        case 'apple_pay':
          return { label: 'Apple Pay', color: 'bg-gray-100 text-gray-800' }
        case 'google_pay':
          return { label: 'Google Pay', color: 'bg-green-100 text-green-800' }
        case 'nfc':
          return { label: 'NFC', color: 'bg-purple-100 text-purple-800' }
        case 'payment_links':
          return { label: 'Payment Links', color: 'bg-orange-100 text-orange-800' }
        case 'qr_codes':
          return { label: 'QR Codes', color: 'bg-indigo-100 text-indigo-800' }
        default:
          return { label: feature, color: 'bg-gray-100 text-gray-800' }
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Estado del Terminal */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {isInitialized ? (
              <Wifi className="h-5 w-5 text-green-600" />
            ) : (
              <WifiOff className="h-5 w-5 text-red-600" />
            )}
            <span>Terminal de Pagos</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Estado de Conexión */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Estado:</span>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isInitialized ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className="text-sm font-medium">
                  {isInitialized ? 'Conectado' : 'Desconectado'}
                </span>
              </div>
            </div>

            {/* Información del Dispositivo */}
            {deviceSupport && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Dispositivo:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-lg">{getPlatformIcon(deviceSupport.platform)}</span>
                    <span className="text-sm font-medium capitalize">{deviceSupport.platform}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Tap to Pay:</span>
                  <div className="flex items-center space-x-2">
                    {deviceSupport.supported ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                    )}
                    <span className="text-sm font-medium">
                      {deviceSupport.supported ? 'Soportado' : 'No soportado'}
                    </span>
                  </div>
                </div>

                {/* Características Soportadas */}
                {deviceSupport.features.length > 0 && (
                  <div>
                    <span className="text-sm text-gray-600 block mb-2">Características:</span>
                    <div className="flex flex-wrap gap-2">
                      {getFeatureBadges(deviceSupport.features).map((badge, index) => (
                        <span
                          key={index}
                          className={`px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}
                        >
                          {badge.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Métodos de Pago */}
      <Card>
        <CardHeader>
          <CardTitle>Método de Pago</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Selección de Método */}
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <input
                type="radio"
                id="terminal"
                name="paymentMethod"
                value="terminal"
                checked={paymentMethod === 'terminal'}
                onChange={(e) => setPaymentMethod(e.target.value as 'terminal')}
                className="h-4 w-4"
                disabled={!deviceSupport?.supported}
              />
              <label htmlFor="terminal" className="flex items-center space-x-2 cursor-pointer">
                <Smartphone className="h-5 w-5" />
                <span>Tap to Pay (Terminal)</span>
                {!deviceSupport?.supported && (
                  <span className="text-xs text-yellow-600">(No soportado en este dispositivo)</span>
                )}
              </label>
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="radio"
                id="payment_link"
                name="paymentMethod"
                value="payment_link"
                checked={paymentMethod === 'payment_link'}
                onChange={(e) => setPaymentMethod(e.target.value as 'payment_link')}
                className="h-4 w-4"
              />
              <label htmlFor="payment_link" className="flex items-center space-x-2 cursor-pointer">
                <QrCode className="h-5 w-5" />
                <span>Payment Link + QR</span>
              </label>
            </div>
          </div>

          {/* Botón de Pago */}
          <Button
            onClick={paymentMethod === 'terminal' ? handleTapToPay : handleCreatePaymentLink}
            disabled={isProcessing || (paymentMethod === 'terminal' && !deviceSupport?.supported)}
            className="w-full"
            size="lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Procesando...
              </>
            ) : (
              <>
                {paymentMethod === 'terminal' ? (
                  <>
                    <Smartphone className="h-5 w-5 mr-2" />
                    Iniciar Tap to Pay
                  </>
                ) : (
                  <>
                    <QrCode className="h-5 w-5 mr-2" />
                    Crear Payment Link
                  </>
                )}
              </>
            )}
          </Button>

          {/* Payment Link QR */}
          {paymentLink && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium mb-2">Enlace de Pago Creado</h4>
              <div className="space-y-3">
                <div className="text-center">
                  <div className="w-32 h-32 bg-white border-2 border-gray-300 rounded-lg mx-auto flex items-center justify-center">
                    <QrCode className="h-16 w-16 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">QR Code para el cliente</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">O comparte este enlace:</p>
                  <div className="bg-white border rounded p-2 text-xs break-all">
                    {paymentLink}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Información Adicional */}
          <div className="text-xs text-gray-500 space-y-1">
            <p>• Tap to Pay funciona con Apple Pay, Google Pay y tarjetas NFC</p>
            <p>• Payment Links permiten pagos desde cualquier dispositivo</p>
            <p>• Los pagos se procesan de forma segura con Stripe</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default TapToPayComponent
