document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    
    loginForm.onsubmit = async (e) => {
        e.preventDefault();
        
        try {
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            const result = await AuthService.login(username, password);
            
            // Redirecionar para dashboard
            window.location.href = 'dashboard.html';
            
        } catch (error) {
            alert('Erro: ' + error.message);
        }
    };
});