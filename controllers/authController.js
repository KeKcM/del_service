const path = require('path');
const fs = require('fs');
const pool = require('../config/database');
const bcrypt = require('bcrypt');

exports.showLoginForm = (req, res) => {
    const filePath = path.join(__dirname, '../views/login.html');
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            console.error('Ошибка чтения файла:', err);
            res.status(500).send('Ошибка сервера');
            return;
        }
        res.send(html);
    });
};

exports.login = async(req, res) => {
    const { login, password } = req.body;

    try {
        // Ищем пользователя в БД с полной информацией из всех связанных таблиц
        const userResult = await pool.query(
            `SELECT 
                u.id as user_id,
                u.login,
                u.password_hash,
                u.is_active,
                u.created_at,
                u.client_id,
                u.employee_id,
                u.courier_id,
                
                -- Данные клиента
                c.id as client_db_id,
                c.first_name as client_first_name,
                c.last_name as client_last_name,
                c.patronymic as client_patronymic,
                c.phone as client_phone,
                c.email as client_email,
                c.address as client_address,
                c.discount_percent as client_discount,
                
                -- Данные сотрудника
                e.id as employee_db_id,
                e.first_name as employee_first_name,
                e.last_name as employee_last_name,
                e.patronymic as employee_patronymic,
                e.position as employee_role,
                e.phone as employee_phone,
                e.email as employee_email,
                e.hire_date as employee_hire_date,
                e.is_active as employee_is_active,
                
                -- Данные курьера
                co.id as courier_db_id,
                co.first_name as courier_first_name,
                co.last_name as courier_last_name,
                co.patronymic as courier_patronymic,
                co.employment_status as courier_status,
                co.transport_type as courier_transport
                
            FROM users u
            LEFT JOIN clients c ON u.client_id = c.id
            LEFT JOIN employees e ON u.employee_id = e.id
            LEFT JOIN couriers co ON u.courier_id = co.id
            WHERE u.login = $1`, [login]
        );

        if (userResult.rows.length === 0) {
            return res.json({
                success: false,
                message: 'Пользователь не найден'
            });
        }

        const user = userResult.rows[0];

        // Проверяем активность пользователя
        if (!user.is_active) {
            return res.json({
                success: false,
                message: 'Пользователь деактивирован'
            });
        }

        // Проверяем пароль через bcrypt
        let isValidPassword = false;
        try {
            isValidPassword = await bcrypt.compare(password, user.password_hash);
        } catch (bcryptError) {
            console.error('Ошибка проверки пароля bcrypt:', bcryptError);
            return res.json({
                success: false,
                message: 'Ошибка проверки пароля'
            });
        }

        if (!isValidPassword) {
            return res.json({
                success: false,
                message: 'Неверный пароль'
            });
        }

        // Определяем роль пользователя и dashboard на основе данных из БД
        let role = 'guest';
        let dashboard = '/guest-dashboard';
        let roleName = 'Гость';
        let firstName = '';
        let lastName = '';
        let patronymic = '';
        let additionalInfo = {};

        if (user.employee_id) {
            role = user.employee_role; // 'оператор', 'менеджер', 'администратор'
            firstName = user.employee_first_name || '';
            lastName = user.employee_last_name || '';
            patronymic = user.employee_patronymic || '';

            additionalInfo = {
                position: user.employee_role,
                phone: user.employee_phone,
                email: user.employee_email,
                hire_date: user.employee_hire_date,
                is_active: user.employee_is_active
            };

            switch (role) {
                case 'администратор':
                    dashboard = '/admin-dashboard';
                    roleName = 'Администратор';
                    break;
                case 'менеджер':
                    dashboard = '/manager-dashboard';
                    roleName = 'Менеджер';
                    break;
                case 'оператор':
                    dashboard = '/operator-dashboard';
                    roleName = 'Оператор';
                    break;
                default:
                    dashboard = '/operator-dashboard';
                    roleName = 'Сотрудник';
            }
        } else if (user.courier_id) {
            role = 'courier';
            dashboard = '/courier-dashboard';
            roleName = 'Курьер';
            firstName = user.courier_first_name || '';
            lastName = user.courier_last_name || '';
            patronymic = user.courier_patronymic || '';

            // Получаем телефоны курьера
            const phonesResult = await pool.query(
                'SELECT phone_number FROM courier_phones WHERE courier_id = $1', [user.courier_db_id]
            );

            additionalInfo = {
                status: user.courier_status,
                transport: user.courier_transport,
                phones: phonesResult.rows.map(p => p.phone_number)
            };
        } else if (user.client_id) {
            role = 'client';
            dashboard = '/client-dashboard';
            roleName = 'Клиент';
            firstName = user.client_first_name || '';
            lastName = user.client_last_name || '';
            patronymic = user.client_patronymic || '';

            additionalInfo = {
                phone: user.client_phone,
                email: user.client_email,
                address: user.client_address,
                discount: user.client_discount
            };
        }

        // Формируем полное имя
        const fullName = patronymic ?
            `${lastName} ${firstName} ${patronymic}` :
            `${lastName} ${firstName}`;

        // Получаем дату последнего входа (обновляем в БД)
        const now = new Date();
        await pool.query(
            'UPDATE users SET last_login = $1 WHERE id = $2', [now, user.user_id]
        );

        // Формируем ответ с информацией о редиректе
        res.json({
            success: true,
            message: 'Вход успешен!',
            redirectTo: dashboard,
            user: {
                id: user.user_id,
                login: user.login,
                role: role,
                roleName: roleName,
                dashboard: dashboard,
                client_id: user.client_id,
                employee_id: user.employee_id,
                courier_id: user.courier_id,
                first_name: firstName,
                last_name: lastName,
                patronymic: patronymic,
                full_name: fullName.trim(),
                created_at: user.created_at,
                last_login: now,
                additional_info: additionalInfo
            }
        });

    } catch (error) {
        console.error('Ошибка авторизации:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера при авторизации'
        });
    }
};

