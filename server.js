require('dotenv').config();
const express = require('express');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware для парсинга JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статические файлы
app.use(express.static('public'));

// Маршруты
app.use('/', authRoutes);

// Главная страница ведет на вход
app.get('/', (req, res) => {
    res.redirect('/login');
});

// Обработка 404 ошибок
app.use((req, res) => {
    res.status(404).send('Страница не найдена');
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log(`\nДоступные тестовые логины:`);
    console.log(`- Администратор: admin / admin123`);
    console.log(`- Клиент: client1 / client123`);
    console.log(`- Оператор: operator1 / operator123`);
    console.log(`- Менеджер: manager / manager123`);
    console.log(`\nПанели:`);
    console.log(`- http://localhost:${PORT}/login`);
    console.log(`- http://localhost:${PORT}/admin-dashboard`);
    console.log(`- http://localhost:${PORT}/client-dashboard`);
    console.log(`- http://localhost:${PORT}/operator-dashboard`);
    console.log(`- http://localhost:${PORT}/guest-dashboard`);
});