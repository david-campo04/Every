/* ===============================================
   A2Z Clone - Vendor Dashboard JavaScript
   =============================================== */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize vendor dashboard
    initVendorDashboard();
    
    // Initialize navigation
    initNavigation();
    
    // Initialize charts
    initCharts();
    
    // Initialize forms
    initForms();
    
    // Initialize chat
    initChat();
    
    // Initialize notifications
    initNotifications();
    
    // Initialize responsive features
    initResponsive();
});

function initVendorDashboard() {
    console.log('Vendor Dashboard initialized');
    
    // Add loading animation
    const preloader = document.getElementById('preloader');
    if (preloader) {
        setTimeout(() => {
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 300);
        }, 1000);
    }
    
    // Initialize dashboard stats
    initDashboardStats();
}

function initDashboardStats() {
    // Generate realistic stats data
    const stats = generateDashboardStats();
    
    // Animate stats counters
    animateCounter('total-sales', stats.totalSales, '$', 2000);
    animateCounter('total-orders', stats.totalOrders, '', 1500);
    animateCounter('avg-rating', stats.avgRating, '', 1000, 1);
    animateCounter('product-views', stats.productViews, '', 1800);
    
    // Update change indicators
    updateChangeIndicator('sales-change', stats.salesChange);
    updateChangeIndicator('orders-change', stats.ordersChange);
    updateChangeIndicator('rating-change', stats.ratingChange);
    updateChangeIndicator('views-change', stats.viewsChange);
}

function generateDashboardStats() {
    // Generate realistic vendor stats
    const currentMonth = new Date().getMonth();
    const salesData = generateSalesData();
    const ordersData = generateOrdersData();
    
    // Calculate totals
    const totalSales = salesData.reduce((sum, val) => sum + val, 0);
    const totalOrders = ordersData.reduce((sum, val) => sum + val, 0);
    
    // Calculate changes (comparing current month to previous month)
    const currentSales = salesData[currentMonth];
    const previousSales = salesData[currentMonth - 1] || salesData[salesData.length - 1];
    const salesChange = ((currentSales - previousSales) / previousSales * 100).toFixed(1);
    
    const currentOrders = ordersData[currentMonth];
    const previousOrders = ordersData[currentMonth - 1] || ordersData[ordersData.length - 1];
    const ordersChange = ((currentOrders - previousOrders) / previousOrders * 100).toFixed(1);
    
    // Generate other realistic stats
    const avgRating = (4.2 + Math.random() * 0.8).toFixed(1);
    const ratingChange = (Math.random() * 0.4 - 0.2).toFixed(1);
    
    const productViews = Math.floor(1500 + Math.random() * 2000);
    const viewsChange = (Math.random() * 20 + 5).toFixed(1);
    
    return {
        totalSales: totalSales,
        totalOrders: totalOrders,
        avgRating: parseFloat(avgRating),
        productViews: productViews,
        salesChange: parseFloat(salesChange),
        ordersChange: parseFloat(ordersChange),
        ratingChange: parseFloat(ratingChange),
        viewsChange: parseFloat(viewsChange)
    };
}

function animateCounter(elementId, targetValue, prefix = '', duration = 2000, decimals = 0) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const startValue = 0;
    const startTime = performance.now();
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = startValue + (targetValue - startValue) * easeOutQuart;
        
        if (decimals > 0) {
            element.textContent = prefix + currentValue.toFixed(decimals);
        } else {
            element.textContent = prefix + Math.floor(currentValue).toLocaleString();
        }
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        } else {
            if (decimals > 0) {
                element.textContent = prefix + targetValue.toFixed(decimals);
            } else {
                element.textContent = prefix + targetValue.toLocaleString();
            }
        }
    }
    
    requestAnimationFrame(updateCounter);
}

function updateChangeIndicator(elementId, changeValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const isPositive = changeValue >= 0;
    const sign = isPositive ? '+' : '';
    const value = Math.abs(changeValue).toFixed(1);
    
    element.textContent = `${sign}${value}${elementId.includes('rating') ? '' : '%'}`;
    element.className = `stat-change ${isPositive ? 'positive' : 'negative'}`;
}

