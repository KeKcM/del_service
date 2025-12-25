const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

// Импортируем контроллеры
const authController = require('../controllers/authController');
const productsController = require('../controllers/productsController');
const clientController = require('../controllers/clientController');
const operatorController = require('../controllers/operatorController');
const adminController = require('../controllers/adminController');
const managerController = require('../controllers/managerController');
// ==================== РЕНДЕРИНГ СТРАНИЦ ====================

// Страница входа
router.get('/login', (req, res) => {
    const filePath = path.join(__dirname, '../views/login.html');
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            console.error('Ошибка чтения файла:', err);
            res.status(500).send('Ошибка сервера');
            return;
        }
        res.send(html);
    });
});

// Панель гостя
router.get('/guest-dashboard', (req, res) => {
    const filePath = path.join(__dirname, '../views/guest-dashboard.html');
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            console.error('Ошибка чтения файла:', err);
            res.status(500).send('Ошибка сервера');
            return;
        }
        res.send(html);
    });
});

// Панель клиента
router.get('/client-dashboard', (req, res) => {
    const filePath = path.join(__dirname, '../views/client-dashboard.html');
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            console.error('Ошибка чтения файла:', err);
            res.status(500).send('Ошибка сервера');
            return;
        }
        res.send(html);
    });
});

// Панель оператора
router.get('/operator-dashboard', (req, res) => {
    const filePath = path.join(__dirname, '../views/operator-dashboard.html');
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            console.error('Ошибка чтения файла:', err);
            res.status(500).send('Ошибка сервера');
            return;
        }
        res.send(html);
    });
});

// Панель администратора
router.get('/admin-dashboard', (req, res) => {
    const filePath = path.join(__dirname, '../views/admin-dashboard.html');
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            console.error('Ошибка чтения файла:', err);
            res.status(500).send('Ошибка сервера');
            return;
        }
        res.send(html);
    });
});

// Панель менеджера
router.get('/manager-dashboard', (req, res) => {
    const filePath = path.join(__dirname, '../views/manager-dashboard.html');
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            console.error('Ошибка чтения файла:', err);
            res.status(500).send('Ошибка сервера');
            return;
        }
        res.send(html);
    });
});

// ==================== API МАРШРУТЫ ====================

// Авторизация
router.post('/login', authController.login);
router.get('/api/current-user', authController.getCurrentUser);

// Продукты (для всех)
router.get('/api/products', productsController.getAllProducts);

// Для клиентов
router.get('/api/client/products', clientController.getProducts);
router.get('/api/client/cart/:clientId', clientController.getCart);
router.post('/api/client/cart/add', clientController.addToCart);

// Для операторов
router.get('/api/operator/orders', operatorController.getOrders);
router.get('/api/operator/clients', operatorController.getClients);
router.post('/api/operator/clients', operatorController.createClient);

// Для администраторов
router.get('/api/admin/users', adminController.getAllUsers);
router.get('/api/admin/employees', adminController.getAllEmployees);
router.get('/api/admin/clients', adminController.getAllClients);
router.get('/api/admin/couriers', adminController.getAllCouriers);

// Для менеджеров
router.get('/api/manager/stats', managerController.getDashboardStats);
router.post('/api/manager/assign-courier', managerController.assignCourier);
module.exports = router;