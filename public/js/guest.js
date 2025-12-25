document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
});

async function loadProducts() {
    const tableBody = document.getElementById('productsTableBody');

    // Показываем загрузку
    tableBody.innerHTML = `
        <tr>
            <td colspan="5" class="loading-row">
                Загрузка данных из базы...
            </td>
        </tr>
    `;

    try {
        // Запрашиваем данные с сервера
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
                    Нет товаров в базе данных
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    products.forEach(product => {
        // Преобразуем значения в числа для безопасности
        const weight = parseFloat(product.weight_kg) || 0;
        const volume = parseFloat(product.volume_m3) || 0;
        const price = parseFloat(product.base_price) || 0;

        html += `
            <tr>
                <td>${product.id}</td>
                <td>${product.product_name}</td>
                <td>${weight.toFixed(2)}</td>
                <td>${volume.toFixed(6)}</td>
                <td>${price.toFixed(2)} ₽</td>
            </tr>
        `;
    });

    tableBody.innerHTML = html;
}

function logout() {
    window.location.href = '/login';
}