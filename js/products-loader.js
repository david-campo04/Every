/**
 * Products Loader - Carga y renderiza productos desde la API
 */

/**
 * Render product card HTML
 */
function renderProductCard(product) {
    const imageUrl = product.images && product.images.length > 0 
        ? product.images[0] 
        : '../../image/product-img-1.jpg';
    
    const rating = product.rating || 0;
    const stars = generateStars(rating);
    const price = formatPrice(product.price);
    
    return `
        <div class="item">
            <div class="product-box common-cart-box">
                <div class="product-img common-cart-img">
                    <img src="${imageUrl}" alt="${product.name}" onerror="this.src='../../image/product-img-1.jpg'">
                    <div class="hover-option">
                        <ul class="hover-icon">
                            <li><a href="#" onclick="addToCart(${product.id}); return false;"><i class="fa fa-shopping-cart"></i></a></li>
                            <li><a href="#" onclick="addToWishlist(${product.id}); return false;"><i class="fa fa-heart"></i></a></li>
                            <li><a href="../product/product-detail.html?id=${product.id}" class="quickview-popup-link"><i class="fa fa-eye"></i></a></li>
                            <li><a href="#" onclick="compareProduct(${product.id}); return false;"><i class="fa fa-refresh"></i></a></li>
                        </ul>
                    </div>
                </div>
                <div class="product-info common-cart-info">
                    <a href="../product/product-detail.html?id=${product.id}" class="cart-name">${escapeHtml(product.name)}</a>
                    <div class="product-rate">${stars}</div>
                    <p class="cart-price">${price}</p>
                </div>
            </div>
        </div>
    `;
}

/**
 * Render product grid item HTML
 */
