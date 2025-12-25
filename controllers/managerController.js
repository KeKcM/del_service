const pool = require('../config/database');

// Статистика для дашборда менеджера
exports.getDashboardStats = async(req, res) => {
    try {
        // Получаем все счетчики за один запрос
        const statsResult = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM orders) as total_orders,
                (SELECT COUNT(*) FROM couriers WHERE employment_status = 'свободен') as active_couriers,
                (SELECT COUNT(*) FROM clients) as total_clients,
                (SELECT COUNT(*) FROM products) as total_products,
                (SELECT COALESCE(SUM(products_total + delivery_price), 0) FROM orders 
                 WHERE DATE(order_date) = CURRENT_DATE) as today_revenue,
                (SELECT COUNT(*) FROM orders WHERE DATE(order_date) = CURRENT_DATE) as today_orders
        `);

        res.json({
            success: true,
            stats: statsResult.rows[0]
        });
    } catch (error) {
        console.error('Ошибка получения статистики:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};

// Назначение курьера на заказ
exports.assignCourier = async(req, res) => {
    const { orderId, courierId } = req.body;

    try {
        // Проверяем существование заказа и курьера
        const orderCheck = await pool.query(
            'SELECT id FROM orders WHERE id = $1', [orderId]
        );

        const courierCheck = await pool.query(
            'SELECT id FROM couriers WHERE id = $1', [courierId]
        );

        if (orderCheck.rows.length === 0) {
            return res.json({
                success: false,
                message: 'Заказ не найден'
            });
        }

        if (courierCheck.rows.length === 0) {
            return res.json({
                success: false,
                message: 'Курьер не найден'
            });
        }

        // Обновляем заказ
        await pool.query(
            'UPDATE orders SET courier_id = $1, status_id = 3 WHERE id = $2', [courierId, orderId]
        );

        // Обновляем статус курьера
        await pool.query(
            'UPDATE couriers SET employment_status = $1 WHERE id = $2', ['занят', courierId]
        );

        res.json({
            success: true,
            message: 'Курьер успешно назначен на заказ'
        });
    } catch (error) {
        console.error('Ошибка назначения курьера:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};