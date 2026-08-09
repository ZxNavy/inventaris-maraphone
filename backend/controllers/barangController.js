const db = require("../config/db");

function ensureKategoriColumn() {
  db.query("SHOW COLUMNS FROM barang LIKE 'kategori'", (err, results) => {
    if (err) {
      console.error("Gagal memeriksa kolom kategori barang:", err);
      return;
    }

    if (results.length === 0) {
      db.query("ALTER TABLE barang ADD COLUMN kategori VARCHAR(50) DEFAULT 'smartphone'", (alterErr) => {
        if (alterErr) {
          console.error("Gagal menambahkan kolom kategori barang:", alterErr);
        }
      });
    }
  });
}

ensureKategoriColumn();

function normalizeKategori(kategori) {
  const value = (kategori || "smartphone").toString().trim().toLowerCase();
  return value === "aksesoris" ? "aksesoris" : "smartphone";
}

function ensureBrandColumn() {
  db.query("SHOW COLUMNS FROM barang LIKE 'brand'", (err, results) => {
    if (err) {
      console.error("Gagal memeriksa kolom brand barang:", err);
      return;
    }

    if (results.length === 0) {
      db.query("ALTER TABLE barang ADD COLUMN brand VARCHAR(50) DEFAULT NULL", (alterErr) => {
        if (alterErr) {
          console.error("Gagal menambahkan kolom brand barang:", alterErr);
        }
      });
    }
  });
}

ensureBrandColumn();

function ensureWarnaColumn() {
  db.query("SHOW COLUMNS FROM barang LIKE 'warna'", (err, results) => {
    if (err) {
      console.error("Gagal memeriksa kolom warna barang:", err);
      return;
    }

    if (results.length === 0) {
      db.query("ALTER TABLE barang ADD COLUMN warna VARCHAR(50) DEFAULT NULL", (alterErr) => {
        if (alterErr) {
          console.error("Gagal menambahkan kolom warna barang:", alterErr);
        }
      });
    }
  });
}

ensureWarnaColumn();

function normalizeBrand(brand, kategori) {
  if (normalizeKategori(kategori) !== "smartphone") return "";

  const value = (brand || "").toString().trim();
  if (!value) return "";

  const allowedBrands = [
    "samsung",
    "iphone",
    "infinix",
    "realme",
    "nubia",
    "motorola",
    "xiaomi",
    "honor",
    "tecno",
    "itel",
  ];

  const lower = value.toLowerCase();
  return allowedBrands.includes(lower) ? lower : value;
}

// ➕ Tambah Barang
exports.createBarang = (req, res) => {
  const { nama_barang, harga_modal, harga_jual, stok, kategori, brand, warna } = req.body;

  if (!nama_barang || !harga_modal || !harga_jual || stok == null) {
    return res.status(400).json({ message: "Nama barang, harga modal, harga jual, dan stok wajib diisi" });
  }

  const normalizedKategori = normalizeKategori(kategori);
  const normalizedBrand = normalizeBrand(brand, normalizedKategori);
  const normalizedWarna = normalizedKategori === "smartphone" ? (warna || "") : "";
  const sql = "INSERT INTO barang (nama_barang, harga_modal, harga_jual, stok, kategori, brand, warna) VALUES (?, ?, ?, ?, ?, ?, ?)";
  db.query(sql, [nama_barang, harga_modal, harga_jual, stok, normalizedKategori, normalizedBrand, normalizedWarna], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Barang berhasil ditambahkan" });
  });
};

// 📋 Ambil Semua Barang
exports.getAllBarang = (req, res) => {
  db.query("SELECT * FROM barang", (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
};

// ✏️ Update Barang
exports.updateBarang = (req, res) => {
  const { id } = req.params;
  const { nama_barang, harga_modal, harga_jual, stok, kategori, brand, warna } = req.body;

  const normalizedKategori = normalizeKategori(kategori);
  const normalizedBrand = normalizeBrand(brand, normalizedKategori);
  const normalizedWarna = normalizedKategori === "smartphone" ? (warna || "") : "";
  const sql = `
    UPDATE barang 
    SET nama_barang=?, harga_modal=?, harga_jual=?, stok=?, kategori=?, brand=?, warna=? 
    WHERE id_barang=?`;

  db.query(sql, [nama_barang, harga_modal, harga_jual, stok, normalizedKategori, normalizedBrand, normalizedWarna, id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Barang berhasil diupdate" });
  });
};

// ❌ Hapus Barang
exports.deleteBarang = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM barang WHERE id_barang=?", [id], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Barang berhasil dihapus" });
  });
};
