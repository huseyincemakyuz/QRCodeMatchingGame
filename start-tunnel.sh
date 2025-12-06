#!/bin/bash

# QR Eşleştirme Oyunu - Cloudflare Tunnel Başlatıcı

echo "🚀 QR Eşleştirme Oyunu Başlatılıyor..."

# Cloudflared yüklü mü kontrol et
if ! command -v cloudflared &> /dev/null
then
    echo "❌ cloudflared bulunamadı!"
    echo "📥 Yüklemek için: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/"
    exit 1
fi

# Node.js sunucusunu arka planda başlat
echo "🔧 Node.js sunucusu başlatılıyor..."
npm start &
SERVER_PID=$!

# Sunucunun başlamasını bekle
sleep 3

# Cloudflare Tunnel'ı başlat
echo "🌐 Cloudflare Tunnel başlatılıyor..."
echo "🔗 Oyununuz şu adreste yayında: https://qresoyun.com"
cloudflared tunnel --config .cloudflared/config.yml run qr-eslestirme-oyunu

# Tunnel kapandığında sunucuyu da kapat
kill $SERVER_PID
