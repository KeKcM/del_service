// Простое middleware для демонстрации
// В реальном проекте используйте express-session или JWT

exports.requireAuth = (req, res, next) => {
    // Здесь должна быть проверка сессии/токена
    // Пока просто пропускаем все запросы
    next();
};

exports.requireRole = (...roles) => {
    return (req, res, next) => {
        // В реальном проекте проверяем роль из сессии
        // Пока просто пропускаем
        next();
    };
};