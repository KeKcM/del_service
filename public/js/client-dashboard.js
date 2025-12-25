let currentUser = null;
let currentSection = 'products';

document.addEventListener('DOMContentLoaded', function() {
    loadUserInfo();
    showSection('products');
    loadProducts();
});

async function loadUserInfo() {
    try {
        // Получаем информацию о пользователе
        // В реальном проекте используйте сессию или токен
        const userFromStorage = sessionStorage.getItem('currentUser');

        if (userFromStorage) {
            currentUser = JSON.parse(userFromStorage);
            document.getElementById('userInfo').textContent =
                `${currentUser.first_name || ''} ${currentUser.last_name || ''} (${currentUser.role})`;
        } else {
            // Если нет в сессии, редирект на логин
            window.location.href = '/login';
        }
    } catch (error) {
        console.error('Ошибка загрузки информации пользователя:', error);
    }
}

function showSection(section) {
    // Скрываем все секции
    document.querySelectorAll('.content-section').forEach(el => {
        el.classList.remove('active');
    });

    // Убираем активный класс у всех кнопок
    document.querySelectorAll('.nav-btn').forEach(el => {
        el.classList.remove('active');
    });

    // Показываем выбранную секцию
    document.getElementById(section + 'Section').classList.add('active');

    // Активируем соответствующую кнопку
    event.target.classList.add('active');

    currentSection = section;

    // Загружаем данные для секции
    switch (section) {
        case 'products':
            loadProducts();
            break;
        case 'cart':
            loadCart();
            break;
        case 'orders':
            loadOrders();
            break;
    }
}

async function loadProducts() {
    const tableBody = document.getElementById('productsTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="5" class="loading-row">Загрузка товаров...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/client/products');
        const data = await response.json();

        if (data.success && data.products) {
            renderProductsTable(data.products);
        } else {
            throw new Error(data.message || 'Ошибка получения данных');
        }
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-row" style="color: #e74c3c;">
                    ❌ Ошибка загрузки: ${error.message}
                </td>
            </tr>
        `;
    }
}

function renderProductsTable(products) {
    const tableBody = document.getElementById('productsTableBody');

    if (!products || products.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-row">
                    Нет товаров в базе данных
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    products.forEach(product => {
        const price = parseFloat(product.base_price) || 0;
        const weight = parseFloat(product.weight_kg) || 0;

        html += `
            <tr>
                <td>${product.id}</td>
                <td>${product.product_name}</td>
                <td>${weight.toFixed(2)}</td>
                <td>${price.toFixed(2)} ₽</td>
                <td>
                    <button class="btn-small" onclick="addToCart(${product.id})">
                        В корзину
                    </button>
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

async function addToCart(productId) {
    if (!currentUser || !currentUser.id) {
        alert('Пожалуйста, войдите в систему');
        return;
    }

    try {
        const response = await fetch('/api/client/cart/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                clientId: currentUser.id,
                productId: productId,
                quantity: 1
            })
        });

        const result = await response.json();

        if (result.success) {
            alert('Товар добавлен в корзину!');
            // Если мы в разделе корзины, обновляем её
            if (currentSection === 'cart') {
                loadCart();
            }
        } else {
            alert('Ошибка: ' + result.message);
        }
    } catch (error) {
        console.error('Ошибка добавления в корзину:', error);
        alert('Ошибка сервера');
    }
}

async function loadCart() {
    if (!currentUser || !currentUser.id) {
        document.getElementById('cartTableBody').innerHTML = `
            <tr>
                <td colspan="5" class="loading-row">
                    Пожалуйста, войдите в систему
                </td>
            </tr>
        `;
        return;
    }

    const tableBody = document.getElementById('cartTableBody');
    const totalElement = document.getElementById('cartTotal');

    tableBody.innerHTML = `
        <tr>
            <td colspan="5" class="loading-row">Загрузка корзины...</td>
        </tr>
    `;

    try {
        const response = await fetch(`/api/client/cart/${currentUser.id}`);
        const data = await response.json();

        if (data.success && data.cart) {
            renderCartTable(data.cart);

            // Рассчитываем общую сумму
            let total = 0;
            data.cart.forEach(item => {
                total += parseFloat(item.total_price) || 0;
            });

            totalElement.innerHTML = `Общая сумма: <span>${total.toFixed(2)} ₽</span>`;
        } else {
            throw new Error(data.message || 'Ошибка получения корзины');
        }
    } catch (error) {
        console.error('Ошибка загрузки корзины:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-row" style="color: #e74c3c;">
                    ❌ Ошибка загрузки корзины
                </td>
            </tr>
        `;
    }
}

function renderCartTable(cartItems) {
    const tableBody = document.getElementById('cartTableBody');

    if (!cartItems || cartItems.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-row">
                    Корзина пуста
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    cartItems.forEach(item => {
        const price = parseFloat(item.base_price) || 0;
        const total = parseFloat(item.total_price) || 0;

        html += `
            <tr>
                <td>${item.product_name}</td>
                <td>${price.toFixed(2)} ₽</td>
                <td>${item.quantity}</td>
                <td>${total.toFixed(2)} ₽</td>
                <td>
                    <button class="btn-small" onclick="removeFromCart(${item.id})">
                        Удалить
                    </button>
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

function removeFromCart(itemId) {
    // Реализуйте удаление из корзины
    console.log('Удаление товара:', itemId);
    alert('Функция удаления будет реализована позже');
}

function checkout() {
    alert('Функция оформления заказа будет реализована позже');
}

async function loadOrders() {
    // Реализуйте загрузку заказов клиента
    document.getElementById('ordersTableBody').innerHTML = `
        <tr>
            <td colspan="5" class="loading-row">
                Функция загрузки заказов будет реализована позже
            </td>
        </tr>
    `;
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = '/login';
}