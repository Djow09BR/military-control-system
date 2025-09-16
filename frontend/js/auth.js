// API Base URL
const API_BASE = 'http://127.0.0.1:4000/api';

// Sistema de Autenticação
const AuthService = {
    currentUser: null,
    
    login: async (username, password) => {
        try {
            const response = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            
            if (data.success) {
                AuthService.currentUser = data.user;
                localStorage.setItem('user', JSON.stringify(data.user));
                return data;
            }
            throw new Error(data.message);
        } catch (error) {
            throw error;
        }
    },
    
    logout: () => {
        AuthService.currentUser = null;
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    },
    
    getCurrentUser: () => {
        if (!AuthService.currentUser) {
            const stored = localStorage.getItem('user');
            if (stored) {
                AuthService.currentUser = JSON.parse(stored);
            }
        }
        return AuthService.currentUser;
    },
    
    checkAuth: () => {
        const user = AuthService.getCurrentUser();
        if (!user && !window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }
};

// Verificar autenticação ao carregar
document.addEventListener('DOMContentLoaded', () => {
    if (AuthService.checkAuth()) {
        const user = AuthService.getCurrentUser();
        const userWelcome = document.getElementById('userWelcome');
        if (userWelcome && user) {
            userWelcome.textContent = `${user.username} (${user.role})`;
        }
    }
});