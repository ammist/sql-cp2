# SQL Playground

A browser-based SQL learning tool backed by a local Node/Express server and a persistent SQLite database.

## Features

- Write and run SQL queries against an in-memory SQLite database
- Pre-loaded sample data across three tables: `products`, `product_tag`, and `orders`
- Four guided challenges to practice filtering, joining, and querying
- Schema reference sidebar
- Keyboard shortcut: `Cmd/Ctrl + Enter` to run a query

## Files

- `index.html` — page structure
- `style.css` — styles and color theme
- `script.js` — query execution and UI logic
- `server.js` — Express server and SQLite database
- `package.json` — Node dependencies

## Usage

```bash
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000) in a browser.

Data is stored in `playground.db` and persists between server restarts. The database is seeded automatically on first run.

## Credits

Coded with Claude in VS Code for an in-class demo of SQL.  Feel free to re-use and modify.  