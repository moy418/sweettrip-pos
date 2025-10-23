# 🔗 Configuración de Supabase - SweetTrip POS

## ✅ **Credenciales Configuradas**

Tu aplicación POS ya está configurada con las credenciales de Supabase:

- **URL:** https://pmqcegwfucfbwwmwumkk.supabase.co
- **Proyecto:** [Dashboard de Supabase](https://supabase.com/dashboard/project/pmqcegwfucfbwwmwumkk)
- **Clave Anónima:** Configurada en el código

## 🗄️ **Pasos para Completar la Configuración**

### **1. Ejecutar Script SQL en Supabase**

Ve a tu [Dashboard de Supabase](https://supabase.com/dashboard/project/pmqcegwfucfbwwmwumkk) y ejecuta el script `SETUP_BARCODE_FIELD.sql`:

1. **Abrir SQL Editor** en tu dashboard de Supabase
2. **Copiar y pegar** el contenido del archivo `SETUP_BARCODE_FIELD.sql`
3. **Ejecutar el script** - Esto agregará el campo `barcode` a tu tabla `products`

### **2. Verificar la Configuración**

Después de ejecutar el script, verifica que:

- ✅ El campo `barcode` se agregó a la tabla `products`
- ✅ Los índices se crearon correctamente
- ✅ Los productos existentes tienen códigos de barras generados automáticamente

### **3. Probar la Aplicación**

1. **Abrir la aplicación** en http://localhost:3002
2. **Ir a la página de Inventario** (menú lateral)
3. **Ver la gestión de códigos de barras** - Deberías ver tus productos reales
4. **Probar el escáner** - Conectar el Tera D5100 y escanear códigos

## 🎯 **Funcionalidades Disponibles**

### ✅ **Gestión de Códigos de Barras**
- Ver productos con y sin códigos de barras
- Generar códigos automáticamente
- Editar códigos existentes
- Estadísticas en tiempo real

### ✅ **Escáner Integrado**
- Conexión directa con tu inventario de Supabase
- Búsqueda en tiempo real
- Agregado automático al carrito
- Manejo de errores

### ✅ **Búsqueda de Productos**
- Búsqueda por nombre, SKU o código de barras
- Resultados desde tu base de datos real
- Interfaz optimizada para POS

## 🔧 **Configuración del Escáner Tera D5100**

### **Configuración Recomendada:**
1. **Conectar** el escáner al puerto USB
2. **Configurar sufijo Enter** (para finalizar el escaneo)
3. **Probar** escaneando cualquier código de barras

### **Códigos de Configuración:**
```
[Config] = 1234567890123
[Enter] = 2222222222222
[Save] = 9876543210987
```

## 📱 **Cómo Usar**

1. **Abrir la aplicación** en http://localhost:3002
2. **Ir a Inventario** para gestionar códigos de barras
3. **Usar el Dashboard** para escanear productos
4. **Verificar** que los productos se agreguen al carrito

## 🚨 **Solución de Problemas**

### **Error: "Producto no encontrado"**
- Verificar que el producto tenga código de barras en Supabase
- Comprobar que el producto esté activo (`is_active = true`)
- Revisar la consola del navegador para errores

### **Error de conexión a Supabase**
- Verificar que el script SQL se ejecutó correctamente
- Comprobar que la tabla `products` tenga el campo `barcode`
- Revisar los logs en el dashboard de Supabase

### **El escáner no funciona**
- Probar en un editor de texto (debería escribir el código)
- Verificar que no haya campos de texto activos
- Reiniciar la aplicación

## 🔄 **Próximos Pasos**

1. **Ejecutar el script SQL** en tu dashboard de Supabase
2. **Probar la aplicación** con tus productos reales
3. **Configurar el escáner** Tera D5100
4. **Personalizar** según tus necesidades

## 📞 **Soporte**

Si tienes problemas con la configuración:
- **Dashboard Supabase:** [https://supabase.com/dashboard/project/pmqcegwfucfbwwmwumkk](https://supabase.com/dashboard/project/pmqcegwfucfbwwmwumkk)
- **Documentación:** [docs/](docs/)
- **Issues:** [GitHub Issues](https://github.com/tu-usuario/sweettrip-pos/issues)
