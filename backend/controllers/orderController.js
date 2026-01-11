const db = require('../config/db');

exports.createOrder = async (req, res) => {
    const { restaurant_id, total_price, items } = req.body;
    const user_id = req.user.user_id;

    const query = "INSERT INTO Orders (user_id, restaurant_id, total_price) VALUES (?, ?, ?)";
    db.query(query, [user_id, restaurant_id, total_price], (err, result) => {
        if (err) return res.status(500).json(err);
        res.status(201).json({ message: "Order placed", orderId: result.insertId });
    });
};