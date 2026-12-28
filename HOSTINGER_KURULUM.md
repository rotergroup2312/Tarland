# Tarland Travel — Hostinger MySQL Kurulum ve Yayınlama Kılavuzu

Bu kılavuz, **Tarland Travel** platformunu (Frontend + Express API + `/admin` CMS) **Hostinger** üzerinde **MySQL** veritabanı ile sıfırdan kurmanız için hazırlanmıştır. Uygulama **tamamen MySQL** ile çalışır (harici BaaS / Firebase bağımlılığı yoktur).

---

## İçindekiler
1. [Mimari ve Gereksinimler](#1-mimari-ve-gereksinimler)
2. [Adım 1: Hostinger hPanel'de MySQL Veritabanı Oluşturma](#2-adım-1-hostinger-hpanelde-mysql-veritabanı-oluşturma)
3. [Adım 2: Otomatik Kurulum Aracı (Installer) ile Kurulum](#3-adım-2-otomatik-kurulum-aracı-installer-ile-kurulum)
4. [Adım 3: Manuel phpMyAdmin ile Tablo Kurulumu (Alternatif)](#4-adım-3-manuel-phpmyadmin-ile-tablo-kurulumu-alternatif)
5. [Adım 4: Hostinger'da Uygulamayı Yayına Alma (Node.js Web App / VPS)](#5-adım-4-hostingerda-uygulamayı-yayına-alma-nodejs-web-app--vps)
6. [Adım 5: Admin Panel (`/admin`) İlk Giriş ve Ayarlar](#6-adım-5-admin-panel-admin-ilk-giriş-ve-ayarlar)
7. [Sorun Giderme (Troubleshooting)](#7-sorun-giderme-troubleshooting)

---

## 1. Mimari ve Gereksinimler

- **Backend**: Node.js 20+ + Express (`server.ts`) + `mysql2/promise` (parametreli SQL sorguları)
- **Veritabanı**: Hostinger **MySQL 8.0 / MariaDB 10.6+** (`utf8mb4_unicode_ci` — Azerbaycan karakterleri `ə ğ ı ö ü ç ş` tam destekli)
- **Kimlik Doğrulama**: Sunucu taraflı `scrypt` şifre hashleme + imzalı Bearer oturumları + RBAC (`Super Admin`, `Redaktor`, `Menecer`)
- **Hostinger Planı**:
  - **Hostinger Node.js Web App (Business / Cloud)** veya **Hostinger VPS (Ubuntu + Nginx/PM2 + MySQL/MariaDB)** önerilir.

---

## 2. Adım 1: Hostinger hPanel'de MySQL Veritabanı Oluşturma

1. **Hostinger hPanel** → **Veritabanları (Databases)** → **Yönetim (Management)** bölümüne girin.
2. **Yeni MySQL Veritabanı ve Veritabanı Kullanıcısı Oluştur** formunu doldurun:
   - **Veritabanı Adı**: örn. `u123456789_tarland`
   - **Kullanıcı Adı**: örn. `u123456789_admin`
   - **Şifre**: Güçlü bir şifre oluşturun ve not edin.
3. **Oluştur** butonuna tıklayın. Hostinger'da aynı sunucu içindeki MySQL host adresi genellikle **`localhost`** (port `3306`) olur; uzak bağlantı kullanıyorsanız hPanel'de görünen MySQL sunucu IP/host adresini not alın.

---

## 3. Adım 2: Otomatik Kurulum Aracı (Installer) ile Kurulum

### A) Hostinger SSH / VPS Üzerinde Tek Komutlu Kurulum (Önerilen)

Sunucunuza SSH ile bağlanıp proje klasörüne girdikten sonra etkileşimli kurulum aracını başlatın:

```bash
npm run hostinger:install
```

Veya tüm bilgileri tek komutla vererek sıfır soruyla kurulum yapın:

```bash
bash deploy/hostinger-install.sh \
  --domain tarlandtravel.az \
  --mysql-host localhost \
  --mysql-port 3306 \
  --mysql-db u123456789_tarland \
  --mysql-user u123456789_admin \
  --mysql-password "MYSQL_SIFRENIZ" \
  --admin-email admin@tarlandtravel.az \
  --admin-password "GucluAdminSifresi123!" \
  --yes
```

Bu kurulum betiği otomatik olarak şunları gerçekleştirir:
1. Node.js 20+ ve `database/schema.sql` dosyasını doğrular.
2. `public/sitemap.xml` ve `public/robots.txt` içindeki alan adını `https://tarlandtravel.az` olarak günceller.
3. Bağımlılıkları kurar, birim testlerini (`tarlandLogic.test.ts`) ve TypeScript (`tsc --noEmit`) kontrollerini çalıştırır.
4. `npm run build` ile üretim frontend paketini (`dist/`) derler.
5. `0600` dosya izniyle `.env` dosyasını ve kriptografik olarak güçlü `SESSION_SECRET` anahtarını oluşturur.
6. MySQL bağlantısını test eder, `database/schema.sql` ile tüm 15 tabloyu oluşturur ve ilk **Super Admin** kullanıcısını `scrypt` ile hashleyerek `users` tablosuna kaydeder.

### B) Yerel Bilgisayarda Hostinger Yükleme Paketi Hazırlama

Sunucuda derleme yapmak istemiyorsanız bilgisayarınızda şu komutu çalıştırın:

```bash
node deploy/hostinger-install.mjs --domain=tarlandtravel.az --package --yes
```

Bu komut `release/tarland-hostinger-mysql.zip` (veya `.tar.gz`) paketini oluşturur. Paketi Hostinger hesabınıza yükleyip çıkarın, `.env.example` dosyasını `.env` olarak kopyalayıp MySQL bilgilerinizi yazın ve ardından sadece veritabanı migration komutunu çalıştırın:

```bash
npm run db:migrate
```

---

## 4. Adım 3: Manuel phpMyAdmin ile Tablo Kurulumu (Alternatif)

Eğer tabloları SSH kullanmadan manuel oluşturmak isterseniz:
1. **Hostinger hPanel** → **Veritabanları** → oluşturduğunuz veritabanının yanındaki **phpMyAdmin'e Gir** butonuna tıklayın.
2. Sol menüden veritabanınızı seçin ve üst menüden **İçe Aktar (Import)** sekmesine geçin.
3. Proje içindeki **`database/schema.sql`** dosyasını seçip **İçe Aktar** butonuna basın.
4. Tüm tablolar (`users`, `categories`, `tours`, `tour_packages`, `services`, `posts`, `testimonials`, `faqs`, `team_members`, `media_assets`, `orders`, `inquiries`, `newsletter_subscribers`, `blog_comments`, `cms_kv`) otomatik oluşturulacaktır.
5. Uygulama ilk kez `npm start` ile başladığında tablolar boşsa tüm başlangıç turlarını, kategorileri, hizmetleri ve blog yazılarını otomatik olarak MySQL'e ekler.

---

## 5. Adım 4: Hostinger'da Uygulamayı Yayına Alma (Node.js Web App / VPS)

### Seçenek A: Hostinger Node.js Web App (hPanel)
1. **hPanel → Web Siteleri → Node.js Web App** bölümünde uygulamanızı oluşturun (Node.js sürümü: **20** veya **22**).
2. Ortam Değişkenleri (Environment Variables) alanına `.env.example` içindeki MySQL değişkenlerini ekleyin (`MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NODE_ENV=production`).
3. **Build Command**: `npm run build`
4. **Start Command**: `npm start` (`NODE_ENV=production tsx server.ts`)

### Seçenek B: Hostinger VPS (PM2 + Nginx + SSL)
```bash
# 1. PM2 kurulumu ve uygulamayı kalıcı başlatma
npm install -g pm2
pm2 start "npm run start" --name tarland-travel
pm2 save
pm2 startup
```

Örnek Nginx reverse proxy yapılandırması (`/etc/nginx/sites-available/tarlandtravel.az`):
```nginx
server {
    listen 80;
    server_name tarlandtravel.az www.tarlandtravel.az;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
Ardından Certbot ile ücretsiz HTTPS sertifikası kurun:
```bash
sudo certbot --nginx -d tarlandtravel.az -d www.tarlandtravel.az
```

> **Not:** `public/.htaccess` dosyası da statik LiteSpeed/Apache alt yol yönlendirmesi, güvenlik başlıkları ve Gzip sıkıştırma için derleme çıktısına (`dist/.htaccess`) dahildir.

---

## 6. Adım 5: Admin Panel (`/admin`) İlk Giriş ve Ayarlar

1. Tarayıcıda `https://tarlandtravel.az/admin` adresine gidin.
2. `.env` dosyasında `ADMIN_EMAIL` ve `ADMIN_PASSWORD` belirlediyseniz bu bilgilerle giriş yapın.
   - Eğer `.env` içinde admin şifresi bırakmadıysanız ve `users` tablosu boşsa, `/admin` ekranında otomatik olarak **İlkin Super Admin Quraşdırması** formu açılır; buradan ilk yönetici hesabınızı tek seferlik güvenli şekilde oluşturabilirsiniz.
3. Giriş yaptıktan sonra üst çubukta **`MySQL Bağlı`** durumunu göreceksiniz.
4. Sol menüden:
   - **Parametrlər**: WhatsApp numaranızı, otomatik mesaj şablonunu ve ofis iletişim bilgilerinizi kaydedin.
   - **İstifadəçilər**: Ekip arkadaşlarınız için (`Redaktor` veya `Menecer`) yeni MySQL kullanıcı hesapları oluşturun.
   - **WhatsApp Sifarişləri**: Gelen tüm WhatsApp siparişlerini durumlarına göre yönetin ve **CSV İxrac et** ile dışa aktarın.

---

## 7. Sorun Giderme (Troubleshooting)

| Sorun | Olası Neden | Çözüm |
|---|---|---|
| Admin panelde `Lokal Önizləmə (MySQL .env gözlənilir)` yazıyor | `.env` dosyası eksik veya `MYSQL_HOST` / `MYSQL_DATABASE` / `MYSQL_USER` hatalı | `.env` dosyasını kontrol edin, `npm run db:migrate` ile bağlantıyı test edip sunucuyu yeniden başlatın (`pm2 restart tarland-travel`). |
| `ER_ACCESS_DENIED_ERROR` hatası | MySQL kullanıcı adı/şifre yanlış veya uzak IP izni yok | hPanel → **Veritabanları → Yönetim** üzerinden şifreyi doğrulayın; harici sunucudan bağlanıyorsanız **Uzak MySQL** bölümünden IP izni verin. |
| Türkçe/Azerbaycan harfleri (`ə, ğ, ş`) bozuk görünüyor | Veritabanı karakter seti `utf8mb4` değil | `database/schema.sql` ile tabloların `utf8mb4_unicode_ci` olarak oluşturulduğunu doğrulayın. |
| `/api/health` kontrolü | Sunucu ve MySQL durumunu doğrulamak için | `curl https://tarlandtravel.az/api/health` → `{"ok":true,"dbMode":"mysql","mysqlConnected":true}` dönmelidir. |
