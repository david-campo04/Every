/**
 * Templates Initialization - Inicializa todas las templates con la API
 */

/**
 * Initialize home page
 */
function initHomePage() {
    // Load products in "Deals of the Day" section
    const dealsContainer = document.querySelector('.products-slider4.products-style-2');
    if (dealsContainer) {
        // Clear existing hardcoded products
        dealsContainer.innerHTML = '';
        // Always reload from API to get latest data
        loadProducts('.products-slider4.products-style-2', { limit: 8, skip: 0 }, renderProductCard);
    }

    // Load featured products if section exists
    const featuredContainer = document.querySelector('.featured-products, .products-slider5');
    if (featuredContainer) {
        featuredContainer.innerHTML = '';
        loadProducts(featuredContainer.className, { limit: 8 }, renderProductCard);
    }

    // Load new products if section exists
    const newProductsContainer = document.querySelector('.new-products, .latest-products');
    if (newProductsContainer) {
        newProductsContainer.innerHTML = '';
        loadProducts(newProductsContainer.className, { limit: 8 }, renderProductCard);
    }
}

/**
 * Initialize shop page
 */
function initShopPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const categoryId = urlParams.get('category_id');
    const search = urlParams.get('search');
    const minPrice = urlParams.get('min_price');
    const maxPrice = urlParams.get('max_price');

    const params = {
        limit: 12,
        skip: 0
    };

    if (categoryId) params.category_id = parseInt(categoryId);
    if (search) params.search = search;
    if (minPrice) params.min_price = parseFloat(minPrice);
    if (maxPrice) params.max_price = parseFloat(maxPrice);

    const productsContainer = document.querySelector('.list_grid_container.grid, .products-grid');
    if (productsContainer) {
        productsContainer.innerHTML = '';
        // Always reload from API to get latest data
        loadProducts(productsContainer.className, params, renderProductGridItem);
    }

    // Update product count
    updateProductCount(params);
}

/**
 * Initialize product detail page
 */
async function initProductDetailPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        showNotification('Product ID not found', 'error');
        return;
    }

    try {
        // Always reload from API to get latest data
        const product = await apiClient.getProduct(productId);
        renderProductDetail(product);
        
        // Load reviews (always fresh)
        const reviews = await apiClient.getProductReviews(productId);
        renderProductReviews(reviews);
    } catch (error) {
        showNotification('Error loading product: ' + error.message, 'error');
    }
}

/**
 * Render product detail
 */
function renderProductDetail(product) {
    // Update product images
    const imageContainer = document.querySelector('.product_gallery_item, .product-images');
    if (imageContainer && product.images && product.images.length > 0) {
        const primaryImage = product.images[0];
        const mainImage = document.querySelector('.product-main-image img, .zoom-image');
        if (mainImage) {
            mainImage.src = primaryImage;
            mainImage.alt = product.name;
        }

        // Update gallery
        if (product.images.length > 1) {
            const gallery = document.querySelector('.product_gallery, .product-thumbnails');
            if (gallery) {
                gallery.innerHTML = product.images.map((img, idx) => `
                    <div class="item">
                        <img src="${img}" alt="${product.name} ${idx + 1}" onclick="changeMainImage('${img}')">
                    </div>
                `).join('');
            }
        }
    }

    // Update product info
    const nameElement = document.querySelector('.product-name, h1.product-title');
    if (nameElement) nameElement.textContent = product.name;

    const priceElement = document.querySelector('.product-price, .price');
    if (priceElement) priceElement.innerHTML = formatPrice(product.price);

    const descriptionElement = document.querySelector('.product-description, .product-detail-description');
    if (descriptionElement && product.description) {
        descriptionElement.innerHTML = product.description;
    }

    // Update rating
    const ratingElement = document.querySelector('.product-rating, .rating');
    if (ratingElement && product.rating) {
        ratingElement.innerHTML = generateStars(product.rating) + ` <span>(${product.review_count || 0} reviews)</span>`;
    }

    // Update stock
    const stockElement = document.querySelector('.product-stock, .stock');
    if (stockElement) {
        if (product.stock > 0) {
            stockElement.textContent = `In Stock (${product.stock} available)`;
            stockElement.className = 'stock in-stock';
        } else {
            stockElement.textContent = 'Out of Stock';
            stockElement.className = 'stock out-of-stock';
        }
    }

    // Update add to cart button
    const addToCartBtn = document.querySelector('.add-to-cart-btn, .btn-add-cart');
    if (addToCartBtn) {
        addToCartBtn.onclick = () => addToCart(product.id, 1);
        if (product.stock === 0) {
            addToCartBtn.disabled = true;
            addToCartBtn.textContent = 'Out of Stock';
        }
    }
}

/**
 * Render product reviews
 */
function renderProductReviews(reviews) {
    const reviewsContainer = document.querySelector('.product-reviews, .reviews-section');
    if (!reviewsContainer) return;

    if (!reviews || reviews.length === 0) {
        reviewsContainer.innerHTML = '<p>No reviews yet. Be the first to review this product!</p>';
        return;
    }

    reviewsContainer.innerHTML = reviews.map(review => `
        <div class="review-item">
            <div class="review-header">
                <strong>${escapeHtml(review.user_name)}</strong>
                <div class="review-rating">${generateStars(review.rating)}</div>
                <span class="review-date">${formatDate(review.created_at)}</span>
            </div>
            ${review.comment ? `<div class="review-comment">${escapeHtml(review.comment)}</div>` : ''}
        </div>
    `).join('');
}

/**
 * Change main product image
 */
function changeMainImage(imageUrl) {
    const mainImage = document.querySelector('.product-main-image img, .zoom-image');
    if (mainImage) {
        mainImage.src = imageUrl;
    }
}

