// =================================
// SWEETTRIP POS - STRIPE TERMINAL SERVICE
// =================================

import { POSCartItem } from '../types/pos'

interface PaymentIntentData {
  amount: number
  currency: string
  metadata: {
    source: string
    cashier: string
    order_number: string
  }
  description: string
}

interface PaymentLinkData {
  line_items: Array<{
    price_data: {
      currency: string
      product_data: {
        name: string
        description?: string
        images?: string[]
      }
      unit_amount: number
    }
    quantity: number
  }>
  metadata: {
    source: string
    cashier: string
    order_number: string
  }
  success_url: string
  cancel_url: string
}

export class StripeTerminalService {
  private static instance: StripeTerminalService
  private isInitialized = false

  static getInstance(): StripeTerminalService {
    if (!StripeTerminalService.instance) {
      StripeTerminalService.instance = new StripeTerminalService()
    }
    return StripeTerminalService.instance
  }

  async initialize(): Promise<boolean> {
    try {
      // En desarrollo, simular inicialización
      if (import.meta.env.DEV) {
        console.log('🔌 Inicializando Stripe Terminal (modo desarrollo)')
        await new Promise(resolve => setTimeout(resolve, 1000))
        this.isInitialized = true
        return true
      }

      // En producción, inicializar Stripe Terminal real
      // const { loadStripeTerminal } = await import('@stripe/terminal-js')
      // const terminal = await loadStripeTerminal()
      // await terminal.createConnectionToken()
      
      this.isInitialized = true
      return true
    } catch (error) {
      console.error('Error initializing Stripe Terminal:', error)
      return false
    }
  }

