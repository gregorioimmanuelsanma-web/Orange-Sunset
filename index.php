<?php
session_start();
include 'koneksi.php';

// ================= 1. AUTENTIKASI LOGIN & LOGOUT =================
$login_error = "";
if (isset($_POST['aksi_login'])) {
    $user = mysqli_real_escape_string($conn, $_POST['username']);
    $pass = mysqli_real_escape_string($conn, $_POST['password']);

    $cek = mysqli_query($conn, "SELECT * FROM users WHERE username='$user' AND password='$pass'");
    if (mysqli_num_rows($cek) === 1) {
        $u = mysqli_fetch_assoc($cek);
        $_SESSION['login'] = true;
        $_SESSION['nama']  = $u['nama_lengkap'];
        header("Location: index.php");
        exit;
    } else {
        $login_error = "Username atau Password salah! (Gunakan: admin / admin123)";
    }
}

if (isset($_GET['logout'])) {
    session_destroy();
    header("Location: index.php");
    exit;
}

// ================= 2. PROSES CRUD DATABASE =================
$arr_seri = [];
$arr_varian = [];

if (isset($_SESSION['login'])) {
    // CREATE: Simpan Transaksi & Detail Transaksi
    if (isset($_POST['simpan_transaksi'])) {
        $gelas  = (int)$_POST['total_gelas'];
        $metode = mysqli_real_escape_string($conn, $_POST['metode_bayar']);
        $total  = (int)$_POST['total_harga'];
        $untung = (int)$_POST['total_untung'];
        $items  = json_decode($_POST['keranjang_json'], true);

        if ($gelas > 0 && is_array($items)) {
            mysqli_query($conn, "INSERT INTO transaksi (total_gelas, metode_bayar, total_harga, total_untung) 
                                 VALUES ($gelas, '$metode', $total, $untung)");
            $id_trx = mysqli_insert_id($conn);

            foreach ($items as $item) {
                $nama_p   = mysqli_real_escape_string($conn, $item['nama']);
                $qty      = (int)$item['qty'];
                $harga_s  = (int)$item['harga'];
                $subtotal = $harga_s * $qty;
                mysqli_query($conn, "INSERT INTO detail_transaksi (id_transaksi, nama_pesanan, qty, harga_satuan, subtotal) 
                                     VALUES ($id_trx, '$nama_p', $qty, $harga_s, $subtotal)");
            }
        }
        header("Location: index.php?tab=dashboard");
        exit;
    }

    // CRUD: Stok Bahan Baku
    if (isset($_POST['tambah_bahan'])) {
        $nama   = mysqli_real_escape_string($conn, $_POST['nama_bahan']);
        $stok   = (int)$_POST['stok'];
        $satuan = mysqli_real_escape_string($conn, $_POST['satuan']);
        mysqli_query($conn, "INSERT INTO stok_bahan (nama_bahan, stok, satuan, batas_aman) VALUES ('$nama', $stok, '$satuan', 5)");
        header("Location: index.php?tab=stok");
        exit;
    }
    if (isset($_GET['restock'])) {
        $id = (int)$_GET['restock'];
        mysqli_query($conn, "UPDATE stok_bahan SET stok = stok + 5 WHERE id_bahan = $id");
        header("Location: index.php?tab=stok");
        exit;
    }
    if (isset($_GET['hapus_bahan'])) {
        $id = (int)$_GET['hapus_bahan'];
        mysqli_query($conn, "DELETE FROM stok_bahan WHERE id_bahan = $id");
        header("Location: index.php?tab=stok");
        exit;
    }

    // CRUD: Menu Es Jeruk (Seri Dasar & Varian Topping)
    if (isset($_POST['tambah_seri'])) {
        $nama  = strtoupper(mysqli_real_escape_string($conn, $_POST['nama_seri']));
        $harga = (int)$_POST['harga'];
        $modal = (int)$_POST['modal'];
        mysqli_query($conn, "INSERT INTO menu_es_jeruk (kategori, nama_item, harga, modal) VALUES ('seri', '$nama', $harga, $modal)");
        header("Location: index.php?tab=menu");
        exit;
    }
    if (isset($_POST['tambah_varian'])) {
        $nama  = strtoupper(mysqli_real_escape_string($conn, $_POST['nama_varian']));
        $harga = (int)$_POST['tambah_harga'];
        $modal = (int)$_POST['tambah_modal'];
        mysqli_query($conn, "INSERT INTO menu_es_jeruk (kategori, nama_item, harga, modal) VALUES ('varian', '$nama', $harga, $modal)");
        header("Location: index.php?tab=menu");
        exit;
    }
    if (isset($_GET['hapus_menu'])) {
        $id = (int)$_GET['hapus_menu'];
        mysqli_query($conn, "DELETE FROM menu_es_jeruk WHERE id_menu = $id");
        header("Location: index.php?tab=menu");
        exit;
    }

    // ================= 3. READ DATA DARI MYSQL =================
    $periode = $_GET['periode'] ?? 'harian';
    $where_tgl = "DATE(t.tanggal) = CURDATE()";
    $label_omset = "Omset Hari Ini";
    if ($periode == 'mingguan') {
        $where_tgl = "t.tanggal >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)";
        $label_omset = "Omset Minggu Ini";
    } elseif ($periode == 'bulanan') {
        $where_tgl = "MONTH(t.tanggal) = MONTH(CURDATE()) AND YEAR(t.tanggal) = YEAR(CURDATE())";
        $label_omset = "Omset Bulan Ini";
    }

    $q_sum = mysqli_query($conn, "SELECT 
        COALESCE(SUM(total_harga), 0) AS omset,
        COALESCE(SUM(total_untung), 0) AS untung,
        COALESCE(SUM(total_gelas), 0) AS gelas,
        COALESCE(SUM(CASE WHEN metode_bayar='Tunai' THEN total_harga ELSE 0 END), 0) AS tunai,
        COALESCE(SUM(CASE WHEN metode_bayar='QRIS' THEN total_harga ELSE 0 END), 0) AS qris
        FROM transaksi t WHERE $where_tgl");
    $sum = mysqli_fetch_assoc($q_sum);

    $q_riwayat = mysqli_query($conn, "SELECT t.*, 
        GROUP_CONCAT(CONCAT(d.nama_pesanan, ' (', d.qty, 'x)') SEPARATOR ', ') AS rincian
        FROM transaksi t
        LEFT JOIN detail_transaksi d ON t.id_transaksi = d.id_transaksi
        WHERE $where_tgl
        GROUP BY t.id_transaksi
        ORDER BY t.tanggal DESC");

    $q_stok    = mysqli_query($conn, "SELECT * FROM stok_bahan ORDER BY stok ASC");
    $q_menipis = mysqli_query($conn, "SELECT * FROM stok_bahan WHERE stok <= batas_aman");
    $q_menu    = mysqli_query($conn, "SELECT * FROM menu_es_jeruk ORDER BY harga ASC");

    while ($m = mysqli_fetch_assoc($q_menu)) {
        if ($m['kategori'] === 'seri') {
            $arr_seri[] = ['id' => (int)$m['id_menu'], 'nama' => $m['nama_item'], 'harga' => (int)$m['harga'], 'modal' => (int)$m['modal']];
        } else {
            $arr_varian[] = ['id' => (int)$m['id_menu'], 'nama' => $m['nama_item'], 'tambahHarga' => (int)$m['harga'], 'tambahModal' => (int)$m['modal']];
        }
    }
}
$tab_aktif = $_GET['tab'] ?? 'dashboard';
?>
<!doctype html>
<html lang="id">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Orange Sunset POS - Kasir & Manajemen Stok</title>
    <link rel="stylesheet" href="style.css" />
</head>
<body>

<?php if (!isset($_SESSION['login'])) : ?>
    <!-- HALAMAN LOGIN -->
    <div id="halamanLogin" class="login-wrapper">
        <form method="POST" class="login-card">
            <div class="brand-logo-box">🍊</div>
            <h2>Orange Sunset</h2>
            <p class="tagline">"Karena Setiap Bulir Jeruk Punya Ceritanya Masing-Masing"</p>
            <?php if ($login_error) : ?>
                <div class="alert-box" style="text-align:left; padding:10px; margin-bottom:14px;"><?= $login_error; ?></div>
            <?php endif; ?>
            <div class="form-group">
                <label>Username</label>
                <input type="text" name="username" id="loginUser" placeholder="Masukkan username" required />
            </div>
            <div class="form-group">
                <label>Password</label>
                <input type="password" name="password" id="loginPass" placeholder="Masukkan password" required />
            </div>
            <button type="submit" name="aksi_login" class="btn-primary">Masuk ke Kasir</button>
        </form>
    </div>

<?php else : ?>
    <!-- HALAMAN UTAMA -->
    <div id="halamanUtama" 
         data-seri='<?= htmlspecialchars(json_encode($arr_seri), ENT_QUOTES, 'UTF-8'); ?>' 
         data-varian='<?= htmlspecialchars(json_encode($arr_varian), ENT_QUOTES, 'UTF-8'); ?>'>
        
        <header class="app-header">
            <div class="brand">
                <h1>🍊 Orange Sunset</h1>
                <p>Lapangan Pangsar • 08:00 - 21:00 WIB</p>
            </div>
            <div class="user-info">
                <span class="badge-user"><?= htmlspecialchars($_SESSION['nama']); ?></span>
                <a href="index.php?logout=1" class="btn-logout" style="text-decoration:none;">Keluar</a>
            </div>
        </header>

        <nav class="tab-nav">
            <button type="button" class="tab-btn <?= $tab_aktif == 'dashboard' ? 'active' : '' ?>" onclick="app.bukaTab('dashboard', this)">📊 Ringkasan</button>
            <button type="button" class="tab-btn <?= $tab_aktif == 'kasir' ? 'active' : '' ?>" onclick="app.bukaTab('kasir', this)">🛒 Kasir</button>
            <button type="button" class="tab-btn <?= $tab_aktif == 'stok' ? 'active' : '' ?>" onclick="app.bukaTab('stok', this)">📦 Stok Bahan</button>
            <button type="button" class="tab-btn <?= $tab_aktif == 'menu' ? 'active' : '' ?>" onclick="app.bukaTab('menu', this)">🍹 Menu</button>
        </nav>

        <main class="container">
            <!-- TAB 1: DASHBOARD -->
            <section id="dashboard" class="tab-content <?= $tab_aktif == 'dashboard' ? 'active' : '' ?>">
                <div class="section-header">
                    <h2>Ringkasan Keuangan</h2>
                    <form method="GET">
                        <select name="periode" onchange="this.form.submit()" class="select-periode">
                            <option value="harian" <?= $periode == 'harian' ? 'selected' : '' ?>>Hari Ini</option>
                            <option value="mingguan" <?= $periode == 'mingguan' ? 'selected' : '' ?>>Minggu Ini</option>
                            <option value="bulanan" <?= $periode == 'bulanan' ? 'selected' : '' ?>>Bulan Ini</option>
                        </select>
                    </form>
                </div>

                <div class="summary-grid">
                    <div class="card card-orange">
                        <span class="card-label"><?= $label_omset; ?></span>
                        <h3>Rp <?= number_format($sum['omset'], 0, ',', '.'); ?></h3>
                        <small>Tunai: Rp <?= number_format($sum['tunai'], 0, ',', '.'); ?> • QRIS: Rp <?= number_format($sum['qris'], 0, ',', '.'); ?></small>
                    </div>
                    <div class="card card-green">
                        <span class="card-label">Untung Bersih</span>
                        <h3>Rp <?= number_format($sum['untung'], 0, ',', '.'); ?></h3>
                        <small><?= $sum['gelas']; ?> Gelas Terjual</small>
                    </div>
                </div>

                <?php if (mysqli_num_rows($q_menipis) > 0) : ?>
                <div class="alert-box">
                    <h4>⚠️ Peringatan Stok Bahan Menipis!</h4>
                    <ul>
                        <?php while ($m = mysqli_fetch_assoc($q_menipis)) : ?>
                            <li><strong><?= htmlspecialchars($m['nama_bahan']); ?>:</strong> Sisa <?= $m['stok'] . ' ' . $m['satuan']; ?> (Segera Restock!)</li>
                        <?php endwhile; ?>
                    </ul>
                </div>
                <?php endif; ?>

                <div class="panel">
                    <h3>Riwayat Transaksi</h3>
                    <div class="table-responsive">
                        <table>
                            <thead>
                                <tr>
                                    <th>Jam</th>
                                    <th>Detail Pesanan</th>
                                    <th>Gelas</th>
                                    <th>Pembayaran</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php if (mysqli_num_rows($q_riwayat) === 0) : ?>
                                    <tr><td colspan="5" class="empty-state">Belum ada transaksi pembelian. Silakan catat pesanan di tab <strong>Kasir</strong>.</td></tr>
                                <?php else : ?>
                                    <?php while ($trx = mysqli_fetch_assoc($q_riwayat)) : ?>
                                    <tr>
                                        <td><?= date('H:i', strtotime($trx['tanggal'])); ?></td>
                                        <td><?= htmlspecialchars($trx['rincian']); ?></td>
                                        <td><?= $trx['total_gelas']; ?></td>
                                        <td>
                                            <?= $trx['metode_bayar'] === 'QRIS'
                                                ? '<span class="badge-qris">📱 QRIS</span>'
                                                : '<span class="badge-tunai">💵 Tunai</span>'; ?>
                                        </td>
                                        <td><strong>Rp <?= number_format($trx['total_harga'], 0, ',', '.'); ?></strong></td>
                                    </tr>
                                    <?php endwhile; ?>
                                <?php endif; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            <!-- TAB 2: KASIR -->
            <section id="kasir" class="tab-content <?= $tab_aktif == 'kasir' ? 'active' : '' ?>">
                <h2>Catat Pesanan Baru</h2>
                <form method="POST" onsubmit="return app.validasiSebelumSimpan()" class="panel">
                    <div class="form-group">
                        <label>1. Pilih Seri Jeruk Dasar</label>
                        <div class="menu-grid" id="gridBaseJeruk"></div>
                    </div>

                    <div class="form-group">
                        <label>2. Pilih Varian Rasa / Topping</label>
                        <div class="topping-grid" id="gridVarianTopping"></div>
                    </div>

                    <div class="builder-bar">
                        <div class="builder-info">
                            <small>Pilihan Saat Ini:</small>
                            <strong id="previewRacikan">-</strong>
                        </div>
                        <button type="button" class="btn-add-cart" onclick="app.tambahRacikanKeKeranjang()">+ Tambah ke Pesanan</button>
                    </div>

                    <div class="cart-box">
                        <div class="cart-header">
                            <span>🧾 Daftar Pesanan Pembeli (<span id="totalItemKeranjang">0</span> Gelas)</span>
                            <button type="button" class="btn-clear-cart" onclick="app.kosongkanKeranjang()">Kosongkan</button>
                        </div>
                        <div id="daftarKeranjang">
                            <div class="empty-state">Belum ada pesanan. Pilih seri jeruk & topping di atas lalu klik <strong>+ Tambah ke Pesanan</strong>.</div>
                        </div>
                    </div>

                    <div class="total-box">
                        <span>Total Bayar:</span>
                        <strong id="kasirTotalTeks">Rp 0</strong>
                    </div>

                    <div class="form-group">
                        <label>3. Metode Pembayaran</label>
                        <div class="payment-grid">
                            <button type="button" id="btnPayTunai" class="payment-pill active" onclick="app.pilihMetodeBayar('Tunai')">💵 Tunai (Cash)</button>
                            <button type="button" id="btnPayQris" class="payment-pill" onclick="app.pilihMetodeBayar('QRIS')">📱 QRIS</button>
                        </div>
                    </div>

                    <div class="form-row" id="rowInputTunai">
                        <div class="form-group">
                            <label>Uang Diterima (Rp)</label>
                            <input type="number" id="kasirUangBayar" placeholder="Contoh: 50000" oninput="app.hitungKembalian()" />
                        </div>
                        <div class="form-group">
                            <label>Kembalian</label>
                            <input type="text" id="kasirKembalian" readonly value="Rp 0" class="input-highlight" />
                        </div>
                    </div>

                    <!-- Hidden inputs untuk dikirim ke PHP -->
                    <input type="hidden" name="keranjang_json" id="inputKeranjangJson" />
                    <input type="hidden" name="total_gelas" id="inputTotalGelas" />
                    <input type="hidden" name="metode_bayar" id="inputMetodeBayar" value="Tunai" />
                    <input type="hidden" name="total_harga" id="inputTotalHarga" />
                    <input type="hidden" name="total_untung" id="inputTotalUntung" />

                    <button type="submit" name="simpan_transaksi" class="btn-primary">💾 Simpan Semua Pesanan</button>
                </form>
            </section>

            <!-- TAB 3: STOK BAHAN -->
            <section id="stok" class="tab-content <?= $tab_aktif == 'stok' ? 'active' : '' ?>">
                <h2>Kontrol Stok Bahan Baku</h2>
                <form method="POST" class="panel">
                    <h3>Tambah Item Bahan Baku</h3>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Nama Bahan</label>
                            <input type="text" name="nama_bahan" placeholder="Misal: Es Batu Kristal" required />
                        </div>
                        <div class="form-group">
                            <label>Stok Awal</label>
                            <input type="number" name="stok" placeholder="10" required />
                        </div>
                        <div class="form-group">
                            <label>Satuan</label>
                            <select name="satuan">
                                <option value="Kg">Kg</option>
                                <option value="Pcs">Pcs</option>
                                <option value="Botol">Botol</option>
                                <option value="Pack">Pack</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" name="tambah_bahan" class="btn-primary">+ Tambah Bahan</button>
                </form>

                <div class="panel">
                    <h3>Daftar Stok di Booth</h3>
                    <div class="table-responsive">
                        <table>
                            <thead>
                                <tr>
                                    <th>Bahan Baku</th>
                                    <th>Sisa Stok</th>
                                    <th>Status</th>
                                    <th>Aksi Cepat</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php while ($st = mysqli_fetch_assoc($q_stok)) : ?>
                                <tr>
                                    <td><?= htmlspecialchars($st['nama_bahan']); ?></td>
                                    <td><strong><?= $st['stok'] . ' ' . $st['satuan']; ?></strong></td>
                                    <td>
                                        <?= $st['stok'] <= $st['batas_aman']
                                            ? '<span class="badge-danger">Menipis</span>'
                                            : '<span class="badge-safe">Aman</span>'; ?>
                                    </td>
                                    <td>
                                        <a href="index.php?restock=<?= $st['id_bahan']; ?>" class="btn-sm btn-success" style="text-decoration:none;">+5</a>
                                        <a href="index.php?hapus_bahan=<?= $st['id_bahan']; ?>" class="btn-sm btn-danger" style="text-decoration:none;" onclick="return confirm('Hapus bahan ini?')">Hapus</a>
                                    </td>
                                </tr>
                                <?php endwhile; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            <!-- TAB 4: MENU -->
            <section id="menu" class="tab-content <?= $tab_aktif == 'menu' ? 'active' : '' ?>">
                <h2>Daftar Harga & Varian Orange Sunset</h2>

                <form method="POST" class="panel">
                    <h3>1. Seri Jeruk Dasar (Original)</h3>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Nama Seri</label>
                            <input type="text" name="nama_seri" placeholder="Contoh: LEMON" required />
                        </div>
                        <div class="form-group">
                            <label>Harga Original (Rp)</label>
                            <input type="number" name="harga" placeholder="8000" required />
                        </div>
                        <div class="form-group">
                            <label>Modal Dasar (Rp)</label>
                            <input type="number" name="modal" placeholder="4000" required />
                        </div>
                    </div>
                    <button type="submit" name="tambah_seri" class="btn-primary">+ Tambah Seri Jeruk</button>

                    <div class="table-responsive" style="margin-top: 15px">
                        <table>
                            <thead>
                                <tr><th>Seri Jeruk</th><th>Harga Original</th><th>Modal</th><th>Aksi</th></tr>
                            </thead>
                            <tbody>
                                <?php foreach ($arr_seri as $s) : ?>
                                <tr>
                                    <td><strong><?= htmlspecialchars($s['nama']); ?></strong></td>
                                    <td>Rp <?= number_format($s['harga'], 0, ',', '.'); ?></td>
                                    <td>Rp <?= number_format($s['modal'], 0, ',', '.'); ?></td>
                                    <td><a href="index.php?hapus_menu=<?= $s['id']; ?>" class="btn-sm btn-danger" style="text-decoration:none;" onclick="return confirm('Hapus seri ini?')">Hapus</a></td>
                                </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    </div>
                </form>

                <form method="POST" class="panel">
                    <h3>2. Varian Tambahan / Topping (Berlaku untuk Semua Seri)</h3>
                    <div class="form-row">
                        <div class="form-group">
                            <label>Nama Varian</label>
                            <input type="text" name="nama_varian" placeholder="Contoh: JELLY" required />
                        </div>
                        <div class="form-group">
                            <label>Tambahan Harga (Rp)</label>
                            <input type="number" name="tambah_harga" value="3000" required />
                        </div>
                        <div class="form-group">
                            <label>Tambahan Modal (Rp)</label>
                            <input type="number" name="tambah_modal" value="1500" required />
                        </div>
                    </div>
                    <button type="submit" name="tambah_varian" class="btn-primary">+ Tambah Varian Topping</button>

                    <div class="table-responsive" style="margin-top: 15px">
                        <table>
                            <thead>
                                <tr><th>Varian</th><th>Tambahan Harga</th><th>Tambahan Modal</th><th>Aksi</th></tr>
                            </thead>
                            <tbody>
                                <?php foreach ($arr_varian as $v) : ?>
                                <tr>
                                    <td><strong><?= htmlspecialchars($v['nama']); ?></strong></td>
                                    <td><?= $v['tambahHarga'] == 0 ? 'Rp 0 (Original)' : '+ Rp ' . number_format($v['tambahHarga'], 0, ',', '.'); ?></td>
                                    <td>+ Rp <?= number_format($v['tambahModal'], 0, ',', '.'); ?></td>
                                    <td><a href="index.php?hapus_menu=<?= $v['id']; ?>" class="btn-sm btn-danger" style="text-decoration:none;" onclick="return confirm('Hapus varian ini?')">Hapus</a></td>
                                </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    </div>
                </form>
            </section>

            <div class="footer-brand">
                IG: @orange_sunsettt • TikTok: @orange_sunsetttt<br />
                "Karena Setiap Bulir Jeruk Punya Ceritanya Masing-Masing"
            </div>
        </main>
    </div>

    <script>
      const SERI_DB = <?= json_encode($arr_seri); ?>;
      const VARIAN_DB = <?= json_encode($arr_varian); ?>;
    </script>
    <script src="script.js?v=<?= time(); ?>"></script>
<?php endif; ?>
</body>
</html>