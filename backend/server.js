// backend/server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

// Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', // Change to your MySQL user
    password: 'root', // Change to your MySQL password
    database: 'food_delivery_db'
});

db.connect(err => {
    if (err) console.error('Database connection failed:', err);
    else console.log('MySQL Connected...');
});

// --- API ROUTES ---

// 1. Get All Restaurants
app.get('/api/restaurants', (req, res) => {
    db.query('SELECT * FROM Restaurants', (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 2. Get Menu for a Restaurant
app.get('/api/restaurants/:id/menu', (req, res) => {
    const query = 'SELECT * FROM Food WHERE restaurant_id = ?';
    db.query(query, [req.params.id], (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// 3. Simple Login (Mock Auth for demo)
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    // In production, verify against DB and use bcrypt
    const token = jwt.sign({ email }, 'secret_key', { expiresIn: '1h' });
    res.json({ success: true, token });
});

// backend/server.js

// POST: Place a new order
app.post('/api/orders', (req, res) => {
    const { user_id, restaurant_id, total_price, items } = req.body;

    // 1. Validation
    if (!items || items.length === 0) {
        return res.status(400).json({ message: "Cart is empty" });
    }

    // 2. Insert into Orders Table
    const query = `
        INSERT INTO Orders (user_id, restaurant_id, total_price, status, order_time) 
        VALUES (?, ?, ?, 'Pending', NOW())
    `;

    db.query(query, [user_id, restaurant_id, total_price], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ message: "Database error" });
        }
        
        // Return the new Order ID so the frontend can track it
        res.status(201).json({ 
            message: "Order placed successfully!", 
            order_id: result.insertId 
        });
    });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));