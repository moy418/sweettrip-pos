# 🏪 SweetTrip POS System

Sistema de Punto de Venta (POS) para SweetTrip Candy Store.

## 🎯 **Características Principales**

- ✅ **Gestión de Productos** - Búsqueda, escaneo de códigos de barras
- ✅ **Carrito de Compras** - Agregar, quitar, modificar cantidades
- ✅ **Múltiples Métodos de Pago** - Efectivo, Tarjeta, Tap to Pay
- ✅ **Integración con Stripe** - Pagos seguros con tarjeta
- ✅ **Tap to Pay** - Pagos NFC/Contactless
- ✅ **Payment Links** - QR codes para pagos móviles
- ✅ **Gestión de Inventario** - Stock en tiempo real
- ✅ **Reportes de Ventas** - Estadísticas y análisis
- ✅ **Interfaz Responsiva** - Funciona en tablets y móviles

## 🛠️ **Tecnologías**

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Base de Datos**: Supabase (PostgreSQL)
- **Pagos**: Stripe (Checkout, Terminal, Payment Links)
- **Estado**: Zustand
- **UI**: Radix UI, Lucide React
- **Notificaciones**: React Hot Toast

## 🚀 **Instalación Rápida**

### **1. Clonar el Repositorio**
```bash
git clone https://github.com/tu-usuario/sweettrip-pos.git
cd sweettrip-pos
```

### **2. Instalar Dependencias**
```bash
npm install
```

### **3. Configurar Variables de Entorno**
```bash
cp .env.example .env.local
# Editar .env.local con tus credenciales
```

### **4. Ejecutar en Desarrollo**
```bash
npm run dev
```

## 📋 **Configuración de Producción**

### **Variables de Entorno Necesarias**

```env
# Stripe (LIVE Keys)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_TERMINAL_KEY=...
STRIPE_WEBHOOK_SECRET=whsec_...

# Supabase
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

# Seguridad
VITE_POS_SECRET_KEY=tu_secret_key
VITE_ALLOWED_IPS=192.168.1.0/24

# Email
VITE_ADMIN_EMAIL=pos@sweettripcandy.com
```

### **Despliegue en Servidor**

Ver [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) para instrucciones completas.

## 🎮 **Uso del Sistema**

### **1. Iniciar Sesión**
- Accede a `https://pos.sweettripcandy.com`
- Usa las credenciales configuradas

### **2. Procesar Venta**
1. **Buscar/Escanear** productos
2. **Agregar al carrito**
3. **Seleccionar método de pago**
4. **Procesar pago**
5. **Imprimir recibo**

### **3. Métodos de Pago Soportados**
- **Efectivo** - Con cálculo automático de cambio
- **Tarjeta** - Stripe Checkout
- **Tap to Pay** - NFC/Contactless
- **Payment Links** - QR codes

## 📱 **Dispositivos Compatibles**

### **Tap to Pay**
- **iOS**: iPhone XS+, iOS 16.4+
- **Android**: Dispositivos con NFC
- **Terminal**: Stripe Terminal Reader

### **Payment Links**
- **Cualquier dispositivo** con navegador web
- **Apple Pay/Google Pay** en móviles

## 🔧 **API Endpoints**

### **Pagos**
- `POST /api/create-checkout-session` - Crear sesión de Stripe
- `POST /api/create-payment-intent` - Crear Payment Intent
- `POST /api/create-payment-link` - Crear Payment Link
- `GET /api/payment-status/:id` - Verificar estado

### **Webhooks**
- `POST /api/webhooks/stripe` - Webhooks de Stripe

## 📊 **Estructura del Proyecto**

```
sweettrip-pos/
├── src/
│   ├── components/          # Componentes React
│   │   ├── pos/            # Componentes específicos del POS
│   │   └── ui/             # Componentes de UI reutilizables
│   ├── pages/              # Páginas de la aplicación
│   ├── services/           # Servicios (Stripe, Supabase)
│   ├── stores/             # Estado global (Zustand)
│   ├── types/              # Tipos TypeScript
│   └── utils/              # Utilidades
├── public/
│   └── api/                # Endpoints simulados para desarrollo
├── docs/                   # Documentación
└── scripts/                # Scripts de despliegue
```

## 🔐 **Seguridad**

- **Autenticación básica** con Nginx
- **HTTPS** obligatorio
- **IP whitelisting** opcional
- **Validación de webhooks** de Stripe
- **Variables de entorno** para credenciales

## 📞 **Soporte**

- **Email**: pos@sweettripcandy.com
- **Documentación**: [docs.sweettripcandy.com](https://docs.sweettripcandy.com)
- **Issues**: [GitHub Issues](https://github.com/tu-usuario/sweettrip-pos/issues)

## 📄 **Licencia**

© 2024 SweetTrip Candy Store. Todos los derechos reservados.

---

**¡Tu POS está listo para vender! 🍭💳**
