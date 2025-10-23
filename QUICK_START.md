# 🚀 SweetTrip POS - Inicio Rápido

## 📋 **Para Desplegar en tu Servidor**

### **1. Preparar el Servidor**
```bash
# Ejecutar en el servidor (como root)
sudo bash scripts/setup-server.sh
```

### **2. Clonar el Repositorio**
```bash
cd /var/www
sudo git clone https://github.com/tu-usuario/sweettrip-pos.git
sudo chown -R pos-user:pos-user sweettrip-pos
cd sweettrip-pos
```

### **3. Configurar Variables de Entorno**
```bash
# Copiar plantilla
cp env.production.template .env.production

# Editar con tus keys reales
nano .env.production
```

### **4. Desplegar la Aplicación**
```bash
# Ejecutar como pos-user
sudo -u pos-user bash scripts/deploy.sh
```

### **5. Configurar SSL**
```bash
# Configurar Let's Encrypt
sudo certbot --nginx -d pos.sweettripcandy.com
```

## 🔑 **Keys Necesarias**

### **Stripe (LIVE)**
- `VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...`
- `STRIPE_SECRET_KEY=sk_live_...`
- `STRIPE_TERMINAL_KEY=...`
- `STRIPE_WEBHOOK_SECRET=whsec_...`

### **Supabase**
- `VITE_SUPABASE_URL=https://tu-proyecto.supabase.co`
- `VITE_SUPABASE_ANON_KEY=eyJ...`

## 🌐 **URLs de Webhook en Stripe**

Configura estos webhooks en [dashboard.stripe.com](https://dashboard.stripe.com):

- **URL**: `https://pos.sweettripcandy.com/api/webhooks/stripe`
- **Eventos**:
  - `payment_intent.succeeded`
  - `payment_intent.payment_failed`
  - `checkout.session.completed`

## 📱 **Acceso**

- **URL**: `https://pos.sweettripcandy.com`
- **Usuario**: `pos-user`
- **Contraseña**: La que configuraste durante el setup

## 🔧 **Comandos Útiles**

```bash
# Ver estado
pm2 status

# Ver logs
pm2 logs sweettrip-pos

# Reiniciar
pm2 restart sweettrip-pos

# Actualizar
git pull && bash scripts/deploy.sh
```

## 🆘 **Soporte**

- **Email**: pos@sweettripcandy.com
- **Documentación**: [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

---

**¡Tu POS está listo! 🎉**
