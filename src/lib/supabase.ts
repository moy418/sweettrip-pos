// =================================
// SWEETTRIP POS - SUPABASE CLIENT
// =================================

import { createClient } from '@supabase/supabase-js'

// Configuración de Supabase (CREDENCIALES REALES)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://pmqcegwfucfbwwmwumkk.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBtcWNlZ3dmdWNmYnd3bXd1bWtrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczNTc3NzMsImV4cCI6MjA3MjkzMzc3M30.1oXas_KE7PBq6GyjOkV9lFZaAqQZGlE-8YLCSNgnDjc'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})

// Tipos de la base de datos
export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string
          name: string
          description?: string
          price: number
          compare_price?: number
          currency: string
          sku?: string
          barcode?: string  // Nuevo campo para códigos de barras
          weight_grams?: number
          origin_country?: string
          brand?: string
          vendor?: string
          image_urls: string[]
          category_id?: string
          tags?: string[]
          stock_quantity: number
          is_active: boolean
          featured: boolean
          status?: 'active' | 'inactive' | 'draft'
          handle?: string
          slug?: string
          created_at: string
          updated_at: string
          world_cup_special?: boolean
          cultural_significance?: string
          product_type?: string
          is_world_cup_product?: boolean
        }
        Insert: {
          id?: string
          name: string
          description?: string
          price: number
          compare_price?: number
          currency?: string
          sku?: string
          barcode?: string
          weight_grams?: number
          origin_country?: string
          brand?: string
          vendor?: string
          image_urls?: string[]
          category_id?: string
          tags?: string[]
          stock_quantity?: number
          is_active?: boolean
          featured?: boolean
          status?: 'active' | 'inactive' | 'draft'
          handle?: string
          slug?: string
          created_at?: string
          updated_at?: string
          world_cup_special?: boolean
          cultural_significance?: string
          product_type?: string
          is_world_cup_product?: boolean
        }
        Update: {
          id?: string
          name?: string
          description?: string
          price?: number
          compare_price?: number
          currency?: string
          sku?: string
          barcode?: string
          weight_grams?: number
          origin_country?: string
          brand?: string
          vendor?: string
          image_urls?: string[]
          category_id?: string
          tags?: string[]
          stock_quantity?: number
          is_active?: boolean
          featured?: boolean
          status?: 'active' | 'inactive' | 'draft'
          handle?: string
          slug?: string
          created_at?: string
          updated_at?: string
          world_cup_special?: boolean
          cultural_significance?: string
          product_type?: string
          is_world_cup_product?: boolean
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          description?: string
          slug: string
          image_url?: string
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          slug: string
          image_url?: string
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          slug?: string
          image_url?: string
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
