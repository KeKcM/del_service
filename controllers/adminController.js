const pool = require('../config/database');

// Получение всех пользователей
exports.getAllUsers = async(req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                u.id,
                u.login,
                u.is_active,
                u.created_at,
                u.last_login,
                c.id as client_id,
                c.first_name as client_first_name,
                c.last_name as client_last_name,
                e.id as employee_id,
                e.position as employee_role,
                e.first_name as employee_first_name,
                e.last_name as employee_last_name,
                cou.id as courier_id,
                cou.first_name as courier_first_name,
                cou.last_name as courier_last_name
            FROM users u
            LEFT JOIN clients c ON u.client_id = c.id
            LEFT JOIN employees e ON u.employee_id = e.id
            LEFT JOIN couriers cou ON u.courier_id = cou.id
            ORDER BY u.created_at DESC
        `);

        res.json({
            success: true,
            users: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения пользователей:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера при получении пользователей'
        });
    }
};

// Получение всех сотрудников
exports.getAllEmployees = async(req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                id,
                first_name,
                last_name,
                patronymic,
                position,
                phone,
                email,
                hire_date,
                is_active
            FROM employees
            ORDER BY last_name, first_name
        `);

        res.json({
            success: true,
            employees: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения сотрудников:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера при получении сотрудников'
        });
    }
};

// Получение всех клиентов
exports.getAllClients = async(req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                id,
                first_name,
                last_name,
                patronymic,
                phone,
                address,
                email,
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
            message: 'Ошибка сервера при получении клиентов'
        });
    }
};

// Получение всех курьеров с телефонами
exports.getAllCouriers = async(req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                c.id,
                c.first_name,
                c.last_name,
                c.patronymic,
                c.employment_status,
                c.transport_type,
                array_to_string(array_agg(cp.phone_number), ', ') as phones
            FROM couriers c
            LEFT JOIN courier_phones cp ON c.id = cp.courier_id
            GROUP BY c.id, c.first_name, c.last_name, c.patronymic, 
                     c.employment_status, c.transport_type
            ORDER BY c.last_name, c.first_name
        `);

        res.json({
            success: true,
            couriers: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения курьеров:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера при получении курьеров'
        });
    }
};

// Получение всех товаров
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