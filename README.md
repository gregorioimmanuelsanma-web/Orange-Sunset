# 🍊 Orange Sunset POS (Point of Sale & Manajemen Stok)

Aplikasi Point of Sale (POS) dan manajemen stok bahan baku berbasis web untuk mendukung pencatatan transaksi penjualan, perhitungan laba bersih, serta pemantauan stok harian UMKM minuman **Orange Sunset** (Lapangan Pangsar).

---

## ✨ Fitur Utama
* **Autentikasi Pengguna:** Sistem login berbasis PHP Session untuk mengamankan akses operasional kasir.
* **Kasir Multi-Menu & Racikan:** Mendukung pemilihan seri jeruk dasar (`SUNSET`, `SUNRISE`, `SUNKIST`), varian topping (`ORIGINAL`, `SODA`, `MADU`, `YAKULT`), pengelolaan keranjang pesanan, serta kalkulasi kembalian otomatis.
* **Metode Pembayaran Tunai & QRIS:** Pencatatan transaksi secara real-time dengan pemisahan otomatis rekapitulasi omset **Tunai** dan **QRIS**.
* **Ringkasan Keuangan:** Dashboard analitik untuk memantau total omset, keuntungan bersih, jumlah gelas terjual, dan riwayat transaksi berdasarkan filter periode (**Hari Ini**, **Minggu Ini**, dan **Bulan Ini**).
* **Kontrol Stok Bahan Baku:** Pemantauan sisa stok dengan notifikasi peringatan otomatis saat bahan mencapai batas aman, dilengkapi tombol *restock* cepat (`+5`).
* **Manajemen Menu & Harga:** Fitur tambah dan hapus seri jeruk dasar maupun varian topping beserta pengaturan harga jual dan modal dasar.

---

## 🛠️ Teknologi yang Digunakan
* **Frontend:** HTML5, CSS3, JavaScript (ES6 OOP)
* **Backend:** PHP Native
* **Database:** MySQL (`db_orange_sunset` — 5 tabel relasional: `users`, `menu_es_jeruk`, `stok_bahan`, `transaksi`, `detail_transaksi`)
* **Web Server:** Apache (XAMPP)

---

## 📂 Struktur File Proyek
* `index.php` — Halaman utama, autentikasi, logika CRUD PHP & tampilan UI
* `koneksi.php` — Konfigurasi koneksi database MySQL
* `script.js` — Logika interaktif kasir, keranjang pesanan & navigasi tab
* `style.css` — Desain antarmuka responsif (tema Orange Sunset)
* `db_orange_sunset.sql` — Struktur tabel & data awal database MySQL
* `README.md` — Dokumentasi proyek

---

## 🚀 Cara Instalasi & Menjalankan Lokal (XAMPP)
1. Unduh atau *clone* repositori ini ke dalam folder `C:\xampp\htdocs\orange-sunset\`.
2. Buka **XAMPP Control Panel**, lalu jalankan modul **Apache** dan **MySQL**.
3. Buka browser dan akses `http://localhost/phpmyadmin`.
4. Buat database baru dengan nama **`db_orange_sunset`**, lalu pilih tab **Import** dan unggah file **`db_orange_sunset.sql`**.
5. Jalankan aplikasi melalui browser pada alamat `http://localhost/orange-sunset/index.php`.
6. **Akun Demo Login:**
   * **Username:** `admin`
   * **Password:** `admin123`
