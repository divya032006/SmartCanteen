const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "canteen.db");
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT
    )
  `);

  const stmt = db.prepare("INSERT INTO menu_items (name, price, description) VALUES (?, ?, ?)");
  stmt.run("Veg Sandwich", 40, "Fresh veggies with butter and chutney");
  stmt.run("Paneer Roll", 60, "Paneer tikka wrapped in roti");
  stmt.run("Masala Dosa", 70, "Crispy dosa stuffed with potato masala");
  stmt.run("Cold Coffee", 50, "Chilled coffee with cream");
  stmt.run("Samosa", 20, "Crispy fried samosa with chutney");
  stmt.finalize();

  console.log("✅ Sample menu inserted!");
});

db.close();