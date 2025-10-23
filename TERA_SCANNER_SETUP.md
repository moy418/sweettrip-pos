# 🔍 Configuración del Escáner Tera D5100

## 📋 Instrucciones de Configuración

### 1. **Configuración del Escáner**

El Tera D5100 funciona como un teclado virtual (HID), por lo que no requiere drivers especiales.

#### **Configuración Básica:**
1. **Conectar el escáner** al puerto USB de tu computadora
2. **Esperar** a que Windows reconozca el dispositivo
3. **Probar** escaneando cualquier código de barras

#### **Configuración Avanzada (Opcional):**
Para configurar el comportamiento del escáner, escanea estos códigos de barras:

```
Configuración de Sufijo:
- Sin sufijo: [Config] [No Suffix] [Save]
- Con Enter: [Config] [Enter] [Save]
- Con Tab: [Config] [Tab] [Save]

Configuración de Prefijo:
- Sin prefijo: [Config] [No Prefix] [Save]
- Con prefijo personalizado: [Config] [Custom Prefix] [Save]

Configuración de Velocidad:
- Lenta: [Config] [Slow] [Save]
- Normal: [Config] [Normal] [Save]
- Rápida: [Config] [Fast] [Save]
```

### 2. **Códigos de Barras de Configuración**

```
[Config] = 1234567890123
[Save] = 9876543210987
[No Suffix] = 1111111111111
[Enter] = 2222222222222
[Tab] = 3333333333333
[No Prefix] = 4444444444444
[Slow] = 5555555555555
[Normal] = 6666666666666
[Fast] = 7777777777777
```

### 3. **Productos de Prueba**

La aplicación incluye estos productos de prueba:

| Producto | Código de Barras | Precio |
|----------|------------------|--------|
| Chocolate Hershey's | 1234567890123 | $2.50 |
| Gomitas Haribo | 2345678901234 | $3.75 |
| Paleta Chupa Chups | 3456789012345 | $1.25 |
| Refresco Coca Cola | 4567890123456 | $1.50 |
| Galletas Oreo | 5678901234567 | $2.25 |

### 4. **Cómo Usar el Escáner**

1. **Abrir la aplicación POS** en http://localhost:3002
2. **Asegurarse** de que el indicador de escáner esté en verde
3. **Escanear** cualquier código de barras de los productos de prueba
4. **Verificar** que el producto se agregue automáticamente al carrito

### 5. **Solución de Problemas**

#### **El escáner no funciona:**
- Verificar que esté conectado correctamente
- Probar en un editor de texto (debería escribir el código)
- Reiniciar la aplicación

#### **El producto no se encuentra:**
- Verificar que el código de barras sea correcto
- Usar los códigos de prueba incluidos
- Revisar la consola del navegador para errores

#### **El escáner escribe en lugar de escanear:**
- Asegurarse de que no hay un campo de texto activo
- Hacer clic en un área vacía de la aplicación
- El escáner funciona como teclado, así que respeta el foco

### 6. **Características del Escáner**

- ✅ **Plug & Play** - No requiere drivers
- ✅ **Compatibilidad USB** - Funciona en cualquier puerto USB
- ✅ **Velocidad ajustable** - Configurable para diferentes velocidades
- ✅ **Sufijos configurables** - Enter, Tab, o sin sufijo
- ✅ **Durabilidad** - Resistente a caídas y uso intensivo

### 7. **Integración con la Aplicación**

La aplicación detecta automáticamente:
- ✅ **Códigos escaneados** - Se procesan en tiempo real
- ✅ **Productos encontrados** - Se agregan al carrito automáticamente
- ✅ **Productos no encontrados** - Se muestra mensaje de error
- ✅ **Estado visual** - Indicador de escaneo en tiempo real

### 8. **Próximas Mejoras**

- 🔄 **Integración con Supabase** - Productos reales desde la base de datos
- 🔄 **Gestión de inventario** - Actualización automática de stock
- 🔄 **Historial de escaneos** - Registro de productos escaneados
- 🔄 **Configuración avanzada** - Ajustes desde la interfaz web
