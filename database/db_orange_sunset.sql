CREATE DATABASE IF NOT EXISTS db_orange_sunset;
USE db_orange_sunset;

-- 1. Tabel Users (Untuk Login PHP Session)
CREATE TABLE users (
    id_user INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    nama_lengkap VARCHAR(100) NOT NULL
);

INSERT INTO users (username, password, nama_lengkap) VALUES 
('admin', 'admin123', 'Mas Budi');

-- 2. Tabel Menu Es Jeruk (Menyimpan Seri Dasar & Varian Topping +3K)
CREATE TABLE menu_es_jeruk (
    id_menu INT AUTO_INCREMENT PRIMARY KEY,
    kategori ENUM('seri', 'varian') NOT NULL,
    nama_item VARCHAR(50) NOT NULL,
    harga INT NOT NULL,
    modal INT NOT NULL
);

INSERT INTO menu_es_jeruk (kategori, nama_item, harga, modal) VALUES
('seri', 'SUNSET', 5000, 2500),
('seri', 'SUNRISE', 10000, 5000),
('seri', 'SUNKIST', 12000, 6000),
('varian', 'ORIGINAL', 0, 0),
('varian', 'SODA', 3000, 1500),
('varian', 'MADU', 3000, 1500),
('varian', 'YAKULT', 3000, 1500);

-- 3. Tabel Stok Bahan Baku
CREATE TABLE stok_bahan (
    id_bahan INT AUTO_INCREMENT PRIMARY KEY,
    nama_bahan VARCHAR(100) NOT NULL,
    stok INT NOT NULL,
    satuan VARCHAR(20) NOT NULL,
    batas_aman INT NOT NULL DEFAULT 5
);

INSERT INTO stok_bahan (nama_bahan, stok, satuan, batas_aman) VALUES
('Jeruk Peras Lokal (Sunset)', 3, 'Kg', 5),
('Jeruk Peras Manis (Sunrise)', 8, 'Kg', 5),
('Jeruk Sunkist', 5, 'Kg', 3),
('Sprite / Soda', 12, 'Botol', 5),
('Yakult', 10, 'Botol', 10),
('Madu Murni', 4, 'Botol', 2),
('Cup Orange Sunset', 20, 'Pcs', 30);

-- 4. Tabel Transaksi (Header Nota + Metode Tunai/QRIS)
CREATE TABLE transaksi (
    id_transaksi INT AUTO_INCREMENT PRIMARY KEY,
    tanggal DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_gelas INT NOT NULL,
    metode_bayar VARCHAR(20) NOT NULL,
    total_harga INT NOT NULL,
    total_untung INT NOT NULL
);

-- 5. Tabel Detail Transaksi (Rincian Item per Nota)
CREATE TABLE detail_transaksi (
    id_detail INT AUTO_INCREMENT PRIMARY KEY,
    id_transaksi INT NOT NULL,
    nama_pesanan VARCHAR(100) NOT NULL,
    qty INT NOT NULL,
    harga_satuan INT NOT NULL,
    subtotal INT NOT NULL,
    FOREIGN KEY (id_transaksi) REFERENCES transaksi(id_transaksi) ON DELETE CASCADE
);