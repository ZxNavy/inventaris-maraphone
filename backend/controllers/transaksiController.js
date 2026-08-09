const db = require("../config/db");

function ensureBarangKeluarColumns() {
  const columns = [
    { name: "nama_penjual", query: "ALTER TABLE barang_keluar ADD COLUMN nama_penjual VARCHAR(100) DEFAULT NULL" },
    { name: "kategori", query: "ALTER TABLE barang_keluar ADD COLUMN kategori VARCHAR(50) DEFAULT NULL" },
    { name: "warna", query: "ALTER TABLE barang_keluar ADD COLUMN warna VARCHAR(50) DEFAULT NULL" },
    { name: "tanggal_penjualan", query: "ALTER TABLE barang_keluar ADD COLUMN tanggal_penjualan DATE DEFAULT NULL" },
    { name: "harga_penjualan", query: "ALTER TABLE barang_keluar ADD COLUMN harga_penjualan DECIMAL(12,2) DEFAULT NULL" },
    { name: "metode_pembayaran", query: "ALTER TABLE barang_keluar ADD COLUMN metode_pembayaran VARCHAR(100) DEFAULT NULL" },
    { name: "dp", query: "ALTER TABLE barang_keluar ADD COLUMN dp DECIMAL(12,2) DEFAULT NULL" },
    { name: "nominal_kredit", query: "ALTER TABLE barang_keluar ADD COLUMN nominal_kredit DECIMAL(12,2) DEFAULT NULL" },
    { name: "split_payment", query: "ALTER TABLE barang_keluar ADD COLUMN split_payment VARCHAR(100) DEFAULT NULL" },
  ];

  columns.forEach((column) => {
    db.query(`SHOW COLUMNS FROM barang_keluar LIKE '${column.name}'`, (err, results) => {
      if (err) {
        console.error(`Gagal memeriksa kolom ${column.name} barang_keluar:`, err);
        return;
      }

      if (results.length === 0) {
        db.query(column.query, (alterErr) => {
          if (alterErr) {
            console.error(`Gagal menambahkan kolom ${column.name} barang_keluar:`, alterErr);
          }
        });
      }
    });
  });
}

ensureBarangKeluarColumns();

// ➕ BARANG MASUK
exports.barangMasuk = (req, res) => {
  const { id_barang, jumlah } = req.body;

  db.query(
    "INSERT INTO barang_masuk (id_barang, jumlah, tanggal) VALUES (?, ?, CURDATE())",
    [id_barang, jumlah],
    (err) => {
      if (err) return res.status(500).json(err);

      db.query(
        "UPDATE barang SET stok = stok + ? WHERE id_barang = ?",
        [jumlah, id_barang],
        (err2) => {
          if (err2) return res.status(500).json(err2);

          res.json({ message: "Barang masuk berhasil, stok bertambah" });
        }
      );
    }
  );
};

