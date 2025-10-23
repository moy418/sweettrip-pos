-- =================================
-- SWEETTRIP POS - ADD MISSING COLUMNS
-- =================================

-- Agregar columnas que pueden estar faltando en la tabla products
-- (Solo se agregarán si no existen)

-- Columna status
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';

-- Columna featured
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;

-- Columna weight_grams
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS weight_grams INTEGER;

-- Columna origin_country
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS origin_country VARCHAR(100);

-- Columna brand
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS brand VARCHAR(100);

-- Columna vendor
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS vendor VARCHAR(100);

-- Columna compare_price
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS compare_price DECIMAL(10,2);

-- Columna image_urls
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS image_urls TEXT[] DEFAULT '{}';

-- Columna tags
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- Columna handle
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS handle VARCHAR(255);

-- Columna slug
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS slug VARCHAR(255);

-- Columna world_cup_special
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS world_cup_special BOOLEAN DEFAULT false;

-- Columna cultural_significance
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS cultural_significance TEXT;

-- Columna product_type
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS product_type VARCHAR(100);

-- Columna is_world_cup_product
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS is_world_cup_product BOOLEAN DEFAULT false;

-- Verificar que todas las columnas se agregaron correctamente
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'products' 
AND table_schema = 'public'
ORDER BY ordinal_position;
