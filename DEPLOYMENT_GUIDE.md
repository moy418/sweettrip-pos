# 🚀 SweetTrip POS - Guía de Despliegue

## 📋 **Requisitos del Servidor**

### **Sistema Operativo**
- Ubuntu 20.04+ / CentOS 8+ / Debian 11+
- 2GB RAM mínimo (4GB recomendado)
- 20GB espacio en disco
- Node.js 18+ instalado

### **Software Necesario**
```bash
# Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# PM2 para gestión de procesos
sudo npm install -g pm2

# Nginx para proxy reverso
sudo apt-get install nginx

# Git
sudo apt-get install git
```

## 🔧 **Configuración del Servidor**

### **1. Clonar el Repositorio**
```bash
cd /var/www
sudo git clone https://github.com/tu-usuario/sweettrip-pos.git
sudo chown -R $USER:$USER sweettrip-pos
cd sweettrip-pos
```

### **2. Instalar Dependencias**
```bash
npm install
npm run build
```

### **3. Configurar Variables de Entorno**
```bash
# Copiar plantilla
cp .env.example .env.production

# Editar con tus keys reales
nano .env.production
```

### **4. Configurar Nginx**
```bash
sudo nano /etc/nginx/sites-available/pos.sweettripcandy.com
```

**Configuración de Nginx:**
```nginx
server {
    listen 80;
    server_name pos.sweettripcandy.com;
    
    # Redirigir HTTP a HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name pos.sweettripcandy.com;
    
    # SSL Configuration
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    
    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    
    # Basic Auth para POS
    auth_basic "SweetTrip POS";
    auth_basic_user_file /etc/nginx/.htpasswd;
    
    # IP Whitelist (opcional)
    # allow 192.168.1.0/24;
    # deny all;
    
    root /var/www/sweettrip-pos/dist;
    index index.html;
    
    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # API routes
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### **5. Habilitar el Sitio**
```bash
sudo ln -s /etc/nginx/sites-available/pos.sweettripcandy.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 🔐 **Configuración de Seguridad**

### **1. Crear Usuario para Basic Auth**
```bash
sudo htpasswd -c /etc/nginx/.htpasswd pos_user
# Ingresa la contraseña cuando se solicite
```

### **2. Configurar Firewall**
```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### **3. Configurar SSL (Let's Encrypt)**
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d pos.sweettripcandy.com
```

## 🚀 **Iniciar la Aplicación**

### **1. Crear Archivo de Configuración PM2**
```bash
nano ecosystem.config.js
```

**Contenido:**
```javascript
module.exports = {
  apps: [{
    name: 'sweettrip-pos',
    script: 'server.js',
    instances: 1,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
}
```

### **2. Crear Directorio de Logs**
```bash
mkdir logs
```

### **3. Iniciar con PM2**
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 📊 **Monitoreo y Mantenimiento**

### **Comandos Útiles**
```bash
# Ver estado de la aplicación
pm2 status

# Ver logs
pm2 logs sweettrip-pos

# Reiniciar aplicación
pm2 restart sweettrip-pos

# Actualizar aplicación
git pull
npm install
npm run build
pm2 restart sweettrip-pos
```

### **Backup de Base de Datos**
```bash
# Crear script de backup
nano backup-db.sh
```

**Contenido del script:**
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump $DATABASE_URL > backup_$DATE.sql
gzip backup_$DATE.sql
```

## 🔧 **Configuración de Stripe**

### **Variables de Entorno Necesarias**
```env
# Stripe Live Keys
STRIPE_SECRET_KEY=sk_live_...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_TERMINAL_KEY=...

# Webhook Secret
STRIPE_WEBHOOK_SECRET=whsec_...

# Supabase
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### **Configurar Webhooks en Stripe**
1. Ve a [dashboard.stripe.com](https://dashboard.stripe.com)
2. **Developers > Webhooks**
3. **Add endpoint**
4. URL: `https://pos.sweettripcandy.com/api/webhooks/stripe`
5. Eventos:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `checkout.session.completed`

## 🚨 **Solución de Problemas**

### **Error 502 Bad Gateway**
```bash
# Verificar que PM2 esté corriendo
pm2 status

# Verificar logs
pm2 logs sweettrip-pos

# Verificar puerto
netstat -tlnp | grep 3001
```

### **Error de SSL**
```bash
# Verificar certificados
sudo certbot certificates

# Renovar certificados
sudo certbot renew
```

### **Error de Base de Datos**
```bash
# Verificar conexión a Supabase
curl -H "apikey: $VITE_SUPABASE_ANON_KEY" $VITE_SUPABASE_URL/rest/v1/
```

## 📞 **Soporte**

Para soporte técnico:
- Email: pos@sweettripcandy.com
- Documentación: [docs.sweettripcandy.com](https://docs.sweettripcandy.com)

---

**¡Tu POS está listo para producción! 🎉**
