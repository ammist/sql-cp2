const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const db = new Database('playground.db');

app.use(express.json());
app.use(express.static(path.join(__dirname)));

function seed() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      name TEXT,
      price REAL,
      category TEXT,
      image_url TEXT
    );

    CREATE TABLE IF NOT EXISTS product_tag (
      product_id INTEGER,
      tag TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY,
      product_id INTEGER,
      quantity INTEGER,
      date TEXT,
      customer_name TEXT
    );
  `);

  const count = db.prepare('SELECT COUNT(*) as n FROM products').get().n;
  if (count > 0) return;

  const insertProduct = db.prepare('INSERT INTO products VALUES (?,?,?,?,?)');
  const insertTag = db.prepare('INSERT INTO product_tag VALUES (?,?)');
  const insertOrder = db.prepare('INSERT INTO orders VALUES (?,?,?,?,?)');

  db.transaction(() => {
    [
      [1,'Granola Bar',2.99,'food','https://example.com/img/granola.jpg'],
      [2,'Trail Mix',5.49,'food','https://example.com/img/trailmix.jpg'],
      [3,'Rice Cakes',3.49,'food','https://example.com/img/ricecakes.jpg'],
      [4,'Pretzels',1.99,'food','https://example.com/img/pretzels.jpg'],
      [5,'Dark Chocolate Bar',4.29,'food','https://example.com/img/chocolate.jpg'],
      [6,'Sparkling Water 6pk',7.99,'beverage','https://example.com/img/sparkling.jpg'],
      [7,'Cold Brew Coffee',3.79,'beverage','https://example.com/img/coldbrew.jpg'],
      [8,'Green Tea Box',6.49,'beverage','https://example.com/img/greentea.jpg'],
      [9,'Wireless Earbuds',49.99,'electronics','https://example.com/img/earbuds.jpg'],
      [10,'Phone Stand',12.99,'electronics','https://example.com/img/phonestand.jpg'],
      [11,'USB-C Hub',34.99,'electronics','https://example.com/img/usbhub.jpg'],
      [12,'Laptop Sleeve',24.99,'accessories','https://example.com/img/sleeve.jpg'],
      [13,'Tote Bag',18.50,'accessories','https://example.com/img/tote.jpg'],
      [14,'Reusable Straw Set',9.99,'accessories','https://example.com/img/straws.jpg'],
      [15,'Protein Bar',2.49,'food','https://example.com/img/proteinbar.jpg'],
    ].forEach(p => insertProduct.run(p));

    [
      [1,'snack'],[1,'portable'],[1,'organic'],
      [2,'snack'],[2,'portable'],[2,'healthy'],
      [3,'snack'],[3,'low-calorie'],[3,'gluten-free'],
      [4,'snack'],[4,'salty'],
      [5,'snack'],[5,'gift'],[5,'vegan'],
      [6,'beverage'],[6,'sparkling'],[6,'hydration'],
      [7,'beverage'],[7,'caffeinated'],
      [8,'beverage'],[8,'organic'],[8,'caffeinated'],
      [9,'tech'],[9,'gift'],[9,'wireless'],
      [10,'tech'],[10,'portable'],
      [11,'tech'],[11,'portable'],
      [12,'portable'],[12,'gift'],
      [13,'reusable'],[13,'eco'],
      [14,'reusable'],[14,'eco'],[14,'portable'],
      [15,'snack'],[15,'protein'],[15,'healthy'],
    ].forEach(t => insertTag.run(t));

    [
      [1,1,3,'2024-01-05','Alice Johnson'],
      [2,9,1,'2024-01-07','Bob Smith'],
      [3,2,2,'2024-01-08','Carol White'],
      [4,6,4,'2024-01-10','David Lee'],
      [5,11,1,'2024-01-11','Alice Johnson'],
      [6,5,5,'2024-01-12','Eve Brown'],
      [7,3,2,'2024-01-14','Frank Garcia'],
      [8,7,3,'2024-01-15','Grace Kim'],
      [9,12,1,'2024-01-16','Henry Park'],
      [10,4,6,'2024-01-18','Iris Chen'],
      [11,10,2,'2024-01-19','Bob Smith'],
      [12,1,4,'2024-01-20','Carol White'],
      [13,15,3,'2024-01-21','Jake Wilson'],
      [14,8,2,'2024-01-22','Alice Johnson'],
      [15,13,1,'2024-01-23','Lena Torres'],
      [16,9,1,'2024-01-24','Frank Garcia'],
      [17,6,3,'2024-01-25','David Lee'],
      [18,2,2,'2024-01-26','Iris Chen'],
      [19,14,2,'2024-01-27','Eve Brown'],
      [20,5,1,'2024-01-28','Grace Kim'],
    ].forEach(o => insertOrder.run(o));
  })();
}

seed();

app.get('/health', (req, res) => res.json({ ok: true }));

app.post('/query', (req, res) => {
  const { sql } = req.body;
  if (!sql || !sql.trim()) return res.status(400).json({ error: 'Empty query' });
  try {
    const stmt = db.prepare(sql.trim());
    if (stmt.reader) {
      const rows = stmt.all();
      const columns = stmt.columns().map(c => c.name);
      const values = rows.map(r => columns.map(c => r[c]));
      res.json({ columns, values });
    } else {
      const info = stmt.run();
      res.json({ columns: [], values: [], changes: info.changes });
    }
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`SQL Playground running at http://localhost:${PORT}`));
