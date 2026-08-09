const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const barangController = require("../controllers/barangController");

function restrictToAdmin(req, res, next) {
  if (req.user?.role === "promotor") {
    return res.status(403).json({ message: "Akses ditolak untuk role promotor" });
  }
  next();
}

router.use(authMiddleware);

// CRUD
router.post("/", restrictToAdmin, barangController.createBarang);
router.get("/", barangController.getAllBarang);
router.put("/:id", restrictToAdmin, barangController.updateBarang);
router.delete("/:id", restrictToAdmin, barangController.deleteBarang);

module.exports = router;
