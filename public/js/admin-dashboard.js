let currentUser = null;
let currentSection = 'users';

document.addEventListener('DOMContentLoaded', function() {
    loadUserInfo();
    showSection('users');
    loadUsers();
});

function loadUserInfo() {
    const userFromStorage = sessionStorage.getItem('currentUser');

    if (userFromStorage) {
        currentUser = JSON.parse(userFromStorage);
        document.getElementById('userInfo').textContent =
            `${currentUser.first_name || ''} ${currentUser.last_name || ''} (Администратор)`;
    } else {
        // Если нет в сессии, редирект на логин
        window.location.href = '/login';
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
        case 'users':
            loadUsers();
            break;
        case 'employees':
            loadEmployees();
            break;
        case 'clients':
            loadClients();
            break;
        case 'couriers':
            loadCouriers();
            break;
    }
}

async function loadUsers() {
    const tableBody = document.getElementById('usersTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="loading-row">Загрузка пользователей...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/admin/users');
        const data = await response.json();

        if (data.success && data.users) {
            renderUsersTable(data.users);
        } else {
            throw new Error(data.message || 'Ошибка получения данных');
        }
    } catch (error) {
        console.error('Ошибка загрузки пользователей:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading-row" style="color: #e74c3c;">
                    ❌ Ошибка загрузки: ${error.message}
                </td>
            </tr>
        `;
    }
}

function renderUsersTable(users) {
    const tableBody = document.getElementById('usersTableBody');

    if (!users || users.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading-row">
                    Нет пользователей
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    users.forEach(user => {
        // Определяем роль
        let role = 'Неизвестно';
        if (user.employee_role) {
            role = user.employee_role;
        } else if (user.client_id) {
            role = 'Клиент';
        } else if (user.courier_id) {
            role = 'Курьер';
        }

        html += `
            <tr>
                <td>${user.id}</td>
                <td>${user.login}</td>
                <td>${role}</td>
                <td>
                    <span class="status-badge ${user.is_active ? 'active' : 'inactive'}">
                        ${user.is_active ? 'Активен' : 'Неактивен'}
                    </span>
                </td>
                <td>${new Date(user.created_at).toLocaleDateString('ru-RU')}</td>
                <td>
                    <button class="btn-small" onclick="editUser(${user.id})">Изменить</button>
                    <button class="btn-small btn-danger" onclick="toggleUserStatus(${user.id}, ${!user.is_active})">
                        ${user.is_active ? 'Деактивировать' : 'Активировать'}
                    </button>
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

async function loadEmployees() {
    const tableBody = document.getElementById('employeesTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="loading-row">Загрузка сотрудников...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/admin/employees');
        const data = await response.json();

        if (data.success && data.employees) {
            renderEmployeesTable(data.employees);
        } else {
            throw new Error(data.message || 'Ошибка получения данных');
        }
    } catch (error) {
        console.error('Ошибка загрузки сотрудников:', error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading-row" style="color: #e74c3c;">
                    ❌ Ошибка загрузки: ${error.message}
                </td>
            </tr>
        `;
    }
}

function renderEmployeesTable(employees) {
    const tableBody = document.getElementById('employeesTableBody');

    if (!employees || employees.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="loading-row">
                    Нет сотрудников
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    employees.forEach(emp => {
        const fullName = `${emp.last_name} ${emp.first_name} ${emp.patronymic || ''}`.trim();

        html += `
            <tr>
                <td>${emp.id}</td>
                <td>${fullName}</td>
                <td>${emp.position}</td>
                <td>${emp.phone || '-'}</td>
                <td>${emp.email || '-'}</td>
                <td>${new Date(emp.hire_date).toLocaleDateString('ru-RU')}</td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

async function loadClients() {
    const tableBody = document.getElementById('clientsTableBody');

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="loading-row">Загрузка клиентов...</td>
        </tr>
    `;

    try {
        const response = await fetch('/api/admin/clients');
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
                <td colspan="6" class="loading-row" style="color: #e74c3c;">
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
                <td colspan="6" class="loading-row">
                    Нет клиентов
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    clients.forEach(client => {
        const fullName = `${client.last_name} ${client.first_name} ${client.patronymic || ''}`.trim();

        html += `
            <tr>
                <td>${client.id}</td>
                <td>${fullName}</td>
                <td>${client.phone}</td>
                <td>${client.email || '-'}</td>
                <td title="${client.address}">${client.address.substring(0, 30)}${client.address.length > 30 ? '...' : ''}</td>
                <td>${client.discount_percent}%</td>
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
                <td>
                    ${courier.phones ? courier.phones.split(',').map(p => `<div>${p}</div>`).join('') : '-'}
                </td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

function editUser(userId) {
    alert(`Редактирование пользователя ${userId} (функция будет реализована позже)`);
}

function toggleUserStatus(userId, newStatus) {
    if (confirm(`Вы уверены, что хотите ${newStatus ? 'активировать' : 'деактивировать'} пользователя?`)) {
        alert(`Изменение статуса пользователя ${userId} (функция будет реализована позже)`);
    }
}

function createBackup() {
    alert('Создание резервной копии (функция будет реализована позже)');
}

function restoreBackup() {
    alert('Восстановление из резервной копии (функция будет реализована позже)');
}

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = '/login';
}