function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const dashboardTabs = document.querySelectorAll('.dashboard-tab');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all nav items
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // Add active class to clicked nav item
            this.parentElement.classList.add('active');
            
            // Hide all dashboard tabs
            dashboardTabs.forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Show selected tab
            const targetId = this.getAttribute('href').substring(1);
            const targetTab = document.getElementById(targetId);
            if (targetTab) {
                targetTab.classList.add('active');
                
                // Initialize specific tab content
                initTabContent(targetId);
            }
        });
    });
}

function initTabContent(tabId) {
    switch(tabId) {
        case 'sales-stats':
            initSalesChart();
            break;
        case 'chats':
            initChatInterface();
            break;
        case 'inventory':
            initInventoryTable();
            break;
        case 'notifications':
            markNotificationsAsRead();
            break;
    }
}

function initCharts() {
    // Initialize sales chart when sales-stats tab is active
    if (document.getElementById('sales-stats').classList.contains('active')) {
        initSalesChart();
    }
}

function initSalesChart() {
    const ctx = document.getElementById('salesChart');
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (window.salesChart) {
        window.salesChart.destroy();
    }
    
    // Generate realistic sales data for the last 12 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const salesData = generateSalesData();
    const ordersData = generateOrdersData();
    
    window.salesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Sales Revenue ($)',
                data: salesData,
                borderColor: '#1a1a1a',
                backgroundColor: 'rgba(26, 26, 26, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#1a1a1a',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }, {
                label: 'Orders Count',
                data: ordersData,
                borderColor: '#6b6b6b',
                backgroundColor: 'rgba(107, 107, 107, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6b6b6b',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8,
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#1a1a1a',
                        font: {
                            size: 14,
                            weight: '500'
                        },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 26, 0.9)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: '#1a1a1a',
                    borderWidth: 1,
                    cornerRadius: 8,
                    displayColors: true
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    ticks: {
                        color: '#6b6b6b',
                        font: {
                            size: 12
                        },
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    },
                    grid: {
                        color: '#e8e8e8',
                        drawBorder: false
                    },
                    title: {
                        display: true,
                        text: 'Revenue ($)',
                        color: '#1a1a1a',
                        font: {
                            size: 14,
                            weight: '600'
                        }
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    ticks: {
                        color: '#6b6b6b',
                        font: {
                            size: 12
                        }
                    },
                    grid: {
                        drawOnChartArea: false,
                    },
                    title: {
                        display: true,
                        text: 'Orders',
                        color: '#1a1a1a',
                        font: {
                            size: 14,
                            weight: '600'
                        }
                    }
                },
                x: {
                    ticks: {
                        color: '#6b6b6b',
                        font: {
                            size: 12
                        }
                    },
                    grid: {
                        color: '#e8e8e8',
                        drawBorder: false
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            animation: {
                duration: 2000,
                easing: 'easeInOutQuart'
            }
        }
    });
}

function generateSalesData() {
    // Generate realistic sales data with seasonal trends
    const baseSales = 15000;
    const seasonalMultiplier = [0.8, 0.9, 1.1, 1.2, 1.3, 1.4, 1.2, 1.1, 1.0, 1.3, 1.5, 1.6]; // Holiday season boost
    const randomVariation = 0.2; // 20% random variation
    
    return seasonalMultiplier.map((multiplier, index) => {
        const baseValue = baseSales * multiplier;
        const variation = (Math.random() - 0.5) * randomVariation * baseValue;
        return Math.round(baseValue + variation);
    });
}

function generateOrdersData() {
    // Generate realistic order count data
    const baseOrders = 80;
    const seasonalMultiplier = [0.7, 0.8, 1.0, 1.1, 1.2, 1.3, 1.1, 1.0, 0.9, 1.2, 1.4, 1.5];
    const randomVariation = 0.15; // 15% random variation
    
    return seasonalMultiplier.map((multiplier, index) => {
        const baseValue = baseOrders * multiplier;
        const variation = (Math.random() - 0.5) * randomVariation * baseValue;
        return Math.round(baseValue + variation);
    });
}

