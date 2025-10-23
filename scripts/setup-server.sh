#!/bin/bash

# =================================
# SWEETTRIP POS - SERVER SETUP SCRIPT
# =================================

set -e

echo "🔧 Configurando servidor para SweetTrip POS..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para logging
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}"
}

# Verificar que se ejecute como root o con sudo
if [ "$EUID" -ne 0 ]; then
    error "Este script debe ejecutarse como root o con sudo"
fi

# Actualizar sistema
log "Actualizando sistema..."
apt update && apt upgrade -y

# Instalar Node.js 18
log "Instalando Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# Verificar instalación de Node.js
NODE_VERSION=$(node --version)
log "Node.js instalado: $NODE_VERSION"

# Instalar PM2 globalmente
log "Instalando PM2..."
npm install -g pm2

# Instalar Nginx
log "Instalando Nginx..."
apt-get install -y nginx

# Instalar herramientas adicionales
log "Instalando herramientas adicionales..."
apt-get install -y git curl wget unzip htop

# Configurar firewall
log "Configurando firewall..."
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# Crear usuario para la aplicación
log "Creando usuario para la aplicación..."
useradd -m -s /bin/bash pos-user || warning "Usuario pos-user ya existe"
usermod -aG sudo pos-user

# Crear directorio de la aplicación
log "Creando directorio de la aplicación..."
mkdir -p /var/www/sweettrip-pos
chown pos-user:pos-user /var/www/sweettrip-pos

# Configurar Nginx
log "Configurando Nginx..."
cat > /etc/nginx/sites-available/pos.sweettripcandy.com << 'EOF'
server {
    listen 80;
    server_name pos.sweettripcandy.com;
    
    # Redirigir HTTP a HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name pos.sweettripcandy.com;
    
    # SSL Configuration (configurar después con Let's Encrypt)
    # ssl_certificate /etc/letsencrypt/live/pos.sweettripcandy.com/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/pos.sweettripcandy.com/privkey.pem;
    
    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    
    # Basic Auth para POS
    auth_basic "SweetTrip POS";
    auth_basic_user_file /etc/nginx/.htpasswd;
    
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
EOF

# Habilitar el sitio
ln -sf /etc/nginx/sites-available/pos.sweettripcandy.com /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Crear usuario para autenticación básica
log "Configurando autenticación básica..."
echo "Ingresa la contraseña para el usuario 'pos-user':"
htpasswd -c /etc/nginx/.htpasswd pos-user

# Verificar configuración de Nginx
log "Verificando configuración de Nginx..."
nginx -t

# Reiniciar Nginx
log "Reiniciando Nginx..."
systemctl restart nginx
systemctl enable nginx

# Instalar Let's Encrypt
log "Instalando Let's Encrypt..."
apt-get install -y certbot python3-certbot-nginx

# Crear script de backup
log "Creando script de backup..."
cat > /usr/local/bin/backup-pos.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/sweettrip-pos"
mkdir -p $BACKUP_DIR

# Backup de la aplicación
tar -czf $BACKUP_DIR/app_$DATE.tar.gz -C /var/www sweettrip-pos

# Backup de la configuración de Nginx
cp /etc/nginx/sites-available/pos.sweettripcandy.com $BACKUP_DIR/nginx_$DATE.conf

# Limpiar backups antiguos (mantener solo los últimos 7 días)
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
find $BACKUP_DIR -name "*.conf" -mtime +7 -delete

echo "Backup completado: $BACKUP_DIR/app_$DATE.tar.gz"
EOF

chmod +x /usr/local/bin/backup-pos.sh

# Configurar cron para backups diarios
log "Configurando backups automáticos..."
echo "0 2 * * * /usr/local/bin/backup-pos.sh" | crontab -

# Crear directorio de logs
log "Creando directorio de logs..."
mkdir -p /var/log/sweettrip-pos
chown pos-user:pos-user /var/log/sweettrip-pos

# Configurar PM2 para iniciar automáticamente
log "Configurando PM2 para iniciar automáticamente..."
sudo -u pos-user pm2 startup systemd -u pos-user --hp /home/pos-user

# Mostrar información final
log "✅ Configuración del servidor completada!"
info "📋 Próximos pasos:"
info "1. Clona el repositorio en /var/www/sweettripcandy-pos"
info "2. Configura las variables de entorno en .env.production"
info "3. Ejecuta el script de despliegue"
info "4. Configura SSL con Let's Encrypt: certbot --nginx -d pos.sweettripcandy.com"
info "5. Accede a https://pos.sweettripcandy.com"

log "🔧 Comandos útiles:"
info "• Ver logs: pm2 logs sweettrip-pos"
info "• Reiniciar: pm2 restart sweettrip-pos"
info "• Estado: pm2 status"
info "• Backup manual: /usr/local/bin/backup-pos.sh"

log "🎉 ¡Servidor configurado exitosamente!"
