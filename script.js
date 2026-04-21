let db = null;

const challenges = [
  "SELECT *\nFROM products\nWHERE price < 40;",
  "SELECT *\nFROM products\nWHERE category = 'food';",
  "SELECT p.*\nFROM products p, product_tag pt\nWHERE p.id = pt.product_id\nAND pt.tag = 'snack';",
  "SELECT DISTINCT tag\nFROM product_tag\nWHERE product_id IN (\n  SELECT product_id FROM product_tag WHERE tag = 'snack'\n)\n  AND tag != 'snack';",
  "SELECT o.*\nFROM orders o\nJOIN products p ON o.product_id = p.id\nWHERE p.name = 'Dark Chocolate Bar';"
];

function viewTable(name) {
  const editor = document.getElementById('sql-editor');
  editor.value = `SELECT * FROM ${name};`;
  runQuery();
}

function loadChallenge(i) {
  document.getElementById('sql-editor').value = challenges[i];
  document.getElementById('results-inner').innerHTML = '<div class="empty-state">Click Run query to execute</div>';
  document.getElementById('row-count').textContent = '';
}

async function initDB() {
  const SQL = await initSqlJs({ locateFile: f => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.2/${f}` });
  db = new SQL.Database();

  db.run(`CREATE TABLE products (
    id INTEGER PRIMARY KEY,
    name TEXT,
    price REAL,
    category TEXT,
    image_url TEXT
  );`);

  db.run(`CREATE TABLE product_tag (product_id INTEGER, tag TEXT);`);

  db.run(`CREATE TABLE orders (
    id INTEGER PRIMARY KEY,
    product_id INTEGER,
    quantity INTEGER,
    date TEXT,
    customer_name TEXT
  );`);

  const products = [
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
  ];
  products.forEach(p => db.run(`INSERT INTO products VALUES (?,?,?,?,?)`, p));

  const tags = [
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
  ];
  tags.forEach(t => db.run(`INSERT INTO product_tag VALUES (?,?)`, t));

  const orders = [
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
  ];
  orders.forEach(o => db.run(`INSERT INTO orders VALUES (?,?,?,?,?)`, o));

  document.getElementById('db-status').textContent = 'DB ready';
  document.getElementById('run-btn').disabled = false;
  document.getElementById('status').textContent = 'Ready';
}

function runQuery() {
  const sql = document.getElementById('sql-editor').value.trim();
  if (!sql || !db) return;
  const inner = document.getElementById('results-inner');
  const rowCount = document.getElementById('row-count');
  document.getElementById('status').textContent = 'Running...';
  try {
    const results = db.exec(sql);
    if (!results.length) {
      inner.innerHTML = '<div class="empty-state">Query ran successfully — no rows returned</div>';
      rowCount.textContent = '';
      document.getElementById('status').textContent = 'Done';
      return;
    }
    const {columns, values} = results[0];
    let html = '<table class="res"><thead><tr>' + columns.map(c=>`<th>${c}</th>`).join('') + '</tr></thead><tbody>';
    values.forEach(row => {
      html += '<tr>' + row.map(v => `<td>${v === null ? '<span style="color:var(--color-text-tertiary)">NULL</span>' : v}</td>`).join('') + '</tr>';
    });
    html += '</tbody></table>';
    inner.innerHTML = html;
    rowCount.textContent = values.length + ' row' + (values.length !== 1 ? 's' : '');
    document.getElementById('status').textContent = 'Done';
  } catch(e) {
    inner.innerHTML = `<div class="error-msg">${e.message}</div>`;
    rowCount.textContent = '';
    document.getElementById('status').textContent = 'Error';
  }
}

document.getElementById('run-btn').disabled = true;
document.getElementById('status').textContent = 'Loading database...';
initDB().catch(() => {
  document.getElementById('db-status').textContent = 'Error';
  document.getElementById('status').textContent = 'Failed to load';
});

document.getElementById('sql-editor').addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); runQuery(); }
  if (e.key === 'Tab') { e.preventDefault(); const t = e.target; const s = t.selectionStart; t.value = t.value.slice(0,s)+'  '+t.value.slice(t.selectionEnd); t.selectionStart = t.selectionEnd = s+2; }
});
