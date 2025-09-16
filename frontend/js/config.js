// Configuração da API
const API_CONFIG = {
    // Para desenvolvimento local
    development: 'http://127.0.0.1:4000/api',
    
    // Para produção (substitua pelo IP do seu servidor)
    production: '/api'  // Usa o mesmo domínio
};

// Detecta automaticamente o ambiente
const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
    ? API_CONFIG.development 
    : API_CONFIG.production;

console.log('🌐 API Base:', API_BASE);