function initForms() {
    // Product form
    const productForm = document.querySelector('.product-form');
    if (productForm) {
        productForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleProductSubmission();
        });
    }
    
    // Image upload
    const imageUpload = document.querySelector('.image-upload');
    if (imageUpload) {
        const fileInput = imageUpload.querySelector('input[type="file"]');
        const uploadArea = imageUpload.querySelector('.upload-area');
        
        fileInput.addEventListener('change', function(e) {
            handleImageUpload(e.target.files);
        });
        
        uploadArea.addEventListener('click', function() {
            fileInput.click();
        });
        
        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            uploadArea.style.borderColor = '#1a1a1a';
            uploadArea.style.backgroundColor = '#f0f0f0';
        });
        
        uploadArea.addEventListener('dragleave', function(e) {
            e.preventDefault();
            uploadArea.style.borderColor = '#d0d0d0';
            uploadArea.style.backgroundColor = '#f8f8f8';
        });
        
        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            uploadArea.style.borderColor = '#d0d0d0';
            uploadArea.style.backgroundColor = '#f8f8f8';
            handleImageUpload(e.dataTransfer.files);
        });
    }
}

function handleProductSubmission() {
    const formData = new FormData(document.querySelector('.product-form'));
    
    // Show loading state
    const submitBtn = document.querySelector('.product-form .btn-primary');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Adding Product...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        showNotification('Product added successfully!', 'success');
        document.querySelector('.product-form').reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

function handleImageUpload(files) {
    const uploadArea = document.querySelector('.upload-area');
    const fileList = document.createElement('div');
    fileList.className = 'file-list';
    
    Array.from(files).forEach(file => {
        if (file.type.startsWith('image/')) {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <img src="${URL.createObjectURL(file)}" alt="Preview" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">
                <span>${file.name}</span>
                <button type="button" class="remove-file">×</button>
            `;
            fileList.appendChild(fileItem);
        }
    });
    
    uploadArea.innerHTML = '';
    uploadArea.appendChild(fileList);
    
    // Add remove functionality
    fileList.querySelectorAll('.remove-file').forEach(btn => {
        btn.addEventListener('click', function() {
            this.parentElement.remove();
        });
    });
}

function initChat() {
    const chatInput = document.querySelector('.chat-input input');
    const chatSendBtn = document.querySelector('.chat-input .btn');
    const chatMessages = document.querySelector('.chat-messages');
    
    if (chatInput && chatSendBtn) {
        chatSendBtn.addEventListener('click', sendMessage);
        chatInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
    
    // Chat item click handlers
    const chatItems = document.querySelectorAll('.chat-item');
    chatItems.forEach(item => {
        item.addEventListener('click', function() {
            chatItems.forEach(ci => ci.classList.remove('active'));
            this.classList.add('active');
            loadChatMessages(this);
        });
    });
}

function sendMessage() {
    const chatInput = document.querySelector('.chat-input input');
    const message = chatInput.value.trim();
    
    if (message) {
        addMessage(message, 'sent');
        chatInput.value = '';
        
        // Simulate response
        setTimeout(() => {
            addMessage('Thank you for your message! I\'ll get back to you soon.', 'received');
        }, 1000);
    }
}

function addMessage(text, type) {
    const chatMessages = document.querySelector('.chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    if (type === 'sent') {
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${text}</p>
                <span class="message-time">${timeString}</span>
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <img src="../../image/supplier-1.jpg" alt="Supplier">
            <div class="message-content">
                <p>${text}</p>
                <span class="message-time">${timeString}</span>
            </div>
        `;
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function loadChatMessages(chatItem) {
    // Clear existing messages
    const chatMessages = document.querySelector('.chat-messages');
    chatMessages.innerHTML = '';
    
    // Load messages for selected chat
    const chatName = chatItem.querySelector('h5').textContent;
    
    // Simulate loading messages
    setTimeout(() => {
        addMessage(`Hello! How can I help you today?`, 'received');
        addMessage(`Hi, I'm interested in your products.`, 'sent');
        addMessage(`Great! I'd be happy to help you. What specific products are you looking for?`, 'received');
    }, 500);
}

function initChatInterface() {
    // Initialize chat interface when chats tab is opened
    console.log('Chat interface initialized');
}

function initInventoryTable() {
    // Initialize inventory table functionality
    const inventoryTable = document.querySelector('.inventory-table');
    if (inventoryTable) {
        // Add search functionality
        const searchInput = document.querySelector('.inventory-filters input');
        if (searchInput) {
            searchInput.addEventListener('input', function() {
                filterInventoryTable(this.value);
            });
        }
        
        // Add category filter
        const categorySelect = document.querySelector('.inventory-filters select');
        if (categorySelect) {
            categorySelect.addEventListener('change', function() {
                filterInventoryTableByCategory(this.value);
            });
        }
    }
}

function filterInventoryTable(searchTerm) {
    const tableRows = document.querySelectorAll('.inventory-table tbody tr');
    
    tableRows.forEach(row => {
        const productName = row.querySelector('td:first-child span').textContent.toLowerCase();
        if (productName.includes(searchTerm.toLowerCase())) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function filterInventoryTableByCategory(category) {
    const tableRows = document.querySelectorAll('.inventory-table tbody tr');
    
    tableRows.forEach(row => {
        if (category === 'All Categories') {
            row.style.display = '';
        } else {
            // This would need to be implemented based on actual data structure
            row.style.display = '';
        }
    });
}

function initNotifications() {
    // Mark notifications as read when clicked
    const notificationItems = document.querySelectorAll('.notification-item');
    notificationItems.forEach(item => {
        item.addEventListener('click', function() {
            this.classList.remove('unread');
            updateNotificationBadge();
        });
    });
}

function markNotificationsAsRead() {
    // Mark all notifications as read when notifications tab is opened
    const notificationItems = document.querySelectorAll('.notification-item.unread');
    notificationItems.forEach(item => {
        item.classList.remove('unread');
    });
    updateNotificationBadge();
}

function updateNotificationBadge() {
    const unreadCount = document.querySelectorAll('.notification-item.unread').length;
    const badge = document.querySelector('.nav-link[href="#notifications"] .badge');
    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount;
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fa fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close">×</button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#d4edda' : '#cce5ff'};
        color: ${type === 'success' ? '#155724' : '#004085'};
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Close button functionality
    notification.querySelector('.notification-close').addEventListener('click', function() {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, 5000);
}

function initResponsive() {
    // Mobile menu toggle
    const mobileMenuBtn = document.createElement('button');
    mobileMenuBtn.className = 'mobile-menu-btn';
    mobileMenuBtn.innerHTML = '<i class="fa fa-bars"></i>';
    mobileMenuBtn.style.cssText = `
        display: none;
        position: fixed;
        top: 35px;
        left: 20px;
        z-index: 1001;
        background: #1a1a1a;
        color: white;
        border: none;
        padding: 10px;
        border-radius: 6px;
        font-size: 18px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(mobileMenuBtn);
    
    mobileMenuBtn.addEventListener('click', function() {
        const sidebar = document.querySelector('.vendor-sidebar');
        sidebar.classList.toggle('active');
    });
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        const sidebar = document.querySelector('.vendor-sidebar');
        const mobileBtn = document.querySelector('.mobile-menu-btn');
        
        if (window.innerWidth <= 768 && 
            !sidebar.contains(e.target) && 
            !mobileBtn.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    });
    
    // Show/hide mobile menu button based on screen size
    function toggleMobileMenu() {
        if (window.innerWidth <= 768) {
            mobileMenuBtn.style.display = 'block';
        } else {
            mobileMenuBtn.style.display = 'none';
            document.querySelector('.vendor-sidebar').classList.remove('active');
        }
    }
    
    window.addEventListener('resize', toggleMobileMenu);
    toggleMobileMenu();
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification-close {
        background: none;
        border: none;
        font-size: 18px;
        cursor: pointer;
        opacity: 0.7;
    }
    
    .notification-close:hover {
        opacity: 1;
    }
    
    .file-list {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 10px;
    }
    
    .file-item {
        display: flex;
        align-items: center;
        gap: 8px;
        background: #f8f8f8;
        padding: 8px 12px;
        border-radius: 6px;
        border: 1px solid #e8e8e8;
    }
    
    .remove-file {
        background: #dc3545;
        color: white;
        border: none;
        border-radius: 50%;
        width: 20px;
        height: 20px;
        font-size: 12px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .remove-file:hover {
        background: #c82333;
    }
`;

document.head.appendChild(style);

// Export functions for external use
window.VendorDashboard = {
    initVendorDashboard,
    initNavigation,
    initCharts,
    initForms,
    initChat,
    initNotifications,
    showNotification
};
