let currentUser = null;
let currentSection = 'dashboard';

document.addEventListener('DOMContentLoaded', function() {
    loadUserInfo();
    showSection('dashboard');
    loadDashboardStats();
});

function loadUserInfo() {
    const userFromStorage = sessionStorage.getItem('currentUser');

    if (userFromStorage) {
        currentUser = JSON.parse(userFromStorage);
        document.getElementById('userInfo').textContent =
            `${currentUser.first_name || ''} ${currentUser.last_name || ''} (Менеджер)`;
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
        case 'dashboard':
            loadDashboardStats();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'couriers':
            loadCouriers();
            break;
        case 'products':
            loadProducts();
            break;
    }
}

async function loadDashboardStats() {
    try {
        // Загружаем статистику
        const [ordersRes, couriersRes, clientsRes, productsRes] = await Promise.all([
            fetch('/api/operator/orders'),
            fetch('/api/admin/couriers'),
            fetch('/api/operator/clients'),
            fetch('/api/products')
        ]);

        const ordersData = await ordersRes.json();
        const couriersData = await couriersRes.json();
        const clientsData = await clientsRes.json();
        const productsData = await productsRes.json();

        if (ordersData.success) {
            document.getElementById('totalOrders').textContent = (ordersData.orders && ordersData.orders.length) || 0;
        }
        if (couriersData.success && couriersData.couriers) {
            const active = couriersData.couriers.filter(c => c.employment_status === 'свободен').length || 0;
            document.getElementById('activeCouriers').textContent = active;
        }
        if (clientsData.success) {
            document.getElementById('totalClients').textContent = (clientsData.clients && clientsData.clients.length) || 0;
        }
        if (productsData.success) {
            document.getElementById('totalProducts').textContent = (productsData.products && productsData.products.length) || 0;
        }
    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
    }
}

async function loadOrders() {
    const tableBody = document.getElementById('ordersTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="loading-row">Загрузка заказов...</td>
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
                <td colspan="6" class="loading-row" style="color: #e74c3c;">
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
                <td colspan="6" class="loading-row">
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
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

async function loadCouriers() {
    const tableBody = document.getElementById('couriersTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="5" class="loading-row">Загрузка курьеров...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/admin/couriers');
        const data = await response.json();

        if (data.success && data.couriers) {
            renderCouriersTable(data.couriers);
        } else {
            throw new Error(data.message || 'Ошибка получения данных');
        }
    } catch (error) {
        console.error('Ошибка загрузки курьеров:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-row" style="color: #e74c3c;">
                    ❌ Ошибка загрузки: ${error.message}
                </td>
            </tr>
        `;
    }
}

function renderCouriersTable(couriers) {
    const tableBody = document.getElementById('couriersTableBody');

    if (!couriers || couriers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-row">
                    Нет курьеров
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    couriers.forEach(courier => {
        const fullName = `${courier.last_name} ${courier.first_name} ${courier.patronymic || ''}`.trim();

        html += `
            <tr>
                <td>${courier.id}</td>
                <td>${fullName}</td>
                <td>
                    <span class="status-badge ${courier.employment_status === 'свободен' ? 'active' : 'busy'}">
                        ${courier.employment_status}
                    </span>
                </td>
                <td>${courier.transport_type}</td>
                <td>${courier.phones || '-'}</td>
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

function generateOrdersReport() {
    alert('Генерация отчета по заказам (функция будет реализована позже)');
}

function generateCouriersReport() {
    alert('Генерация отчета по курьерам (функция будет реализована позже)');
}

function generateSalesReport() {
    alert('Генерация отчета по продажам (функция будет реализована позже)');
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = '/login';
}