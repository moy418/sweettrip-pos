# 🔗 Integración con Supabase - SweetTrip POS

## 📋 Pasos para Conectar con tu Inventario

### 1. **Configurar Variables de Entorno**

Crea un archivo `.env.local` en la raíz del proyecto con tus credenciales de Supabase:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://pmqcegwfucfbwwmwumkk.supabase.co
VITE_SUPABASE_ANON_KEY=tu_supabase_anon_key_aqui
```

### 2. **Agregar Campo de Código de Barras**

Ejecuta el script SQL en tu base de datos de Supabase:

```sql
-- Agregar campo de código de barras
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS barcode VARCHAR(50);

-- Crear índices para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_barcode_unique ON products(barcode) 
WHERE barcode IS NOT NULL;
```

### 3. **Asignar Códigos de Barras a Productos**

#### **Opción A: Manualmente**
```sql
UPDATE products 
SET barcode = '1234567890123' 
WHERE name = 'Nombre del Producto';
```

#### **Opción B: Automáticamente**
```sql
-- Ejecutar función para generar códigos automáticamente
SELECT assign_barcodes_to_products();
```

### 4. **Verificar Productos con Códigos de Barras**

```sql
-- Ver productos con códigos de barras
SELECT id, name, sku, barcode, price, stock_quantity
FROM products 
WHERE barcode IS NOT NULL
ORDER BY name;
```

## 🎯 **Funcionalidades Implementadas**

### ✅ **Escáner de Códigos de Barras**
- Detección automática de códigos escaneados
- Búsqueda en tiempo real en Supabase
- Agregado automático al carrito
- Manejo de errores para productos no encontrados

### ✅ **Búsqueda de Productos**
- Búsqueda por nombre, SKU o código de barras
- Resultados en tiempo real desde Supabase
- Interfaz optimizada para POS

### ✅ **Gestión de Inventario**
- Conexión directa con tu base de datos
- Actualización de stock en tiempo real
- Sincronización automática

## 🔧 **Configuración del Escáner Tera D5100**

### **Configuración Recomendada:**
1. **Sufijo:** Enter (para finalizar el escaneo)
2. **Velocidad:** Normal
3. **Prefijo:** Ninguno

### **Códigos de Configuración:**
```
[Config] = 1234567890123
[Enter] = 2222222222222
[Save] = 9876543210987
```

## 📱 **Cómo Usar**

1. **Conectar el escáner** al puerto USB
2. **Abrir la aplicación** en http://localhost:3002
3. **Verificar conexión** - Indicador verde "Escáner listo"
4. **Escanear productos** - Se agregan automáticamente al carrito
5. **Buscar manualmente** - Usar la barra de búsqueda

## 🚨 **Solución de Problemas**

### **Error: "Producto no encontrado"**
- Verificar que el producto tenga código de barras en Supabase
- Comprobar que el producto esté activo (`is_active = true`)
- Revisar la consola del navegador para errores

### **Error de conexión a Supabase**
- Verificar las credenciales en `.env.local`
- Comprobar que la URL de Supabase sea correcta
- Verificar que la clave anónima sea válida

### **El escáner no funciona**
- Probar en un editor de texto (debería escribir el código)
- Verificar que no haya campos de texto activos
- Reiniciar la aplicación

## 🔄 **Próximas Mejoras**

- [ ] **Gestión de inventario** - Actualización automática de stock
- [ ] **Historial de ventas** - Registro de productos vendidos
- [ ] **Reportes** - Análisis de ventas por producto
- [ ] **Sincronización** - Actualización en tiempo real
- [ ] **Backup** - Respaldo automático de datos

## 📞 **Soporte**

Para soporte técnico o preguntas sobre la integración:
- **Email:** support@sweettripcandy.com
- **Documentación:** [docs/](docs/)
- **Issues:** [GitHub Issues](https://github.com/tu-usuario/sweettrip-pos/issues)