exports.barangMasukHistory = (req, res) => {
  const sql = `
    SELECT bm.id_masuk, bm.id_barang, b.nama_barang, bm.jumlah, bm.tanggal
    FROM barang_masuk bm
    JOIN barang b ON bm.id_barang = b.id_barang
    ORDER BY bm.id_masuk DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
};

exports.hapusBarangMasuk = (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT id_barang, jumlah FROM barang_masuk WHERE id_masuk = ?",
    [id],
    (err, results) => {
      if (err) return res.status(500).json(err);
      if (results.length === 0) {
        return res.status(404).json({ message: "Transaksi barang masuk tidak ditemukan" });
      }

      const { id_barang, jumlah } = results[0];

      db.query(
        "SELECT stok FROM barang WHERE id_barang = ?",
        [id_barang],
        (err2, stokResults) => {
          if (err2) return res.status(500).json(err2);
          if (stokResults.length === 0) {
            return res.status(404).json({ message: "Barang tidak ditemukan" });
          }

          const stok = stokResults[0].stok;
          if (stok < jumlah) {
            return res.status(400).json({
              message: "Tidak dapat menghapus transaksi masuk karena stok saat ini kurang.",
            });
          }

          db.query(
            "DELETE FROM barang_masuk WHERE id_masuk = ?",
            [id],
            (err3) => {
              if (err3) return res.status(500).json(err3);

              db.query(
                "UPDATE barang SET stok = stok - ? WHERE id_barang = ?",
                [jumlah, id_barang],
                (err4) => {
                  if (err4) return res.status(500).json(err4);
                  res.json({ message: "Transaksi barang masuk dihapus dan stok dikurangi." });
                }
              );
            }
          );
        }
      );
    }
  );
};

// ➖ BARANG KELUAR
exports.barangKeluar = (req, res) => {
  const {
    id_barang,
    jumlah,
    nama_penjual,
    kategori,
    warna,
    tanggal_penjualan,
    harga_penjualan,
    metode_pembayaran,
    dp,
    nominal_kredit,
    split_payment,
  } = req.body;

  db.query(
    "SELECT stok FROM barang WHERE id_barang = ?",
    [id_barang],
    (err, results) => {
      if (err) return res.status(500).json(err);

      if (results.length === 0) {
        return res.status(404).json({ message: "Barang tidak ditemukan" });
      }

      const stok = results[0].stok;

      if (stok < jumlah) {
        return res.status(400).json({ message: "Stok tidak cukup" });
      }

      const tanggal = tanggal_penjualan || new Date().toISOString().slice(0, 10);
      const harga = harga_penjualan !== undefined && harga_penjualan !== '' ? harga_penjualan : null;
      const dpValue = dp !== undefined && dp !== '' ? dp : null;
      const kreditValue = nominal_kredit !== undefined && nominal_kredit !== '' ? nominal_kredit : null;
      const splitValue = split_payment !== undefined && split_payment !== '' ? split_payment : null;

      db.query(
        "INSERT INTO barang_keluar (id_barang, jumlah, tanggal, nama_penjual, kategori, warna, tanggal_penjualan, harga_penjualan, metode_pembayaran, dp, nominal_kredit, split_payment) VALUES (?, ?, CURDATE(), ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [id_barang, jumlah, nama_penjual || null, kategori || null, warna || null, tanggal, harga, metode_pembayaran || null, dpValue, kreditValue, splitValue],
        (err2) => {
          if (err2) return res.status(500).json(err2);

          db.query(
            "UPDATE barang SET stok = stok - ? WHERE id_barang = ?",
            [jumlah, id_barang],
            (err3) => {
              if (err3) return res.status(500).json(err3);

              res.json({ message: "Barang keluar berhasil, stok berkurang" });
            }
          );
        }
      );
    }
  );
};

exports.barangKeluarHistory = (req, res) => {
  const sql = `
    SELECT bk.id_keluar, bk.id_barang, b.nama_barang, bk.jumlah, bk.tanggal, bk.nama_penjual, bk.kategori, bk.warna, bk.tanggal_penjualan, bk.harga_penjualan, bk.metode_pembayaran, bk.dp, bk.nominal_kredit, bk.split_payment
    FROM barang_keluar bk
    JOIN barang b ON bk.id_barang = b.id_barang
    ORDER BY bk.id_keluar DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
};

exports.hapusBarangKeluar = (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT id_barang, jumlah FROM barang_keluar WHERE id_keluar = ?",
    [id],
    (err, results) => {
      if (err) return res.status(500).json(err);
      if (results.length === 0) {
        return res.status(404).json({ message: "Transaksi barang keluar tidak ditemukan" });
      }

      const { id_barang, jumlah } = results[0];

      db.query(
        "DELETE FROM barang_keluar WHERE id_keluar = ?",
        [id],
        (err2) => {
          if (err2) return res.status(500).json(err2);

          db.query(
            "UPDATE barang SET stok = stok + ? WHERE id_barang = ?",
            [jumlah, id_barang],
            (err3) => {
              if (err3) return res.status(500).json(err3);
              res.json({ message: "Transaksi barang keluar dihapus dan stok dikembalikan." });
            }
          );
        }
      );
    }
  );
};
