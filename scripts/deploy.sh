#!/bin/bash

# =================================
# SWEETTRIP POS - DEPLOYMENT SCRIPT
# =================================

set -e

echo "🚀 Iniciando despliegue de SweetTrip POS..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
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

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    error "No se encontró package.json. Ejecuta este script desde la raíz del proyecto."
fi

# Verificar variables de entorno
if [ ! -f ".env.production" ]; then
    error "No se encontró .env.production. Crea el archivo con las variables de entorno necesarias."
fi

# Verificar que PM2 esté instalado
if ! command -v pm2 &> /dev/null; then
    error "PM2 no está instalado. Instálalo con: npm install -g pm2"
fi

# Crear directorio de logs si no existe
mkdir -p logs

# Backup de la versión anterior
if [ -d "dist" ]; then
    log "Creando backup de la versión anterior..."
    cp -r dist dist.backup.$(date +%Y%m%d_%H%M%S)
fi

# Instalar dependencias
log "Instalando dependencias..."
npm ci --production

# Construir la aplicación
log "Construyendo la aplicación..."
npm run build

# Verificar que la construcción fue exitosa
if [ ! -d "dist" ]; then
    error "La construcción falló. No se encontró el directorio dist."
fi

# Detener la aplicación anterior si está corriendo
log "Deteniendo aplicación anterior..."
pm2 stop sweettrip-pos 2>/dev/null || warning "No había aplicación corriendo"

# Iniciar la nueva versión
log "Iniciando nueva versión..."
pm2 start ecosystem.config.js

# Verificar que la aplicación esté corriendo
sleep 5
if pm2 list | grep -q "sweettrip-pos.*online"; then
    log "✅ Aplicación desplegada exitosamente!"
    log "📊 Estado: $(pm2 list | grep sweettrip-pos)"
else
    error "❌ La aplicación no se inició correctamente"
fi

# Mostrar logs
log "📋 Últimos logs:"
pm2 logs sweettrip-pos --lines 10

# Limpiar backups antiguos (mantener solo los últimos 5)
log "🧹 Limpiando backups antiguos..."
ls -t dist.backup.* 2>/dev/null | tail -n +6 | xargs rm -rf 2>/dev/null || true

log "🎉 Despliegue completado exitosamente!"
log "🌐 Aplicación disponible en: https://pos.sweettripcandy.com"
