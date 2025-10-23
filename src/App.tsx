// =================================
// SWEETTRIP POS - MAIN APP
// =================================

import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

// Pages
import POSHomePage from './pages/POSHomePage'
import POSInventoryPage from './pages/POSInventoryPage'
import CheckoutPage from './pages/CheckoutPage'
import CheckoutSuccessPage from './pages/CheckoutSuccessPage'

// Layout
import POSLayout from './components/layout/POSLayout'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <POSLayout>
          <Routes>
            {/* POS Routes */}
            <Route path="/" element={<POSHomePage />} />
            <Route path="/inventory" element={<POSInventoryPage />} />
            <Route path="/reports" element={<POSHomePage />} />
            <Route path="/settings" element={<POSHomePage />} />
            
            {/* Checkout Routes */}
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
            
            {/* 404 */}
            <Route path="*" element={<POSHomePage />} />
          </Routes>
        </POSLayout>

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#4ade80',
                secondary: '#fff',
              },
            },
            error: {
              duration: 5000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
    </Router>
  )
}

export default App
