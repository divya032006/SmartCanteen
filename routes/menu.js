const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const router = express.Router();

// Resolve database path
const dbPath = path.join(__dirname, "..", "canteen.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ DB connection error:", err.message);
  } else {
    console.log("✅ Connected to SQLite (menu.js)");
  }
});

// ✅ Get all menu items (for customers)
router.get("/", (req, res) => {
  db.all("SELECT * FROM menu_items ", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ✅ Add new menu item (for shopkeeper/admin)
router.post("/", (req, res) => {
  const { name, price, description } = req.body;
  if (!name || !price) {
    return res.status(400).json({ error: "Name and price are required" });
  }

  db.run(
    "INSERT INTO menu_items (name, price, description) VALUES (?, ?, ?)",
    [name, price, description || ""],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, name, price, description });
    }
  );
});

// ✅ Update menu item
router.put("/:id", (req, res) => {
  const { name, price, description } = req.body;
  db.run(
    "UPDATE menu_items SET name=?, price=?, description=? WHERE id=?",
    [name, price, description, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// ✅ Delete menu item
router.delete("/:id", (req, res) => {
  db.run("DELETE FROM menu_items WHERE id=?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

module.exports = router;