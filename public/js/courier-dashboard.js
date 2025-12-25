let currentUser = null;
let currentSection = 'assigned';

document.addEventListener('DOMContentLoaded', function() {
    loadUserInfo();
    showSection('assigned');
    loadAssignedOrders();
    loadCourierProfile();
});

function loadUserInfo() {
    const userFromStorage = sessionStorage.getItem('currentUser');

    if (userFromStorage) {
        currentUser = JSON.parse(userFromStorage);
        document.getElementById('userInfo').textContent =
            `${currentUser.first_name || ''} ${currentUser.last_name || ''} (Курьер)`;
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
        case 'assigned':
            loadAssignedOrders();
            break;
        case 'history':
            loadHistory();
            break;
    }
}

async function loadAssignedOrders() {
    const tableBody = document.getElementById('assignedOrdersTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="5" class="loading-row">Загрузка заказов...</td>
        </tr>
    `;

    try {
        // Для демонстрации покажем фиктивные данные
        const fakeOrders = [
            { id: 101, address: "ул. Ленина, 10-5", pickup_time: "2024-01-10 14:00", status: "в пути" },
            { id: 103, address: "ул. Пушкина, 7-3", pickup_time: "2024-01-12 16:00", status: "ожидает" },
            { id: 105, address: "ул. Советская, 3-21", pickup_time: "2024-01-14 12:00", status: "доставлен" }
        ];

        renderAssignedOrdersTable(fakeOrders);

        // Обновляем статистику
        document.getElementById('activeOrders').textContent = fakeOrders.filter(o => o.status === 'в пути').length;
        document.getElementById('deliveredToday').textContent = fakeOrders.filter(o => o.status === 'доставлен').length;

    } catch (error) {
        console.error('Ошибка загрузки заказов:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-row" style="color: #e74c3c;">
                    ❌ Ошибка загрузки: ${error.message}
                </td>
            </tr>
        `;
    }
}

function renderAssignedOrdersTable(orders) {
    const tableBody = document.getElementById('assignedOrdersTableBody');

    if (!orders || orders.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="loading-row">
                    Нет назначенных заказов
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    orders.forEach(order => {
                const pickupTime = new Date(order.pickup_time).toLocaleString('ru-RU');

                html += `
            <tr>
                <td>${order.id}</td>
                <td>${order.address}</td>
                <td>${pickupTime}</td>
                <td>
                    <span class="status-badge ${getCourierStatusClass(order.status)}">
                        ${order.status}
                    </span>
                </td>
                <td>
                    <button class="btn-small" onclick="viewOrderDetails(${order.id})">Детали</button>
                    ${order.status === 'в пути' ? 
                        `<button class="btn-small btn-success" onclick="completeOrder(${order.id})">Завершить</button>` : 
                        order.status === 'ожидает' ?
                        `<button class="btn-small" onclick="startDelivery(${order.id})">Начать доставку</button>` :
                        ''
                    }
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

function getCourierStatusClass(status) {
    switch(status) {
        case 'доставлен':
            return 'active';
        case 'ожидает':
            return 'busy';
        case 'в пути':
            return 'active';
        default:
            return '';
    }
}

async function loadHistory() {
    const tableBody = document.getElementById('historyTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="loading-row">Загрузка истории...</td>
        </tr>
    `;

    try {
        // Для демонстрации покажем фиктивные данные
        const fakeHistory = [
            { id: 101, date: "2024-01-10", address: "ул. Ленина, 10-5", status: "доставлен", delivery_time: "15:00", rating: 5 },
            { id: 98, date: "2024-01-09", address: "пр. Мира, 25-12", status: "доставлен", delivery_time: "16:30", rating: 4 },
            { id: 95, date: "2024-01-08", address: "ул. Гагарина, 15-8", status: "доставлен", delivery_time: "13:45", rating: 5 }
        ];

        renderHistoryTable(fakeHistory);

    } catch (error) {
        console.error('Ошибка загрузки истории:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading-row" style="color: #e74c3c;">
                    ❌ Ошибка загрузки: ${error.message}
                </td>
            </tr>
        `;
    }
}

function renderHistoryTable(history) {
    const tableBody = document.getElementById('historyTableBody');

    if (!history || history.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading-row">
                    Нет истории доставок
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    history.forEach(item => {
        const date = new Date(item.date).toLocaleDateString('ru-RU');

        html += `
            <tr>
                <td>${item.id}</td>
                <td>${date}</td>
                <td>${item.address}</td>
                <td>
                    <span class="status-badge active">
                        ${item.status}
                    </span>
                </td>
                <td>${item.delivery_time}</td>
                <td>${'★'.repeat(item.rating)}${'☆'.repeat(5-item.rating)}</td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

async function loadCourierProfile() {
    try {
        // Для демонстрации покажем фиктивные данные
        const fakeProfile = {
            name: "Иван Сидоров Петрович",
            status: "свободен",
            transport: "авто",
            phone: "+7 926 111-11-11"
        };

        document.getElementById('courierName').textContent = fakeProfile.name;
        document.getElementById('courierStatus').textContent = fakeProfile.status;
        document.getElementById('courierStatus').className = `status-badge ${fakeProfile.status === 'свободен' ? 'active' : 'busy'}`;
        document.getElementById('courierTransport').textContent = fakeProfile.transport;
        document.getElementById('courierPhone').textContent = fakeProfile.phone;

    } catch (error) {
        console.error('Ошибка загрузки профиля:', error);
    }
}

function viewOrderDetails(orderId) {
    alert(`Детали заказа #${orderId} (функция будет реализована позже)`);
}

function completeOrder(orderId) {
    if (confirm(`Подтвердить завершение доставки заказа #${orderId}?`)) {
        alert(`Заказ #${orderId} отмечен как доставленный`);
        loadAssignedOrders();
    }
}

function startDelivery(orderId) {
    if (confirm(`Начать доставку заказа #${orderId}?`)) {
        alert(`Доставка заказа #${orderId} начата`);
        loadAssignedOrders();
    }
}

function changeStatus(newStatus) {
    if (confirm(`Изменить статус на "${newStatus}"?`)) {
        alert(`Статус изменен на "${newStatus}"`);
        document.getElementById('courierStatus').textContent = newStatus;
        document.getElementById('courierStatus').className = `status-badge ${newStatus === 'свободен' ? 'active' : 'busy'}`;
    }
}

function goOffline() {
    if (confirm("Завершить смену и выйти?")) {
        logout();
    }
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = '/login';
}