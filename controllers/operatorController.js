const pool = require('../config/database');
const bcrypt = require('bcrypt');

exports.getOrders = async(req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                o.id,
                o.order_date,
                c.first_name || ' ' || c.last_name as client_name,
                s.status as order_status,
                o.products_total,
                o.delivery_price,
                (o.products_total + o.delivery_price) as total_amount,
                cou.first_name || ' ' || cou.last_name as courier_name,
                o.delivery_address
            FROM orders o
            JOIN clients c ON o.client_id = c.id
            JOIN status s ON o.status_id = s.id
            LEFT JOIN couriers cou ON o.courier_id = cou.id
            ORDER BY o.order_date DESC
        `);

        res.json({
            success: true,
            orders: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения заказов:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};

exports.getClients = async(req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                id,
                first_name,
                last_name,
                patronymic,
                phone,
                email,
                address,
                discount_percent
            FROM clients
            ORDER BY last_name, first_name
        `);

        res.json({
            success: true,
            clients: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения клиентов:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};

exports.createClient = async(req, res) => {
    const { first_name, last_name, patronymic, phone, address, email, discount_percent = 0 } = req.body;

    try {
        // Проверяем, нет ли уже клиента с таким телефоном
        const existingClient = await pool.query(
            'SELECT id FROM clients WHERE phone = $1', [phone]
        );

        if (existingClient.rows.length > 0) {
            return res.json({
                success: false,
                message: 'Клиент с таким телефоном уже существует'
            });
        }

        const result = await pool.query(
            `INSERT INTO clients 
             (first_name, last_name, patronymic, phone, address, email, discount_percent) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) 
             RETURNING id`, [first_name, last_name, patronymic, phone, address, email, discount_percent]
        );

        // Создаем пользователя для клиента
        const clientId = result.rows[0].id;
        const login = `client${clientId}`;
        const passwordHash = await bcrypt.hash('password123', 10); // Пароль по умолчанию

        await pool.query(
            `INSERT INTO users (login, password_hash, client_id, is_active)
             VALUES ($1, $2, $3, true)`, [login, passwordHash, clientId]
        );

        res.json({
            success: true,
            message: 'Клиент создан успешно',
            clientId: clientId,
            login: login,
            defaultPassword: 'password123'
        });
    } catch (error) {
        console.error('Ошибка создания клиента:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};

// Получение статусов заказов
exports.getOrderStatuses = async(req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, status FROM status
        `);

        res.json({
            success: true,
            statuses: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения статусов:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};