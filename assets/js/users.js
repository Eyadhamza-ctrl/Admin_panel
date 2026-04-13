// Users Management Logic (CRUD, Filter, Search, Pagination)

const usersModule = {
    currentPage: 1,
    rowsPerPage: 5,
    deleteId: null,

    init() {
        this.cacheDOM();
        this.bindEvents();
        
        document.addEventListener('pageChange', (e) => {
            if (e.detail.page === 'users') {
                this.render();
            }
        });
    },

    cacheDOM() {
        this.tbody = document.querySelector('#users-table tbody');
        this.paginationContainer = document.getElementById('users-pagination');
        
        // Toolbar
        this.searchInput = document.getElementById('user-search');
        this.roleFilter = document.getElementById('user-role-filter');
        this.statusFilter = document.getElementById('user-status-filter');
        
        // Buttons
        this.addBtn = document.getElementById('add-user-btn');
        this.exportBtn = document.getElementById('export-users-btn');
        
        // Modals
        this.modal = document.getElementById('user-modal');
        this.form = document.getElementById('user-form');
        this.modalTitle = document.getElementById('user-modal-title');
        
        this.deleteModal = document.getElementById('delete-modal');
        this.confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    },

    bindEvents() {
        // Toolbar events
        this.searchInput.addEventListener('input', () => { this.currentPage = 1; this.render(); });
        this.roleFilter.addEventListener('change', () => { this.currentPage = 1; this.render(); });
        this.statusFilter.addEventListener('change', () => { this.currentPage = 1; this.render(); });
        
        // Add User
        this.addBtn.addEventListener('click', () => {
            this.form.reset();
            document.getElementById('user-id').value = '';
            this.modalTitle.innerText = 'Add New User';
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
            this.saveUser();
        });

        // Global Event Delegation for dynamic Edit/Delete buttons
        this.tbody.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            
            const id = parseInt(btn.getAttribute('data-id'));
            
            if (btn.classList.contains('edit-btn')) {
                this.openEditModal(id);
            } else if (btn.classList.contains('delete-btn')) {
                this.deleteId = id;
                // Set global callback so the shared confirm button works
                window._deleteCallback = () => this.deleteUser();
                this.deleteModal.classList.remove('hidden');
            }
        });
    },

    getFilteredUsers() {
        let items = Store.get('users');
        const search = this.searchInput.value.toLowerCase();
        const role = this.roleFilter.value;
        const status = this.statusFilter.value;

        return items.filter(u => {
            const matchesSearch = u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search);
            const matchesRole = role === '' || u.role === role;
            const matchesStatus = status === '' || u.status === status;
            return matchesSearch && matchesRole && matchesStatus;
        }).sort((a, b) => b.id - a.id);
    },

    render() {
        const filtered = this.getFilteredUsers();
        
        // Handle pagination
        const totalPages = Math.ceil(filtered.length / this.rowsPerPage) || 1;
        if (this.currentPage > totalPages) this.currentPage = totalPages;
        
        const start = (this.currentPage - 1) * this.rowsPerPage;
        const end = start + this.rowsPerPage;
        const paginatedItems = filtered.slice(start, end);

        this.tbody.innerHTML = '';
        
        if (paginatedItems.length === 0) {
            this.tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No users found</td></tr>`;
        } else {
            paginatedItems.forEach(u => {
                const tr = document.createElement('tr');
                
                let badgeRole = 'badge-user';
                if (u.role === 'Admin') badgeRole = 'badge-admin';
                else if (u.role === 'Editor') badgeRole = 'badge-active';
                
                let badgeStatus = u.status === 'Active' ? 'badge-active' : 'badge-inactive';

                tr.innerHTML = `
                    <td>
                        <div class="user-cell">
                            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=random&color=fff" class="avatar" style="width: 35px; height: 35px;">
                            <div class="user-info">
                                <span class="user-name">${u.name}</span>
                                <span class="user-role">${u.email}</span>
                            </div>
                        </div>
                    </td>
                    <td><span class="badge ${badgeRole}">${u.role}</span></td>
                    <td><span class="badge ${badgeStatus}">${u.status}</span></td>
                    <td class="text-muted">${u.joinDate}</td>
                    <td>
                        <button class="btn-icon edit-btn" data-id="${u.id}" title="Edit"><i class='bx bx-edit-alt'></i></button>
                        <button class="btn-icon delete-btn text-danger" data-id="${u.id}" title="Delete"><i class='bx bx-trash'></i></button>
                    </td>
                `;
                this.tbody.appendChild(tr);
            });
        }
        
        this.renderPagination(totalPages);
    },

    renderPagination(totalPages) {
        this.paginationContainer.innerHTML = '';
        
        if (totalPages <= 1) return;

        // Prev btn
        const prev = document.createElement('button');
        prev.className = 'page-btn';
        prev.disabled = this.currentPage === 1;
        prev.innerHTML = `<i class='bx bx-chevron-left'></i>`;
        prev.addEventListener('click', () => { this.currentPage--; this.render(); });
        this.paginationContainer.appendChild(prev);

        // Page buttons
        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            btn.className = `page-btn ${this.currentPage === i ? 'active' : ''}`;
            btn.innerText = i;
            btn.addEventListener('click', () => { this.currentPage = i; this.render(); });
            this.paginationContainer.appendChild(btn);
        }

        // Next btn
        const next = document.createElement('button');
        next.className = 'page-btn';
        next.disabled = this.currentPage === totalPages;
        next.innerHTML = `<i class='bx bx-chevron-right'></i>`;
        next.addEventListener('click', () => { this.currentPage++; this.render(); });
        this.paginationContainer.appendChild(next);
    },

    saveUser() {
        const id = document.getElementById('user-id').value;
        const name = document.getElementById('user-name').value;
        const email = document.getElementById('user-email').value;
        const role = document.getElementById('user-role').value;
        const status = document.getElementById('user-status').value;

        let users = Store.get('users');

        if (id) {
            // Edit
            const index = users.findIndex(u => u.id == id);
            if (index > -1) {
                users[index] = { ...users[index], name, email, role, status };
                app.showToast('User updated successfully');
            }
        } else {
            // Add
            const newId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
            const joinDate = new Date().toISOString().split('T')[0];
            users.push({ id: newId, name, email, role, status, joinDate });
            app.showToast('User added successfully');
        }

        Store.set('users', users);
        this.modal.classList.add('hidden');
        document.dispatchEvent(new Event('dataUpdated'));
        this.render();
    },

    openEditModal(id) {
        const users = Store.get('users');
        const user = users.find(u => u.id == id);
        if (!user) return;

        document.getElementById('user-id').value = user.id;
        document.getElementById('user-name').value = user.name;
        document.getElementById('user-email').value = user.email;
        document.getElementById('user-role').value = user.role;
        document.getElementById('user-status').value = user.status;

        this.modalTitle.innerText = 'Edit User';
        this.modal.classList.remove('hidden');
    },

    deleteUser() {
        if (!this.deleteId) return;
        
        let users = Store.get('users');
        users = users.filter(u => u.id != this.deleteId);
        Store.set('users', users);
        
        app.showToast('User deleted successfully', 'success');
        this.deleteModal.classList.add('hidden');
        this.deleteId = null;
        
        document.dispatchEvent(new Event('dataUpdated'));
        this.render();
    },
    
    exportCSV() {
        const users = this.getFilteredUsers();
        if (users.length === 0) {
            app.showToast('No users to export', 'warning');
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "ID,Name,Email,Role,Status,Join Date\n";
        
        users.forEach(u => {
            const row = [u.id, u.name, u.email, u.role, u.status, u.joinDate].join(",");
            csvContent += row + "\r\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "exported_users.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    usersModule.init();
});
