// =================================
// SWEETTRIP POS - SYNC SKU WITH BARCODE
// =================================

import { createClient } from '@supabase/supabase-js'

// Configuración de Supabase
const supabaseUrl = 'https://pmqcegwfucfbwwmwumkk.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtcWNlZ3dmdWNmYnd3bXd1bWtrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczNTc3NzMsImV4cCI6MjA3MjkzMzc3M30.1oXas_KE7PBq6GyjOkV9lFZaAqQZGlE-8YLCSNgnDjc'

const supabase = createClient(supabaseUrl, supabaseKey)

async function syncSkuWithBarcode() {
  console.log('🔄 Sincronizando SKU con códigos de barras...\n')
  
  try {
    // Obtener todos los productos
    const { data: products, error } = await supabase
      .from('products')
      .select('id, name, sku, barcode')
      .order('id')

    if (error) {
      console.error('❌ Error al obtener productos:', error.message)
      return
    }

    if (!products || products.length === 0) {
      console.log('⚠️ No hay productos para sincronizar')
      return
    }

    console.log(`📦 Procesando ${products.length} productos...\n`)

    let updatedCount = 0
    let skippedCount = 0
    let errorCount = 0

    for (const product of products) {
      try {
        // Si no tiene código de barras, saltar
        if (!product.barcode) {
          console.log(`⚠️ ${product.name}: Sin código de barras, omitiendo`)
          skippedCount++
          continue
        }

        // Si el SKU ya es igual al código de barras, saltar
        if (product.sku === product.barcode) {
          console.log(`✅ ${product.name}: SKU ya sincronizado`)
          skippedCount++
          continue
        }

        // Actualizar SKU para que sea igual al código de barras
        const { error: updateError } = await supabase
          .from('products')
          .update({ 
            sku: product.barcode,
            updated_at: new Date().toISOString()
          })
          .eq('id', product.id)

        if (updateError) {
          console.error(`❌ Error al actualizar ${product.name}:`, updateError.message)
          errorCount++
        } else {
          console.log(`🔄 ${product.name}: SKU actualizado a ${product.barcode}`)
          updatedCount++
        }

      } catch (error) {
        console.error(`❌ Error inesperado con ${product.name}:`, error.message)
        errorCount++
      }
    }

    console.log('\n📊 Resumen de sincronización:')
    console.log(`🔄 Actualizados: ${updatedCount}`)
    console.log(`✅ Ya sincronizados: ${skippedCount}`)
    console.log(`❌ Errores: ${errorCount}`)
    console.log(`📦 Total procesados: ${products.length}`)

    // Mostrar algunos ejemplos de productos actualizados
    if (updatedCount > 0) {
      console.log('\n📋 Ejemplos de productos actualizados:')
      const { data: updatedProducts } = await supabase
        .from('products')
        .select('name, sku, barcode')
        .eq('sku', supabase.from('products').select('barcode'))
        .limit(5)
      
      if (updatedProducts) {
        updatedProducts.forEach(product => {
          console.log(`• ${product.name}: SKU=${product.sku}, Barcode=${product.barcode}`)
        })
      }
    }

  } catch (error) {
    console.error('❌ Error inesperado:', error.message)
  }
}

// Ejecutar sincronización
syncSkuWithBarcode()
