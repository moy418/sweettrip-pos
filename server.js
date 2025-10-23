// =================================
// SWEETTRIP POS - SERVER BACKEND
// =================================

const express = require('express')
const cors = require('cors')
const path = require('path')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'dist')))

// =================================
// STRIPE API ENDPOINTS
// =================================

// Crear sesión de Checkout
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { items, customer_email, subtotal, tax, discount, total, metadata } = req.body

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items.map(item => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
            description: item.description,
            images: item.image ? [item.image] : [],
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })),
      mode: 'payment',
      success_url: `${process.env.VITE_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.VITE_APP_URL}/checkout?cancelled=true`,
      customer_email: customer_email,
      metadata: metadata,
      automatic_tax: { enabled: false },
      tax_id_collection: { enabled: false },
    })

    res.json({ url: session.url, sessionId: session.id })
  } catch (error) {
    console.error('Error creating checkout session:', error)
    res.status(500).json({ error: error.message })
  }
})

// Crear Payment Intent para Tap to Pay
app.post('/api/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency, metadata, description } = req.body

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: currency || 'usd',
      metadata: metadata,
      description: description,
      automatic_payment_methods: {
        enabled: true,
      },
    })

    res.json({
      client_secret: paymentIntent.client_secret,
      payment_intent_id: paymentIntent.id
    })
  } catch (error) {
    console.error('Error creating payment intent:', error)
    res.status(500).json({ error: error.message })
  }
})

// Crear Payment Link
app.post('/api/create-payment-link', async (req, res) => {
  try {
    const { line_items, metadata, success_url, cancel_url } = req.body

    const paymentLink = await stripe.paymentLinks.create({
      line_items: line_items,
      metadata: metadata,
      success_url: success_url,
      cancel_url: cancel_url,
    })

    res.json({
      url: paymentLink.url,
      payment_link_id: paymentLink.id
    })
  } catch (error) {
    console.error('Error creating payment link:', error)
    res.status(500).json({ error: error.message })
  }
})

// Verificar estado del pago
app.get('/api/payment-status/:paymentIntentId', async (req, res) => {
  try {
    const { paymentIntentId } = req.params

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    res.json({
      status: paymentIntent.status,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      metadata: paymentIntent.metadata
    })
  } catch (error) {
    console.error('Error checking payment status:', error)
    res.status(500).json({ error: error.message })
  }
})

// =================================
// WEBHOOKS
// =================================

// Webhook de Stripe
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['stripe-signature']
  let event

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  // Manejar el evento
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object
      console.log('Payment succeeded:', paymentIntent.id)
      // Aquí puedes actualizar tu base de datos
      break

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object
      console.log('Payment failed:', failedPayment.id)
      // Aquí puedes manejar el pago fallido
      break

    case 'checkout.session.completed':
      const session = event.data.object
      console.log('Checkout session completed:', session.id)
      // Aquí puedes procesar la venta completada
      break

    default:
      console.log(`Unhandled event type ${event.type}`)
  }

  res.json({ received: true })
})

// =================================
// HEALTH CHECK
// =================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    version: '1.0.0'
  })
})

// =================================
// SPA ROUTING
// =================================

// Servir la aplicación React para todas las rutas no-API
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

// =================================
// ERROR HANDLING
// =================================

app.use((err, req, res, next) => {
  console.error('Server error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

// =================================
// START SERVER
// =================================

app.listen(PORT, () => {
  console.log(`🚀 SweetTrip POS Server running on port ${PORT}`)
  console.log(`📱 Environment: ${process.env.NODE_ENV}`)
  console.log(`💳 Stripe configured: ${process.env.STRIPE_SECRET_KEY ? 'Yes' : 'No'}`)
  console.log(`🔗 Webhook secret: ${process.env.STRIPE_WEBHOOK_SECRET ? 'Yes' : 'No'}`)
})
