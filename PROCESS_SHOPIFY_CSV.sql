-- =================================
-- SWEETTRIP POS - PROCESS SHOPIFY CSV
-- =================================

-- Script para procesar el CSV de Shopify y preparar los datos para importación

-- Crear tabla temporal para almacenar datos del CSV
CREATE TEMP TABLE temp_shopify_products (
    handle VARCHAR(255),
    title VARCHAR(255),
    body TEXT,
    vendor VARCHAR(255),
    product_category VARCHAR(255),
    type VARCHAR(255),
    tags TEXT,
    published BOOLEAN,
    option1_name VARCHAR(255),
    option1_value VARCHAR(255),
    option1_linked_to VARCHAR(255),
    option2_name VARCHAR(255),
    option2_value VARCHAR(255),
    option2_linked_to VARCHAR(255),
    option3_name VARCHAR(255),
    option3_value VARCHAR(255),
    option3_linked_to VARCHAR(255),
    variant_sku VARCHAR(255),
    variant_grams DECIMAL(10,2),
    variant_inventory_tracker VARCHAR(255),
    variant_inventory_qty INTEGER,
    variant_inventory_policy VARCHAR(255),
    variant_fulfillment_service VARCHAR(255),
    variant_price DECIMAL(10,2),
    variant_compare_at_price DECIMAL(10,2),
    variant_requires_shipping BOOLEAN,
    variant_taxable BOOLEAN,
    unit_price_total_measure DECIMAL(10,2),
    unit_price_total_measure_unit VARCHAR(255),
    unit_price_base_measure DECIMAL(10,2),
    unit_price_base_measure_unit VARCHAR(255),
    variant_barcode VARCHAR(255),
    image_src TEXT,
    image_position INTEGER,
    image_alt_text TEXT,
    gift_card BOOLEAN,
    seo_title VARCHAR(255),
    seo_description TEXT,
    variant_image TEXT,
    variant_weight_unit VARCHAR(255),
    variant_tax_code VARCHAR(255),
    cost_per_item DECIMAL(10,2),
    status VARCHAR(255)
);

-- Función para limpiar texto HTML
CREATE OR REPLACE FUNCTION clean_html(input_text TEXT)
RETURNS TEXT AS $$
BEGIN
    IF input_text IS NULL THEN
        RETURN NULL;
    END IF;
    
    -- Remover tags HTML básicos
    RETURN regexp_replace(
        regexp_replace(
            regexp_replace(
                regexp_replace(input_text, '<[^>]*>', '', 'g'),
                '&nbsp;', ' ', 'g'
            ),
            '&amp;', '&', 'g'
        ),
        '&lt;', '<', 'g'
    );
END;
$$ LANGUAGE plpgsql;

-- Función para generar código de barras único
CREATE OR REPLACE FUNCTION generate_unique_barcode()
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

-- Consulta para ver productos que se importarían
SELECT 
    title as nombre,
    variant_price as precio,
    variant_sku as sku,
    variant_barcode as codigo_barras,
    variant_inventory_qty as stock,
    vendor as proveedor,
    clean_html(body) as descripcion_limpia
FROM temp_shopify_products
WHERE title IS NOT NULL 
AND title != ''
AND variant_price IS NOT NULL
AND variant_price > 0
ORDER BY title;

-- Consulta para insertar productos (ejecutar después de cargar datos)
/*
INSERT INTO products (
    name,
    description,
    price,
    currency,
    sku,
    barcode,
    stock_quantity,
    vendor,
    is_active,
    created_at,
    updated_at
)
SELECT 
    title,
    clean_html(body),
    variant_price,
    'USD',
    variant_sku,
    COALESCE(NULLIF(variant_barcode, ''), generate_unique_barcode()),
    COALESCE(variant_inventory_qty, 0),
    vendor,
    true,
    NOW(),
    NOW()
FROM temp_shopify_products
WHERE title IS NOT NULL 
AND title != ''
AND variant_price IS NOT NULL
AND variant_price > 0
AND NOT EXISTS (
    SELECT 1 FROM products p 
    WHERE p.barcode = COALESCE(NULLIF(temp_shopify_products.variant_barcode, ''), generate_unique_barcode())
);
*/