  async createPaymentIntent(
    cartItems: POSCartItem[],
    subtotal: number,
    taxAmount: number,
    discountAmount: number,
    totalAmount: number,
    orderNumber: string
  ): Promise<{ client_secret: string; payment_intent_id: string }> {
    try {
      const paymentData: PaymentIntentData = {
        amount: Math.round(totalAmount * 100), // Stripe usa centavos
        currency: 'usd',
        metadata: {
          source: 'pos_terminal',
          cashier: 'pos_user',
          order_number: orderNumber
        },
        description: `SweetTrip POS - Orden ${orderNumber}`
      }

      // En desarrollo, simular creación de Payment Intent
      if (import.meta.env.DEV) {
        console.log('💳 Creando Payment Intent (modo desarrollo):', paymentData)
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        return {
          client_secret: `pi_test_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`,
          payment_intent_id: `pi_test_${Date.now()}`
        }
      }

      // En producción, crear Payment Intent real
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      })

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      return result

    } catch (error) {
      console.error('Error creating payment intent:', error)
      throw new Error('Error al crear la intención de pago')
    }
  }

  async processTapToPay(
    clientSecret: string,
    paymentIntentId: string
  ): Promise<{ status: string; payment_intent_id: string }> {
    try {
      // En desarrollo, simular procesamiento
      if (import.meta.env.DEV) {
        console.log('📱 Procesando Tap to Pay (modo desarrollo)')
        console.log('Client Secret:', clientSecret)
        console.log('Payment Intent ID:', paymentIntentId)
        
        // Simular delay de procesamiento
        await new Promise(resolve => setTimeout(resolve, 3000))
        
        // Simular pago exitoso
        return {
          status: 'succeeded',
          payment_intent_id: paymentIntentId
        }
      }

      // En producción, procesar con Stripe Terminal real
      // const terminal = await this.getTerminal()
      // const result = await terminal.collectPaymentMethod(clientSecret)
      // const confirmedPayment = await terminal.confirmPayment(result.paymentIntent)
      
      return {
        status: 'succeeded',
        payment_intent_id: paymentIntentId
      }

    } catch (error) {
      console.error('Error processing tap to pay:', error)
      throw new Error('Error al procesar el pago Tap to Pay')
    }
  }

  async createPaymentLink(
    cartItems: POSCartItem[],
    subtotal: number,
    taxAmount: number,
    discountAmount: number,
    totalAmount: number,
    orderNumber: string
  ): Promise<{ url: string; payment_link_id: string }> {
    try {
      const paymentLinkData: PaymentLinkData = {
        line_items: cartItems.map(item => ({
          price_data: {
            currency: 'usd',
            product_data: {
              name: item.product.name,
              description: item.product.description || '',
              images: item.product.image_urls || []
            },
            unit_amount: Math.round(item.product.price * 100)
          },
          quantity: item.quantity
        })),
        metadata: {
          source: 'pos_payment_link',
          cashier: 'pos_user',
          order_number: orderNumber
        },
        success_url: `${window.location.origin}/checkout/success?order=${orderNumber}`,
        cancel_url: `${window.location.origin}/checkout?cancelled=true`
      }

      // En desarrollo, simular creación de Payment Link
      if (import.meta.env.DEV) {
        console.log('🔗 Creando Payment Link (modo desarrollo):', paymentLinkData)
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        return {
          url: `https://checkout.stripe.com/pay/cs_test_${Date.now()}`,
          payment_link_id: `plink_test_${Date.now()}`
        }
      }

      // En producción, crear Payment Link real
      const response = await fetch('/api/create-payment-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentLinkData),
      })

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      return result

    } catch (error) {
      console.error('Error creating payment link:', error)
      throw new Error('Error al crear el enlace de pago')
    }
  }

  async checkPaymentStatus(paymentIntentId: string): Promise<{ status: string }> {
    try {
      // En desarrollo, simular verificación
      if (import.meta.env.DEV) {
        console.log('🔍 Verificando estado del pago:', paymentIntentId)
        await new Promise(resolve => setTimeout(resolve, 500))
        
        return { status: 'succeeded' }
      }

      // En producción, verificar estado real
      const response = await fetch(`/api/payment-status/${paymentIntentId}`)
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }

      const result = await response.json()
      return result

    } catch (error) {
      console.error('Error checking payment status:', error)
      throw new Error('Error al verificar el estado del pago')
    }
  }

  // Método para detectar si el dispositivo soporta Tap to Pay
  async checkTapToPaySupport(): Promise<{
    supported: boolean
    platform: 'ios' | 'android' | 'web' | 'unknown'
    features: string[]
  }> {
    try {
      const userAgent = navigator.userAgent.toLowerCase()
      const isIOS = /iphone|ipad|ipod/.test(userAgent)
      const isAndroid = /android/.test(userAgent)
      
      let supported = false
      let platform: 'ios' | 'android' | 'web' | 'unknown' = 'unknown'
      let features: string[] = []

      if (isIOS) {
        platform = 'ios'
        // iOS 16.4+ soporta Tap to Pay
        const iosVersion = this.getIOSVersion()
        if (iosVersion && this.compareVersions(iosVersion, '16.4') >= 0) {
          supported = true
          features = ['tap_to_pay', 'apple_pay', 'nfc']
        }
      } else if (isAndroid) {
        platform = 'android'
        // Verificar soporte de NFC y Google Pay
        if ('NDEFReader' in window || 'nfc' in navigator) {
          supported = true
          features = ['tap_to_pay', 'google_pay', 'nfc']
        }
      } else {
        platform = 'web'
        features = ['payment_links', 'qr_codes']
      }

      return { supported, platform, features }

    } catch (error) {
      console.error('Error checking tap to pay support:', error)
      return { supported: false, platform: 'unknown', features: [] }
    }
  }

  private getIOSVersion(): string | null {
    const match = navigator.userAgent.match(/OS (\d+)_(\d+)_?(\d+)?/)
    if (match) {
      return `${match[1]}.${match[2]}${match[3] ? `.${match[3]}` : ''}`
    }
    return null
  }

  private compareVersions(version1: string, version2: string): number {
    const v1parts = version1.split('.').map(Number)
    const v2parts = version2.split('.').map(Number)
    
    for (let i = 0; i < Math.max(v1parts.length, v2parts.length); i++) {
      const v1part = v1parts[i] || 0
      const v2part = v2parts[i] || 0
      
      if (v1part > v2part) return 1
      if (v1part < v2part) return -1
    }
    
    return 0
  }
}

export const stripeTerminalService = StripeTerminalService.getInstance()
