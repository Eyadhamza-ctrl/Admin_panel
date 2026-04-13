// Login Module

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = emailInput.value.trim();
            const password = passwordInput.value;

            // Simple validation
            if (!email || !password) {
                app.showToast('Please enter both email and password', 'danger');
                return;
            }

            // Fake authentication using Store
            const btn = loginForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            
            // Show loading state
            btn.innerHTML = `<i class='bx bx-loader-alt bx-spin'></i> <span>Authenticating...</span>`;
            btn.disabled = true;

            // Simulate network request
            setTimeout(() => {
                if (Store.login(email, password)) {
                    app.showToast('Login successful!', 'success');
                    app.checkAuth();
                } else {
                    app.showToast('Invalid credentials', 'danger');
                }
                
                // Reset button
                btn.innerHTML = originalText;
                btn.disabled = false;
            }, 800);
        });
    }
});
