class OrangeSunsetUI {
  constructor(seriData, varianData) {
    this.seriList = seriData || [];
    this.varianList = varianData || [];

    this.seriAktif = this.seriList[0] || null;
    this.varianAktif = this.varianList[0] || null;
    this.metodeBayarAktif = "Tunai";

    this.keranjang = [];
    this.totalBelanjaSaatIni = 0;

    this.renderPilihanKasir();
    this.renderKeranjang();
  }

  formatRupiah(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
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

  renderPilihanKasir() {
    const gridSeri = document.getElementById("gridBaseJeruk");
    if (!gridSeri) return;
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
    document.getElementById("inputMetodeBayar").value = metode;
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
    if (!container) return;

    let totalHarga = 0;
    let totalUntung = 0;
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
      totalUntung += (item.harga - item.modal) * item.qty;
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

    document.getElementById("inputKeranjangJson").value = JSON.stringify(
      this.keranjang,
    );
    document.getElementById("inputTotalGelas").value = totalGelas;
    document.getElementById("inputTotalHarga").value = totalHarga;
    document.getElementById("inputTotalUntung").value = totalUntung;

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

  validasiSebelumSimpan() {
    if (this.keranjang.length === 0) {
      alert("Tambahkan minimal 1 pesanan terlebih dahulu!");
      return false;
    }
    return true;
  }
}

const app = new OrangeSunsetUI(
  typeof SERI_DB !== "undefined" ? SERI_DB : [],
  typeof VARIAN_DB !== "undefined" ? VARIAN_DB : [],
);
