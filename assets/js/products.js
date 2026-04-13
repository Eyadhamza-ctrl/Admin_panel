// Products Management Logic (CRUD, Filter, Search)

const productsModule = {
    deleteId: null,

    init() {
        this.cacheDOM();
        this.bindEvents();
        
        document.addEventListener('pageChange', (e) => {
            if (e.detail.page === 'products') {
                this.render();
            }
        });
    },

    cacheDOM() {
        this.grid = document.getElementById('products-grid');
        
        // Toolbar
        this.searchInput = document.getElementById('product-search');
        this.categoryFilter = document.getElementById('product-category-filter');
        
        // Buttons
        this.addBtn = document.getElementById('add-product-btn');
        this.exportBtn = document.getElementById('export-products-btn');
        
        // Modals
        this.modal = document.getElementById('product-modal');
        this.form = document.getElementById('product-form');
        this.modalTitle = document.getElementById('product-modal-title');
        
        this.deleteModal = document.getElementById('delete-modal');
        this.confirmDeleteBtn = document.getElementById('confirm-delete-btn'); // Shared modal from layout
    },

    bindEvents() {
        // Toolbar events
        this.searchInput.addEventListener('input', () => this.render());
        this.categoryFilter.addEventListener('change', () => this.render());
        
        // Add Product
        this.addBtn.addEventListener('click', () => {
            this.form.reset();
            document.getElementById('product-id').value = '';
            this.modalTitle.innerText = 'Add New Product';
            this.modal.classList.remove('hidden');
        });
        
        // Export CSV
        if(this.exportBtn) {
            this.exportBtn.addEventListener('click', () => {
                this.exportCSV();
            });
        }

        // Form Submit (Add/Edit)
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProduct();
        });

        // Event delegation for Edit/Delete on grid
        this.grid.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            
            const id = parseInt(btn.getAttribute('data-id'));
            
            if (btn.classList.contains('edit-btn')) {
                this.openEditModal(id);
            } else if (btn.classList.contains('delete-btn')) {
                this.deleteId = id;
                // Set global callback so the shared confirm button works
                window._deleteCallback = () => this.deleteProduct();
                this.deleteModal.classList.remove('hidden');
            }
        });
    },

    getFilteredProducts() {
        let items = Store.get('products');
        const search = this.searchInput.value.toLowerCase();
        const category = this.categoryFilter.value;

        return items.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(search);
            const matchesCat = category === '' || p.category === category;
            return matchesSearch && matchesCat;
        }).sort((a, b) => b.id - a.id);
    },

    render() {
        const filtered = this.getFilteredProducts();

        this.grid.innerHTML = '';
        
        if (filtered.length === 0) {
            this.grid.innerHTML = `<div class="col text-center text-muted" style="grid-column: 1 / -1; padding: 2rem;">No products found</div>`;
        } else {
            filtered.forEach(p => {
                const stockStatusClass = p.stock > 10 ? 'text-success' : (p.stock > 0 ? 'text-warning' : 'text-danger');
                const stockText = p.stock > 0 ? `${p.stock} in stock` : 'Out of stock';

                const card = document.createElement('div');
                card.className = 'product-card';
                card.innerHTML = `
                    <div class="product-header">
                        <div class="product-title">${p.name}</div>
                        <div class="product-category">${p.category}</div>
                    </div>
                    <div class="product-price">$${parseFloat(p.price).toFixed(2)}</div>
                    <div class="product-stats">
                        <div class="stat"><i class='bx bx-cube-alt'></i> <span class="${stockStatusClass}">${stockText}</span></div>
                    </div>
                    <div class="product-actions">
                        <button class="btn btn-outline edit-btn" data-id="${p.id}">
                            <i class='bx bx-edit-alt'></i> Edit
                        </button>
                        <button class="btn btn-outline text-danger delete-btn" data-id="${p.id}">
                            <i class='bx bx-trash'></i> Delete
                        </button>
                    </div>
                `;
                this.grid.appendChild(card);
            });
        }
    },

    saveProduct() {
        const id = document.getElementById('product-id').value;
        const name = document.getElementById('product-name').value;
        const category = document.getElementById('product-category').value;
        const price = document.getElementById('product-price').value;
        const stock = document.getElementById('product-stock').value;

        let products = Store.get('products');

        if (id) {
            // Edit
            const index = products.findIndex(p => p.id == id);
            if (index > -1) {
                products[index] = { ...products[index], name, category, price, stock };
                app.showToast('Product updated successfully');
            }
        } else {
            // Add
            const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
            products.push({ id: newId, name, category, price, stock });
            app.showToast('Product added successfully');
        }

        Store.set('products', products);
        this.modal.classList.add('hidden');
        document.dispatchEvent(new Event('dataUpdated'));
        this.render();
    },

    openEditModal(id) {
        const products = Store.get('products');
        const prod = products.find(p => p.id == id);
        if (!prod) return;

        document.getElementById('product-id').value = prod.id;
        document.getElementById('product-name').value = prod.name;
        document.getElementById('product-category').value = prod.category;
        document.getElementById('product-price').value = prod.price;
        document.getElementById('product-stock').value = prod.stock;

        this.modalTitle.innerText = 'Edit Product';
        this.modal.classList.remove('hidden');
    },

    deleteProduct() {
        if (!this.deleteId) return;
        
        let products = Store.get('products');
        products = products.filter(p => p.id != this.deleteId);
        Store.set('products', products);
        
        app.showToast('Product deleted successfully', 'success');
        this.deleteModal.classList.add('hidden');
        this.deleteId = null;
        
        document.dispatchEvent(new Event('dataUpdated'));
        this.render();
    },
    
    exportCSV() {
        const products = this.getFilteredProducts();
        if (products.length === 0) {
            app.showToast('No products to export', 'warning');
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "ID,Name,Category,Price,Stock\n";
        
        products.forEach(p => {
            const row = [p.id, p.name, p.category, p.price, p.stock].join(",");
            csvContent += row + "\r\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "exported_products.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    productsModule.init();
});
