/**
 * Home Page Cleaner
 * Limpia todos los productos hardcodeados y los reemplaza con datos de la API
 */

/**
 * Clear all hardcoded products from home page
 */
function clearHardcodedProducts() {
    // Find all product containers
    const productContainers = document.querySelectorAll(
        '.products-slider4.products-style-2, ' +
        '.products-slider5, ' +
        '.owl-carousel.products-style-2, ' +
        '#deals-products-container, ' +
        '#featured-products-container, ' +
        '#new-products-container'
    );

    productContainers.forEach(container => {
        // Remove ALL items that contain product-box (hardcoded products)
        const items = container.querySelectorAll('.item');
        items.forEach(item => {
            // Remove if it's a product item (has product-box class)
            if (item.querySelector('.product-box')) {
                item.remove();
            }
        });

        // Add loading placeholder if container is empty
        if (container.children.length === 0 || container.querySelectorAll('.item').length === 0) {
            container.innerHTML = '<div class="item"><div class="text-center p-4"><i class="fa fa-spinner fa-spin"></i> Loading products...</div></div>';
        }
    });
}

/**
 * Initialize home page with API data
 */
async function initHomePageAPI() {
    // Clear hardcoded products first
    clearHardcodedProducts();

    // Wait a bit for DOM to settle
    await new Promise(resolve => setTimeout(resolve, 100));

    // Load products for each section
    const sections = [
        { selector: '#deals-products-container', params: { limit: 8, skip: 0 }, title: 'Deals of the Day' },
        { selector: '#featured-products-container', params: { limit: 8, skip: 8 }, title: 'Featured Products' },
        { selector: '#new-products-container', params: { limit: 8, skip: 16 }, title: 'New Products' },
    ];

    for (const section of sections) {
        const container = document.querySelector(section.selector);
        if (container) {
            // Clear hardcoded items first
            const hardcodedItems = container.querySelectorAll('.item:not([style*="display:none"])');
            hardcodedItems.forEach(item => {
                if (item.querySelector('.product-box')) {
                    item.remove();
                }
            });

            // Add loading placeholder if empty
            if (container.querySelectorAll('.item').length === 0) {
                container.innerHTML = '<div class="item"><div class="text-center p-4"><i class="fa fa-spinner fa-spin"></i> Loading products...</div></div>';
            }

            try {
                await loadProducts(section.selector, section.params, renderProductCard);
            } catch (error) {
                console.error(`Error loading ${section.title}:`, error);
                container.innerHTML = '<div class="item"><div class="text-center p-4 text-danger">Error loading products</div></div>';
            }
        }
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Clear hardcoded content immediately
    clearHardcodedProducts();
    
    // Wait for API client to be ready
    const checkAPI = setInterval(() => {
        if (typeof apiClient !== 'undefined' && typeof loadProducts !== 'undefined') {
            clearInterval(checkAPI);
            // Then load from API
            setTimeout(() => {
                initHomePageAPI();
            }, 500);
        }
    }, 100);
    
    // Timeout after 5 seconds
    setTimeout(() => {
        clearInterval(checkAPI);
        if (typeof apiClient !== 'undefined' && typeof loadProducts !== 'undefined') {
            initHomePageAPI();
        }
    }, 5000);
});

