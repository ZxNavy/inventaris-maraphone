const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function ensureUsersRoleColumn() {
  db.query("SHOW COLUMNS FROM users LIKE 'role'", (err, results) => {
    if (err) {
      console.error("Gagal memeriksa kolom role users:", err);
      return;
    }

    if (results.length === 0) {
      db.query("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'admin'", (alterErr) => {
        if (alterErr) {
          console.error("Gagal menambahkan kolom role users:", alterErr);
        }
      });
    }
  });
}

ensureUsersRoleColumn();

exports.register = async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username dan password wajib diisi" });
  }

  const normalizedRole = (role || "admin").toString().toLowerCase();
  if (!['admin', 'promotor'].includes(normalizedRole)) {
    return res.status(400).json({ message: "Role tidak valid" });
  }

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, results) => {
      if (err) return res.status(500).json(err);

      if (results.length > 0) {
        return res.status(409).json({ message: "Username sudah digunakan" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
        [username, hashedPassword, normalizedRole],
        (insertErr) => {
          if (insertErr) return res.status(500).json(insertErr);
          res.status(201).json({ message: "User berhasil dibuat" });
        }
      );
    }
  );
};

exports.login = (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, results) => {
      if (err) return res.status(500).json(err);

      if (results.length === 0) {
        return res.status(401).json({ message: "User tidak ditemukan" });
      }

      const user = results[0];
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({ message: "Password salah" });
      }

      const role = (user.role || "admin").toString().toLowerCase();
      const token = jwt.sign(
        { id: user.id, username: user.username, role },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        message: "Login berhasil",
        token,
        role,
      });
    }
  );
};