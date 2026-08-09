const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const laporanController = require("../controllers/laporanController");

router.use(authMiddleware);
router.get("/", laporanController.getLaporan);

module.exports = router;
