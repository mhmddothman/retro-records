const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');

const app = express();
const port = 3000;

// Database (insecure: no auth, no sanitization)
const db = new sqlite3.Database('retro.db');

db.serialize(() => {
  db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT, password TEXT)");
  db.run("CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, name TEXT, price REAL, description TEXT)");
  db.run("INSERT OR IGNORE INTO products (id, name, price, description) VALUES (1,'Vinyl Classic',19.99,'Classic vinyl record'), (2,'Retro T-Shirt',14.99,'Retro styled T-shirt')");
});

// Config
app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// File upload (insecure: no validation)
const upload = multer({ dest: 'uploads/' });

// Routes
app.get('/', (req, res) => {
  db.all("SELECT * FROM products", (err, rows) => {
    res.render('index', { products: rows });
  });
});

// Insecure login (SQL injection possible)
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get(`SELECT * FROM users WHERE username='${username}' AND password='${password}'`, (err, row) => {
    if (row) {
      res.send("Welcome " + username + "! (Insecure login)");
    } else {
      res.send("Invalid credentials");
    }
  });
});

// Insecure file upload
app.post('/upload', upload.single('file'), (req, res) => {
  res.send("File uploaded to " + req.file.path);
});

app.listen(port, () => {
  console.log(`Retro Records running at http://localhost:${port}`);
});