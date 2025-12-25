document.addEventListener('DOMContentLoaded', function() {
    // Вход по нажатию Enter
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            attemptLogin();
        }
    });
});

async function attemptLogin() {
    const login = document.getElementById('login').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorElement = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const loginBtn = document.querySelector('.login-btn');

    // Валидация
    if (!login || !password) {
        showError('Пожалуйста, заполните все поля');
        return;
    }

    // Очищаем предыдущую ошибку
    hideError();

    // Блокируем кнопку
    loginBtn.disabled = true;
    loginBtn.textContent = 'Вход...';

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ login, password })
        });

        const result = await response.json();

        // Восстанавливаем кнопку
        loginBtn.disabled = false;
        loginBtn.textContent = 'Войти';

        if (result.success) {
            // Успешный вход - сразу редирект без alert
            handleSuccessfulLogin(result);
        } else {
            showError(result.message || 'Неверный логин или пароль');
        }
    } catch (error) {
        // Восстанавливаем кнопку в случае ошибки
        loginBtn.disabled = false;
        loginBtn.textContent = 'Войти';

        showError('Ошибка соединения с сервером');
        console.error('Ошибка:', error);
    }
}

function loginAsGuest() {
    // Просто перенаправляем на панель гостя
    window.location.href = '/guest-dashboard';
}

function handleSuccessfulLogin(result) {
    // Сохраняем информацию о пользователе
    sessionStorage.setItem('currentUser', JSON.stringify(result.user));

    // Немедленный редирект без задержки и alert
    if (result.redirectTo) {
        window.location.href = result.redirectTo;
    } else {
        // Если нет явного редиректа, определяем по роли
        redirectByRole(result.user.role);
    }
}

function redirectByRole(role) {
    let redirectUrl = '/guest-dashboard';

    switch (role) {
        case 'администратор':
            redirectUrl = '/admin-dashboard';
            break;
        case 'менеджер':
            redirectUrl = '/manager-dashboard';
            break;
        case 'оператор':
            redirectUrl = '/operator-dashboard';
            break;
        case 'client':
            redirectUrl = '/client-dashboard';
            break;
        case 'courier':
            redirectUrl = '/courier-dashboard';
            break;
        case 'guest':
            redirectUrl = '/guest-dashboard';
            break;
    }

    window.location.href = redirectUrl;
}

function showError(message) {
    const errorElement = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');

    errorText.textContent = message;
    errorElement.style.display = 'block';
}

function hideError() {
    const errorElement = document.getElementById('errorMessage');
    errorElement.style.display = 'none';
}