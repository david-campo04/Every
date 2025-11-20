/**
 * Vendor Dashboard API Integration
 * Integra el dashboard de vendedor con la API
 */

/**
 * Initialize vendor dashboard
 */
async function initVendorDashboard() {
    if (!apiClient.isAuthenticated()) {
        window.location.href = '../account/login.html';
        return;
    }

    // Check if user is a vendor
    const user = await apiClient.getCurrentUser();
    if (!user || (user.role !== 'vendor' && user.role !== 'admin')) {
        showNotification('Access denied. Vendor account required.', 'error');
        setTimeout(() => {
            window.location.href = '../home/index.html';
        }, 2000);
        return;
    }

    // Load dashboard data
    await loadVendorStats();
    await loadVendorProducts();
    await loadRecentOrders();
}

/**
 * Load vendor statistics
 */
async function loadVendorStats() {
    try {
        const stats = await apiClient.getVendorStats();
        
        // Update stats cards
        updateStatCard('total-sales', formatPrice(stats.total_sales || 0));
        updateStatCard('total-orders', stats.total_orders || 0);
        updateStatCard('total-products', stats.product_count || 0);
        updateStatCard('total-revenue', formatPrice(stats.total_revenue || 0));

        // Update charts if they exist
        if (stats.recent_orders && stats.recent_orders.length > 0) {
            updateSalesChart(stats.recent_orders);
        }
    } catch (error) {
        console.error('Error loading vendor stats:', error);
        showNotification('Error loading statistics', 'error');
    }
}

/**
 * Load vendor products
 */
async function loadVendorProducts() {
    try {
        const user = await apiClient.getCurrentUser();
        const vendor = await apiClient.getVendor(user.id);
        
        if (vendor) {
            const products = await apiClient.getProducts({ vendor_id: vendor.id, limit: 10 });
            renderVendorProducts(products);
        }
    } catch (error) {
        console.error('Error loading vendor products:', error);
    }
}

/**
 * Load recent orders
 */
async function loadRecentOrders() {
    try {
        const orders = await apiClient.getOrders();
        const recentOrders = orders.slice(0, 5);
        renderRecentOrders(recentOrders);
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

/**
 * Render vendor products
 */
function renderVendorProducts(products) {
    const container = document.querySelector('.vendor-products-list, .products-table tbody');
    if (!container) return;

    if (!products || products.length === 0) {
        container.innerHTML = '<tr><td colspan="6" class="text-center">No products yet</td></tr>';
        return;
    }

    container.innerHTML = products.map(product => `
        <tr>
            <td>
                <img src="${product.images && product.images.length > 0 ? product.images[0] : '../../image/product-img-1.jpg'}" 
                     alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover;">
            </td>
            <td>${escapeHtml(product.name)}</td>
            <td>${formatPrice(product.price)}</td>
            <td>${product.stock}</td>
            <td>${product.rating || 0}/5</td>
            <td>
                <a href="../product/product-detail.html?id=${product.id}" class="btn btn-sm btn-primary">View</a>
                <button onclick="editProduct(${product.id})" class="btn btn-sm btn-secondary">Edit</button>
                <button onclick="deleteProduct(${product.id})" class="btn btn-sm btn-danger">Delete</button>
            </td>
        </tr>
    `).join('');
}

/**
 * Render recent orders
 */
function renderRecentOrders(orders) {
    const container = document.querySelector('.recent-orders, .orders-list');
    if (!container) return;

    if (!orders || orders.length === 0) {
        container.innerHTML = '<p>No orders yet</p>';
        return;
    }

    container.innerHTML = orders.map(order => `
        <div class="order-item">
            <div class="order-info">
                <strong>${order.order_number}</strong>
                <span class="order-status status-${order.status}">${order.status}</span>
            </div>
            <div class="order-details">
                <span>Total: ${formatPrice(order.total_amount)}</span>
                <span>Date: ${formatDate(order.created_at)}</span>
            </div>
            <div class="order-actions">
                <a href="#" onclick="viewOrder(${order.id}); return false;">View</a>
                ${order.status === 'pending' ? `<a href="#" onclick="updateOrderStatus(${order.id}, 'processing'); return false;">Process</a>` : ''}
            </div>
        </div>
    `).join('');
}

/**
 * Update stat card
 */
function updateStatCard(id, value) {
    const card = document.getElementById(id) || document.querySelector(`[data-stat="${id}"]`);
    if (card) {
        const valueElement = card.querySelector('.stat-value, .value, h3, h2');
        if (valueElement) {
            valueElement.textContent = value;
        }
    }
}

/**
 * Update sales chart (placeholder - requires chart library)
 */
function updateSalesChart(orders) {
    // This would integrate with a charting library like Chart.js
    console.log('Update sales chart with orders:', orders);
}

/**
 * Handle add product form
 */
async function handleAddProduct(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    const productData = {
        name: formData.get('name'),
        description: formData.get('description'),
        price: parseFloat(formData.get('price')),
        stock: parseInt(formData.get('stock')),
        category_id: parseInt(formData.get('category_id')),
        images: formData.get('images') ? formData.get('images').split(',').map(url => url.trim()) : [],
        pruebas: formData.get('pruebas') === 'true'
    };

    try {
        await apiClient.createProduct(productData);
        showNotification('Product created successfully!', 'success');
        form.reset();
        await loadVendorProducts();
    } catch (error) {
        showNotification('Error creating product: ' + error.message, 'error');
    }
}

/**
 * Edit product
 */
function editProduct(productId) {
    window.location.href = `../product/product-detail.html?id=${productId}&edit=true`;
}

/**
 * Delete product
 */
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }

    try {
        await apiClient.deleteProduct(productId);
        showNotification('Product deleted successfully', 'success');
        await loadVendorProducts();
    } catch (error) {
        showNotification('Error deleting product: ' + error.message, 'error');
    }
}

/**
 * View order
 */
function viewOrder(orderId) {
    // Navigate to order detail page or show modal
    showNotification('Order detail view coming soon', 'info');
}

/**
 * Update order status
 */
async function updateOrderStatus(orderId, status) {
    try {
        await apiClient.request(`/orders/${orderId}/status?status=${status}`, 'PUT', null, true);
        showNotification('Order status updated', 'success');
        await loadRecentOrders();
    } catch (error) {
        showNotification('Error updating order status: ' + error.message, 'error');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('vendor-dashboard.html')) {
        initVendorDashboard();
    }
});

