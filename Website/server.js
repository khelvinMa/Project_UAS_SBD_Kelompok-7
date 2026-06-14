const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const uploadDir = path.join(__dirname, 'public', 'uploads', 'menu');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

// MySQL connection
const db = mysql.createConnection({
    host: "localhost",
    user: "Khelvin",
    password: "Khelvin123",
    database: "martabak_yapora"
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }

    console.log('Database connected!');
});


// Login
app.post('/loginUser', (req, res) => {
    const { username, password } = req.body;

    if (username === 'admin' && password === 'admin') {
        res.status(200).send('Login Success');
    } else {
        res.status(401).send('Username atau Password Salah');
    }
});

// Add Feedback
app.post('/addFeedback', (req, res) => {
    const { name, feedback_type, text_area } = req.body;
    const sql = 'INSERT INTO feedback (name, feedback_type, text_area) VALUES (?, ?, ?)';
    db.query(sql, [name, feedback_type, text_area], (err, result) => {
        if (err) {
            res.send(err);
            return;
        }
        res.send('Feedback Added');
    });
});


// Read Feedback
app.get('/feedback', (req, res) => {
    db.query('SELECT * FROM feedback', (err, results) => {
        if (err) {
            res.send(err);
            return;
        }
        res.json(results);
    });
});

// Menu CRUD
app.get('/menu', (req, res) => {
    db.query('SELECT product_id, nama_product, harga, gambar FROM products', (err, results) => {
        if (err) {
            res.send(err);
            return;
        }
        res.json(results);
    });
});

app.post('/menu', upload.single('image'), (req, res) => {
    const { nama_product, harga } = req.body;
    const gambar = req.file ? `/uploads/menu/${req.file.filename}` : null;
    const sql = 'INSERT INTO products (nama_product, harga, gambar) VALUES (?, ?, ?)';
    db.query(sql, [nama_product, harga, gambar], (err, result) => {
        if (err) {
            res.send(err);
            return;
        }
        res.send('Menu Added');
    });
});

app.put('/menu/:id', upload.single('image'), (req, res) => {
    const { nama_product, harga } = req.body;
    const id = req.params.id;
    const fields = [nama_product, harga];
    let sql = 'UPDATE products SET nama_product = ?, harga = ?';

    if (req.file) {
        const gambar = `/uploads/menu/${req.file.filename}`;
        sql += ', gambar = ?';
        fields.push(gambar);
    }

    sql += ' WHERE product_id = ?';
    fields.push(id);

    db.query(sql, fields, (err, result) => {
        if (err) {
            res.send(err);
            return;
        }
        res.send('Menu Updated');
    });
});

app.delete('/menu/:id', (req, res) => {
    const id = req.params.id;
    const sql = 'DELETE FROM products WHERE product_id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            res.send(err);
            return;
        }
        res.send('Menu Deleted');
    });
});

// feedback
app.get('/feedback', (req, res) => {
    db.query('SELECT feedback_id, name, feedback_type, text_area FROM feedback', (err, results) => {
        if (err) {
            res.send(err);
            return;
        }
        res.json(results);
    });
});

// Start server
app.listen(3000, () => {
    console.log('Server running on port 3000');
});