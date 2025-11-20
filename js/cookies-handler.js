/**
 * Cookies Handler
 * Maneja cookies para newsletter popup y sesión
 */

/**
 * Cookie utilities
 */
const CookieHandler = {
    /**
     * Set a cookie
     */
    set(name, value, days = 365) {
        const expires = new Date();
        expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
    },

    /**
     * Get a cookie
     */
    get(name) {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        for (let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
        }
        return null;
    },

    /**
     * Delete a cookie
     */
    delete(name) {
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
    },

    /**
     * Check if cookie exists
     */
    exists(name) {
        return this.get(name) !== null;
    }
};

/**
 * Newsletter popup handler
 */
class NewsletterHandler {
    constructor() {
        this.cookieName = 'newsletter_popup';
        this.popupShown = false;
    }

    /**
     * Check if newsletter popup should be shown
     */
    shouldShowPopup() {
        const cookie = CookieHandler.get(this.cookieName);
        return cookie === null || cookie === '';
    }

    /**
     * Dismiss newsletter popup
     */
    async dismissPopup() {
        try {
            // Set cookie locally
            CookieHandler.set(this.cookieName, 'dismissed', 365);
            
            // Also notify server
            try {
                await fetch('/api/cookies/newsletter', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ action: 'dismiss' })
                });
            } catch (error) {
                console.log('Server cookie sync failed, using local cookie only');
            }
            
            this.hidePopup();
        } catch (error) {
            console.error('Error dismissing newsletter popup:', error);
            // Still hide popup even if cookie setting fails
            this.hidePopup();
        }
    }

    /**
     * Accept newsletter subscription
     */
    async acceptNewsletter(email) {
        try {
            // Validate email
            if (!email || !email.includes('@')) {
                showNotification('Please enter a valid email address', 'error');
                return;
            }

            // Register subscription in API
            try {
                const response = await apiClient.request('/newsletter/subscribe', 'POST', {
                    email: email,
                    source: 'popup'
                });

                if (response) {
                    // Set cookie
                    CookieHandler.set(this.cookieName, 'accepted', 365);
                    
                    // Also notify local server for cookie sync
                    try {
                        await fetch('/api/cookies/newsletter', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ action: 'accept', email: email })
                        });
                    } catch (error) {
                        console.log('Local cookie sync failed, but API registration succeeded');
                    }
                    
                    this.hidePopup();
                    showNotification('Thank you for subscribing! You will receive our updates.', 'success');
                }
            } catch (apiError) {
                console.error('API subscription error:', apiError);
                // Even if API fails, set cookie locally
                CookieHandler.set(this.cookieName, 'accepted', 365);
                this.hidePopup();
                showNotification('Subscription registered locally. Please try again later if you don\'t receive confirmation.', 'warning');
            }
        } catch (error) {
            console.error('Error accepting newsletter:', error);
            showNotification('Error subscribing. Please try again.', 'error');
        }
    }

    /**
     * Show newsletter popup
     */
    showPopup() {
        const popup = document.querySelector('.newsletter-popup, #newsletter-popup, .subscribe-popup');
        if (popup && !this.popupShown) {
            popup.style.display = 'block';
            this.popupShown = true;
            
            // Add event listeners
            const dismissBtn = popup.querySelector('.dismiss-newsletter, .close-newsletter, [data-dismiss="newsletter"]');
            if (dismissBtn) {
                dismissBtn.addEventListener('click', () => this.dismissPopup());
            }
            
            // Handle form submission
            const form = popup.querySelector('form');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const email = form.querySelector('input[type="email"]')?.value;
                    if (email) {
                        this.acceptNewsletter(email);
                    }
                });
            }
        }
    }

    /**
     * Hide newsletter popup
     */
    hidePopup() {
        const popup = document.querySelector('.newsletter-popup, #newsletter-popup, .subscribe-popup');
        if (popup) {
            popup.style.display = 'none';
        }
    }

    /**
     * Initialize newsletter popup
     */
    init() {
        // Wait a bit before showing popup (better UX)
        setTimeout(() => {
            if (this.shouldShowPopup()) {
                this.showPopup();
            }
        }, 3000); // Show after 3 seconds
    }
}

/**
 * Session handler
 */
class SessionHandler {
    constructor() {
        this.sessionCookieName = 'a2z_session_token';
        this.checkInterval = null;
    }

    /**
     * Save session token
     */
    saveSession(token) {
        // Save in localStorage (for API client)
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('a2z_auth_token', token);
        }
        
        // Also save in cookie for server sync
        CookieHandler.set(this.sessionCookieName, token, 7); // 7 days
        
        // Notify server
        this.syncSession();
    }

    /**
     * Get session token
     */
    getSession() {
        // Try cookie first
        const cookieToken = CookieHandler.get(this.sessionCookieName);
        if (cookieToken) {
            return cookieToken;
        }
        
        // Fallback to localStorage
        if (typeof localStorage !== 'undefined') {
            return localStorage.getItem('a2z_auth_token');
        }
        
        return null;
    }

    /**
     * Clear session
     */
    clearSession() {
        CookieHandler.delete(this.sessionCookieName);
        if (typeof localStorage !== 'undefined') {
            localStorage.removeItem('a2z_auth_token');
            localStorage.removeItem('a2z_user');
        }
    }

    /**
     * Sync session with server
     */
    async syncSession() {
        try {
            await fetch('/api/cookies/session', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include'
            });
        } catch (error) {
            // Silent fail - not critical
            console.log('Session sync failed (non-critical)');
        }
    }

    /**
     * Initialize session handler
     */
    init() {
        // Sync session on page load
        const token = this.getSession();
        if (token && apiClient) {
            apiClient.token = token;
            // Restore user session
            apiClient.getCurrentUser().catch(() => {
                // If session is invalid, clear it
                this.clearSession();
            });
        }
        
        // Sync session periodically (every 30 minutes)
        this.checkInterval = setInterval(() => {
            if (this.getSession()) {
                this.syncSession();
            }
        }, 30 * 60 * 1000);
    }

    /**
     * Cleanup
     */
    destroy() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
        }
    }
}

// Initialize handlers
const newsletterHandler = new NewsletterHandler();
const sessionHandler = new SessionHandler();

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Initialize newsletter popup
    newsletterHandler.init();
    
    // Initialize session handler
    sessionHandler.init();
    
    // Update API client to use session handler
    if (typeof apiClient !== 'undefined') {
        // Override login to save session
        const originalLogin = apiClient.login.bind(apiClient);
        apiClient.login = async function(email, password) {
            const result = await originalLogin(email, password);
            if (result && result.access_token) {
                sessionHandler.saveSession(result.access_token);
            }
            return result;
        };
        
        // Override logout to clear session
        const originalLogout = apiClient.logout.bind(apiClient);
        apiClient.logout = async function() {
            await originalLogout();
            sessionHandler.clearSession();
        };
    }
});

// Cleanup on page unload
window.addEventListener('beforeunload', function() {
    sessionHandler.destroy();
});

// Export for global use
if (typeof window !== 'undefined') {
    window.CookieHandler = CookieHandler;
    window.newsletterHandler = newsletterHandler;
    window.sessionHandler = sessionHandler;
}

