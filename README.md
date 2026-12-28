# Tarland Travel — Səyahət Agentliyi Platforması və MySQL Fərdi CMS

**Tarland Travel** — Bakı, Azərbaycan mərkəzli premium səyahət agentliyi üçün hazırlanmış çoxdilli (AZ əsas, EN/RU/TR) veb platforma, WhatsApp sifariş izləmə sistemi və **MySQL** əsaslı fərdi CMS idarəetmə panelidir.

---

## Azərbaycan dilində Bələdçi (AZ)

### Əsas İmkanlar
- **İctimai Səhifələr (AZ əsas + EN / RU / TR dil dəyişdiricisi)**:
  - **Ana səhifə (`/`)**, **Haqqımızda (`/haqqimizda`)**, **Xidmətlər (`/xidmetler`, `/xidmetler/:slug`)**, **Turlar & Tur Paketləri (`/turlar`, `/turlar/paketler`, `/turlar/:slug`)**, **Bloq (`/bloq`, `/bloq/:slug`)**, **Kateqoriya arxivi (`/kateqoriya/:slug`)**, **Əlaqə (`/elaqe`)**.
- **WhatsApp Sifariş Sistemi**:
  - Bütün səhifələrdə üzən WhatsApp düyməsi və tur/paket/xidmət kartlarında "WhatsApp ilə sifariş et" düymələri.
  - Sifariş niyyəti əvvəlcə MySQL `orders` cədvəlinə yazılır, sonra avtomatik Azərbaycan dilində formalaşdırılmış `https://wa.me/...` keçidi təqdim edilir.
- **MySQL Fərdi CMS / Admin Panel (`/admin`)**:
  - **Rollar (RBAC)**: Super Admin, Redaktor (`editor`), Menecer (`manager`) — server tərəfdə `scrypt` şifrə hash və imzalı Bearer sessiya yoxlaması.
  - **Modullar**: İdarə Paneli (statistika + qrafik), Turlar, Tur paketləri, Kateqoriyalar, Bloq yazıları, Xidmətlər, Səhifələr & Bloklar, WhatsApp Sifarişləri (status axını + CSV ixrac), Sorğular & Abunəçilər, Media kitabxanası, İstifadəçilər, SEO və Parametrlər.
- **Ciddi Brend Palitrası**: Yalnız `#17152d`, `#119ec0` və `#ffffff` tonlarından istifadə olunur.

### Admin Panelə Giriş
1. `/admin` ünvanına keçin.
2. `.env` faylında `ADMIN_EMAIL` və `ADMIN_PASSWORD` təyin olunubsa onlarla daxil olun; əks halda ilk açılışda **İlkin Super Admin Quraşdırması** forması ilə öz administrator hesabınızı yaradın.
3. **Parametrlər** bölməsindən WhatsApp nömrəsi və mesaj şablonunu, **İstifadəçilər** bölməsindən isə yeni heyət hesablarını idarə edin.

---

## English & Hostinger MySQL Setup

### Tech Stack
- **Frontend**: React 19 + TypeScript + Vite 8 + Tailwind CSS v4
- **Backend API**: Node.js 20+ + Express (`server.ts`) + Zod validation + `scrypt` authentication
- **Database**: **MySQL 8.0 / MariaDB 10.6+** via `mysql2/promise` (`database/schema.sql`, `utf8mb4_unicode_ci`)

### Local Development & MySQL Setup
```bash
# 1. Install dependencies
npm install

# 2. Configure MySQL credentials
cp .env.example .env

# 3. Apply MySQL schema (database/schema.sql)
npm run db:migrate

# 4. Run unit tests
npx tsx --test src/utils/tarlandLogic.test.ts

# 5. Start full-stack dev server (Express + Vite on port 3000)
npm run dev

# 6. Production build & start
npm run build
npm start
```

### Hostinger MySQL Deployment
- Automated interactive installer & packager:
  ```bash
  npm run hostinger:install
  ```
- One-command SSH installer:
  ```bash
  bash deploy/hostinger-install.sh --domain tarlandtravel.az --mysql-host localhost --mysql-db u123_tarland --mysql-user u123_admin --mysql-password "PASSWORD" --yes
  ```
- Full Turkish Hostinger MySQL guide: [`HOSTINGER_KURULUM.md`](./HOSTINGER_KURULUM.md)
