const pool = require('../config/database');

exports.getAllProducts = async(req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                id,
                product_name,
                weight_kg,
                volume_m3,
                base_price
            FROM products
            ORDER BY product_name
        `);

        res.json({
            success: true,
            products: result.rows
        });

    } catch (error) {
        console.error('Ошибка получения товаров:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера при получении товаров'
        });
    }
};