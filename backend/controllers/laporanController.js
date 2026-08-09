const db = require("../config/db");

function getPeriodeFilter(periode) {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);

  switch (periode) {
    case "hari":
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      break;
    case "minggu":
      const day = start.getDay();
      const diff = day === 0 ? -6 : 1 - day;
      start.setDate(start.getDate() + diff);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      break;
    case "tahun":
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(11, 31);
      end.setHours(23, 59, 59, 999);
      break;
    case "bulan":
    default:
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(end.getMonth() + 1, 0);
      end.setHours(23, 59, 59, 999);
      break;
  }

  return {
    start: start.toISOString().slice(0, 19).replace('T', ' '),
    end: end.toISOString().slice(0, 19).replace('T', ' '),
  };
}

// 📊 LAPORAN INVENTARIS + LABA
exports.getLaporan = (req, res) => {
  const periode = (req.query.periode || "bulan").toString().toLowerCase();
  const brand = (req.query.brand || "").toString().trim().toLowerCase();
  const payment = (req.query.payment || "").toString().trim().toLowerCase();
  const promotor = (req.query.promotor || "").toString().trim();
  const kategori = (req.query.kategori || "").toString().trim().toLowerCase();
  const { start, end } = getPeriodeFilter(periode);

  let sql = `
    SELECT 
      b.nama_barang,
      b.brand,
      b.kategori,
      COALESCE(bk.nama_penjual, '-') AS nama_promotor,
      bk.tanggal_penjualan AS tanggal_terjual,
      bk.jumlah AS jumlah_terjual,
      bk.harga_penjualan AS harga_terjual,
      bk.nominal_kredit,
      (COALESCE(bk.harga_penjualan, COALESCE(b.harga_jual, 0)) - COALESCE(b.harga_modal, 0)) * bk.jumlah AS laba,
      bk.metode_pembayaran,
      bk.dp,
      bk.split_payment
    FROM barang b
    LEFT JOIN barang_keluar bk ON b.id_barang = bk.id_barang
    WHERE bk.tanggal_penjualan IS NOT NULL AND bk.tanggal_penjualan BETWEEN ? AND ?
  `;

  const params = [start, end];

  if (brand) {
    sql += ` AND LOWER(b.brand) = ?`;
    params.push(brand);
  }

  if (payment) {
    sql += ` AND LOWER(bk.metode_pembayaran) = ?`;
    params.push(payment);
  }

  if (promotor) {
    sql += ` AND COALESCE(bk.nama_penjual, '') LIKE ?`;
    params.push(`%${promotor}%`);
  }

  if (kategori) {
    sql += ` AND LOWER(b.kategori) = ?`;
    params.push(kategori);
  }

  sql += ` ORDER BY bk.tanggal_penjualan DESC, b.nama_barang ASC`;

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
};