function renderProductGridItem(product) {
    const imageUrl = product.images && product.images.length > 0 
        ? product.images[0] 
        : '../../image/product-img-1.jpg';
    
    const rating = product.rating || 0;
    const stars = generateStars(rating);
    const price = formatPrice(product.price);
    
    return `
        <div class="col-md-4 col-6">
            <div class="product-box common-cart-box box-1">
                <div class="product-img common-cart-img">
                    <img src="${imageUrl}" alt="${product.name}" onerror="this.src='../../image/product-img-1.jpg'">
                    <div class="hover-option">
                        <div class="add-cart-btn">
                            <a href="#" class="btn btn-primary" onclick="addToCart(${product.id}); return false;">Add To Cart</a>
                        </div>
                        <ul class="hover-icon">
                            <li><a href="#" onclick="addToWishlist(${product.id}); return false;"><i class="fa fa-heart"></i></a></li>
                            <li><a href="../product/product-detail.html?id=${product.id}"><i class="fa fa-eye"></i></a></li>
                            <li><a href="#" onclick="compareProduct(${product.id}); return false;"><i class="fa fa-refresh"></i></a></li>
                        </ul>
                    </div>
                </div>
                <div class="product-info common-cart-info text-center">
                    <a href="../product/product-detail.html?id=${product.id}" class="cart-name">${escapeHtml(product.name)}</a>
                    <p class="cart-price">${price}</p>
                    ${product.description ? `<p class="product-list-text">${escapeHtml(product.description.substring(0, 100))}...</p>` : ''}
                    <div class="hover-option">
                        <div class="add-cart-btn">
                            <a href="#" class="btn btn-primary" onclick="addToCart(${product.id}); return false;">Add To Cart</a>
                        </div>
                        <ul class="hover-icon">
                            <li><a href="#" onclick="addToWishlist(${product.id}); return false;"><i class="fa fa-heart"></i></a></li>
                            <li><a href="../product/product-detail.html?id=${product.id}"><i class="fa fa-eye"></i></a></li>
                            <li><a href="#" onclick="compareProduct(${product.id}); return false;"><i class="fa fa-refresh"></i></a></li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/**
 * Generate star rating HTML
 */
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    let starsHtml = '';
    for (let i = 0; i < fullStars; i++) {
        starsHtml += '<i class="ion-android-star"></i>';
    }
    if (hasHalfStar) {
        starsHtml += '<i class="ion-android-star-half"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
        starsHtml += '<i class="ion-android-star-outline"></i>';
    }
    return starsHtml;
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Load products and render in container
 */
async function loadProducts(containerSelector, params = {}, renderFunction = renderProductCard) {
    try {
        const container = document.querySelector(containerSelector);
        if (!container) {
            console.error('Container not found:', containerSelector);
            return;
        }

        // Show loading
        container.innerHTML = '<div class="text-center"><i class="fa fa-spinner fa-spin"></i> Loading products...</div>';

        const products = await apiClient.getProducts(params);
        
        if (!products || products.length === 0) {
            container.innerHTML = '<div class="text-center"><p>No products found</p></div>';
            return;
        }

        // Remove any loading placeholders or hardcoded items first
        const existingItems = container.querySelectorAll('.item');
        existingItems.forEach(item => {
            // Keep only hidden placeholder items
            if (!item.style.display || !item.style.display.includes('none')) {
                item.remove();
            }
        });

        // Render products
        if (products && products.length > 0) {
            container.innerHTML = products.map(renderFunction).join('');
        } else {
            container.innerHTML = '<div class="item"><div class="text-center p-4">No products available</div></div>';
        }

        // Reinitialize carousel if it's an owl-carousel
        if (container.classList.contains('owl-carousel')) {
            if (typeof jQuery !== 'undefined' && jQuery.fn.owlCarousel) {
                // Destroy existing carousel
                try {
                    container.owlCarousel('destroy');
                } catch (e) {
                    // Carousel might not be initialized yet
                }
                
                // Get options from data attributes or use defaults
                const margin = container.dataset.margin || 30;
                const dots = container.dataset.dots === 'true';
                const autoplay = container.dataset.autoplay === 'true';
                const nav = container.dataset.nav !== 'false';
                const loop = container.dataset.loop === 'true';

                const options = {
                    margin: parseInt(margin),
                    dots: dots,
                    autoplay: autoplay,
                    nav: nav,
                    loop: loop,
                    responsive: {
                        0: { items: 1 },
                        480: { items: 2 },
                        768: { items: 3 },
                        992: { items: 4 }
                    }
                };
                
                // Initialize carousel after a short delay to ensure DOM is ready
                setTimeout(() => {
                    jQuery(container).owlCarousel(options);
                }, 100);
            }
        }

    } catch (error) {
        console.error('Error loading products:', error);
        const container = document.querySelector(containerSelector);
        if (container) {
            container.innerHTML = '<div class="text-center text-danger"><p>Error loading products. Please try again later.</p></div>';
        }
    }
}

/**
 * Add product to cart
 */
async function addToCart(productId, quantity = 1) {
    if (!apiClient.isAuthenticated()) {
        showNotification('Please login to add items to cart', 'warning');
        // Open login popup
        if (typeof jQuery !== 'undefined' && jQuery.magnificPopup) {
            jQuery.magnificPopup.open({
                items: { src: '#test-popup1' },
                type: 'inline'
            });
        }
        return;
    }

    try {
        await apiClient.addToCart(productId, quantity);
        showNotification('Product added to cart successfully!', 'success');
        
        // Update cart count
        if (typeof updateCartCount === 'function') {
            updateCartCount();
        }
        
        // Update header cart
        if (typeof updateHeaderCart === 'function') {
            await updateHeaderCart();
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Error adding product to cart: ' + error.message, 'error');
    }
}

// Make addToCart globally available
if (typeof window !== 'undefined') {
    window.addToCart = addToCart;
}

/**
 * Add product to wishlist
 */
async function addToWishlist(productId) {
    if (!apiClient.isAuthenticated()) {
        showNotification('Please login to add items to wishlist', 'warning');
        return;
    }

    try {
        await apiClient.addToWishlist(productId);
        showNotification('Product added to wishlist!', 'success');
    } catch (error) {
        showNotification('Error adding to wishlist: ' + error.message, 'error');
    }
}

/**
 * Compare product (placeholder)
 */
function compareProduct(productId) {
    showNotification('Compare feature coming soon', 'info');
}

/**
 * Update cart count in header
 */
async function updateCartCount() {
    if (!apiClient.isAuthenticated()) {
        return;
    }

    try {
        const cart = await apiClient.getCart();
        const count = cart.item_count || 0;
        const cartElements = document.querySelectorAll('.cart-count, .cart-count-badge');
        cartElements.forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'inline' : 'none';
        });
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Update cart count if user is authenticated
    if (apiClient.isAuthenticated()) {
        updateCartCount();
    }
});

