# KostMatch — Platform Web Matchmaking Pencarian Kost Berdasarkan Gaya Hidup

Aplikasi web responsif untuk membantu mahasiswa/pekerja mencari, membandingkan, menghitung estimasi biaya total secara transparan, serta mengajukan jadwal survey onsite ke kost yang sesuai dengan gaya hidupnya.

## Teknologi yang Digunakan
- **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express 5, JSON Web Token (JWT), Bcryptjs (`salt rounds = 10`)
- **Database:** MySQL (XAMPP) — database `kostmatch_db` (`users`, `kosts`, `surveys`, `reviews`, `verified_tenants`, `bot_faqs`)

## Cara Menjalankan di Lokal (VS Code + XAMPP)
1. Nyalakan **MySQL** (dan **Apache** jika ingin membuka `http://localhost/phpmyadmin`) di **XAMPP Control Panel**.
2. Buka folder proyek di VS Code, lalu jalankan di **2 Terminal**:
   - **Terminal 1 (Backend API & Database MySQL):**
     ```powershell
     npm.cmd run server
     ```
   - **Terminal 2 (Frontend Web):**
     ```powershell
     npm.cmd run dev
     ```
3. Buka **`http://localhost:5173/`** di browser.

## Akun Demo Siap Pakai
- **Pencari Kost (Customer):** `aulia@kostmatch.id` / `password123`
- **Pemilik Kost:** `pemilik@kostmatch.id` / `password123`
- **Administrator Sistem:** `admin@kostmatch.id` / `admin123`

## Pengujian & Build
- Jalankan uji API otomatis (saat `npm.cmd run server` aktif):
  ```powershell
  npm.cmd test
  ```
- Build produksi & linter:
  ```powershell
  npm.cmd run build
  npm.cmd run lint
  ```
