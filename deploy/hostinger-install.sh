#!/usr/bin/env bash
# Tarland Travel — Hostinger MySQL & Node.js Tek Komutlu Kurulum Betiği (SSH / VPS / Cloud)
#
# Kullanım örneği:
#   bash deploy/hostinger-install.sh \
#     --domain tarlandtravel.az \
#     --mysql-host localhost \
#     --mysql-db u123456_tarland \
#     --mysql-user u123456_admin \
#     --mysql-password "GUCLU_SIFRE" \
#     --admin-email admin@tarlandtravel.az \
#     --admin-password "AdminSifre123!" \
#     --target ~/domains/tarlandtravel.az/tarland-app

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

if ! command -v node >/dev/null 2>&1; then
  echo "[HATA] Node.js bulunamadı. Hostinger ortamında Node.js 20+ kurulu olmalıdır."
  exit 1
fi

echo ">> Tarland Travel Hostinger MySQL Kurulumu başlatılıyor..."
node "${PROJECT_ROOT}/deploy/hostinger-install.mjs" "$@"

# Eğer .env oluşturulduysa dosya izinlerini sıkılaştır (yalnızca sahip okuyabilsin)
if [[ -f "${PROJECT_ROOT}/.env" ]]; then
  chmod 600 "${PROJECT_ROOT}/.env"
fi

echo ""
echo ">> Sonraki adım (Sunucuyu başlatma):"
echo "   npm start"
echo "   veya PM2 ile kalıcı çalıştırmak için:"
echo "   pm2 start \"npm run start\" --name tarland-travel && pm2 save"
