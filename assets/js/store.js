// Initial Data Seeding
const seedData = {
    users: [
        { id: 1, name: "Admin User", email: "admin@example.com", role: "Admin", status: "Active", joinDate: "2023-01-15" },
        { id: 2, name: "Eyad Hamza", email: "eyad@example.com", role: "Editor", status: "Active", joinDate: "2023-03-22" },
        { id: 3, name: "John Doe", email: "john@example.com", role: "User", status: "Inactive", joinDate: "2023-06-10" },
        { id: 4, name: "Jane Smith", email: "jane@example.com", role: "User", status: "Active", joinDate: "2023-08-05" },
        { id: 5, name: "Mike Johnson", email: "mike@example.com", role: "User", status: "Active", joinDate: "2023-11-01" }
    ],
    products: [
        { id: 1, name: "Wireless Headphones", category: "Electronics", price: 199.99, stock: 45 },
        { id: 2, name: "Smart Watch", category: "Electronics", price: 299.00, stock: 12 },
        { id: 3, name: "Running Shoes", category: "Sports", price: 120.50, stock: 100 },
        { id: 4, name: "Cotton T-Shirt", category: "Clothing", price: 25.00, stock: 250 },
        { id: 5, name: "Coffee Maker", category: "Home", price: 85.00, stock: 30 },
        { id: 6, name: "Gaming Mouse", category: "Electronics", price: 60.00, stock: 80 }
    ],
    theme: "dark"
};

// Store Manager
class Store {
    static init() {
        if (!localStorage.getItem('adminData_users')) {
            localStorage.setItem('adminData_users', JSON.stringify(seedData.users));
            localStorage.setItem('adminData_products', JSON.stringify(seedData.products));
            localStorage.setItem('adminData_theme', seedData.theme);
        }
    }

    // Generic GET
    static get(key) {
        return JSON.parse(localStorage.getItem(`adminData_${key}`)) || [];
    }

    // Generic SET
    static set(key, data) {
        localStorage.setItem(`adminData_${key}`, JSON.stringify(data));
    }

    // Theme GET/SET
    static getTheme() {
        return localStorage.getItem('adminData_theme') || 'dark';
    }
    static setTheme(theme) {
        localStorage.setItem('adminData_theme', theme);
    }

    // Auth
    static login(email, password) {
        // Fake login
        if (email && password) {
            localStorage.setItem('adminData_auth', JSON.stringify({ email, token: 'fake-jwt-token-123' }));
            return true;
        }
        return false;
    }
    
    static logout() {
        localStorage.removeItem('adminData_auth');
    }

    static isAuthenticated() {
        return !!localStorage.getItem('adminData_auth');
    }
}

// Initialize on script load
Store.init();
