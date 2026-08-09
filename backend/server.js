const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const barangRoutes = require("./routes/barangRoutes");
app.use("/api/barang", barangRoutes);

const transaksiRoutes = require("./routes/transaksiRoutes");
app.use("/api/transaksi", transaksiRoutes);

const laporanRoutes = require("./routes/laporanRoutes");
app.use("/api/laporan", laporanRoutes);

app.get("/", (req, res) => {
  res.send("API Inventaris Berjalan...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running di port ${PORT}`);
});
