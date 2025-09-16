// Sistema de Notificações
const Notifications = {
    show: (message, type = 'info') => {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = 'toast show';
        
        const iconClass = {
            'success': 'bi-check-circle',
            'error': 'bi-exclamation-triangle',
            'warning': 'bi-exclamation-triangle',
            'info': 'bi-info-circle'
        }[type] || 'bi-info-circle';
        
        // Sanitizar mensagem para prevenir XSS
        const sanitizedMessage = message.replace(/[<>"'&]/g, (match) => {
            const entities = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '&': '&amp;' };
            return entities[match];
        });
        
        toast.innerHTML = `
            <div class="toast-header">
                <i class="${iconClass} me-2"></i>
                <strong class="me-auto">Sistema</strong>
                <button type="button" class="btn-close" onclick="this.closest('.toast').remove()"></button>
            </div>
            <div class="toast-body">${sanitizedMessage}</div>
        `;
        
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 5000);
    },
    
    success: (msg) => Notifications.show(msg, 'success'),
    error: (msg) => Notifications.show(msg, 'error'),
    warning: (msg) => Notifications.show(msg, 'warning'),
    info: (msg) => Notifications.show(msg, 'info')
};