/**
 * Navigation Utilities
 * Utilidades para navegación y redirección
 */

/**
 * Get home page path based on current location
 */
function getHomePath() {
    const currentPath = window.location.pathname;
    
    if (currentPath.includes('templates/account/')) {
        return '../home/index.html';
    } else if (currentPath.includes('templates/shop/')) {
        return '../home/index.html';
    } else if (currentPath.includes('templates/product/')) {
        return '../home/index.html';
    } else if (currentPath.includes('templates/vendor/')) {
        return '../home/index.html';
    } else if (currentPath.includes('templates/')) {
        return 'home/index.html';
    } else if (currentPath.includes('account/')) {
        return '../templates/home/index.html';
    } else {
        return 'templates/home/index.html';
    }
}

/**
 * Redirect to home page
 */
function redirectToHome() {
    window.location.href = getHomePath();
}

/**
 * Redirect to login page with optional return URL
 */
function redirectToLogin(returnUrl = null) {
    const currentPath = window.location.pathname;
    let loginPath = '../account/login.html';
    
    if (currentPath.includes('templates/account/')) {
        loginPath = 'login.html';
    } else if (currentPath.includes('templates/')) {
        loginPath = 'account/login.html';
    } else if (currentPath.includes('account/')) {
        loginPath = 'login.html';
    } else {
        loginPath = 'templates/account/login.html';
    }
    
    if (returnUrl) {
        loginPath += '?redirect=' + encodeURIComponent(returnUrl);
    } else {
        loginPath += '?redirect=' + encodeURIComponent(window.location.href);
    }
    
    window.location.href = loginPath;
}

/**
 * Redirect to my account page
 */
function redirectToMyAccount() {
    const currentPath = window.location.pathname;
    let accountPath = '../account/my-account.html';
    
    if (currentPath.includes('templates/account/')) {
        accountPath = 'my-account.html';
    } else if (currentPath.includes('templates/')) {
        accountPath = 'account/my-account.html';
    } else if (currentPath.includes('account/')) {
        accountPath = 'my-account.html';
    } else {
        accountPath = 'templates/account/my-account.html';
    }
    
    window.location.href = accountPath;
}

/**
 * Redirect to shop page
 */
function redirectToShop(categoryId = null) {
    const currentPath = window.location.pathname;
    let shopPath = '../shop/shop.html';
    
    if (currentPath.includes('templates/account/')) {
        shopPath = '../shop/shop.html';
    } else if (currentPath.includes('templates/')) {
        shopPath = 'shop/shop.html';
    } else {
        shopPath = 'templates/shop/shop.html';
    }
    
    if (categoryId) {
        shopPath += '?category_id=' + categoryId;
    }
    
    window.location.href = shopPath;
}

/**
 * Redirect to product detail page
 */
function redirectToProduct(productId) {
    const currentPath = window.location.pathname;
    let productPath = '../product/product-detail.html';
    
    if (currentPath.includes('templates/account/')) {
        productPath = '../product/product-detail.html';
    } else if (currentPath.includes('templates/')) {
        productPath = 'product/product-detail.html';
    } else {
        productPath = 'templates/product/product-detail.html';
    }
    
    productPath += '?id=' + productId;
    window.location.href = productPath;
}

/**
 * Redirect to cart page
 */
function redirectToCart() {
    const currentPath = window.location.pathname;
    let cartPath = '../account/cart.html';
    
    if (currentPath.includes('templates/account/')) {
        cartPath = 'cart.html';
    } else if (currentPath.includes('templates/')) {
        cartPath = 'account/cart.html';
    } else {
        cartPath = 'templates/account/cart.html';
    }
    
    window.location.href = cartPath;
}

/**
 * Redirect to checkout page
 */
function redirectToCheckout() {
    const currentPath = window.location.pathname;
    let checkoutPath = '../account/checkout.html';
    
    if (currentPath.includes('templates/account/')) {
        checkoutPath = 'checkout.html';
    } else if (currentPath.includes('templates/')) {
        checkoutPath = 'account/checkout.html';
    } else {
        checkoutPath = 'templates/account/checkout.html';
    }
    
    window.location.href = checkoutPath;
}

// Make functions globally available
if (typeof window !== 'undefined') {
    window.getHomePath = getHomePath;
    window.redirectToHome = redirectToHome;
    window.redirectToLogin = redirectToLogin;
    window.redirectToMyAccount = redirectToMyAccount;
    window.redirectToShop = redirectToShop;
    window.redirectToProduct = redirectToProduct;
    window.redirectToCart = redirectToCart;
    window.redirectToCheckout = redirectToCheckout;
}

