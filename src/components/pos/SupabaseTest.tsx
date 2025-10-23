// =================================
// SWEETTRIP POS - SUPABASE TEST
// =================================

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card'
import { Button } from '../ui/Button'
import { supabase } from '../../lib/supabase'
import { RefreshCw, CheckCircle, XCircle, Database } from 'lucide-react'
import toast from 'react-hot-toast'

const SupabaseTest: React.FC = () => {
  const [connectionStatus, setConnectionStatus] = useState<'testing' | 'connected' | 'error'>('testing')
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const testConnection = async () => {
    setConnectionStatus('testing')
    setError(null)
    
    try {
      // Probar conexión básica
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, currency, is_active')
        .limit(5)

      if (error) {
        throw error
      }

      setConnectionStatus('connected')
      setProducts(data || [])
      toast.success('Conexión exitosa con Supabase')
    } catch (err: any) {
      setConnectionStatus('error')
      setError(err.message)
      toast.error('Error de conexión: ' + err.message)
    }
  }

  const loadAllProducts = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .limit(20)

      if (error) {
        throw error
      }

      setProducts(data || [])
      toast.success(`${data?.length || 0} productos cargados`)
    } catch (err: any) {
      setError(err.message)
      toast.error('Error al cargar productos: ' + err.message)
    } finally {
      setLoading(false)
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
            <span>Prueba de Conexión Supabase</span>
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
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>URL:</strong> https://pmqcegwfucfbwwmwumkk.supabase.co
            </p>
            <p className="text-sm text-gray-700">
              <strong>Tabla:</strong> products
            </p>
            <p className="text-sm text-gray-700">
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

export default SupabaseTest