exports.getCurrentUser = async(req, res) => {
    const { userId } = req.query;

    try {
        const userResult = await pool.query(
            `SELECT 
                u.id,
                u.login,
                u.client_id,
                u.employee_id,
                u.courier_id,
                u.created_at,
                u.last_login,
                
                c.first_name as client_first_name,
                c.last_name as client_last_name,
                c.patronymic as client_patronymic,
                
                e.first_name as employee_first_name,
                e.last_name as employee_last_name,
                e.patronymic as employee_patronymic,
                e.position as employee_role,
                
                co.first_name as courier_first_name,
                co.last_name as courier_last_name,
                co.patronymic as courier_patronymic
                
             FROM users u
             LEFT JOIN clients c ON u.client_id = c.id
             LEFT JOIN employees e ON u.employee_id = e.id
             LEFT JOIN couriers co ON u.courier_id = co.id
             WHERE u.id = $1 AND u.is_active = true`, [userId]
        );

        if (userResult.rows.length === 0) {
            return res.json({
                success: false,
                message: 'Пользователь не найден'
            });
        }

        const user = userResult.rows[0];

        let role = 'guest';
        let roleName = 'Гость';
        let firstName = '';
        let lastName = '';
        let patronymic = '';

        if (user.employee_id) {
            role = user.employee_role;
            firstName = user.employee_first_name || '';
            lastName = user.employee_last_name || '';
            patronymic = user.employee_patronymic || '';

            switch (role) {
                case 'администратор':
                    roleName = 'Администратор';
                    break;
                case 'менеджер':
                    roleName = 'Менеджер';
                    break;
                case 'оператор':
                    roleName = 'Оператор';
                    break;
                default:
                    roleName = 'Сотрудник';
            }
        } else if (user.client_id) {
            role = 'client';
            roleName = 'Клиент';
            firstName = user.client_first_name || '';
            lastName = user.client_last_name || '';
            patronymic = user.client_patronymic || '';
        } else if (user.courier_id) {
            role = 'courier';
            roleName = 'Курьер';
            firstName = user.courier_first_name || '';
            lastName = user.courier_last_name || '';
            patronymic = user.courier_patronymic || '';
        }

        res.json({
            success: true,
            user: {
                id: user.id,
                login: user.login,
                role: role,
                roleName: roleName,
                first_name: firstName,
                last_name: lastName,
                patronymic: patronymic,
                full_name: `${lastName} ${firstName} ${patronymic || ''}`.trim(),
                created_at: user.created_at,
                last_login: user.last_login,
                client_id: user.client_id,
                employee_id: user.employee_id,
                courier_id: user.courier_id
            }
        });

    } catch (error) {
        console.error('Ошибка получения пользователя:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера'
        });
    }
};

// Дополнительный метод для проверки доступности панели
exports.checkAccess = async(req, res) => {
    const { userId, requestedPanel } = req.body;

    try {
        const userResult = await pool.query(
            `SELECT 
                u.id,
                u.employee_id,
                u.courier_id,
                u.client_id,
                e.position as employee_role
             FROM users u
             LEFT JOIN employees e ON u.employee_id = e.id
             WHERE u.id = $1 AND u.is_active = true`, [userId]
        );

        if (userResult.rows.length === 0) {
            return res.json({
                success: false,
                message: 'Пользователь не найден',
                allowed: false
            });
        }

        const user = userResult.rows[0];

        let allowed = false;
        let userDashboard = '/guest-dashboard';

        // Определяем dashboard пользователя на основе роли из БД
        if (user.employee_id) {
            const role = user.employee_role;
            switch (role) {
                case 'администратор':
                    userDashboard = '/admin-dashboard';
                    break;
                case 'менеджер':
                    userDashboard = '/manager-dashboard';
                    break;
                case 'оператор':
                    userDashboard = '/operator-dashboard';
                    break;
            }
        } else if (user.courier_id) {
            userDashboard = '/courier-dashboard';
        } else if (user.client_id) {
            userDashboard = '/client-dashboard';
        }

        // Проверяем доступ
        allowed = (requestedPanel === userDashboard);

        // Администратор может на все панели (из БД)
        if (user.employee_role === 'администратор') {
            allowed = true;
        }

        res.json({
            success: true,
            allowed: allowed,
            userDashboard: userDashboard,
            message: allowed ? 'Доступ разрешен' : 'Доступ запрещен'
        });

    } catch (error) {
        console.error('Ошибка проверки доступа:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка сервера',
            allowed: false
        });
    }
};