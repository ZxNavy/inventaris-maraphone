const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const transaksiController = require("../controllers/transaksiController");

function restrictToAdmin(req, res, next) {
  if (req.user?.role === "promotor") {
    return res.status(403).json({ message: "Akses ditolak untuk role promotor" });
  }
  next();
}

router.use(authMiddleware);

router.post("/masuk", restrictToAdmin, transaksiController.barangMasuk);
router.get("/masuk", transaksiController.barangMasukHistory);
router.delete("/masuk/:id", restrictToAdmin, transaksiController.hapusBarangMasuk);
router.post("/keluar", restrictToAdmin, transaksiController.barangKeluar);
router.get("/keluar", transaksiController.barangKeluarHistory);
router.delete("/keluar/:id", restrictToAdmin, transaksiController.hapusBarangKeluar);

module.exports = router;
