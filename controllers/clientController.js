const pool = require('../config/database');

exports.getProducts = async(req, res) => {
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
            message: 'Ошибка сервера'
        });
    }
};

exports.getCart = async(req, res) => {
    const { clientId } = req.params;

    try {
        // Проверяем существование клиента
        const clientCheck = await pool.query(
            'SELECT id FROM clients WHERE id = $1', [clientId]
        );

        if (clientCheck.rows.length === 0) {
            return res.json({
                success: false,
                message: 'Клиент не найден'
            });
        }

        const result = await pool.query(`
            SELECT 
                ci.id,
                ci.product_id,
                p.product_name,
                p.base_price,
                ci.quantity,
                (p.base_price * ci.quantity) as total_price
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.id
            WHERE ci.client_id = $1
            ORDER BY ci.added_at DESC
        `, [clientId]);

        res.json({
            success: true,
            cart: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения корзины:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};

exports.addToCart = async(req, res) => {
    const { clientId, productId, quantity = 1 } = req.body;

    try {
        // Проверяем существование клиента и товара
        const clientCheck = await pool.query(
            'SELECT id FROM clients WHERE id = $1', [clientId]
        );

        const productCheck = await pool.query(
            'SELECT id FROM products WHERE id = $1', [productId]
        );

        if (clientCheck.rows.length === 0) {
            return res.json({
                success: false,
                message: 'Клиент не найден'
            });
        }

        if (productCheck.rows.length === 0) {
            return res.json({
                success: false,
                message: 'Товар не найден'
            });
        }

        // Проверяем, есть ли уже такой товар в корзине
        const existingItem = await pool.query(
            'SELECT * FROM cart_items WHERE client_id = $1 AND product_id = $2', [clientId, productId]
        );

        if (existingItem.rows.length > 0) {
            // Обновляем количество
            await pool.query(
                'UPDATE cart_items SET quantity = quantity + $1 WHERE client_id = $2 AND product_id = $3', [quantity, clientId, productId]
            );
        } else {
            // Добавляем новый товар
            await pool.query(
                'INSERT INTO cart_items (client_id, product_id, quantity) VALUES ($1, $2, $3)', [clientId, productId, quantity]
            );
        }

        res.json({
            success: true,
            message: 'Товар добавлен в корзину'
        });
    } catch (error) {
        console.error('Ошибка добавления в корзину:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};

exports.getClientOrders = async(req, res) => {
    const { clientId } = req.params;

    try {
        const result = await pool.query(`
            SELECT 
                o.id,
                o.order_date,
                s.status as order_status,
                o.products_total,
                o.delivery_price,
                (o.products_total + o.delivery_price) as total_amount,
                o.delivery_address,
                cou.first_name || ' ' || cou.last_name as courier_name
            FROM orders o
            JOIN status s ON o.status_id = s.id
            LEFT JOIN couriers cou ON o.courier_id = cou.id
            WHERE o.client_id = $1
            ORDER BY o.order_date DESC
        `, [clientId]);

        res.json({
            success: true,
            orders: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения заказов клиента:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};