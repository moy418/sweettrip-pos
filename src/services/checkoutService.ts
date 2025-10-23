// =================================
// SWEETTRIP POS - CHECKOUT SERVICE
// =================================

import { POSCartItem } from '../types/pos'

interface CheckoutSessionData {
  items: Array<{
    id: string
    name: string
    price: number
    quantity: number
    image: string
    description: string
  }>
  customer_email: string
  subtotal: number
  tax: number
  discount: number
  total: number
  metadata: {
    source: string
    cashier: string
  }
}

interface CheckoutSessionResponse {
  url: string
  sessionId: string
}

export const createCheckoutSession = async (data: CheckoutSessionData): Promise<CheckoutSessionResponse> => {
  try {
    // En desarrollo, simular la creación de sesión
    if (import.meta.env.DEV) {
      console.log('🔄 Creando sesión de checkout (modo desarrollo):', data)
      
      // Simular delay de API
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // En desarrollo, retornar una URL simulada
      return {
        url: 'processing', // Se manejará en el componente
        sessionId: `cs_test_${Date.now()}`
      }
    }

    // En producción, hacer la llamada real a la API
    const response = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`)
    }

    const result = await response.json()
    return result

  } catch (error) {
    console.error('Error creating checkout session:', error)
    throw new Error('Error al crear la sesión de pago. Intenta nuevamente.')
  }
}

export const processCashPayment = async (saleData: any): Promise<any> => {
  try {
    // Simular procesamiento de pago en efectivo
    console.log('💰 Procesando pago en efectivo:', saleData)
    
    // Simular delay de procesamiento
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // En un sistema real, aquí se guardaría en la base de datos
    const processedSale = {
      ...saleData,
      id: `sale_${Date.now()}`,
      order_number: `POS-${Date.now()}`,
      payment_status: 'completed',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    return processedSale

  } catch (error) {
    console.error('Error processing cash payment:', error)
    throw new Error('Error al procesar el pago en efectivo')
  }
}

export const simulateStripePayment = async (saleData: any): Promise<any> => {
  try {
    console.log('💳 Simulando pago con Stripe:', saleData)
    
    // Simular delay de Stripe
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Simular pago exitoso
    const processedSale = {
      ...saleData,
      id: `sale_${Date.now()}`,
      order_number: `POS-${Date.now()}`,
      payment_method: 'stripe',
      payment_status: 'completed',
      stripe_session_id: `cs_test_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    return processedSale

  } catch (error) {
    console.error('Error simulating Stripe payment:', error)
    throw new Error('Error al procesar el pago con Stripe')
  }
}
