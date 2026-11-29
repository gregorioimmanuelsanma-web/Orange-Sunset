class OrangeSunsetUI {
  constructor() {
    this.seriList = [
      { id: 1, nama: "SUNSET", harga: 5000, modal: 2500 },
      { id: 2, nama: "SUNRISE", harga: 10000, modal: 5000 },
      { id: 3, nama: "SUNKIST", harga: 12000, modal: 6000 },
    ];

    this.varianList = [
      { id: 1, nama: "ORIGINAL", tambahHarga: 0, tambahModal: 0 },
      { id: 2, nama: "SODA", tambahHarga: 3000, tambahModal: 1500 },
      { id: 3, nama: "MADU", tambahHarga: 3000, tambahModal: 1500 },
      { id: 4, nama: "YAKULT", tambahHarga: 3000, tambahModal: 1500 },
    ];

    this.stokList = [
      {
        id: 1,
        nama: "Jeruk Peras Lokal (Sunset)",
        stok: 3,
        satuan: "Kg",
        batas: 5,
      },
      {
        id: 2,
        nama: "Jeruk Peras Manis (Sunrise)",
        stok: 8,
        satuan: "Kg",
        batas: 5,
      },
      { id: 3, nama: "Jeruk Sunkist", stok: 5, satuan: "Kg", batas: 3 },
      { id: 4, nama: "Sprite / Soda", stok: 12, satuan: "Botol", batas: 5 },
      { id: 5, nama: "Yakult", stok: 10, satuan: "Botol", batas: 10 },
      { id: 6, nama: "Madu Murni", stok: 4, satuan: "Botol", batas: 2 },
      { id: 7, nama: "Cup Orange Sunset", stok: 20, satuan: "Pcs", batas: 30 },
    ];

    this.seriAktif = this.seriList[0];
    this.varianAktif = this.varianList[0];
    this.metodeBayarAktif = "Tunai";

    this.keranjang = [];
    this.transaksiList = [];
    this.renderSemua();
  }

  formatRupiah(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
  }

  prosesLogin() {
    const user = document.getElementById("loginUser").value.trim();
    const pass = document.getElementById("loginPass").value.trim();
    if (user === "admin" && pass === "admin123") {
      document.getElementById("halamanLogin").style.display = "none";
      document.getElementById("halamanUtama").style.display = "block";
    } else {
      alert("Username atau Password salah! Gunakan: admin / admin123");
    }
  }

  prosesLogout() {
    document.getElementById("loginUser").value = "";
    document.getElementById("loginPass").value = "";
    document.getElementById("halamanUtama").style.display = "none";
    document.getElementById("halamanLogin").style.display = "flex";
  }

  bukaTab(idTab, tombol) {
    document
      .querySelectorAll(".tab-content")
      .forEach((el) => el.classList.remove("active"));
    document
      .querySelectorAll(".tab-btn")
      .forEach((el) => el.classList.remove("active"));
    document.getElementById(idTab).classList.add("active");
    tombol.classList.add("active");
  }

  renderSemua() {
    this.renderDashboard();
    this.renderPilihanKasir();
    this.renderKeranjang();
    this.renderTabelStok();
    this.renderTabelMenu();
  }

  renderDashboard() {
    let totalOmset = 0,
      totalUntung = 0,
      totalCup = 0;
    let totalTunai = 0,
      totalQris = 0;
    const tbodyRiwayat = document.getElementById("tabelRiwayat");
    tbodyRiwayat.innerHTML = "";

    if (this.transaksiList.length === 0) {
      tbodyRiwayat.innerHTML = `<tr><td colspan="5" class="empty-state">Belum ada transaksi pembelian hari ini. Silakan catat pesanan di tab <strong>Kasir</strong>.</td></tr>`;
    } else {
      this.transaksiList.forEach((trx) => {
        totalOmset += trx.total;
        totalUntung += trx.untung;
        totalCup += trx.qty;

        if (trx.metode === "QRIS") totalQris += trx.total;
        else totalTunai += trx.total;

        const badgeMetode =
          trx.metode === "QRIS"
            ? `<span class="badge-qris">📱 QRIS</span>`
            : `<span class="badge-tunai">💵 Tunai</span>`;

        tbodyRiwayat.innerHTML += `
          <tr>
            <td>${trx.jam}</td>
            <td>${trx.detail}</td>
            <td>${trx.qty}</td>
            <td>${badgeMetode}</td>
            <td><strong>${this.formatRupiah(trx.total)}</strong></td>
          </tr>`;
      });
    }

    this.omsetTotal = totalOmset;
    this.untungTotal = totalUntung;
    this.cupTotal = totalCup;
    this.tunaiTotal = totalTunai;
    this.qrisTotal = totalQris;

    this.gantiPeriode(document.getElementById("filterPeriode").value);

    const listAlert = document.getElementById("listPeringatanStok");
    const kotakAlert = document.getElementById("kotakPeringatan");
    listAlert.innerHTML = "";
    const bahanMenipis = this.stokList.filter((s) => s.stok <= s.batas);

    if (bahanMenipis.length > 0) {
      kotakAlert.style.display = "block";
      bahanMenipis.forEach((b) => {
        listAlert.innerHTML += `<li><strong>${b.nama}:</strong> Sisa ${b.stok} ${b.satuan} (Segera Restock!)</li>`;
      });
    } else {
      kotakAlert.style.display = "none";
    }
  }

  gantiPeriode(periode) {
    const label = document.getElementById("labelOmset");
    const omsetEl = document.getElementById("nilaiOmset");
    const untungEl = document.getElementById("nilaiUntung");
    const cupEl = document.getElementById("jumlahTerjual");
    const rincianEl = document.getElementById("rincianMetode");

    if (periode === "harian") label.innerText = "Omset Hari Ini";
    else if (periode === "mingguan") label.innerText = "Omset Minggu Ini";
    else label.innerText = "Omset Bulan Ini";

    omsetEl.innerText = this.formatRupiah(this.omsetTotal);
    untungEl.innerText = this.formatRupiah(this.untungTotal);
    cupEl.innerText = `${this.cupTotal} Gelas Terjual`;
    rincianEl.innerText = `Tunai: ${this.formatRupiah(this.tunaiTotal)} • QRIS: ${this.formatRupiah(this.qrisTotal)}`;
  }

  // ================= KASIR & METODE PEMBAYARAN =================
  renderPilihanKasir() {
    const gridSeri = document.getElementById("gridBaseJeruk");
    gridSeri.innerHTML = "";
    this.seriList.forEach((seri) => {
      const isSelected = this.seriAktif && this.seriAktif.id === seri.id;
      const card = document.createElement("div");
      card.className = `menu-item-card ${isSelected ? "selected" : ""}`;
      card.innerHTML = `
        <span class="price-pill">${seri.harga / 1000}K</span>
        <h4>${seri.nama}</h4>
        <span class="varian-sub">BASE JERUK</span>
      `;
      card.onclick = () => {
        this.seriAktif = seri;
        this.renderPilihanKasir();
      };
      gridSeri.appendChild(card);
    });

    const gridVarian = document.getElementById("gridVarianTopping");
    gridVarian.innerHTML = "";
    this.varianList.forEach((varItem) => {
      const isSelected = this.varianAktif && this.varianAktif.id === varItem.id;
      const pill = document.createElement("div");
      pill.className = `topping-pill ${isSelected ? "selected" : ""}`;
      const labelHarga =
        varItem.tambahHarga === 0
          ? "Gratis"
          : `+${varItem.tambahHarga / 1000}K`;
      pill.innerHTML = `
        <strong>${varItem.nama}</strong>
        <span>${labelHarga}</span>
      `;
      pill.onclick = () => {
        this.varianAktif = varItem;
        this.renderPilihanKasir();
      };
      gridVarian.appendChild(pill);
    });

    if (this.seriAktif && this.varianAktif) {
      const hargaTotalItem =
        this.seriAktif.harga + this.varianAktif.tambahHarga;
      document.getElementById("previewRacikan").innerText =
        `${this.seriAktif.nama} ${this.varianAktif.nama} (${this.formatRupiah(hargaTotalItem)})`;
    }
  }

  pilihMetodeBayar(metode) {
    this.metodeBayarAktif = metode;
    document
      .getElementById("btnPayTunai")
      .classList.toggle("active", metode === "Tunai");
    document
      .getElementById("btnPayQris")
      .classList.toggle("active", metode === "QRIS");

    const inputUang = document.getElementById("kasirUangBayar");
    const inputKembali = document.getElementById("kasirKembalian");

    if (metode === "QRIS") {
      inputUang.value = this.totalBelanjaSaatIni || 0;
      inputUang.disabled = true;
      inputKembali.value = "Rp 0 (Lunas QRIS)";
    } else {
      inputUang.disabled = false;
      inputUang.value = "";
      inputKembali.value = "Rp 0";
    }
  }

  tambahRacikanKeKeranjang() {
    if (!this.seriAktif || !this.varianAktif) return;

    const kodeUnik = `${this.seriAktif.id}-${this.varianAktif.id}`;
    const namaLengkap = `${this.seriAktif.nama} ${this.varianAktif.nama}`;
    const hargaSatuan = this.seriAktif.harga + this.varianAktif.tambahHarga;
    const modalSatuan = this.seriAktif.modal + this.varianAktif.tambahModal;

    const indexAda = this.keranjang.findIndex((k) => k.kode === kodeUnik);
    if (indexAda > -1) {
      this.keranjang[indexAda].qty += 1;
    } else {
      this.keranjang.push({
        kode: kodeUnik,
        nama: namaLengkap,
        harga: hargaSatuan,
        modal: modalSatuan,
        qty: 1,
      });
    }
    this.renderKeranjang();
  }

  ubahQtyKeranjang(index, delta) {
    this.keranjang[index].qty += delta;
    if (this.keranjang[index].qty <= 0) {
      this.keranjang.splice(index, 1);
    }
    this.renderKeranjang();
  }

  kosongkanKeranjang() {
    this.keranjang = [];
    this.pilihMetodeBayar("Tunai");
    this.renderKeranjang();
  }

  renderKeranjang() {
    const container = document.getElementById("daftarKeranjang");
    const badgeJumlah = document.getElementById("totalItemKeranjang");
    let totalHarga = 0;
    let totalGelas = 0;

    if (this.keranjang.length === 0) {
      container.innerHTML = `<div class="empty-state">Belum ada pesanan. Pilih seri jeruk & topping di atas lalu klik <strong>+ Tambah ke Pesanan</strong>.</div>`;
      badgeJumlah.innerText = "0";
      document.getElementById("kasirTotalTeks").innerText = "Rp 0";
      document.getElementById("kasirKembalian").value = "Rp 0";
      this.totalBelanjaSaatIni = 0;
      return;
    }

    container.innerHTML = "";
    this.keranjang.forEach((item, index) => {
      const subtotal = item.harga * item.qty;
      totalHarga += subtotal;
      totalGelas += item.qty;

      container.innerHTML += `
        <div class="cart-item">
          <div class="cart-item-info">
            <h5>${item.nama}</h5>
            <small>${this.formatRupiah(item.harga)} x ${item.qty} = <strong>${this.formatRupiah(subtotal)}</strong></small>
          </div>
          <div class="qty-control">
            <button type="button" class="btn-qty" onclick="app.ubahQtyKeranjang(${index}, -1)">-</button>
            <span class="qty-num">${item.qty}</span>
            <button type="button" class="btn-qty" onclick="app.ubahQtyKeranjang(${index}, 1)">+</button>
          </div>
        </div>
      `;
    });

    this.totalBelanjaSaatIni = totalHarga;
    badgeJumlah.innerText = totalGelas;
    document.getElementById("kasirTotalTeks").innerText =
      this.formatRupiah(totalHarga);

    if (this.metodeBayarAktif === "QRIS") {
      document.getElementById("kasirUangBayar").value = totalHarga;
      document.getElementById("kasirKembalian").value = "Rp 0 (Lunas QRIS)";
    } else {
      this.hitungKembalian();
    }
  }

  hitungKembalian() {
    if (this.metodeBayarAktif === "QRIS") return;
    const total = this.totalBelanjaSaatIni || 0;
    const bayar =
      parseInt(document.getElementById("kasirUangBayar").value) || 0;
    const kembali = bayar - total;
    const fieldKembali = document.getElementById("kasirKembalian");

    if (bayar === 0 || total === 0) fieldKembali.value = "Rp 0";
    else if (kembali < 0)
      fieldKembali.value = "Kurang " + this.formatRupiah(Math.abs(kembali));
    else fieldKembali.value = this.formatRupiah(kembali);
  }

  simpanTransaksi() {
    if (this.keranjang.length === 0) {
      alert("Tambahkan minimal 1 pesanan terlebih dahulu!");
      return;
    }

    let totalHarga = 0;
    let totalUntung = 0;
    let totalQty = 0;
    let ringkasanMenu = [];

    this.keranjang.forEach((item) => {
      totalHarga += item.harga * item.qty;
      totalUntung += (item.harga - item.modal) * item.qty;
      totalQty += item.qty;
      ringkasanMenu.push(`${item.nama} (${item.qty}x)`);
    });

    const now = new Date();
    const jam =
      now.getHours().toString().padStart(2, "0") +
      ":" +
      now.getMinutes().toString().padStart(2, "0");

    this.transaksiList.unshift({
      jam: jam,
      detail: ringkasanMenu.join(", "),
      qty: totalQty,
      metode: this.metodeBayarAktif,
      total: totalHarga,
      untung: totalUntung,
    });

    this.kosongkanKeranjang();
    this.renderSemua();
    alert(`Pesanan (${this.metodeBayarAktif}) berhasil disimpan ke Ringkasan!`);
    document.querySelectorAll(".tab-btn")[0].click();
  }

  // ================= STOK BAHAN =================
  renderTabelStok() {
    const tbody = document.getElementById("tabelStok");
    tbody.innerHTML = "";
    this.stokList.forEach((item, index) => {
      const status =
        item.stok <= item.batas
          ? `<span class="badge-danger">Menipis</span>`
          : `<span class="badge-safe">Aman</span>`;
      tbody.innerHTML += `
        <tr>
          <td>${item.nama}</td>
          <td><strong>${item.stok} ${item.satuan}</strong></td>
          <td>${status}</td>
          <td>
            <button type="button" class="btn-sm btn-success" onclick="app.restockBahan(${index})">+5</button>
            <button type="button" class="btn-sm btn-danger" onclick="app.hapusBahan(${index})">Hapus</button>
          </td>
        </tr>`;
    });
  }

  tambahBahanBaru() {
    const nama = document.getElementById("inputNamaBahan").value.trim();
    const stok = parseInt(document.getElementById("inputJumlahStok").value);
    const satuan = document.getElementById("inputSatuanStok").value;
    if (!nama || isNaN(stok)) {
      alert("Isi nama bahan dan jumlah stok!");
      return;
    }

    this.stokList.push({ id: Date.now(), nama, stok, satuan, batas: 5 });
    document.getElementById("inputNamaBahan").value = "";
    document.getElementById("inputJumlahStok").value = "";
    this.renderSemua();
  }

  restockBahan(index) {
    this.stokList[index].stok += 5;
    this.renderSemua();
  }

  hapusBahan(index) {
    if (confirm("Hapus item bahan ini?")) {
      this.stokList.splice(index, 1);
      this.renderSemua();
    }
  }

  // ================= KELOLA SERI & VARIAN TOPPING =================
  renderTabelMenu() {
    const tbodySeri = document.getElementById("tabelSeriMenu");
    tbodySeri.innerHTML = "";
    this.seriList.forEach((item, index) => {
      tbodySeri.innerHTML += `
        <tr>
          <td><strong>${item.nama}</strong></td>
          <td>${this.formatRupiah(item.harga)}</td>
          <td>${this.formatRupiah(item.modal)}</td>
          <td><button type="button" class="btn-sm btn-danger" onclick="app.hapusSeri(${index})">Hapus</button></td>
        </tr>`;
    });

    const tbodyVarian = document.getElementById("tabelVarianMenu");
    tbodyVarian.innerHTML = "";
    this.varianList.forEach((item, index) => {
      const teksHarga =
        item.tambahHarga === 0
          ? "Rp 0 (Original)"
          : `+ ${this.formatRupiah(item.tambahHarga)}`;
      tbodyVarian.innerHTML += `
        <tr>
          <td><strong>${item.nama}</strong></td>
          <td>${teksHarga}</td>
          <td>+ ${this.formatRupiah(item.tambahModal)}</td>
          <td><button type="button" class="btn-sm btn-danger" onclick="app.hapusVarian(${index})">Hapus</button></td>
        </tr>`;
    });
  }

  tambahSeriBaru() {
    const nama = document
      .getElementById("inputSeriBaru")
      .value.trim()
      .toUpperCase();
    const harga = parseInt(document.getElementById("inputHargaSeri").value);
    const modal = parseInt(document.getElementById("inputModalSeri").value);
    if (!nama || isNaN(harga) || isNaN(modal)) {
      alert("Lengkapi semua kolom seri jeruk!");
      return;
    }

    this.seriList.push({ id: Date.now(), nama, harga, modal });
    document.getElementById("inputSeriBaru").value = "";
    document.getElementById("inputHargaSeri").value = "";
    document.getElementById("inputModalSeri").value = "";
    this.renderSemua();
  }

  hapusSeri(index) {
    if (this.seriList.length <= 1) {
      alert("Minimal harus ada 1 seri jeruk!");
      return;
    }
    if (confirm("Hapus seri jeruk ini?")) {
      this.seriList.splice(index, 1);
      this.seriAktif = this.seriList[0];
      this.renderSemua();
    }
  }

  tambahVarianBaru() {
    const nama = document
      .getElementById("inputVarianBaru")
      .value.trim()
      .toUpperCase();
    const tambahHarga = parseInt(
      document.getElementById("inputHargaVarian").value,
    );
    const tambahModal = parseInt(
      document.getElementById("inputModalVarian").value,
    );
    if (!nama || isNaN(tambahHarga) || isNaN(tambahModal)) {
      alert("Lengkapi semua kolom varian!");
      return;
    }

    this.varianList.push({ id: Date.now(), nama, tambahHarga, tambahModal });
    document.getElementById("inputVarianBaru").value = "";
    this.renderSemua();
  }

  hapusVarian(index) {
    if (this.varianList.length <= 1) {
      alert("Minimal harus ada 1 varian!");
      return;
    }
    if (confirm("Hapus varian ini?")) {
      this.varianList.splice(index, 1);
      this.varianAktif = this.varianList[0];
      this.renderSemua();
    }
  }
}

const app = new OrangeSunsetUI();
