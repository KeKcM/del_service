let currentUser = null;
let currentSection = 'orders';

document.addEventListener('DOMContentLoaded', function() {
    loadUserInfo();
    showSection('orders');
    loadOrders();
});

function loadUserInfo() {
    const userFromStorage = sessionStorage.getItem('currentUser');

    if (userFromStorage) {
        currentUser = JSON.parse(userFromStorage);
        document.getElementById('userInfo').textContent =
            `${currentUser.first_name || ''} ${currentUser.last_name || ''} (Оператор)`;
    } else {
        window.location.href = '/login';
    }
}

function showSection(section) {
    document.querySelectorAll('.content-section').forEach(el => {
        el.classList.remove('active');
    });

    document.querySelectorAll('.nav-btn').forEach(el => {
        el.classList.remove('active');
    });

    document.getElementById(section + 'Section').classList.add('active');
    event.target.classList.add('active');

    currentSection = section;

    switch (section) {
        case 'orders':
            loadOrders();
            break;
        case 'clients':
            loadClients();
            break;
        case 'products':
            loadProducts();
            break;
    }
}

async function loadOrders() {
    const tableBody = document.getElementById('ordersTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="7" class="loading-row">Загрузка заказов...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/operator/orders');
        const data = await response.json();

        if (data.success && data.orders) {
            renderOrdersTable(data.orders);
        } else {
            throw new Error(data.message || 'Ошибка получения данных');
        }
    } catch (error) {
        console.error('Ошибка загрузки заказов:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="loading-row" style="color: #e74c3c;">
                    ❌ Ошибка загрузки: ${error.message}
                </td>
            </tr>
        `;
    }
}

function renderOrdersTable(orders) {
    const tableBody = document.getElementById('ordersTableBody');

    if (!orders || orders.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="loading-row">
                    Нет заказов
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    orders.forEach(order => {
        const orderDate = new Date(order.order_date).toLocaleDateString('ru-RU');
        const totalAmount = parseFloat(order.total_amount) || 0;
        const deliveryPrice = parseFloat(order.delivery_price) || 0;
        const productsTotal = parseFloat(order.products_total) || 0;

        html += `
            <tr>
                <td>${order.id}</td>
                <td>${orderDate}</td>
                <td>${order.client_name}</td>
                <td>
                    <span class="status-badge ${getStatusClass(order.order_status)}">
                        ${order.order_status}
                    </span>
                </td>
                <td>${totalAmount.toFixed(2)} ₽</td>
                <td>${order.courier_name || 'Не назначен'}</td>
                <td>
                    <button class="btn-small" onclick="viewOrder(${order.id})">Просмотр</button>
                    <button class="btn-small" onclick="editOrder(${order.id})">Изменить</button>
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

function getStatusClass(status) {
    switch (status) {
        case 'доставлен':
            return 'active';
        case 'отменён':
            return 'inactive';
        case 'в пути':
            return 'busy';
        default:
            return '';
    }
}

async function loadClients() {
    const tableBody = document.getElementById('clientsTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="7" class="loading-row">Загрузка клиентов...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/operator/clients');
        const data = await response.json();

        if (data.success && data.clients) {
            renderClientsTable(data.clients);
        } else {
            throw new Error(data.message || 'Ошибка получения данных');
        }
    } catch (error) {
        console.error('Ошибка загрузки клиентов:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="loading-row" style="color: #e74c3c;">
                    ❌ Ошибка загрузки: ${error.message}
                </td>
            </tr>
        `;
    }
}

function renderClientsTable(clients) {
    const tableBody = document.getElementById('clientsTableBody');

    if (!clients || clients.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="loading-row">
                    Нет клиентов
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    clients.forEach(client => {
        const fullName = `${client.last_name} ${client.first_name} ${client.patronymic || ''}`.trim();
        const address = client.address.length > 30 ? client.address.substring(0, 30) + '...' : client.address;

        html += `
            <tr>
                <td>${client.id}</td>
                <td>${fullName}</td>
                <td>${client.phone}</td>
                <td>${client.email || '-'}</td>
                <td title="${client.address}">${address}</td>
                <td>${client.discount_percent}%</td>
                <td>
                    <button class="btn-small" onclick="editClient(${client.id})">Изменить</button>
                    <button class="btn-small" onclick="createOrderForClient(${client.id})">Новый заказ</button>
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

async function loadProducts() {
    const tableBody = document.getElementById('productsTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="5" class="loading-row">Загрузка товаров...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/products');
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
                    Нет товаров
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    products.forEach(product => {
        const weight = parseFloat(product.weight_kg) || 0;
        const price = parseFloat(product.base_price) || 0;
        const volume = parseFloat(product.volume_m3) || 0;

        html += `
            <tr>
                <td>${product.id}</td>
                <td>${product.product_name}</td>
                <td>${weight.toFixed(2)}</td>
                <td>${price.toFixed(2)} ₽</td>
                <td>${volume.toFixed(6)}</td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

function registerClient(event) {
    event.preventDefault();

    const clientData = {
        first_name: document.getElementById('firstName').value,
        last_name: document.getElementById('lastName').value,
        patronymic: document.getElementById('patronymic').value,
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        discount_percent: document.getElementById('discount').value
    };

    fetch('/api/operator/clients', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(clientData)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Клиент успешно зарегистрирован!');
                document.getElementById('registerForm').reset();
                showSection('clients');
            } else {
                alert('Ошибка: ' + data.message);
            }
        })
        .catch(error => {
            console.error('Ошибка:', error);
            alert('Ошибка сервера');
        });
}

function viewOrder(orderId) {
    alert(`Просмотр заказа #${orderId} (функция будет реализована позже)`);
}

function editOrder(orderId) {
    alert(`Редактирование заказа #${orderId} (функция будет реализована позже)`);
}

function editClient(clientId) {
    alert(`Редактирование клиента #${clientId} (функция будет реализована позже)`);
}

function createOrderForClient(clientId) {
    alert(`Создание заказа для клиента #${clientId} (функция будет реализована позже)`);
}

function createOrder() {
    alert('Создание нового заказа (функция будет реализована позже)');
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = '/login';
}