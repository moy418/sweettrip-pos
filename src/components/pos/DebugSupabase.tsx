// =================================
// SWEETTRIP POS - DEBUG SUPABASE
// =================================

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { supabase } from '../../lib/supabase'
import { RefreshCw, CheckCircle, XCircle, Database, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const DebugSupabase: React.FC = () => {
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'connected' | 'error'>('testing')
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<any>(null)

  const testConnection = async () => {
    setConnectionStatus('testing')
    setError(null)
    setDebugInfo(null)
    
    try {
      console.log('🔍 Probando conexión a Supabase...')
      console.log('URL:', import.meta.env.VITE_SUPABASE_URL || 'https://pmqcegwfucfbwwmwumkk.supabase.co')
      console.log('Key:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Configurada' : 'No configurada')

      // Probar conexión básica
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, currency, is_active')
        .limit(5)

      console.log('📊 Resultado de la consulta:', { data, error })

      if (error) {
        throw error
      }

      setConnectionStatus('connected')
      setProducts(data || [])
      setDebugInfo({
        url: import.meta.env.VITE_SUPABASE_URL || 'https://pmqcegwfucfbwwmwumkk.supabase.co',
        keyConfigured: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
        productsFound: data?.length || 0,
        query: 'SELECT id, name, price, currency, is_active FROM products LIMIT 5'
      })
      toast.success('Conexión exitosa con Supabase')
    } catch (err: any) {
      setConnectionStatus('error')
      setError(err.message)
      setDebugInfo({
        url: import.meta.env.VITE_SUPABASE_URL || 'https://pmqcegwfucfbwwmwumkk.supabase.co',
        keyConfigured: !!import.meta.env.VITE_SUPABASE_ANON_KEY,
        error: err.message,
        errorCode: err.code,
        errorDetails: err.details
      })
      console.error('❌ Error de conexión:', err)
      toast.error('Error de conexión: ' + err.message)
    }
  }

  const loadAllProducts = async () => {
    setLoading(true)
    try {
      console.log('📦 Cargando todos los productos...')
      
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .limit(20)

      console.log('📊 Resultado de la consulta completa:', { data, error })

      if (error) {
        throw error
      }

      setProducts(data || [])
      toast.success(`${data?.length || 0} productos cargados`)
    } catch (err: any) {
      setError(err.message)
      console.error('❌ Error al cargar productos:', err)
      toast.error('Error al cargar productos: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const testSimpleQuery = async () => {
    try {
      console.log('🧪 Probando consulta simple...')
      
      const { data, error } = await supabase
        .from('products')
        .select('count')
        .limit(1)

      console.log('📊 Resultado de consulta simple:', { data, error })
      
      if (error) {
        throw error
      }
      
      toast.success('Consulta simple exitosa')
    } catch (err: any) {
      console.error('❌ Error en consulta simple:', err)
      toast.error('Error en consulta simple: ' + err.message)
    }
  }

  useEffect(() => {
    testConnection()
  }, [])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>Debug de Conexión Supabase</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Estado de Conexión */}
          <div className="flex items-center space-x-3">
            {connectionStatus === 'testing' && (
              <>
                <RefreshCw className="h-5 w-5 animate-spin text-blue-500" />
                <span className="text-blue-600">Probando conexión...</span>
              </>
            )}
            {connectionStatus === 'connected' && (
              <>
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="text-green-600">Conectado exitosamente</span>
              </>
            )}
            {connectionStatus === 'error' && (
              <>
                <XCircle className="h-5 w-5 text-red-500" />
                <span className="text-red-600">Error de conexión</span>
              </>
            )}
          </div>

          {/* Información de Debug */}
          {debugInfo && (
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <h4 className="font-medium mb-2">Información de Debug:</h4>
              <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          )}

          {/* Error Details */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">
                <strong>Error:</strong> {error}
              </p>
            </div>
          )}

          {/* Botones de Acción */}
          <div className="flex space-x-3">
            <Button onClick={testConnection} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Probar Conexión
            </Button>
            <Button onClick={testSimpleQuery} variant="outline">
              <AlertCircle className="h-4 w-4 mr-2" />
              Consulta Simple
            </Button>
            <Button onClick={loadAllProducts} disabled={loading}>
              {loading ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Database className="h-4 w-4 mr-2" />
              )}
              Cargar Productos
            </Button>
          </div>

          {/* Información de Configuración */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              <strong>URL:</strong> {import.meta.env.VITE_SUPABASE_URL || 'https://pmqcegwfucfbwwmwumkk.supabase.co'}
            </p>
            <p className="text-sm text-blue-700">
              <strong>Key:</strong> {import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Configurada' : 'No configurada'}
            </p>
            <p className="text-sm text-blue-700">
              <strong>Productos encontrados:</strong> {products.length}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Productos */}
      {products.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Productos Encontrados ({products.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {products.map((product) => (
                <div key={product.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div>
                    <h4 className="font-medium">{product.name}</h4>
                    <p className="text-sm text-gray-600">ID: {product.id}</p>
                    <p className="text-sm text-gray-500">
                      Precio: {product.currency} {product.price}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 rounded text-xs ${
                      product.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {product.is_active ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default DebugSupabase
