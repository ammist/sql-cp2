const challenges = [
  "SELECT *\nFROM products\nWHERE price < 40;",
  "SELECT *\nFROM products\nWHERE category = 'food';",
  "SELECT p.*\nFROM products p, product_tag pt\nWHERE p.id = pt.product_id\nAND pt.tag = 'snack';",
  "SELECT DISTINCT tag\nFROM product_tag\nWHERE product_id IN (\n  SELECT product_id FROM product_tag WHERE tag = 'snack'\n)\n  AND tag != 'snack';",
  "SELECT o.*\nFROM orders o\nJOIN products p ON o.product_id = p.id\nWHERE p.name = 'Dark Chocolate Bar';"
];

function viewTable(name) {
  document.getElementById('sql-editor').value = `SELECT * FROM ${name};`;
  runQuery();
}

function loadChallenge(i) {
  document.getElementById('sql-editor').value = challenges[i];
  document.getElementById('results-inner').innerHTML = '<div class="empty-state">Click Run query to execute</div>';
  document.getElementById('row-count').textContent = '';
}

function renderResults(columns, values) {
  const inner = document.getElementById('results-inner');
  const rowCount = document.getElementById('row-count');

  if (!columns.length) {
    inner.innerHTML = '<div class="empty-state">Query ran successfully — no rows returned</div>';
    rowCount.textContent = '';
    return;
  }

  let html = '<table class="res"><thead><tr>' + columns.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>';
  values.forEach(row => {
    html += '<tr>' + row.map(v => `<td>${v === null ? '<span style="color:var(--color-text-tertiary)">NULL</span>' : v}</td>`).join('') + '</tr>';
  });
  html += '</tbody></table>';
  inner.innerHTML = html;
  rowCount.textContent = values.length + ' row' + (values.length !== 1 ? 's' : '');
}

async function runQuery() {
  const sql = document.getElementById('sql-editor').value.trim();
  if (!sql) return;
  const inner = document.getElementById('results-inner');
  const rowCount = document.getElementById('row-count');
  document.getElementById('status').textContent = 'Running...';
  try {
    const res = await fetch('/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sql })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    renderResults(data.columns, data.values);
    document.getElementById('status').textContent = 'Done';
  } catch (e) {
    inner.innerHTML = `<div class="error-msg">${e.message}</div>`;
    rowCount.textContent = '';
    document.getElementById('status').textContent = 'Error';
  }
}

async function init() {
  try {
    const res = await fetch('/health');
    if (!res.ok) throw new Error();
    document.getElementById('db-status').textContent = 'DB ready';
    document.getElementById('run-btn').disabled = false;
    document.getElementById('status').textContent = 'Ready';
  } catch {
    document.getElementById('db-status').textContent = 'Error';
    document.getElementById('status').textContent = 'Could not connect to server';
  }
}

document.getElementById('run-btn').disabled = true;
document.getElementById('status').textContent = 'Connecting...';
init();

document.getElementById('sql-editor').addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); runQuery(); }
  if (e.key === 'Tab') { e.preventDefault(); const t = e.target; const s = t.selectionStart; t.value = t.value.slice(0,s)+'  '+t.value.slice(t.selectionEnd); t.selectionStart = t.selectionEnd = s+2; }
});
