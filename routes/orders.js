const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const router = express.Router();
const dbPath = path.join(__dirname, "..", "canteen.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error("DB error (orders.js):", err.message);
  else console.log("✅ Connected to SQLite (orders.js)");
});

// ✅ Place an order (Customer)
router.post("/", (req, res) => {
  const { customer_name, item_id, quantity } = req.body;

  if (!customer_name || !item_id || !quantity) {
    return res.status(400).json({ error: "All fields are required" });
  }

  db.run(
    `INSERT INTO orders (user_id, item_id, quantity) VALUES (?, ?, ?)`,
    [user_id, item_id, quantity],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, orderId: this.lastID });
    }
  );
});

// ✅ View all orders (Shopkeeper)
router.get("/", (req, res) => {
  db.all(
    `SELECT o.id, o.customer_name, m.name AS item, o.quantity, o.status, o.created_at
     FROM orders o
     JOIN menu m ON o.item_id = m.id
     ORDER BY o.created_at DESC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// ✅ Update order status (Shopkeeper)
router.put("/:id", (req, res) => {
  const { status } = req.body;
  db.run(
    `UPDATE orders SET status = ? WHERE id = ?`,
    [status, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, updated: this.changes });
    }
  );
});

module.exports = router;
