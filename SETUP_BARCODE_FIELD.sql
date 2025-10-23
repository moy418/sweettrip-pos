-- =================================
-- SWEETTRIP POS - SETUP BARCODE FIELD
-- =================================

-- 1. Agregar campo de código de barras a la tabla de productos
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS barcode VARCHAR(50);

-- 2. Crear índice para búsquedas rápidas por código de barras
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);

-- 3. Crear índice único para evitar códigos de barras duplicados
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_barcode_unique ON products(barcode) 
WHERE barcode IS NOT NULL;

-- 4. Agregar comentario al campo
COMMENT ON COLUMN products.barcode IS 'Código de barras del producto para escáner POS';

-- 5. Función para generar códigos de barras automáticamente
CREATE OR REPLACE FUNCTION generate_barcode()
RETURNS TEXT AS $$
DECLARE
    new_barcode TEXT;
    exists_count INTEGER;
BEGIN
    LOOP
        -- Generar código de barras de 13 dígitos
        new_barcode := LPAD(FLOOR(RANDOM() * 10000000000000)::TEXT, 13, '0');
        
        -- Verificar si ya existe
        SELECT COUNT(*) INTO exists_count 
        FROM products 
        WHERE barcode = new_barcode;
        
        -- Si no existe, salir del loop
        IF exists_count = 0 THEN
            EXIT;
        END IF;
    END LOOP;
    
    RETURN new_barcode;
END;
$$ LANGUAGE plpgsql;

-- 6. Función para asignar códigos de barras a productos que no los tienen
CREATE OR REPLACE FUNCTION assign_barcodes_to_products()
RETURNS INTEGER AS $$
DECLARE
    product_record RECORD;
    assigned_count INTEGER := 0;
BEGIN
    -- Obtener productos sin código de barras
    FOR product_record IN 
        SELECT id, name 
        FROM products 
        WHERE barcode IS NULL 
        AND is_active = true
    LOOP
        -- Asignar código de barras único
        UPDATE products 
        SET barcode = generate_barcode(),
            updated_at = NOW()
        WHERE id = product_record.id;
        
        assigned_count := assigned_count + 1;
    END LOOP;
    
    RETURN assigned_count;
END;
$$ LANGUAGE plpgsql;

-- 7. Ejecutar la función para asignar códigos de barras a productos existentes
SELECT assign_barcodes_to_products() as productos_actualizados;

-- 8. Verificar productos con códigos de barras
SELECT 
    id,
    name,
    sku,
    barcode,
    price,
    stock_quantity,
    is_active
FROM products 
WHERE barcode IS NOT NULL
ORDER BY name
LIMIT 10;
