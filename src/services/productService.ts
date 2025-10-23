// =================================
// SWEETTRIP POS - PRODUCT SERVICE
// =================================

import { supabase } from '../lib/supabase'
import { POSProduct } from '../types/pos'

export interface ProductFilters {
  category?: string
  categorySlug?: string
  featured?: boolean
  search?: string
  minPrice?: number
  maxPrice?: number
  status?: 'active' | 'inactive' | 'draft'
  limit?: number
  offset?: number
  barcode?: string
}

export class ProductService {
  // Convertir producto de Supabase a POSProduct
  private static convertToPOSProduct(supabaseProduct: any): POSProduct {
    return {
      id: supabaseProduct.id,
      name: supabaseProduct.name,
      description: supabaseProduct.description,
      price: supabaseProduct.price,
      compare_price: supabaseProduct.compare_price,
      currency: supabaseProduct.currency || 'USD',
      sku: supabaseProduct.sku,
      barcode: supabaseProduct.barcode,
      category_id: supabaseProduct.category_id,
      category_name: supabaseProduct.category?.name || 'Sin categoría',
      image_urls: supabaseProduct.image_urls || [],
      stock_quantity: supabaseProduct.stock_quantity || 0,
      is_active: supabaseProduct.is_active,
      tax_rate: 0.08, // Tax rate por defecto, se puede hacer configurable
      created_at: supabaseProduct.created_at,
      updated_at: supabaseProduct.updated_at
    }
  }

  // Obtener productos con filtros
  static async getProducts(filters: ProductFilters = {}): Promise<POSProduct[]> {
    try {
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_active', true)

      // Aplicar filtros
      if (filters.category) {
        query = query.eq('category_id', filters.category)
      }

      if (filters.categorySlug) {
        // Comentado temporalmente hasta que verifiquemos la estructura de categories
        // query = query.eq('categories.slug', filters.categorySlug)
      }

      if (filters.featured !== undefined) {
        query = query.eq('featured', filters.featured)
      }

      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`)
      }

      if (filters.minPrice) {
        query = query.gte('price', filters.minPrice)
      }

      if (filters.maxPrice) {
        query = query.lte('price', filters.maxPrice)
      }

      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      if (filters.barcode) {
        query = query.eq('barcode', filters.barcode)
      }

      // Paginación
      if (filters.limit) {
        query = query.limit(filters.limit)
      }

      if (filters.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit || 20) - 1)
      }

      const { data, error } = await query.order('name')

      if (error) {
        throw error
      }

      return data?.map(this.convertToPOSProduct) || []
    } catch (error) {
      return []
    }
  }

  // Obtener producto por ID
  static async getProductById(id: string): Promise<POSProduct | null> {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .eq('is_active', true)
        .single()

      if (error) {
        return null
      }

      return data ? this.convertToPOSProduct(data) : null
    } catch (error) {
      return null
    }
  }

  // Obtener producto por código de barras
  static async getProductByBarcode(barcode: string): Promise<POSProduct | null> {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('barcode', barcode)
        .eq('is_active', true)
        .single()

      if (error) {
        console.error('Error fetching product by barcode:', error)
        return null
      }

      return data ? this.convertToPOSProduct(data) : null
    } catch (error) {
      console.error('Error in getProductByBarcode:', error)
      return null
    }
  }

  // Obtener producto por SKU (ahora SKU = Barcode)
  static async getProductBySKU(sku: string): Promise<POSProduct | null> {
    try {
      // Como SKU ahora es igual al código de barras, buscamos por barcode
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('barcode', sku)
        .eq('is_active', true)
        .single()

      if (error) {
        console.error('Error fetching product by SKU:', error)
        return null
      }

      return data ? this.convertToPOSProduct(data) : null
    } catch (error) {
      console.error('Error in getProductBySKU:', error)
      return null
    }
  }

  // Obtener productos destacados
  static async getFeaturedProducts(limit: number = 6): Promise<POSProduct[]> {
    return this.getProducts({ featured: true, limit })
  }

  // Buscar productos
  static async searchProducts(searchTerm: string, limit: number = 20): Promise<POSProduct[]> {
    return this.getProducts({ search: searchTerm, limit })
  }

  // Obtener productos por categoría
  static async getProductsByCategory(categoryId: string, limit: number = 20): Promise<POSProduct[]> {
    return this.getProducts({ category: categoryId, limit })
  }

  // Obtener productos por slug de categoría
  static async getProductsByCategorySlug(categorySlug: string, limit: number = 20): Promise<POSProduct[]> {
    return this.getProducts({ categorySlug, limit })
  }

  // Obtener conteo total de productos
  static async getProductCount(filters: ProductFilters = {}): Promise<number> {
    try {
      let query = supabase
        .from('products')
        .select('id', { count: 'exact' })
        .eq('is_active', true)

      // Aplicar filtros
      if (filters.category) {
        query = query.eq('category_id', filters.category)
      }

      if (filters.featured !== undefined) {
        query = query.eq('featured', filters.featured)
      }

      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`)
      }

      if (filters.minPrice) {
        query = query.gte('price', filters.minPrice)
      }

      if (filters.maxPrice) {
        query = query.lte('price', filters.maxPrice)
      }

      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      const { count, error } = await query

      if (error) {
        console.error('Error fetching product count:', error)
        return 0
      }

      return count || 0
    } catch (error) {
      console.error('Error in getProductCount:', error)
      return 0
    }
  }

  // Actualizar stock de producto
  static async updateProductStock(productId: string, newStock: number): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('products')
        .update({ 
          stock_quantity: newStock,
          updated_at: new Date().toISOString()
        })
        .eq('id', productId)

      if (error) {
        console.error('Error updating product stock:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in updateProductStock:', error)
      return false
    }
  }

  // Agregar código de barras a un producto (y actualizar SKU)
  static async addBarcodeToProduct(productId: string, barcode: string): Promise<boolean> {
    try {
      // Verificar que el código de barras no esté en uso
      const existingProduct = await this.getProductByBarcode(barcode)
      if (existingProduct && existingProduct.id !== productId) {
        throw new Error('El código de barras ya está en uso por otro producto')
      }

      const { error } = await supabase
        .from('products')
        .update({ 
          barcode: barcode,
          sku: barcode, // SKU ahora es igual al código de barras
          updated_at: new Date().toISOString()
        })
        .eq('id', productId)

      if (error) {
        console.error('Error adding barcode to product:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Error in addBarcodeToProduct:', error)
      return false
    }
  }

  // Obtener productos sin código de barras
  static async getProductsWithoutBarcode(limit: number = 50): Promise<POSProduct[]> {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .is('barcode', null)
        .limit(limit)
        .order('name')

      if (error) {
        console.error('Error fetching products without barcode:', error)
        return []
      }

      return data?.map(this.convertToPOSProduct) || []
    } catch (error) {
      console.error('Error in getProductsWithoutBarcode:', error)
      return []
    }
  }
}

export default ProductService
