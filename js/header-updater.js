/**
 * Header Updater - Actualiza el header dinámicamente
 * Maneja carrito, usuario, y botones según autenticación
 */

/**
 * Update cart in header
 */
async function updateHeaderCart() {
    const cartIcon = document.querySelector('.header-cart .cart-icon span, .cart-count');
    const cartTotal = document.querySelector('.header-cart a');
    const cartBox = document.querySelector('.cart-box .cart-info');
    const cartTotalPrice = document.querySelector('.price-prodect .total-price, .cart-total-price');
    const cartViewBtn = document.querySelector('.cart-btn a');

    if (!apiClient.isAuthenticated()) {
        // Hide cart count if not authenticated
        if (cartIcon) {
            cartIcon.textContent = '0';
            cartIcon.style.display = 'none';
        }
        if (cartTotal) {
            const totalText = cartTotal.querySelector('i').parentElement;
            if (totalText) {
                totalText.innerHTML = '$0.00<i class="fa fa-angle-down"></i>';
            }
        }
        if (cartBox) {
            cartBox.innerHTML = '<div class="text-center p-3"><p>Your cart is empty</p><a href="../account/login.html" class="btn btn-primary btn-sm">Login to view cart</a></div>';
        }
        if (cartTotalPrice) {
            cartTotalPrice.textContent = '$0.00';
        }
        return;
    }

    try {
        const cart = await apiClient.getCart();
        const itemCount = cart.item_count || 0;
        const total = cart.total || 0;

        // Update cart count
        if (cartIcon) {
            cartIcon.textContent = itemCount;
            cartIcon.style.display = itemCount > 0 ? 'inline' : 'none';
        }

        // Update cart total
        if (cartTotal) {
            const totalText = cartTotal.querySelector('i')?.parentElement;
            if (totalText) {
                totalText.innerHTML = `${formatPrice(total)}<i class="fa fa-angle-down"></i>`;
            } else {
                // Fallback if structure is different
                const textNode = Array.from(cartTotal.childNodes).find(node => node.nodeType === 3);
                if (textNode) {
                    textNode.textContent = formatPrice(total);
                }
            }
        }

        // Update cart items in dropdown
        if (cartBox) {
            if (!cart.items || cart.items.length === 0) {
                cartBox.innerHTML = '<div class="text-center p-3"><p>Your cart is empty</p></div>';
            } else {
                cartBox.innerHTML = cart.items.slice(0, 3).map(item => `
                    <div class="cart-prodect d-flex">
                        <div class="cart-img">
                            <img src="${item.product_image || '../../image/product-img-1.jpg'}" 
                                 alt="${item.product_name}" 
                                 onerror="this.src='../../image/product-img-1.jpg'">
                        </div>
                        <div class="cart-product">
                            <a href="../product/product-detail.html?id=${item.product_id}">${escapeHtml(item.product_name)}</a>
                            <p>${formatPrice(item.unit_price)} x ${item.quantity}</p>
                        </div>
                        <a href="#" class="close-icon d-flex align-items-center" 
                           onclick="removeCartItemFromHeader(${item.id}); return false;">
                            <i class="ion-close"></i>
                        </a>
                    </div>
                `).join('');

                // Add "View All" if more than 3 items
                if (cart.items.length > 3) {
                    cartBox.innerHTML += `<div class="text-center p-2"><small>+${cart.items.length - 3} more items</small></div>`;
                }
            }
        }

        // Update total price
        if (cartTotalPrice) {
            cartTotalPrice.textContent = formatPrice(total);
        }

        // Update view cart link
        if (cartViewBtn) {
            cartViewBtn.href = '../account/cart.html';
        }

    } catch (error) {
        console.error('Error updating header cart:', error);
        // On error, show empty cart
        if (cartIcon) {
            cartIcon.textContent = '0';
            cartIcon.style.display = 'none';
        }
        if (cartBox) {
            cartBox.innerHTML = '<div class="text-center p-3"><p>Error loading cart</p></div>';
        }
    }
}

/**
 * Remove cart item from header
 */
async function removeCartItemFromHeader(itemId) {
    if (!confirm('Remove this item from cart?')) {
        return;
    }

    try {
        await apiClient.removeFromCart(itemId);
        await updateHeaderCart();
        updateCartCount();
        showNotification('Item removed from cart', 'success');
    } catch (error) {
        showNotification('Error removing item: ' + error.message, 'error');
    }
}

/**
 * Update user info in header
 */
async function updateHeaderUser() {
    const loginLinks = document.querySelectorAll('a[href*="login"], .open-popup-link[href*="popup1"]');
    const userInfoElements = document.querySelectorAll('.user-info, .user-name');
    const vendorDashboardLinks = document.querySelectorAll('a[href*="vendor-dashboard"]');
    const myAccountLinks = document.querySelectorAll('a[href*="my-account"]');
    const logoutLinks = document.querySelectorAll('.logout-link, [onclick*="handleLogout"]');

    if (!apiClient.isAuthenticated()) {
        // Show login links
        loginLinks.forEach(link => {
            link.style.display = 'inline';
        });
        // Hide user info
        userInfoElements.forEach(el => {
            el.style.display = 'none';
        });
        // Hide vendor dashboard (only for vendors)
        vendorDashboardLinks.forEach(link => {
            link.style.display = 'none';
        });
        // Hide logout
        logoutLinks.forEach(link => {
            link.style.display = 'none';
        });
        return;
    }

    try {
        const user = await apiClient.getCurrentUser();
        if (!user) return;

        // Hide login links
        loginLinks.forEach(link => {
            link.style.display = 'none';
        });

        // Show user info - update both .user-info and .user-name
        userInfoElements.forEach(el => {
            const userName = user.full_name || user.email || 'User';
            if (el.classList.contains('user-name')) {
                el.textContent = userName;
            } else if (el.classList.contains('user-info')) {
                el.innerHTML = `<span class="user-name">${userName}</span>`;
            } else {
                el.textContent = userName;
            }
            el.style.display = 'inline';
            el.style.visibility = 'visible';
        });
        
        // Also update any .user-name elements inside .user-info
        document.querySelectorAll('.user-info .user-name').forEach(el => {
            el.textContent = user.full_name || user.email || 'User';
        });

        // Show/hide vendor dashboard based on role
        const isVendor = user.role === 'vendor' || user.role === 'admin';
        vendorDashboardLinks.forEach(link => {
            if (isVendor) {
                link.style.display = 'inline';
                link.style.visibility = 'visible';
            } else {
                link.style.display = 'none';
                link.style.visibility = 'hidden';
            }
        });

        // Show my account and logout
        myAccountLinks.forEach(link => {
            link.style.display = 'inline';
        });
        logoutLinks.forEach(link => {
            link.style.display = 'inline';
            link.onclick = handleLogout;
        });

    } catch (error) {
        console.error('Error updating header user:', error);
    }
}

/**
 * Initialize header updates
 */
function initHeaderUpdates() {
    // Update cart
    updateHeaderCart();
    
    // Update user info
    updateHeaderUser();

    // Update cart periodically (every 30 seconds)
    setInterval(() => {
        if (apiClient.isAuthenticated()) {
            updateHeaderCart();
        }
    }, 30000);

    // Update when page becomes visible
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden && apiClient.isAuthenticated()) {
            updateHeaderCart();
        }
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initHeaderUpdates();
});

// Export for global use
if (typeof window !== 'undefined') {
    window.updateHeaderCart = updateHeaderCart;
    window.updateHeaderUser = updateHeaderUser;
    window.removeCartItemFromHeader = removeCartItemFromHeader;
}

