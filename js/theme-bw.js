/* ===============================================
   A2Z Clone - Black & White Theme JavaScript
   =============================================== */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize theme enhancements
    initThemeEnhancements();
    
    // Add smooth scrolling for anchor links
    initSmoothScrolling();
    
    // Add theme-specific animations
    initThemeAnimations();
    
    // Initialize theme-specific interactions
    initThemeInteractions();
});

function initThemeEnhancements() {
    // Add theme class to body if not already present
    if (!document.body.classList.contains('theme-bw')) {
        document.body.classList.add('theme-bw');
    }
    
    // Special handling for home page logo
    if (document.body.classList.contains('home-page')) {
        initHomePageLogo();
    }
    
    // Add fade-in animation to main content
    const mainContent = document.querySelector('main, .main-content, .content');
    if (mainContent) {
        mainContent.classList.add('fade-in');
    }
    
    // Add slide-up animation to cards and product boxes
    const cards = document.querySelectorAll('.product-box, .news-box, .card, .servicebox');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.1}s`;
        card.classList.add('slide-up');
    });
}

function initHomePageLogo() {
    // Ensure home page logo has correct styling
    const headerLogo = document.querySelector('.header-logo img');
    const loaderLogo = document.querySelector('.loading_wrap img');
    
    if (headerLogo) {
        // Force the home page logo styling - no filters, just background
        headerLogo.style.filter = 'none';
        headerLogo.style.backgroundColor = '#ffffff';
        headerLogo.style.padding = '10px 15px';
        headerLogo.style.borderRadius = '8px';
        headerLogo.style.border = '2px solid #e8e8e8';
        headerLogo.style.boxShadow = '0 2px 8px rgba(26, 26, 26, 0.1)';
        headerLogo.style.transition = 'all 0.3s ease';
    }
    
    if (loaderLogo) {
        // Force the loader logo styling - no filters, just background
        loaderLogo.style.filter = 'none';
        loaderLogo.style.backgroundColor = '#ffffff';
        loaderLogo.style.padding = '10px 15px';
        loaderLogo.style.borderRadius = '8px';
        loaderLogo.style.border = '2px solid #e8e8e8';
        loaderLogo.style.boxShadow = '0 2px 8px rgba(26, 26, 26, 0.1)';
    }
}

function initSmoothScrolling() {
    // Smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

function initThemeAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll('.product-box, .news-box, .card, .servicebox, .section-title');
    animateElements.forEach(el => {
        observer.observe(el);
    });
}

function initThemeInteractions() {
    // Enhanced hover effects for buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Enhanced hover effects for cards
    const cards = document.querySelectorAll('.product-box, .news-box, .card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 15px 35px rgba(26, 26, 26, 0.2)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 2px 10px rgba(26, 26, 26, 0.1)';
        });
    });
    
    // Theme toggle functionality (if needed in the future)
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('theme-bw');
            // Save theme preference
            localStorage.setItem('theme', document.body.classList.contains('theme-bw') ? 'bw' : 'default');
        });
    }
    
    // Load saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'bw') {
        document.body.classList.add('theme-bw');
    }
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
    .animate-in {
        animation: slideInUp 0.6s ease-out forwards;
    }
    
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .theme-bw .btn {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .theme-bw .product-box,
    .theme-bw .news-box,
    .theme-bw .card {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .theme-bw .navbar-nav .nav-link {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .theme-bw .sub-menu {
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
`;

document.head.appendChild(style);

// Export functions for external use
window.ThemeBW = {
    initThemeEnhancements,
    initSmoothScrolling,
    initThemeAnimations,
    initThemeInteractions
};
