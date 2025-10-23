// =================================
// SWEETTRIP POS - ANALYZE TABLE STRUCTURE
// =================================

import { createClient } from '@supabase/supabase-js'

// Configuración de Supabase
const supabaseUrl = 'https://pmqcegwfucfbwwmwumkk.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtcWNlZ3dmdWNmYnd3bXd1bWtrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczNTc3NzMsImV4cCI6MjA3MjkzMzc3M30.1oXas_KE7PBq6GyjOkV9lFZaAqQZGlE-8YLCSNgnDjc'

const supabase = createClient(supabaseUrl, supabaseKey)

async function analyzeTableStructure() {
  console.log('🔍 Analizando estructura de la tabla products...\n')
  
  try {
    // Obtener información de la estructura de la tabla
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .limit(1)

    if (error) {
      console.error('❌ Error al obtener estructura:', error.message)
      return
    }

    if (data && data.length > 0) {
      const product = data[0]
      console.log('📋 Campos actuales en la tabla products:')
      console.log('=' .repeat(50))
      
      Object.keys(product).forEach((field, index) => {
        const value = product[field]
        const type = typeof value
        const isNull = value === null
        const isEmpty = value === '' || (Array.isArray(value) && value.length === 0)
        
        console.log(`${index + 1}. ${field}`)
        console.log(`   Tipo: ${type}`)
        console.log(`   Valor: ${isNull ? 'NULL' : isEmpty ? 'VACÍO' : JSON.stringify(value)}`)
        console.log('')
      })
    } else {
      console.log('⚠️ No hay productos en la tabla para analizar')
    }

    // Contar productos totales
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })

    console.log(`📊 Total de productos en la tabla: ${count}`)

  } catch (error) {
    console.error('❌ Error inesperado:', error.message)
  }
}

analyzeTableStructure()
