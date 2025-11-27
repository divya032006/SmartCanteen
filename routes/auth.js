const express = require("express");
const bcrypt = require("bcryptjs");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const router = express.Router();

// Always resolve full path to DB
const dbPath = path.join(__dirname, "..", "canteen.db");
console.log("📂 Using DB Path:", dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
  } else {
    console.log("✅ Connected to SQLite");
  }
});
db.all("SELECT name FROM sqlite_master WHERE type='table'", [], (err, rows) => {
  if (err) console.error("❌ Error checking tables:", err.message);
  else console.log("📋 Tables in DB:", rows);
});
db.get(
  "SELECT name FROM sqlite_master WHERE type='table' AND name='users';",
  (err, row) => {
    if (err) {
      console.error("❌ Error checking users table:", err.message);
    } else if (row) {
      console.log("✅ 'users' table exists!");
    } else {
      console.log("⚠️ 'users' table does NOT exist in this database!");
    }
  }
);


// ✅ Signup
router.post("/signup", (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  db.get(
    "SELECT * FROM users WHERE username = ? OR email = ?",
    [username, email],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });

      if (row) {
        return res
          .status(400)
          .json({ error: "User already exists. Please login!" });
      }

      const hashedPassword = bcrypt.hashSync(password, 10);

      db.run(
        "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
        [username, email, hashedPassword],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          res.json({ success: true, message: "Signup successful! Please login." });
        }
      );
    }
  );
});

// ✅ Login
router.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });

    if (!user) {
      return res.status(400).json({ error: "User not found!" });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid password!" });
    }

    res.json({ success: true, message: "Login successful!" , userId : user.id});
  });
});

module.exports = router;