/**
 * Update product count display
 */
async function updateProductCount(params = {}) {
    try {
        const products = await apiClient.getProducts({ ...params, limit: 1 });
        const countElement = document.querySelector('.showing-items p');
        if (countElement) {
            // This is a simplified version - in real app you'd get total count from API
            countElement.textContent = `Showing products`;
        }
    } catch (error) {
        console.error('Error updating product count:', error);
    }
}

/**
 * Initialize cart page
 */
async function initCartPage() {
    if (!apiClient.isAuthenticated()) {
        window.location.href = '../account/login.html';
        return;
    }

    try {
        // Always reload from API to get latest cart data
        const cart = await apiClient.getCart();
        renderCart(cart);
    } catch (error) {
        showNotification('Error loading cart: ' + error.message, 'error');
    }
}

/**
 * Render cart
 */
function renderCart(cart) {
    const cartItemsContainer = document.querySelector('.cart-items, .cart-table tbody');
    if (!cartItemsContainer) return;

    if (!cart.items || cart.items.length === 0) {
        cartItemsContainer.innerHTML = '<tr><td colspan="5" class="text-center">Your cart is empty</td></tr>';
        return;
    }

    cartItemsContainer.innerHTML = cart.items.map(item => `
        <tr class="cart-item" data-item-id="${item.id}">
            <td class="product-img">
                <img src="${item.product_image || '../../image/product-img-1.jpg'}" alt="${item.product_name}">
            </td>
            <td class="product-name">
                <a href="../product/product-detail.html?id=${item.product_id}">${escapeHtml(item.product_name)}</a>
            </td>
            <td class="product-price">${formatPrice(item.unit_price)}</td>
            <td class="product-quantity">
                <input type="number" value="${item.quantity}" min="1" 
                       onchange="updateCartItem(${item.id}, this.value)">
            </td>
            <td class="product-subtotal">${formatPrice(item.subtotal)}</td>
            <td class="product-remove">
                <a href="#" onclick="removeCartItem(${item.id}); return false;">
                    <i class="fa fa-times"></i>
                </a>
            </td>
        </tr>
    `).join('');

    // Update totals
    const totalElement = document.querySelector('.cart-total, .total-amount');
    if (totalElement) {
        totalElement.textContent = formatPrice(cart.total);
    }

    const itemCountElement = document.querySelector('.cart-item-count');
    if (itemCountElement) {
        itemCountElement.textContent = cart.item_count;
    }
}

/**
 * Update cart item quantity
 */
async function updateCartItem(itemId, quantity) {
    try {
        await apiClient.updateCartItem(itemId, parseInt(quantity));
        await initCartPage(); // Reload cart
        updateCartCount();
    } catch (error) {
        showNotification('Error updating cart: ' + error.message, 'error');
    }
}

/**
 * Remove cart item
 */
async function removeCartItem(itemId) {
    if (!confirm('Are you sure you want to remove this item?')) {
        return;
    }

    try {
        await apiClient.removeFromCart(itemId);
        await initCartPage(); // Reload cart
        updateCartCount();
        showNotification('Item removed from cart', 'success');
    } catch (error) {
        showNotification('Error removing item: ' + error.message, 'error');
    }
}

/**
 * Initialize checkout page
 */
async function initCheckoutPage() {
    if (!apiClient.isAuthenticated()) {
        window.location.href = '../account/login.html?redirect=' + encodeURIComponent(window.location.href);
        return;
    }

    try {
        const cart = await apiClient.getCart();
        if (!cart.items || cart.items.length === 0) {
            window.location.href = '../account/cart.html';
            return;
        }

        renderCheckout(cart);
    } catch (error) {
        showNotification('Error loading checkout: ' + error.message, 'error');
    }
}

/**
 * Render checkout
 */
function renderCheckout(cart) {
    // Render order summary
    const orderSummary = document.querySelector('.order-summary, .checkout-summary');
    if (orderSummary) {
        orderSummary.innerHTML = cart.items.map(item => `
            <div class="order-item">
                <span>${escapeHtml(item.product_name)} x ${item.quantity}</span>
                <span>${formatPrice(item.subtotal)}</span>
            </div>
        `).join('') + `
            <div class="order-total">
                <strong>Total: ${formatPrice(cart.total)}</strong>
            </div>
        `;
    }

    // Attach form handler
    const checkoutForm = document.querySelector('.checkout-form, form[action*="checkout"]');
    if (checkoutForm) {
        checkoutForm.onsubmit = handleCheckout;
    }
}

/**
 * Handle checkout form submission
 */
async function handleCheckout(event) {
    event.preventDefault();

    const form = event.target;
    const shippingAddress = form.querySelector('input[name="shipping_address"], textarea[name="shipping_address"]').value;
    const paymentMethod = form.querySelector('select[name="payment_method"], input[name="payment_method"]:checked').value;

    try {
        const order = await apiClient.createOrder({
            shipping_address: shippingAddress,
            payment_method: paymentMethod
        });

        showNotification('Order placed successfully!', 'success');
        setTimeout(() => {
            window.location.href = '../account/my-account.html';
        }, 2000);
    } catch (error) {
        showNotification('Error placing order: ' + error.message, 'error');
    }
}

/**
 * Initialize based on current page
 */
function initPage() {
    const path = window.location.pathname;
    
    if (path.includes('index.html') || path.includes('home')) {
        initHomePage();
    } else if (path.includes('shop.html') || path.includes('shop-')) {
        initShopPage();
    } else if (path.includes('product-detail.html')) {
        initProductDetailPage();
    } else if (path.includes('cart.html')) {
        initCartPage();
    } else if (path.includes('checkout.html')) {
        initCheckoutPage();
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initPage();
    updateCartCount();
});

