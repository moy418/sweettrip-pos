-- =================================
-- SWEETTRIP POS - CHECK PRODUCTS TABLE
-- =================================

-- Verificar la estructura de la tabla products
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'products' 
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Ver algunos productos de ejemplo para entender la estructura
SELECT 
    id,
    name,
    price,
    currency,
    sku,
    barcode,
    is_active,
    created_at
FROM products 
LIMIT 5;
