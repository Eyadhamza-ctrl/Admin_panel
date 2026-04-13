// Settings Logic

const settingsModule = {
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.loadProfile();
        
        document.addEventListener('pageChange', (e) => {
            if (e.detail.page === 'settings') {
                this.loadProfile();
            }
        });
    },

    cacheDOM() {
        this.profileForm = document.getElementById('settings-profile-form');
        this.nameInput = document.getElementById('setting-name');
        this.emailInput = document.getElementById('setting-email');
        this.resetBtn = document.getElementById('reset-data-btn');
    },

    bindEvents() {
        if (this.profileForm) {
            this.profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProfile();
            });
        }

        if (this.resetBtn) {
            this.resetBtn.addEventListener('click', () => {
                if(confirm("Are you sure you want to reset all data to default values? This action cannot be undone.")) {
                    this.resetSystemData();
                }
            });
        }
    },

    loadProfile() {
        const authData = JSON.parse(localStorage.getItem('adminData_auth'));
        if (authData) {
            this.emailInput.value = authData.email || 'admin@example.com';
        }
        
        // Find matching user or use default
        const users = Store.get('users');
        const user = users.find(u => u.email === this.emailInput.value);
        if (user) {
            this.nameInput.value = user.name;
        }
    },

    saveProfile() {
        const newName = this.nameInput.value.trim();
        const email = this.emailInput.value;
        const users = Store.get('users');
        const userIndex = users.findIndex(u => u.email === email);

        if (userIndex > -1) {
            users[userIndex].name = newName;
            Store.set('users', users);
            
            // Also update the topbar profile name
            const topbarName = document.querySelector('.user-name');
            if (topbarName) topbarName.innerText = newName;
            
            app.showToast('Profile updated successfully!', 'success');
            document.dispatchEvent(new CustomEvent('dataUpdated'));
        }
    },

    resetSystemData() {
        // Clear local storage items managed by Store except auth to keep user logged in
        localStorage.removeItem('adminData_users');
        localStorage.removeItem('adminData_products');
        
        // Re-initialize to seed
        Store.init();
        
        app.showToast('System data has been reset to defaults.', 'success');
        
        // Refresh currently active views Data
        document.dispatchEvent(new CustomEvent('dataUpdated'));
        
        // If users or products page is open, send a re-render trigger
        const activePage = document.querySelector('.page.active');
        if (activePage) {
            const pageId = activePage.id.replace('page-', '');
            document.dispatchEvent(new CustomEvent('pageChange', { detail: { page: pageId } }));
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    settingsModule.init();
});
