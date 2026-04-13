// App Layout and Global Logic

const app = {
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.initTheme();
        this.checkAuth();
    },

    cacheDOM() {
        this.html = document.documentElement;
        this.loginView = document.getElementById('login-view');
        this.mainLayout = document.getElementById('main-layout');
        this.sidebar = document.querySelector('.sidebar');
        this.navLinks = document.querySelectorAll('.nav-item');
        this.pages = document.querySelectorAll('.page');
        this.themeToggle = document.getElementById('theme-toggle');
        this.mobileMenuBtn = document.getElementById('mobile-menu-btn');
        this.toggleSidebarBtn = document.getElementById('toggle-sidebar');
        this.logoutBtn = document.getElementById('logout-btn');
        this.toastContainer = document.getElementById('toast-container');
    },

    bindEvents() {
        // Navigation Options
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = link.getAttribute('data-target');
                this.navigate(target);
                
                // Update active state
                this.navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                // Optional: close sidebar on mobile after click
                if (window.innerWidth <= 768) {
                    this.sidebar.classList.remove('show');
                }
            });
        });

        // Theme Toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Mobile Sidebar Toggle
        this.mobileMenuBtn.addEventListener('click', () => {
            this.sidebar.classList.add('show');
        });
        this.toggleSidebarBtn.addEventListener('click', () => {
            this.sidebar.classList.remove('show');
        });

        // Logout
        this.logoutBtn.addEventListener('click', () => {
            Store.logout();
            this.checkAuth();
            this.showToast('Logged out successfully', 'success');
        });

        // Global Modal Closers
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.add('hidden');
            });
        });

        // Global Confirm Delete Handler (shared by users + products)
        const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
        if (confirmDeleteBtn) {
            confirmDeleteBtn.addEventListener('click', () => {
                if (typeof window._deleteCallback === 'function') {
                    window._deleteCallback();
                    window._deleteCallback = null;
                }
            });
        }
    },

    checkAuth() {
        if (Store.isAuthenticated()) {
            this.loginView.classList.add('hidden');
            this.mainLayout.classList.remove('hidden');
            this.navigate('dashboard');
        } else {
            this.mainLayout.classList.add('hidden');
            this.loginView.classList.remove('hidden');
        }
    },

    navigate(pageId) {
        this.pages.forEach(page => {
            page.classList.remove('active');
            page.classList.add('hidden');
        });
        const targetPage = document.getElementById(`page-${pageId}`);
        if (targetPage) {
            targetPage.classList.remove('hidden');
            targetPage.classList.add('active');
            // Trigger specific page refresh events
            document.dispatchEvent(new CustomEvent('pageChange', { detail: { page: pageId } }));
        }
    },

    initTheme() {
        const theme = Store.getTheme();
        this.html.setAttribute('data-theme', theme);
        this.updateThemeIcon(theme);
    },

    toggleTheme() {
        const currentTheme = this.html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.html.setAttribute('data-theme', newTheme);
        Store.setTheme(newTheme);
        this.updateThemeIcon(newTheme);
    },

    updateThemeIcon(theme) {
        const icon = this.themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.classList.remove('bx-moon');
            icon.classList.add('bx-sun');
        } else {
            icon.classList.remove('bx-sun');
            icon.classList.add('bx-moon');
        }
    },

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const iconInfo = type === 'success' ? 'bx-check-circle' : 'bx-error-circle';
        
        toast.innerHTML = `
            <i class='bx ${iconInfo} toast-icon text-${type}'></i>
            <span>${message}</span>
        `;
        
        this.toastContainer.appendChild(toast);
        
        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease-out reverse forwards';
            setTimeout(() => {
                if (this.toastContainer.contains(toast)) {
                    this.toastContainer.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
