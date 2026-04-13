// Dashboard Logic

const dashboard = {
    init() {
        this.cacheDOM();
        // Initial render if we are on dashboard initially
        if (Store.isAuthenticated()) {
            this.renderStats();
        }

        // Listen for page changes to refresh data
        document.addEventListener('pageChange', (e) => {
            if (e.detail.page === 'dashboard') {
                this.renderStats();
            }
        });

        // Listen to data updates from Users/Products to update dashboard live
        document.addEventListener('dataUpdated', () => {
            const activePage = document.querySelector('.page.active');
            if (activePage && activePage.id === 'page-dashboard') {
                this.renderStats();
            }
        });
        
        // Listen for Theme Change to redraw charts
        document.addEventListener('themeChanged', () => {
            const activePage = document.querySelector('.page.active');
            if (activePage && activePage.id === 'page-dashboard') {
                this.renderCharts();
            }
        });
    },

    cacheDOM() {
        this.statUsersCount = document.getElementById('stat-users');
        this.statProductsCount = document.getElementById('stat-products');
        this.statRevenue = document.getElementById('stat-revenue');
        this.recentUsersTableBody = document.querySelector('#recent-users-table tbody');
        
        this.revenueChartCtx = document.getElementById('revenueChart');
        this.categoryChartCtx = document.getElementById('categoryChart');
        this.charts = {};
    },

    renderStats() {
        const users = Store.get('users');
        const products = Store.get('products');

        // Animate count up
        this.animateValue(this.statUsersCount, parseInt(this.statUsersCount.innerText) || 0, users.length, 1000);
        this.animateValue(this.statProductsCount, parseInt(this.statProductsCount.innerText) || 0, products.length, 1000);

        // Calculate Revenue (Price * Stock for our mock example)
        let totalRevenue = 0;
        products.forEach(p => {
            totalRevenue += (parseFloat(p.price) || 0) * (parseInt(p.stock) || 0);
        });

        // Current revenue parsed
        let currentRevStr = this.statRevenue.innerText.replace(/[^0-9.-]+/g, "");
        let currentRev = parseFloat(currentRevStr) || 0;
        
        this.animateValue(this.statRevenue, currentRev, totalRevenue, 1000, true);

        this.renderRecentUsers(users);
        this.renderCharts(products); 
    },

    renderCharts(productsData = null) {
        if (!this.revenueChartCtx || !this.categoryChartCtx) return;

        const products = productsData || Store.get('products');
        
        // Clear previous instances
        if (this.charts.revenue) this.charts.revenue.destroy();
        if (this.charts.category) this.charts.category.destroy();

        // Theme colors based on current mode
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const textColor = isDark ? '#f3f4f6' : '#64748b';
        const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
        const primaryColor = isDark ? '#d4d4d4' : '#4f46e5';
        const primaryLight = isDark ? 'rgba(212, 212, 212, 0.4)' : 'rgba(79, 70, 229, 0.4)';

        // 1. Revenue Mock Chart
        this.charts.revenue = new Chart(this.revenueChartCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Revenue ($)',
                    data: [12000, 19000, 15000, 22000, 18000, 24000], // Mock Data
                    borderColor: primaryColor,
                    backgroundColor: primaryLight,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: textColor } }
                },
                scales: {
                    y: { grid: { color: gridColor }, ticks: { color: textColor } },
                    x: { grid: { color: gridColor }, ticks: { color: textColor } }
                }
            }
        });

        // 2. Products By Category Chart
        const catMap = {};
        products.forEach(p => {
            catMap[p.category] = (catMap[p.category] || 0) + 1;
        });

        const catLabels = Object.keys(catMap);
        const catData = Object.values(catMap);

        this.charts.category = new Chart(this.categoryChartCtx, {
            type: 'doughnut',
            data: {
                labels: catLabels,
                datasets: [{
                    data: catData,
                    backgroundColor: [
                        primaryColor,
                        isDark ? '#a3a3a3' : '#10b981',
                        isDark ? '#737373' : '#f59e0b',
                        isDark ? '#404040' : '#ef4444',
                        isDark ? '#262626' : '#6366f1'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { color: textColor } }
                }
            }
        });
    },

    renderRecentUsers(users) {
        if (!this.recentUsersTableBody) return;
        
        // Sort by id descending (assuming newer users have higher ids)
        const recentUsers = [...users].sort((a, b) => b.id - a.id).slice(0, 4);
        
        this.recentUsersTableBody.innerHTML = '';
        recentUsers.forEach(user => {
            const statusClass = user.status.toLowerCase() === 'active' ? 'badge-active' : 'badge-inactive';
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <div class="user-cell">
                        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&color=fff" alt="${user.name}" class="avatar" style="width: 30px; height: 30px;">
                        <span style="font-weight: 500;">${user.name}</span>
                    </div>
                </td>
                <td class="text-muted">${user.email}</td>
                <td><span class="badge ${statusClass}">${user.status}</span></td>
            `;
            this.recentUsersTableBody.appendChild(tr);
        });
    },

    animateValue(obj, start, end, duration, isCurrency = false) {
        if (!obj) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            // Ease out quad
            const easeOut = progress * (2 - progress);
            
            let currentVal = start + easeOut * (end - start);
            
            if (isCurrency) {
                // Format to currency
                obj.innerHTML = new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    maximumFractionDigits: 0
                }).format(currentVal);
            } else {
                obj.innerHTML = Math.floor(currentVal);
            }

            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                if (isCurrency) {
                    obj.innerHTML = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                        maximumFractionDigits: 0
                    }).format(end);
                } else {
                    obj.innerHTML = end;
                }
            }
        };
        window.requestAnimationFrame(step);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    dashboard.init();
});
