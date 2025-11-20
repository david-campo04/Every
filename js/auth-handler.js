/**
 * Authentication Handler - Maneja login, registro y autenticación
 */

/**
 * Handle login form submission
 */
async function handleLogin(event) {
    event.preventDefault();
    
    const form = event.target;
    const email = form.querySelector('input[name="email"]').value;
    const password = form.querySelector('input[name="password"]').value;
    const rememberMe = form.querySelector('input[type="checkbox"]')?.checked || false;

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    try {
        await apiClient.login(email, password);
        
        if (rememberMe) {
            // Token is already stored in localStorage
        }

        showNotification('Login successful!', 'success');
        
        // Close popup
        if (typeof jQuery !== 'undefined' && jQuery.magnificPopup) {
            jQuery.magnificPopup.close();
        }

        // Update UI
        updateAuthUI();
        updateCartCount();
        
        // Trigger auth state change event
        window.dispatchEvent(new Event('authStateChanged'));
        
        // Update header
        if (typeof updateHeaderUser === 'function') {
            updateHeaderUser();
        }
        if (typeof updateHeaderCart === 'function') {
            updateHeaderCart();
        }
            
            // Trigger auth state change event
            window.dispatchEvent(new Event('authStateChanged'));
            
            // Update header
            if (typeof updateHeaderUser === 'function') {
                updateHeaderUser();
            }
            if (typeof updateHeaderCart === 'function') {
                updateHeaderCart();
            }

        // Redirect if needed
        const redirectUrl = new URLSearchParams(window.location.search).get('redirect');
        if (redirectUrl) {
            window.location.href = redirectUrl;
        } else {
            // Redirect to home page using navigation utility
            setTimeout(() => {
                if (typeof redirectToHome === 'function') {
                    redirectToHome();
                } else {
                    // Fallback if navigation.js not loaded
                    const currentPath = window.location.pathname;
                    let homePath = '../home/index.html';
                    if (currentPath.includes('templates/account/')) {
                        homePath = '../home/index.html';
                    } else if (currentPath.includes('templates/')) {
                        homePath = 'home/index.html';
                    } else {
                        homePath = 'templates/home/index.html';
                    }
                    window.location.href = homePath;
                }
            }, 1000);
        }
    } catch (error) {
        showNotification('Login failed: ' + error.message, 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

/**
 * Handle registration form submission
 */
async function handleRegister(event) {
    event.preventDefault();
    
    const form = event.target;
    const fullName = form.querySelector('input[name="input"], input[name="full_name"]')?.value || 
                     form.querySelector('input[type="text"][placeholder*="name"], input[placeholder*="name"]')?.value;
    const email = form.querySelector('input[name="email"]').value;
    const password = form.querySelector('input[name="password"]').value;
    const confirmPassword = form.querySelector('input[name="password_confirm"]')?.value || 
                           form.querySelectorAll('input[name="password"]')[1]?.value;

    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Registering...';

    try {
        await apiClient.register(email, password, fullName);
        showNotification('Registration successful! Redirecting to login...', 'success');
        
        // Close registration popup
        if (typeof jQuery !== 'undefined' && jQuery.magnificPopup) {
            jQuery.magnificPopup.close();
        }
        
        // Redirect to login page after a short delay
        setTimeout(() => {
            const currentPath = window.location.pathname;
            let loginPath = '../account/login.html';
            
            if (currentPath.includes('templates/account/')) {
                loginPath = 'login.html';
            } else if (currentPath.includes('templates/')) {
                loginPath = 'account/login.html';
            } else {
                loginPath = 'templates/account/login.html';
            }
            
            window.location.href = loginPath;
        }, 1500);
    } catch (error) {
        showNotification('Registration failed: ' + error.message, 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

/**
 * Handle logout
 */
async function handleLogout() {
    try {
        await apiClient.logout();
        showNotification('Logged out successfully', 'success');
        updateAuthUI();
        updateCartCount();
        
        // Redirect to home page using navigation utility
        setTimeout(() => {
            if (typeof redirectToHome === 'function') {
                redirectToHome();
            } else {
                // Fallback if navigation.js not loaded
                const currentPath = window.location.pathname;
                let homePath = '../home/index.html';
                if (currentPath.includes('templates/account/')) {
                    homePath = '../home/index.html';
                } else if (currentPath.includes('templates/')) {
                    homePath = 'home/index.html';
                } else {
                    homePath = 'templates/home/index.html';
                }
                window.location.href = homePath;
            }
        }, 1000);
    } catch (error) {
        console.error('Logout error:', error);
        // Clear local storage anyway
        apiClient.token = null;
        apiClient.user = null;
        localStorage.removeItem('a2z_auth_token');
        localStorage.removeItem('a2z_user');
        updateAuthUI();
        
        // Redirect to home page
        const currentPath = window.location.pathname;
        let homePath = '../home/index.html';
        
        if (currentPath.includes('templates/account/')) {
            homePath = '../home/index.html';
        } else if (currentPath.includes('templates/')) {
            homePath = 'home/index.html';
        } else {
            homePath = 'templates/home/index.html';
        }
        
        window.location.href = homePath;
    }
}

/**
 * Update UI based on authentication status
 */
function updateAuthUI() {
    const isAuthenticated = apiClient.isAuthenticated();
    const user = apiClient.user;

    // Update login/logout links
    const loginLinks = document.querySelectorAll('.login-link, a[href*="login"]');
    const logoutLinks = document.querySelectorAll('.logout-link');
    const userInfoElements = document.querySelectorAll('.user-info, .user-name');

    if (isAuthenticated && user) {
        // Show user info
        loginLinks.forEach(link => {
            link.style.display = 'none';
        });
        logoutLinks.forEach(link => {
            link.style.display = 'inline';
            link.onclick = handleLogout;
        });
        userInfoElements.forEach(el => {
            el.textContent = user.full_name || user.email;
            el.style.display = 'inline';
        });
    } else {
        // Show login
        loginLinks.forEach(link => {
            link.style.display = 'inline';
        });
        logoutLinks.forEach(link => {
            link.style.display = 'none';
        });
        userInfoElements.forEach(el => {
            el.style.display = 'none';
        });
    }
}

/**
 * Initialize authentication handlers
 */
function initAuthHandlers() {
    // Attach login form handler
    const loginForms = document.querySelectorAll('form.subscribe-popup-form');
    loginForms.forEach(form => {
        const emailInput = form.querySelector('input[name="email"][type="email"]');
        const passwordInput = form.querySelector('input[name="password"][type="password"]');
        
        if (emailInput && passwordInput && !form.dataset.handlerAttached) {
            form.addEventListener('submit', handleLogin);
            form.dataset.handlerAttached = 'true';
        }
    });

    // Attach registration form handler
    const registerForms = document.querySelectorAll('form.subscribe-popup-form');
    registerForms.forEach(form => {
        const nameInput = form.querySelector('input[name="input"], input[name="full_name"]');
        const emailInput = form.querySelector('input[name="email"]');
        const passwordInputs = form.querySelectorAll('input[name="password"]');
        
        if (nameInput && emailInput && passwordInputs.length >= 2 && !form.dataset.registerAttached) {
            form.addEventListener('submit', handleRegister);
            form.dataset.registerAttached = 'true';
        }
    });

    // Update UI on load
    updateAuthUI();
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initAuthHandlers();
    
    // Check if user is authenticated
    if (apiClient.isAuthenticated()) {
        apiClient.getCurrentUser().then(() => {
            updateAuthUI();
        });
    }
});

