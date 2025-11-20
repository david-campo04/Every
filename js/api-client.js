/**
 * A2Z Clone API Client
 * Cliente JavaScript para interactuar con la API de FastAPI
 */

const API_BASE_URL = 'http://localhost:8000/api';

// Storage keys
const STORAGE_TOKEN_KEY = 'a2z_auth_token';
const STORAGE_USER_KEY = 'a2z_user';

/**
 * API Client Class
 */
class APIClient {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.token = localStorage.getItem(STORAGE_TOKEN_KEY) || null;
        this.user = JSON.parse(localStorage.getItem(STORAGE_USER_KEY) || 'null');
    }

    /**
     * Get authorization headers
     */
    getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json',
        };
        if (includeAuth && this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        return headers;
    }

    /**
     * Make API request
     */
    async request(endpoint, method = 'GET', body = null, requireAuth = false) {
        const url = `${this.baseURL}${endpoint}`;
        const options = {
            method,
            headers: this.getHeaders(requireAuth),
        };

        if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    }

    /**
     * Authentication Methods
     */
    async login(email, password) {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        const response = await fetch(`${this.baseURL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData,
        });

        const data = await response.json();
        if (response.ok && data.access_token) {
            this.token = data.access_token;
            localStorage.setItem(STORAGE_TOKEN_KEY, this.token);
            // Get user info
            await this.getCurrentUser();
            return data;
        }
        throw new Error(data.detail || 'Login failed');
    }

    async register(email, password, fullName, phone = null) {
        return await this.request('/auth/register', 'POST', {
            email,
            password,
            full_name: fullName,
            phone,
        });
    }

    async logout() {
        try {
            await this.request('/auth/logout', 'POST', null, true);
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.token = null;
            this.user = null;
            localStorage.removeItem(STORAGE_TOKEN_KEY);
            localStorage.removeItem(STORAGE_USER_KEY);
        }
    }

    async getCurrentUser() {
        try {
            const user = await this.request('/users/me', 'GET', null, true);
            this.user = user;
            localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
            return user;
        } catch (error) {
            this.user = null;
            return null;
        }
    }

    isAuthenticated() {
        return !!this.token;
    }

    /**
     * Products Methods
     */
    async getProducts(params = {}) {
        const queryParams = new URLSearchParams();
        if (params.category_id) queryParams.append('category_id', params.category_id);
        if (params.vendor_id) queryParams.append('vendor_id', params.vendor_id);
        if (params.search) queryParams.append('search', params.search);
        if (params.min_price) queryParams.append('min_price', params.min_price);
        if (params.max_price) queryParams.append('max_price', params.max_price);
        if (params.skip) queryParams.append('skip', params.skip);
        if (params.limit) queryParams.append('limit', params.limit);

        const query = queryParams.toString();
        return await this.request(`/products/${query ? '?' + query : ''}`);
    }

    async getProduct(productId) {
        return await this.request(`/products/${productId}`);
    }

    async createProduct(productData) {
        return await this.request('/products/', 'POST', productData, true);
    }

    async updateProduct(productId, productData) {
        return await this.request(`/products/${productId}`, 'PUT', productData, true);
    }

    async deleteProduct(productId) {
        return await this.request(`/products/${productId}`, 'DELETE', null, true);
    }

    /**
     * Categories Methods
     */
    async getCategories() {
        return await this.request('/categories/');
    }

    async getCategory(categoryId) {
        return await this.request(`/categories/${categoryId}`);
    }

    async createCategory(categoryData) {
        return await this.request('/categories/', 'POST', categoryData, true);
    }

    /**
     * Cart Methods
     */
    async getCart() {
        return await this.request('/cart/', 'GET', null, true);
    }

    async addToCart(productId, quantity = 1) {
        return await this.request('/cart/items', 'POST', {
            product_id: productId,
            quantity,
        }, true);
    }

    async updateCartItem(cartItemId, quantity) {
        return await this.request(`/cart/items/${cartItemId}`, 'PUT', {
            quantity,
        }, true);
    }

    async removeFromCart(cartItemId) {
        return await this.request(`/cart/items/${cartItemId}`, 'DELETE', null, true);
    }

    async clearCart() {
        return await this.request('/cart/', 'DELETE', null, true);
    }

    /**
     * Orders Methods
     */
    async getOrders() {
        return await this.request('/orders/', 'GET', null, true);
    }

    async getOrder(orderId) {
        return await this.request(`/orders/${orderId}`, 'GET', null, true);
    }

    async createOrder(orderData) {
        return await this.request('/orders/', 'POST', orderData, true);
    }

    /**
     * Reviews Methods
     */
    async getProductReviews(productId) {
        return await this.request(`/reviews/product/${productId}`);
    }

    async createReview(productId, rating, comment = null) {
        return await this.request('/reviews/', 'POST', {
            product_id: productId,
            rating,
            comment,
        }, true);
    }

    async updateReview(reviewId, rating, comment = null) {
        return await this.request(`/reviews/${reviewId}`, 'PUT', {
            rating,
            comment,
        }, true);
    }

    async deleteReview(reviewId) {
        return await this.request(`/reviews/${reviewId}`, 'DELETE', null, true);
    }

    /**
     * Vendors Methods
     */
    async registerVendor(vendorData) {
        return await this.request('/vendors/register', 'POST', vendorData, true);
    }

    async getVendorStats() {
        return await this.request('/vendors/stats', 'GET', null, true);
    }

    async getVendor(vendorId) {
        return await this.request(`/vendors/${vendorId}`);
    }

    /**
     * Wishlist Methods
     */
    async getWishlist() {
        return await this.request('/wishlist/', 'GET', null, true);
    }

    async addToWishlist(productId) {
        return await this.request(`/wishlist/${productId}`, 'POST', null, true);
    }

    async removeFromWishlist(productId) {
        return await this.request(`/wishlist/${productId}`, 'DELETE', null, true);
    }
}

// Create global instance
const apiClient = new APIClient();

// Utility functions
function formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(price);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

function showNotification(message, type = 'info') {
    // Simple notification - can be enhanced with a toast library
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
    notification.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="close" data-dismiss="alert" aria-label="Close">
            <span aria-hidden="true">&times;</span>
        </button>
    `;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { APIClient, apiClient, formatPrice, formatDate, showNotification };
}

